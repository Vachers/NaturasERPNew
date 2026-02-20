import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

export async function GET(req: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = req.nextUrl.searchParams
    const type = searchParams.get("type") || "all"
    const userId = searchParams.get("userId") || ""

    // Sessions with user info
    let sessionWhere = ''
    const sessionValues: any[] = []
    let pi = 1

    if (userId) {
      sessionWhere = ' WHERE s."userId" = $' + pi
      sessionValues.push(userId)
      pi++
    }

    const sessionsQuery = 'SELECT s.id, s."userId", s."createdAt", s."expiresAt", s.token, ' +
      'u.email, u.name, u.role::text as role, u.department ' +
      'FROM sessions s LEFT JOIN users u ON s."userId" = u.id' +
      sessionWhere + ' ORDER BY s."createdAt" DESC LIMIT 200'
    const sessionsResult = await client.query(sessionsQuery, sessionValues)

    // Separate successful logins and failed attempts
    const sessions = sessionsResult.rows.map(s => ({
      ...s,
      type: (s.token || '').startsWith('FAILED_LOGIN:') ? 'failed' : 'success',
      ip: (s.token || '').startsWith('FAILED_LOGIN:') ? (s.token || '').replace('FAILED_LOGIN:', '') : null
    }))

    // Stats
    const statsQuery = 'SELECT ' +
      '(SELECT COUNT(*) FROM sessions) as "totalSessions", ' +
      '(SELECT COUNT(*) FROM sessions WHERE token NOT LIKE \'FAILED_LOGIN:%\') as "successfulLogins", ' +
      '(SELECT COUNT(*) FROM sessions WHERE token LIKE \'FAILED_LOGIN:%\') as "failedLogins", ' +
      '(SELECT COUNT(DISTINCT "userId") FROM sessions) as "uniqueUsers", ' +
      '(SELECT COUNT(*) FROM sessions WHERE "createdAt" >= CURRENT_DATE) as "todaySessions", ' +
      '(SELECT COUNT(*) FROM users WHERE "isActive" = true) as "activeUsers", ' +
      '(SELECT COUNT(*) FROM users WHERE "lockedUntil" > NOW()) as "lockedUsers"'
    const statsResult = await client.query(statsQuery)

    await client.end()
    return NextResponse.json({
      success: true,
      sessions,
      stats: statsResult.rows[0],
      total: sessions.length
    })
  } catch (error) {
    console.error("User Logs API Error:", error)
    try { await client.end() } catch {}
    return NextResponse.json({ success: false, error: "Log verileri alınamadı" }, { status: 500 })
  }
}
