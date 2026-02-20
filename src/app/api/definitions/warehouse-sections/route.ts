import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const warehouseId = request.nextUrl.searchParams.get('warehouseId')
    
    let query = `SELECT ws.*, 
      json_build_object('id', w.id, 'name', w.name, 'code', w.code) as warehouse
      FROM warehouse_sections ws
      LEFT JOIN warehouses w ON ws."warehouseId" = w.id`
    const values: any[] = []

    if (warehouseId) {
      query += ' WHERE ws."warehouseId" = $1'
      values.push(warehouseId)
    }
    query += ' ORDER BY ws.name ASC'

    const result = await client.query(query, values)
    await client.end()
    return NextResponse.json({ success: true, data: result.rows })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const { name, code, warehouseId, description, capacity } = body

    if (!name || !warehouseId) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Bölüm adı ve depo zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `INSERT INTO warehouse_sections (name, code, "warehouseId", description, capacity, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [name, code || null, warehouseId, description || null, capacity || null]
    )
    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const { id, name, code, warehouseId, description, capacity, isActive } = body

    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: 'ID zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `UPDATE warehouse_sections SET
        name = COALESCE($1, name),
        code = COALESCE($2, code),
        "warehouseId" = COALESCE($3, "warehouseId"),
        description = $4,
        capacity = $5,
        "isActive" = COALESCE($6, "isActive"),
        "updatedAt" = NOW()
       WHERE id = $7 RETURNING *`,
      [name, code, warehouseId, description, capacity, isActive, id]
    )
    await client.end()
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Bölüm bulunamadı' }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const id = request.nextUrl.searchParams.get('id')
    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: 'ID zorunludur' }, { status: 400 })
    }
    await client.query('DELETE FROM warehouse_sections WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Bölüm silindi' })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
