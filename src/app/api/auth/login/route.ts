import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { generateToken, checkRateLimit } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  let client

  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const rateCheck = checkRateLimit(ip)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Çok fazla giriş denemesi. ' + Math.ceil(rateCheck.resetIn / 60000) + ' dakika sonra tekrar deneyin.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetIn / 1000)) } }
      )
    }

    const body = await request.json()
    const { email, password, rememberMe } = body

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email ve şifre gereklidir' }, { status: 400 })
    }

    // Email format validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'Geçerli bir email adresi giriniz' }, { status: 400 })
    }

    client = await getDbClient()

    // Find user
    const result = await client.query(
      'SELECT id, email, name, password, role, "isActive", avatar, department, "failedLoginAttempts", "lockedUntil" FROM users WHERE LOWER(email) = LOWER($1)',
      [email.trim()]
    )
    const user = result.rows[0]

    if (!user) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Email veya şifre hatalı' }, { status: 401 })
    }

    // Check account lock
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const remaining = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000)
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Hesabınız kilitlendi. ' + remaining + ' dakika sonra tekrar deneyin.' },
        { status: 423 }
      )
    }

    // Check active status
    if (!user.isActive) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Hesabınız devre dışı bırakılmış. Yönetici ile iletişime geçin.' }, { status: 403 })
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      // Increment failed attempts
      const attempts = (user.failedLoginAttempts || 0) + 1
      const lockUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null

      await client.query(
        'UPDATE users SET "failedLoginAttempts" = $1, "lockedUntil" = $2, "updatedAt" = NOW() WHERE id = $3',
        [attempts, lockUntil, user.id]
      )

      // Log failed attempt
      try {
        await client.query(
          'INSERT INTO sessions (id, "userId", token, "createdAt", "expiresAt") VALUES (gen_random_uuid()::text, $1, $2, NOW(), NOW())',
          [user.id, 'FAILED_LOGIN:' + ip]
        )
      } catch {}

      await client.end()

      if (attempts >= 5) {
        return NextResponse.json({ success: false, error: 'Çok fazla hatalı deneme. Hesabınız 15 dakika kilitlendi.' }, { status: 423 })
      }
      return NextResponse.json({ success: false, error: 'Email veya şifre hatalı' }, { status: 401 })
    }

    // Success - reset failed attempts
    const token = generateToken(
      { userId: user.id, email: user.email, role: user.role },
      rememberMe ? '30d' : '7d'
    )

    await client.query(
      'UPDATE users SET "failedLoginAttempts" = 0, "lockedUntil" = NULL, "lastLogin" = NOW(), "updatedAt" = NOW() WHERE id = $1',
      [user.id]
    )

    // Log successful session
    try {
      const expiresAt = new Date(Date.now() + (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000)
      await client.query(
        'INSERT INTO sessions (id, "userId", token, "createdAt", "expiresAt") VALUES (gen_random_uuid()::text, $1, $2, NOW(), $3)',
        [user.id, token.substring(0, 50) + '...', expiresAt]
      )
    } catch {}

    await client.end()

    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      department: user.department
    }

    const response = NextResponse.json({ success: true, user: userData, token })
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60
    response.cookies.set('pareto-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge,
      path: '/'
    })

    return response
  } catch (error) {
    console.error('Login error:', error)
    if (client) { try { await client.end() } catch {} }
    return NextResponse.json({ success: false, error: 'Giriş işlemi sırasında bir hata oluştu' }, { status: 500 })
  }
}
