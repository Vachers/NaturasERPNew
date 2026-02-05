import { NextRequest, NextResponse } from 'next/server'
import { Client } from 'pg'

// Direct PostgreSQL connection test - bypassing Prisma completely
export async function GET(request: NextRequest) {
  const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
  
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })

  try {
    console.log('🔗 Connecting directly to PostgreSQL...')
    await client.connect()
    console.log('✅ Connected!')

    // Test query
    const result = await client.query('SELECT current_database(), current_user, version()')
    console.log('✅ Query successful')

    // Check users table
    const usersCount = await client.query('SELECT COUNT(*) FROM users')
    console.log(`✅ Found ${usersCount.rows[0].count} users`)

    await client.end()

    return NextResponse.json({
      success: true,
      message: 'Direct PostgreSQL connection successful!',
      database: result.rows[0],
      usersCount: usersCount.rows[0].count,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Direct connection failed:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Direct PostgreSQL connection failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
