import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const search = req.nextUrl.searchParams.get("search") || "";
    const status = req.nextUrl.searchParams.get("status") || "all";
    const category = req.nextUrl.searchParams.get("category") || "all";

    const conditions: string[] = [];
    const values: any[] = [];
    let pi = 1;

    if (search) {
      conditions.push('(title ILIKE $' + pi + ' OR description ILIKE $' + pi + ')');
      values.push('%' + search + '%'); pi++;
    }
    if (status !== "all") {
      conditions.push('status = $' + pi); values.push(status); pi++;
    }
    if (category !== "all") {
      conditions.push('category = $' + pi); values.push(category); pi++;
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countRes = await client.query('SELECT COUNT(*) as count FROM arge_projects ' + where, values);
    const total = parseInt(countRes.rows[0].count);

    const query = 'SELECT * FROM arge_projects ' + where + ' ORDER BY "createdAt" DESC LIMIT 100';
    const result = await client.query(query, values);

    const statsQuery = 'SELECT COUNT(*) as total, ' +
      "COUNT(*) FILTER (WHERE status = 'active') as active, " +
      "COUNT(*) FILTER (WHERE status = 'completed') as completed, " +
      "COUNT(*) FILTER (WHERE status = 'planning') as planning, " +
      "COUNT(*) FILTER (WHERE status = 'testing') as testing, " +
      'COALESCE(SUM(budget), 0) as "totalBudget", ' +
      'COALESCE(SUM(spent), 0) as "totalSpent" ' +
      'FROM arge_projects';
    const statsRes = await client.query(statsQuery);
    const stats = statsRes.rows[0];

    await client.end();
    return NextResponse.json({ success: true, data: result.rows, total, stats });
  } catch (error) {
    console.error("Ar-Ge API Error:", error);
    await client.end();
    return NextResponse.json({ success: false, error: "Ar-Ge projeleri alinamadi" }, { status: 500 });
  }
}
