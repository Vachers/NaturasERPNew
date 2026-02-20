import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import bcrypt from "bcryptjs"

// GET /api/users/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = await getDbClient()
  try {
    const result = await client.query(
      'SELECT id, email, name, role::text as role, "isActive", "lastLogin", "createdAt", "updatedAt", phone, department, avatar, "failedLoginAttempts", "lockedUntil" FROM users WHERE id = $1',
      [id]
    )
    if (result.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Kullanıcı bulunamadı" }, { status: 404 })
    }

    // Get session count
    const sessions = await client.query('SELECT COUNT(*) as count FROM sessions WHERE "userId" = $1', [id])

    await client.end()
    return NextResponse.json({
      success: true,
      data: { ...result.rows[0], sessionCount: parseInt(sessions.rows[0].count) }
    })
  } catch (error) {
    console.error("User GET Error:", error)
    try { await client.end() } catch {}
    return NextResponse.json({ success: false, error: "Kullanıcı bilgileri alınamadı" }, { status: 500 })
  }
}

// PUT /api/users/[id] - Update user
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = await getDbClient()
  try {
    const body = await req.json()
    const { name, email, role, department, phone, isActive, password } = body

    const sets: string[] = ['"updatedAt" = NOW()']
    const values: any[] = []
    let pi = 1

    if (name !== undefined) { sets.push('"name" = $' + pi); values.push(name.trim()); pi++ }
    if (email !== undefined) {
      // Check duplicate
      const dup = await client.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id != $2', [email.trim(), id])
      if (dup.rows.length > 0) {
        await client.end()
        return NextResponse.json({ success: false, error: "Bu email zaten kullanılıyor" }, { status: 400 })
      }
      sets.push('"email" = $' + pi); values.push(email.trim()); pi++
    }
    if (role !== undefined) { sets.push('"role" = $' + pi); values.push(role); pi++ }
    if (department !== undefined) { sets.push('"department" = $' + pi); values.push(department); pi++ }
    if (phone !== undefined) { sets.push('"phone" = $' + pi); values.push(phone); pi++ }
    if (isActive !== undefined) { sets.push('"isActive" = $' + pi); values.push(isActive); pi++ }
    if (password) {
      const hashed = await bcrypt.hash(password, 12)
      sets.push('"password" = $' + pi); values.push(hashed); pi++
      sets.push('"lastPasswordChange" = NOW()')
    }

    values.push(id)
    const result = await client.query(
      'UPDATE users SET ' + sets.join(', ') + ' WHERE id = $' + pi +
      ' RETURNING id, email, name, role::text as role, "isActive", department, phone, "lastLogin", "createdAt", "updatedAt"',
      values
    )

    if (result.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Kullanıcı bulunamadı" }, { status: 404 })
    }

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: "Kullanıcı güncellendi" })
  } catch (error) {
    console.error("User PUT Error:", error)
    try { await client.end() } catch {}
    return NextResponse.json({ success: false, error: "Kullanıcı güncellenirken hata oluştu" }, { status: 500 })
  }
}

// DELETE /api/users/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = await getDbClient()
  try {
    // Don't allow deleting the last admin
    const adminCount = await client.query("SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN' AND \"isActive\" = true")
    const user = await client.query('SELECT role::text as role FROM users WHERE id = $1', [id])

    if (user.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Kullanıcı bulunamadı" }, { status: 404 })
    }

    if (user.rows[0].role === 'ADMIN' && parseInt(adminCount.rows[0].count) <= 1) {
      await client.end()
      return NextResponse.json({ success: false, error: "Son yönetici silinemez" }, { status: 400 })
    }

    // Soft delete - deactivate
    await client.query('UPDATE users SET "isActive" = false, "updatedAt" = NOW() WHERE id = $1', [id])
    // Clean sessions
    await client.query('DELETE FROM sessions WHERE "userId" = $1', [id])

    await client.end()
    return NextResponse.json({ success: true, message: "Kullanıcı devre dışı bırakıldı" })
  } catch (error) {
    console.error("User DELETE Error:", error)
    try { await client.end() } catch {}
    return NextResponse.json({ success: false, error: "Kullanıcı silinirken hata oluştu" }, { status: 500 })
  }
}
