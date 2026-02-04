import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// This endpoint should be protected in production
// Only run once to seed the database
export async function POST(request: NextRequest) {
  try {
    // DEBUG: Log all database-related environment variables
    console.log('🔍 SEED ENDPOINT - Environment Variables Check:')
    console.log('DATABASE_URL:', process.env.DATABASE_URL?.substring(0, 30) + '...')
    console.log('POSTGRES_URL:', process.env.POSTGRES_URL?.substring(0, 30) + '...')
    console.log('POSTGRES_PRISMA_URL:', process.env.POSTGRES_PRISMA_URL?.substring(0, 30) + '...')
    console.log('DATABASE_URL_UNPOOLED:', process.env.DATABASE_URL_UNPOOLED?.substring(0, 30) + '...')
    console.log('All DB env vars:', Object.keys(process.env).filter(k => k.includes('DATABASE') || k.includes('POSTGRES')))
    
    // Check if users already exist
    const existingUsers = await prisma.user.count()
    
    if (existingUsers > 0) {
      return NextResponse.json({
        success: false,
        message: 'Database already seeded. Users exist.',
        count: existingUsers
      }, { status: 400 })
    }

    console.log('🌱 Starting database seed...')

    // Hash the demo password (123456)
    const hashedPassword = await bcrypt.hash('123456', 10)

    // Create demo users
    const demoUsers = [
      {
        email: 'admin@pareto.com',
        name: 'Sistem Yöneticisi',
        password: hashedPassword,
        role: 'ADMIN' as const,
        department: 'Bilgi İşlem',
        isActive: true
      },
      {
        email: 'mudur@pareto.com',
        name: 'Ahmet Yılmaz',
        password: hashedPassword,
        role: 'MANAGER' as const,
        department: 'Üretim',
        isActive: true
      },
      {
        email: 'kullanici@pareto.com',
        name: 'Fatma Demir',
        password: hashedPassword,
        role: 'USER' as const,
        department: 'Kalite Kontrol',
        isActive: true
      }
    ]

    const createdUsers: Array<{
      id: string
      email: string
      name: string | null
      role: string
    }> = []
    
    for (const user of demoUsers) {
      const created = await prisma.user.create({
        data: user,
        select: {
          id: true,
          email: true,
          name: true,
          role: true
        }
      })
      createdUsers.push(created)
    }

    console.log('✅ Database seeded successfully')

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      users: createdUsers
    })

  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to seed database',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
