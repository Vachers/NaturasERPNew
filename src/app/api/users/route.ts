import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import bcrypt from "bcryptjs"

// GET /api/users - List users
export async function GET(req: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = req.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const role = searchParams.get("role") || "all"
    const status = searchParams.get("status") || "all"

    const conditions: string[] = []
    const values: any[] = []
    let pi = 1

    if (search) {
      conditions.push('(u.name ILIKE $' + pi + ' OR u.email ILIKE $' + pi + ')')
      values.push('%' + search + '%')
      pi++
    }
    if (role !== "all") {
      conditions.push('u.role::text = $' + pi)
      values.push(role)
      pi++
    }
    if (status !== "all") {
      if (status === "active") conditions.push('u."isActive" = true')
      else if (status === "inactive") conditions.push('u."isActive" = false')
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''

    const countRes = await client.query('SELECT COUNT(*) as count FROM users u ' + where, values)
    const total = parseInt(countRes.rows[0].count)

    const query = 'SELECT u.id, u.email, u.name, u.role::text as role, u."isActive", ' +
      'u."lastLogin", u."createdAt", u."updatedAt", u.phone, u.department, u.avatar, ' +
      'u."failedLoginAttempts", u."lockedUntil", ' +
      '(SELECT COUNT(*) FROM sessions WHERE "userId" = u.id) as "sessionCount" ' +
      'FROM users u ' + where + ' ORDER BY u."createdAt" DESC LIMIT 100'
    const result = await client.query(query, values)

    // Role stats
    const statsRes = await client.query(
      'SELECT role::text as role, COUNT(*) as count, ' +
      'COUNT(*) FILTER (WHERE "isActive" = true) as active ' +
      'FROM users GROUP BY role'
    )

    await client.end()
    return NextResponse.json({
      success: true,
      data: result.rows,
      total,
      roleStats: statsRes.rows
    })
  } catch (error) {
    console.error("Users API Error:", error)
    try { await client.end() } catch {}
    return NextResponse.json({ success: false, error: "Kullanıcı listesi alınamadı" }, { status: 500 })
  }
}

// POST /api/users - Create user
export async function POST(req: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await req.json()
    const { email, name, password, role, department, phone } = body

    if (!email || !name || !password) {
      await client.end()
      return NextResponse.json({ success: false, error: "Email, ad ve şifre zorunludur" }, { status: 400 })
    }

    // Check duplicate email
    const existing = await client.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email.trim()])
    if (existing.rows.length > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Bu email adresi zaten kullanılıyor" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    const result = await client.query(
      'INSERT INTO users (id, email, name, password, role, department, phone, "isActive", "createdAt", "updatedAt") ' +
      'VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, true, NOW(), NOW()) RETURNING id, email, name, role::text as role, department, phone, "isActive", "createdAt"',
      [email.trim(), name.trim(), hashedPassword, role || 'USER', department || null, phone || null]
    )

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: "Kullanıcı başarıyla oluşturuldu" }, { status: 201 })
  } catch (error) {
    console.error("User Create Error:", error)
    try { await client.end() } catch {}
    return NextResponse.json({ success: false, error: "Kullanıcı oluşturulurken hata oluştu" }, { status: 500 })
  }
}
