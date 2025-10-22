import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Simple mock authentication
    const validUsers = [
      {
        id: '1',
        email: 'ornek@pareto.com',
        password: '123456',
        name: 'Örnek Kullanıcı',
        role: 'admin'
      },
      {
        id: '2', 
        email: 'admin@pareto.com',
        password: '123456',
        name: 'Admin Kullanıcı',
        role: 'admin'
      },
      {
        id: '3',
        email: 'test@pareto.com', 
        password: 'test123',
        name: 'Test Kullanıcısı',
        role: 'user'
      }
    ]

    // Find user
    const user = validUsers.find(u => u.email === email && u.password === password)
    
    if (!user) {
      return NextResponse.json(
        { error: 'E-posta veya şifre hatalı. Demo bilgileri: ornek@pareto.com / 123456 veya admin@pareto.com / 123456' },
        { status: 401 }
      )
    }

    // Generate mock token
    const token = `mock-token-${user.id}-${Date.now()}`

    // Return user data and token
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }

    return NextResponse.json({
      success: true,
      user: userData,
      token: token,
      message: 'Giriş başarılı!'
    })

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Sunucu hatası oluştu' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { message: 'Login endpoint - POST ile kullanın' },
    { status: 405 }
  )
}