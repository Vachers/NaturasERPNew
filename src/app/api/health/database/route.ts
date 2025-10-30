import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Database connection test
    await prisma.$connect()
    
    // Simple query test
    const userCount = await prisma.user.count()
    
    // Environment info (safe for production)
    const envInfo = {
      nodeEnv: process.env.NODE_ENV,
      hasPostgresUrl: !!process.env.POSTGRES_URL,
      hasDatabaseUrl: !!process.env.DATABASE_URL,
      hasPostgresPrismaUrl: !!process.env.POSTGRES_PRISMA_URL,
      hasPostgresUrlNonPooling: !!process.env.POSTGRES_URL_NON_POOLING,
      timestamp: new Date().toISOString()
    }
    
    return NextResponse.json({
      status: 'healthy',
      database: 'connected',
      userCount,
      environment: envInfo
    })
    
  } catch (error: any) {
    console.error('❌ Database health check failed:', error)
    
    return NextResponse.json({
      status: 'error',
      database: 'disconnected',
      error: error.message,
      code: error.code,
      environment: {
        nodeEnv: process.env.NODE_ENV,
        hasPostgresUrl: !!process.env.POSTGRES_URL,
        hasDatabaseUrl: !!process.env.DATABASE_URL,
        hasPostgresPrismaUrl: !!process.env.POSTGRES_PRISMA_URL,
        hasPostgresUrlNonPooling: !!process.env.POSTGRES_URL_NON_POOLING
      }
    }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}