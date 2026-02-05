import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

interface TokenPayload {
  userId: string
  email: string
  role: string
}

export async function GET(request: NextRequest) {
  let client
  
  try {
    // Get token from cookie or header
    const token = request.cookies.get('pareto-token')?.value ||
                  request.headers.get('Authorization')?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Kimlik doğrulama gerekli' },
        { status: 401 }
      )
    }

    // Verify token
    let decoded: TokenPayload
    try {
      decoded = jwt.verify(token, JWT_SECRET) as TokenPayload
    } catch (err) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veya süresi dolmuş token' },
        { status: 401 }
      )
    }

    // Get user from database using direct PostgreSQL
    client = await getDbClient()
    
    const result = await client.query(
      'SELECT id, email, name, role, avatar, department, "isActive", "lastLogin" FROM users WHERE id = $1 AND "isActive" = true',
      [decoded.userId]
    )
    
    const user = result.rows[0]
    
    await client.end()

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Kullanıcı bulunamadı' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      user
    })
  } catch (error) {
    console.error('Get current user error:', error)
    
    if (client) {
      try {
        await client.end()
      } catch (e) {}
    }
    
    return NextResponse.json(
      { success: false, error: 'Kullanıcı bilgileri alınırken bir hata oluştu' },
      { status: 500 }
    )
  }
}
