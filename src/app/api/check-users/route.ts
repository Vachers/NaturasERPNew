import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  let client
  
  try {
    client = await getDbClient()
    
    // Get all users
    const result = await client.query(
      'SELECT id, email, name, role, department, "isActive" FROM users ORDER BY role'
    )

    await client.end()

    return NextResponse.json({
      success: true,
      count: result.rows.length,
      users: result.rows,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Check users failed:', error)
    
    if (client) {
      try {
        await client.end()
      } catch (e) {
        console.error('Error closing client:', e)
      }
    }
    
    return NextResponse.json({
      success: false,
      error: 'Failed to check users',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
