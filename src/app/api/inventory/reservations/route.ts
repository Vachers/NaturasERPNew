import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status");
    const page = parseInt(sp.get("page") || "1");
    const pageSize = parseInt(sp.get("pageSize") || "50");
    const search = sp.get("search") || "";

    const conditions: string[] = [];
    const values: any[] = [];
    let pi = 1;

    if (status && status !== "ALL") {
      conditions.push('sr.status = ' + '$' + pi);
      values.push(status);
      pi++;
    }
    if (search) {
      conditions.push('(p.name ILIKE ' + '$' + pi + ' OR p.code ILIKE ' + '$' + pi + ' OR sh.code ILIKE ' + '$' + pi + ')');
      values.push('%' + search + '%');
      pi++;
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const filterCount = values.length;
    values.push(pageSize, (page - 1) * pageSize);

    const query = 'SELECT sr.*, ' +
      'p.code as "productCode", p.name as "productName", p.unit as "productUnit", ' +
      'w.code as "warehouseCode", w.name as "warehouseName", ' +
      'sh.code as "shipmentCode", c.name as "cariName" ' +
      'FROM stock_reservations sr ' +
      'LEFT JOIN products p ON sr."productId" = p.id ' +
      'LEFT JOIN warehouses w ON sr."warehouseId" = w.id ' +
      'LEFT JOIN shipments sh ON sr."shipmentId" = sh.id ' +
      'LEFT JOIN cariler c ON sh."cariId" = c.id ' +
      where + ' ' +
      'ORDER BY sr."reservedAt" DESC ' +
      'LIMIT ' + '$' + (filterCount + 1) + ' OFFSET ' + '$' + (filterCount + 2);

    const result = await client.query(query, values);

    const countQuery = 'SELECT COUNT(*) as count FROM stock_reservations sr ' +
      'LEFT JOIN products p ON sr."productId" = p.id ' +
      'LEFT JOIN warehouses w ON sr."warehouseId" = w.id ' +
      'LEFT JOIN shipments sh ON sr."shipmentId" = sh.id ' +
      'LEFT JOIN cariler c ON sh."cariId" = c.id ' + where;
    const countResult = await client.query(countQuery, values.slice(0, filterCount));
    const totalCount = parseInt(countResult.rows[0].count);

    await client.end();
    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) }
    });
  } catch (error) {
    console.error('Reservations API Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: 'Rezervasyonlar alınamadı' }, { status: 500 });
  }
}
