import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

// Database connection diagnostic - using direct pg
export async function GET(request: NextRequest) {
  const startTime = Date.now()
  const client = await getDbClient()
  try {
    const result = await client.query('SELECT version() as postgresql_version, current_database() as database_name, NOW() as server_time')
    await client.end()
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      result: result.rows[0],
      environment: { NODE_ENV: process.env.NODE_ENV, VERCEL: !!process.env.VERCEL },
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime + 'ms'
    })
  } catch (error) {
    await client.end()
    return NextResponse.json({
      success: false, error: 'Connection diagnostic failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      duration: Date.now() - startTime + 'ms'
    }, { status: 500 })
  }
}
