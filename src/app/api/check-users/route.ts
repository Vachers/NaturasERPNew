import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  try {
    // Get all users
    const result = await pool.query(
      'SELECT id, email, name, role, department, "isActive" FROM users ORDER BY role'
    )

    return NextResponse.json({
      success: true,
      count: result.rows.length,
      users: result.rows,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Check users failed:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Failed to check users',
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
