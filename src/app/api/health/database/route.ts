import { NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET() {
  const client = await getDbClient()
  
  try {
    const result = await client.query('SELECT NOW() as time, version() as version')
    await client.end()
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      data: result.rows[0],
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    await client.end()
    
    return NextResponse.json({
      success: false,
      error: 'Database connection failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
