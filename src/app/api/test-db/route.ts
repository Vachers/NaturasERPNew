import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

// 🧪 DATABASE CONNECTION TEST ENDPOINT
export async function GET(request: NextRequest) {
  const startTime = Date.now()
  const client = await getDbClient()
  
  try {
    console.log('🧪 Starting database connection test...')
    
    // Test simple query
    const result = await client.query('SELECT 1 as test')
    console.log('✅ Database query successful')
    
    // Environment info
    const envInfo = {
      NODE_ENV: process.env.NODE_ENV,
      VERCEL: !!process.env.VERCEL,
      HAS_DATABASE_URL: !!process.env.DATABASE_URL
    }
    
    await client.end()
    
    const response = {
      success: true,
      message: 'Database connection successful!',
      queryResult: result.rows,
      environment: envInfo,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    }
    
    console.log('✅ Database test completed successfully')
    
    return NextResponse.json(response)
    
  } catch (error) {
    console.error('❌ Database test failed:', error)
    await client.end()
    
    return NextResponse.json({
      success: false,
      error: 'Database test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    }, { status: 500 })
  }
}

// Also support POST for more detailed testing
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    console.log('🧪 Running advanced database test...')
    
    // Try to run a more complex query
    const result = await client.query(`
      SELECT 
        current_database() as database_name,
        current_user as current_user,
        version() as postgresql_version,
        current_timestamp as server_time
    `)
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      message: 'Advanced database test successful!',
      databaseInfo: result.rows,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Advanced database test failed:', error)
    await client.end()
    
    return NextResponse.json({
      success: false,
      error: 'Advanced database test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
