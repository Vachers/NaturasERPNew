import { NextRequest, NextResponse } from 'next/server'
import { getTokenFromRequest, verifyToken } from '@/lib/auth'
import { getDbClient } from '@/lib/db-direct'

export async function POST(request: NextRequest) {
  try {
    // Invalidate session in DB
    const token = getTokenFromRequest(request)
    if (token) {
      const decoded = verifyToken(token)
      if (decoded) {
        try {
          const client = await getDbClient()
          await client.query(
            'DELETE FROM sessions WHERE "userId" = $1 AND token LIKE $2',
            [decoded.userId, token.substring(0, 50) + '%']
          )
          await client.end()
        } catch {}
      }
    }

    const response = NextResponse.json({ success: true, message: 'Çıkış başarılı' })
    response.cookies.set('pareto-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/'
    })
    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json({ success: false, error: 'Çıkış sırasında hata oluştu' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  return POST(request)
}
