import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  let client
  
  try {
    const body = await request.json()
    const { email, password } = body

    client = await getDbClient()
    
    // Find user
    const result = await client.query(
      'SELECT id, email, name, password, role, "isActive" FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    )
    
    const user = result.rows[0]
    
    await client.end()

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'User not found',
        email: email,
        timestamp: new Date().toISOString()
      })
    }

    // Test password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    return NextResponse.json({
      success: true,
      userFound: true,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      passwordHash: user.password.substring(0, 20) + '...',
      passwordValid: isPasswordValid,
      providedPassword: password,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    if (client) {
      try {
        await client.end()
      } catch (e) {}
    }
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
