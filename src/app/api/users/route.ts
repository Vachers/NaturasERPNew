import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "all";
    const status = searchParams.get("status") || "all";

    const conditions: string[] = [];
    const values: any[] = [];
    let pi = 1;

    if (search) {
      conditions.push('(u.username ILIKE $' + pi + ' OR u.email ILIKE $' + pi + ' OR u."firstName" ILIKE $' + pi + ' OR u."lastName" ILIKE $' + pi + ')');
      values.push('%' + search + '%'); pi++;
    }
    if (role !== "all") {
      conditions.push('u.role = $' + pi); values.push(role); pi++;
    }
    if (status !== "all") {
      if (status === "active") { conditions.push('u."isActive" = true'); }
      else if (status === "inactive") { conditions.push('u."isActive" = false'); }
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countRes = await client.query('SELECT COUNT(*) as count FROM users u ' + where, values);
    const total = parseInt(countRes.rows[0].count);

    const query = 'SELECT u.id, u.username, u.email, u."firstName", u."lastName", u.role, u."isActive", ' +
      'u."lastLogin", u."createdAt", u."updatedAt", u.phone, ' +
      '(SELECT COUNT(*) FROM sessions WHERE "userId" = u.id) as "sessionCount" ' +
      'FROM users u ' + where + ' ORDER BY u."createdAt" DESC LIMIT 100';
    const result = await client.query(query, values);

    await client.end();
    return NextResponse.json({ success: true, data: result.rows, total });
  } catch (error) {
    console.error("Users API Error:", error);
    await client.end();
    return NextResponse.json({ success: false, error: "Kullanici listesi alinamadi" }, { status: 500 });
  }
}
