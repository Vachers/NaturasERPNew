import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    // sessions tablosundan aktivite logları çek
    const query = `
      SELECT s.id, s."userId", s."createdAt", s."expiresAt", s.token,
             u.username, u.email, u."firstName", u."lastName", u.role
      FROM sessions s
      LEFT JOIN users u ON s."userId" = u.id
      ORDER BY s."createdAt" DESC
      LIMIT 200
    `;
    const result = await client.query(query);

    // Ayrıca account_activities tablosundan da çek
    let activities: any[] = [];
    try {
      const actQuery = `
        SELECT aa.id, aa."accountId", aa."activityType" as action, aa.description,
               aa."performedBy", aa."createdAt", aa.details
        FROM account_activities aa
        ORDER BY aa."createdAt" DESC
        LIMIT 200
      `;
      const actResult = await client.query(actQuery);
      activities = actResult.rows;
    } catch { /* table might not exist */ }

    await client.end();
    return NextResponse.json({
      success: true,
      sessions: result.rows,
      activities,
      total: result.rows.length + activities.length
    });
  } catch (error) {
    console.error("User Logs API Error:", error);
    await client.end();
    return NextResponse.json({ success: false, error: "Log verileri alınamadı" }, { status: 500 });
  }
}
