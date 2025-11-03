import { NextRequest, NextResponse } from 'next/server'
import { prisma, testDatabaseConnection, detailedConnectionTest } from '@/lib/prisma'

// 🧪 DATABASE CONNECTION TEST ENDPOINT
export async function GET(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    console.log('🧪 Starting database connection test...')
    
    // Basic connection test
    const basicTest = await testDatabaseConnection()
    
    if (!basicTest.success) {
      return NextResponse.json({
        success: false,
        error: 'Basic connection failed',
        details: basicTest.error,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime + 'ms'
      }, { status: 500 })
    }
    
    // Detailed connection test
    const detailedTest = await detailedConnectionTest()
    
    // Environment info
    const envInfo = {
      NODE_ENV: process.env.NODE_ENV,
      VERCEL: !!process.env.VERCEL,
      HAS_DATABASE_URL: !!process.env.DATABASE_URL,
      DATABASE_URL_PREFIX: process.env.DATABASE_URL ? process.env.DATABASE_URL.substring(0, 30) + '...' : 'NOT SET'
    }
    
    const response = {
      success: true,
      message: 'Database connection successful!',
      basicTest,
      detailedTest,
      environment: envInfo,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    }
    
    console.log('✅ Database test completed successfully:', response)
    
    return NextResponse.json(response)
    
  } catch (error) {
    console.error('❌ Database test failed:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Database test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    }, { status: 500 })
  }
}

// Also support POST for more detailed testing
export async function POST(request: NextRequest) {
  try {
    console.log('🧪 Running advanced database test...')
    
    // Try to run a more complex query
    const result = await prisma.$queryRaw`
      SELECT 
        current_database() as database_name,
        current_user as current_user,
        version() as postgresql_version,
        current_timestamp as server_time
    `
    
    return NextResponse.json({
      success: true,
      message: 'Advanced database test successful!',
      databaseInfo: result,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Advanced database test failed:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Advanced database test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}