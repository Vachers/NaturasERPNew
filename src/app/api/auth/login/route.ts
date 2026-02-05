import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'
const JWT_EXPIRES_IN = '7d' // Token expires in 7 days

export async function POST(request: NextRequest) {
  let client
  
  try {
    console.log('🔐 LOGIN ATTEMPT - Starting...')
    
    const body = await request.json()
    const { email, password, rememberMe } = body

    console.log('📧 Email:', email)

    // Validate input
    if (!email || !password) {
      console.log('❌ Validation failed: Missing email or password')
      return NextResponse.json(
        { success: false, error: 'Email ve şifre gereklidir' },
        { status: 400 }
      )
    }

    console.log('🔍 Connecting to database...')
    client = await getDbClient()
    console.log('✅ Connected to database')
    
    console.log('🔍 Searching for user...')
    // Find user by email using direct PostgreSQL
    const result = await client.query(
      'SELECT id, email, name, password, role, "isActive", avatar, department FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    )
    
    const user = result.rows[0]

    console.log('✅ User query completed. Found:', !!user)

    // Check if user exists
    if (!user) {
      console.log('❌ User not found')
      return NextResponse.json(
        { success: false, error: 'Email veya şifre hatalı' },
        { status: 401 }
      )
    }

    // Check if user is active
    if (!user.isActive) {
      console.log('❌ User is not active')
      return NextResponse.json(
        { success: false, error: 'Hesabınız devre dışı bırakılmış. Yönetici ile iletişime geçin.' },
        { status: 403 }
      )
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      console.log('❌ Invalid password')
      return NextResponse.json(
        { success: false, error: 'Email veya şifre hatalı' },
        { status: 401 }
      )
    }

    console.log('✅ Password verified')

    // Generate JWT token
    const tokenExpiry = rememberMe ? '30d' : JWT_EXPIRES_IN
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: tokenExpiry }
    )

    // Prepare user data (without password)
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      department: user.department
    }

    // Create response with cookie
    const response = NextResponse.json({
      success: true,
      user: userData,
      token
    })

    // Set HTTP-only cookie for security
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60 // 30 days or 7 days
    response.cookies.set('pareto-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge,
      path: '/'
    })

    // Update last login time
    await client.query(
      'UPDATE users SET "lastLogin" = NOW() WHERE id = $1',
      [user.id]
    )

    console.log('✅ Login successful')
    
    await client.end()

    return response
  } catch (error) {
    console.error('❌ LOGIN ERROR - Full details:')
    console.error('Error type:', error?.constructor?.name)
    console.error('Error message:', error instanceof Error ? error.message : String(error))
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    
    // Close client if it was opened
    if (client) {
      try {
        await client.end()
      } catch (e) {
        console.error('Error closing client:', e)
      }
    }
    
    // Check if it's a Prisma error
    if (error && typeof error === 'object' && 'code' in error) {
      console.error('Prisma error code:', (error as any).code)
      console.error('Prisma error meta:', (error as any).meta)
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Giriş işlemi sırasında bir hata oluştu',
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
      },
      { status: 500 }
    )
  }
}
