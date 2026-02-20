import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const sp = req.nextUrl.searchParams;
    const stockId = sp.get("stockId");
    const type = sp.get("type");
    const page = parseInt(sp.get("page") || "1");
    const pageSize = parseInt(sp.get("pageSize") || "50");
    const search = sp.get("search") || "";

    const conditions: string[] = [];
    const values: any[] = [];
    let pi = 1;

    if (stockId) {
      conditions.push('sm."stockId" = ' + '$' + pi);
      values.push(stockId);
      pi++;
    }
    if (type && type !== "ALL") {
      conditions.push('sm.type = ' + '$' + pi);
      values.push(type);
      pi++;
    }
    if (search) {
      conditions.push('(p.name ILIKE ' + '$' + pi + ' OR p.code ILIKE ' + '$' + pi + ')');
      values.push('%' + search + '%');
      pi++;
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const filterCount = values.length;

    values.push(pageSize, (page - 1) * pageSize);

    const query = 'SELECT sm.*, ' +
      'p.code as "productCode", p.name as "productName", p.unit as "productUnit", ' +
      'w.code as "warehouseCode", w.name as "warehouseName", ' +
      's.quantity as "currentQuantity" ' +
      'FROM stock_movements sm ' +
      'LEFT JOIN stocks s ON sm."stockId" = s.id ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'LEFT JOIN warehouses w ON s."warehouseId" = w.id ' +
      where + ' ' +
      'ORDER BY sm."createdAt" DESC ' +
      'LIMIT ' + '$' + (filterCount + 1) + ' OFFSET ' + '$' + (filterCount + 2);

    const result = await client.query(query, values);

    const countQuery = 'SELECT COUNT(*) as count FROM stock_movements sm ' +
      'LEFT JOIN stocks s ON sm."stockId" = s.id ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'LEFT JOIN warehouses w ON s."warehouseId" = w.id ' + where;
    const countResult = await client.query(countQuery, values.slice(0, filterCount));
    const totalCount = parseInt(countResult.rows[0].count);

    await client.end();
    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) }
    });
  } catch (error) {
    console.error('Movements API Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: 'Stok hareketleri alınamadı' }, { status: 500 });
  }
}
