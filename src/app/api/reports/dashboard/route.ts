import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    // 1. Cari hesap istatistikleri
    const cariStats = await client.query(
      'SELECT ' +
      'COUNT(*) as "totalAccounts", ' +
      'COUNT(CASE WHEN "isActive" = true THEN 1 END) as "activeAccounts", ' +
      'COUNT(CASE WHEN type = \'MUSTERI\' THEN 1 END) as "customerCount", ' +
      'COUNT(CASE WHEN type = \'TEDARIKCI\' THEN 1 END) as "supplierCount" ' +
      'FROM cariler'
    );
    
    // Calculate balances from cari_movements
    const balanceStats = await client.query(
      'SELECT ' +
      'COALESCE(SUM(CASE WHEN balance > 0 THEN balance ELSE 0 END), 0) as "totalReceivable", ' +
      'COALESCE(SUM(CASE WHEN balance < 0 THEN ABS(balance) ELSE 0 END), 0) as "totalPayable", ' +
      'COALESCE(SUM(balance), 0) as "netBalance" ' +
      'FROM (' +
      '  SELECT c.id, ' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'ALACAK\') - ' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'BORC\') as balance ' +
      '  FROM cariler c' +
      ') as balances'
    );

    // 2. Stok istatistikleri
    const stockStats = await client.query(
      'SELECT ' +
      'COUNT(*) as "totalStockItems", ' +
      'COALESCE(SUM(s.quantity), 0) as "totalQuantity", ' +
      'COUNT(CASE WHEN s.quantity <= COALESCE(s."minLevel", 10) THEN 1 END) as "lowStockCount", ' +
      'COUNT(CASE WHEN s.quantity = 0 THEN 1 END) as "outOfStockCount" ' +
      'FROM stocks s LEFT JOIN products p ON s."productId" = p.id'
    );

    // 3. Sevkiyat istatistikleri
    const shipmentStats = await client.query(
      'SELECT ' +
      'COUNT(*) as "totalShipments", ' +
      'COUNT(CASE WHEN status = \'PLANNED\' THEN 1 END) as "plannedCount", ' +
      'COUNT(CASE WHEN status = \'IN_TRANSIT\' THEN 1 END) as "inTransitCount", ' +
      'COUNT(CASE WHEN status = \'DELIVERED\' THEN 1 END) as "deliveredCount", ' +
      'COUNT(CASE WHEN status = \'CANCELLED\' THEN 1 END) as "cancelledCount", ' +
      'COUNT(CASE WHEN type = \'GIDEN\' THEN 1 END) as "outgoingCount", ' +
      'COUNT(CASE WHEN type = \'GELEN\' THEN 1 END) as "incomingCount" ' +
      'FROM shipments'
    );

    // 4. Üretim istatistikleri
    const productionStats = await client.query(
      'SELECT ' +
      'COUNT(*) as "totalProductions", ' +
      'COUNT(CASE WHEN status = \'PLANNED\' THEN 1 END) as "plannedCount", ' +
      'COUNT(CASE WHEN status = \'IN_PROGRESS\' THEN 1 END) as "inProgressCount", ' +
      'COUNT(CASE WHEN status = \'COMPLETED\' THEN 1 END) as "completedCount", ' +
      'COALESCE(SUM(CASE WHEN status = \'COMPLETED\' THEN quantity ELSE 0 END), 0) as "totalProduced" ' +
      'FROM productions'
    );

    // 5. Son sevkiyatlar
    const recentShipments = await client.query(
      'SELECT sh.id, sh.code, sh.type, sh.status, sh.origin, sh.destination, ' +
      'sh."departureDate" as "departureDate", sh."arrivalDate" as "arrivalDate", sh.weight, sh.cost, ' +
      'c.name as "cariName" ' +
      'FROM shipments sh ' +
      'LEFT JOIN cariler c ON sh."cariId" = c.id ' +
      'ORDER BY sh."createdAt" DESC LIMIT 5'
    );

    // 6. Son stok hareketleri
    const recentMovements = await client.query(
      'SELECT sm.id, sm.type, sm.quantity, sm.description, sm."createdAt" as "createdAt", sm.reference, ' +
      'p.code as "productCode", p.name as "productName", ' +
      'w.name as "warehouseName" ' +
      'FROM stock_movements sm ' +
      'LEFT JOIN stocks s ON sm."stockId" = s.id ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'LEFT JOIN warehouses w ON s."warehouseId" = w.id ' +
      'ORDER BY sm."createdAt" DESC LIMIT 5'
    );

    // 7. Depo sayısı ve ürün sayısı
    const warehouseCount = await client.query('SELECT COUNT(*) as count FROM warehouses WHERE "isActive" = true');
    const productCount = await client.query('SELECT COUNT(*) as count FROM products WHERE "isActive" = true');

    // 8. Personel istatistikleri
    let personnelStats = { totalEmployees: 0, activeEmployees: 0, departmentCount: 0 };
    try {
      const empResult = await client.query(
        'SELECT COUNT(*) as total, COUNT(CASE WHEN "isActive" = true THEN 1 END) as active FROM employees'
      );
      const deptResult = await client.query('SELECT COUNT(*) as count FROM departments');
      personnelStats = {
        totalEmployees: parseInt(empResult.rows[0].total),
        activeEmployees: parseInt(empResult.rows[0].active),
        departmentCount: parseInt(deptResult.rows[0].count),
      };
    } catch { /* table may not exist */ }

    // 9. Aylık cari hareket trendi (son 6 ay)
    const movementTrend = await client.query(
      'SELECT ' +
      'TO_CHAR(date_trunc(\'month\', "createdAt"), \'YYYY-MM\') as month, ' +
      'COALESCE(SUM(CASE WHEN type = \'BORC\' THEN amount ELSE 0 END), 0) as "totalDebit", ' +
      'COALESCE(SUM(CASE WHEN type = \'ALACAK\' THEN amount ELSE 0 END), 0) as "totalCredit", ' +
      'COUNT(*) as "movementCount" ' +
      'FROM cari_movements ' +
      'WHERE "createdAt" >= NOW() - INTERVAL \'6 months\' ' +
      'GROUP BY date_trunc(\'month\', "createdAt") ' +
      'ORDER BY month ASC'
    );

    // 10. Stok kategorileri dağılımı
    const stockByCategory = await client.query(
      'SELECT COALESCE(p.category, \'Kategorisiz\') as category, ' +
      'COUNT(*) as count, ' +
      'COALESCE(SUM(s.quantity), 0) as "totalQuantity" ' +
      'FROM stocks s ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'GROUP BY p.category ORDER BY "totalQuantity" DESC LIMIT 10'
    );

    // 11. En çok hareket gören ürünler
    const topMovedProducts = await client.query(
      'SELECT p.code, p.name, COUNT(sm.id) as "movementCount", ' +
      'COALESCE(SUM(CASE WHEN sm.type = \'IN\' THEN sm.quantity ELSE 0 END), 0) as "totalIn", ' +
      'COALESCE(SUM(CASE WHEN sm.type = \'OUT\' THEN sm.quantity ELSE 0 END), 0) as "totalOut" ' +
      'FROM stock_movements sm ' +
      'LEFT JOIN stocks s ON sm."stockId" = s.id ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'GROUP BY p.code, p.name ORDER BY "movementCount" DESC LIMIT 5'
    );

    // 12. Cari tür dağılımı
    const cariByType = await client.query(
      'SELECT c.type, COUNT(*) as count, ' +
      'COALESCE(SUM(' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'ALACAK\') - ' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'BORC\')' +
      '), 0) as "totalBalance" ' +
      'FROM cariler c GROUP BY c.type ORDER BY count DESC'
    );

    await client.end();

    const cs = cariStats.rows[0];
    const bs = balanceStats.rows[0];
    const ss = stockStats.rows[0];
    const shs = shipmentStats.rows[0];
    const ps = productionStats.rows[0];

    return NextResponse.json({
      success: true,
      data: {
        cari: {
          totalAccounts: parseInt(cs.totalAccounts),
          activeAccounts: parseInt(cs.activeAccounts),
          customerCount: parseInt(cs.customerCount),
          supplierCount: parseInt(cs.supplierCount),
          totalReceivable: parseFloat(bs.totalReceivable),
          totalPayable: parseFloat(bs.totalPayable),
          netBalance: parseFloat(bs.netBalance),
          byType: cariByType.rows,
        },
        stock: {
          totalItems: parseInt(ss.totalStockItems),
          totalQuantity: parseFloat(ss.totalQuantity),
          lowStockCount: parseInt(ss.lowStockCount),
          outOfStockCount: parseInt(ss.outOfStockCount),
          totalValue: 0,
          warehouseCount: parseInt(warehouseCount.rows[0].count),
          productCount: parseInt(productCount.rows[0].count),
          byCategory: stockByCategory.rows,
          topMovedProducts: topMovedProducts.rows,
        },
        shipment: {
          total: parseInt(shs.totalShipments),
          planned: parseInt(shs.plannedCount),
          inTransit: parseInt(shs.inTransitCount),
          delivered: parseInt(shs.deliveredCount),
          cancelled: parseInt(shs.cancelledCount),
          outgoing: parseInt(shs.outgoingCount),
          incoming: parseInt(shs.incomingCount),
        },
        production: {
          total: parseInt(ps.totalProductions),
          planned: parseInt(ps.plannedCount),
          inProgress: parseInt(ps.inProgressCount),
          completed: parseInt(ps.completedCount),
          totalProduced: parseFloat(ps.totalProduced),
        },
        personnel: personnelStats,
        recentShipments: recentShipments.rows,
        recentMovements: recentMovements.rows,
        movementTrend: movementTrend.rows,
      }
    });
  } catch (error: any) {
    console.error('Dashboard Report API Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
