import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import bcrypt from 'bcryptjs'

// This endpoint should be protected in production
// Only run once to seed the database
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    console.log('🌱 Starting database seed...')
    
    // Check if users already exist
    const existingUsersResult = await client.query('SELECT COUNT(*) as count FROM users')
    const existingUsers = parseInt(existingUsersResult.rows[0].count)
    
    if (existingUsers > 0) {
      await client.end()
      return NextResponse.json({
        success: false,
        message: 'Database already seeded. Users exist.',
        count: existingUsers
      }, { status: 400 })
    }

    // Hash the demo password (123456)
    const hashedPassword = await bcrypt.hash('123456', 10)

    // Create demo users
    const demoUsers = [
      {
        email: 'admin@pareto.com',
        name: 'Sistem Yöneticisi',
        role: 'ADMIN',
        department: 'Bilgi İşlem'
      },
      {
        email: 'mudur@pareto.com',
        name: 'Ahmet Yılmaz',
        role: 'MANAGER',
        department: 'Üretim'
      },
      {
        email: 'user@pareto.com',
        name: 'Mehmet Demir',
        role: 'USER',
        department: 'Satış'
      }
    ]

    await client.query('BEGIN')

    try {
      for (const user of demoUsers) {
        await client.query(
          `INSERT INTO users (email, name, password, role, department, "isActive", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())`,
          [user.email, user.name, hashedPassword, user.role, user.department]
        )
      }

      await client.query('COMMIT')
      await client.end()

      console.log('✅ Database seeded successfully')

      return NextResponse.json({
        success: true,
        message: 'Database seeded successfully',
        users: demoUsers.map(u => ({ email: u.email, name: u.name, role: u.role })),
        note: 'Default password for all users: 123456'
      })
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error) {
    console.error('❌ Seed error:', error)
    await client.end()
    
    return NextResponse.json({
      success: false,
      error: 'Database seeding failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
