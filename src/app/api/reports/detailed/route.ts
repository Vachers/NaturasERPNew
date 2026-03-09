import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const sp = req.nextUrl.searchParams;
    const reportType = sp.get("type") || "overview";

    let result: any = {};

    if (reportType === "cari" || reportType === "overview") {
      // Cari hesap detaylı rapor - calculate balance from cari_movements
      const topDebtors = await client.query(
        'SELECT c.id, c.code, c.name, c.type, ' +
        '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'ALACAK\') - ' +
        '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'BORC\') as "currentBalance" ' +
        'FROM cariler c ' +
        'WHERE (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'ALACAK\') - ' +
        '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'BORC\') > 0 ' +
        'ORDER BY "currentBalance" DESC LIMIT 10'
      );
      const topCreditors = await client.query(
        'SELECT c.id, c.code, c.name, c.type, ' +
        '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'ALACAK\') - ' +
        '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'BORC\') as "currentBalance" ' +
        'FROM cariler c ' +
        'WHERE (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'ALACAK\') - ' +
        '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'BORC\') < 0 ' +
        'ORDER BY "currentBalance" ASC LIMIT 10'
      );
      const monthlyMovements = await client.query(
        'SELECT TO_CHAR(date_trunc(\'month\', "createdAt"), \'YYYY-MM\') as month, ' +
        'COUNT(*) as count, ' +
        'COALESCE(SUM(CASE WHEN type = \'BORC\' THEN amount ELSE 0 END), 0) as debit, ' +
        'COALESCE(SUM(CASE WHEN type = \'ALACAK\' THEN amount ELSE 0 END), 0) as credit ' +
        'FROM cari_movements WHERE "createdAt" >= NOW() - INTERVAL \'12 months\' ' +
        'GROUP BY date_trunc(\'month\', "createdAt") ORDER BY month ASC'
      );
      result.cari = { topDebtors: topDebtors.rows, topCreditors: topCreditors.rows, monthlyMovements: monthlyMovements.rows };
    }

    if (reportType === "stock" || reportType === "overview") {
      // Stok detaylı rapor
      const lowStockItems = await client.query(
        'SELECT s.id, s.quantity, s."minLevel", s.unit, s.location, ' +
        'p.code as "productCode", p.name as "productName", p.category, ' +
        'w.name as "warehouseName" ' +
        'FROM stocks s LEFT JOIN products p ON s."productId" = p.id LEFT JOIN warehouses w ON s."warehouseId" = w.id ' +
        'WHERE s.quantity <= COALESCE(s."minLevel", 10) ORDER BY s.quantity ASC LIMIT 20'
      );
      const warehouseSummary = await client.query(
        'SELECT w.id, w.name, w.code, ' +
        'COUNT(s.id) as "itemCount", ' +
        'COALESCE(SUM(s.quantity), 0) as "totalQuantity" ' +
        'FROM warehouses w LEFT JOIN stocks s ON s."warehouseId" = w.id ' +
        'LEFT JOIN products p ON s."productId" = p.id ' +
        'WHERE w."isActive" = true GROUP BY w.id, w.name, w.code ORDER BY "totalQuantity" DESC'
      );
      const monthlyStockMovements = await client.query(
        'SELECT TO_CHAR(date_trunc(\'month\', sm."createdAt"), \'YYYY-MM\') as month, ' +
        'COUNT(*) as count, ' +
        'COALESCE(SUM(CASE WHEN sm.type = \'IN\' THEN sm.quantity ELSE 0 END), 0) as "totalIn", ' +
        'COALESCE(SUM(CASE WHEN sm.type = \'OUT\' THEN sm.quantity ELSE 0 END), 0) as "totalOut" ' +
        'FROM stock_movements sm WHERE sm."createdAt" >= NOW() - INTERVAL \'12 months\' ' +
        'GROUP BY date_trunc(\'month\', sm."createdAt") ORDER BY month ASC'
      );
      result.stock = { lowStockItems: lowStockItems.rows, warehouseSummary: warehouseSummary.rows, monthlyStockMovements: monthlyStockMovements.rows };
    }

    if (reportType === "shipment" || reportType === "overview") {
      const monthlyShipments = await client.query(
        'SELECT TO_CHAR(date_trunc(\'month\', "createdAt"), \'YYYY-MM\') as month, ' +
        'COUNT(*) as count, ' +
        'COUNT(CASE WHEN type = \'GIDEN\' THEN 1 END) as outgoing, ' +
        'COUNT(CASE WHEN type = \'GELEN\' THEN 1 END) as incoming, ' +
        'COALESCE(SUM(cost), 0) as "totalCost" ' +
        'FROM shipments WHERE "createdAt" >= NOW() - INTERVAL \'12 months\' ' +
        'GROUP BY date_trunc(\'month\', "createdAt") ORDER BY month ASC'
      );
      const topDestinations = await client.query(
        'SELECT destination, COUNT(*) as count, COALESCE(SUM(cost), 0) as "totalCost" ' +
        'FROM shipments GROUP BY destination ORDER BY count DESC LIMIT 10'
      );
      result.shipment = { monthlyShipments: monthlyShipments.rows, topDestinations: topDestinations.rows };
    }

    if (reportType === "production" || reportType === "overview") {
      const monthlyProduction = await client.query(
        'SELECT TO_CHAR(date_trunc(\'month\', "createdAt"), \'YYYY-MM\') as month, ' +
        'COUNT(*) as count, ' +
        'COALESCE(SUM(CASE WHEN status = \'COMPLETED\' THEN quantity ELSE 0 END), 0) as "completedQty", ' +
        'COALESCE(SUM(cost), 0) as "totalCost" ' +
        'FROM productions WHERE "createdAt" >= NOW() - INTERVAL \'12 months\' ' +
        'GROUP BY date_trunc(\'month\', "createdAt") ORDER BY month ASC'
      );
      const topProducts = await client.query(
        'SELECT p.code, p.name, COUNT(pr.id) as "productionCount", ' +
        'COALESCE(SUM(pr.quantity), 0) as "totalQuantity" ' +
        'FROM productions pr LEFT JOIN products p ON pr."productId" = p.id ' +
        'GROUP BY p.code, p.name ORDER BY "totalQuantity" DESC LIMIT 10'
      );
      result.production = { monthlyProduction: monthlyProduction.rows, topProducts: topProducts.rows };
    }

    await client.end();
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Detailed Report API Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
