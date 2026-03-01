import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20')
    const page = parseInt(searchParams.get('page') || '1')
    const search = searchParams.get('search') || ''
    
    // Build query
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (search) {
      conditions.push(`(name ILIKE $${paramIndex} OR code ILIKE $${paramIndex})`)
      values.push(`%${search}%`)
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    // Get warehouses
    const query = `
      SELECT * FROM warehouses
      ${whereClause}
      ORDER BY name ASC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * limit)
    
    const result = await client.query(query, values)
    
    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM warehouses ${whereClause}`
    const countValues = search ? [values[0]] : []
    const countResult = await client.query(countQuery, countValues)
    const total = parseInt(countResult.rows[0].count)
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching warehouses:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to fetch warehouses' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.name || !body.code) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Name and code are required' },
        { status: 400 }
      )
    }
    
    // Check if code already exists
    const existingResult = await client.query(
      'SELECT id FROM warehouses WHERE code = $1',
      [body.code]
    )
    
    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Warehouse with this code already exists' },
        { status: 400 }
      )
    }
    
    // Create warehouse
    const result = await client.query(
      `INSERT INTO warehouses (
        code, name, location, capacity, "isActive", "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING *`,
      [
        body.code,
        body.name,
        body.location || null,
        body.capacity ? parseFloat(body.capacity) : null,
        body.isActive !== false
      ]
    )
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: result.rows[0]
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating warehouse:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to create warehouse' },
      { status: 500 }
    )
  }
}
