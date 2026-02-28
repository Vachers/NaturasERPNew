import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET() {
  const client = await getDbClient()
  try {
    const result = await client.query(
      `SELECT w.*,
        (SELECT COUNT(*) FROM warehouse_sections ws WHERE ws."warehouseId" = w.id) as "sectionCount",
        (SELECT COALESCE(SUM(s.quantity), 0) FROM stocks s WHERE s."warehouseId" = w.id) as "totalStock"
       FROM warehouses w ORDER BY w.name ASC`
    )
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
    const { name, code, address, capacity, description } = body

    if (!name) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Depo adı zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `INSERT INTO warehouses (name, code, address, capacity, description, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [name, code || null, address || null, capacity || null, description || null]
    )
    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    console.error('Warehouse POST error:', error)
    await client.end()
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      details: error.stack 
    }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const { id, name, code, address, capacity, description } = body

    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: 'ID zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `UPDATE warehouses SET
        name = COALESCE($1, name),
        code = COALESCE($2, code),
        address = $3,
        capacity = $4,
        description = $5,
        "updatedAt" = NOW()
       WHERE id = $6 RETURNING *`,
      [name, code, address, capacity, description, id]
    )
    await client.end()
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Depo bulunamadı' }, { status: 404 })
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

    const stockCheck = await client.query(
      'SELECT COUNT(*) as count FROM stocks WHERE "warehouseId" = $1 AND quantity > 0', [id]
    )
    if (parseInt(stockCheck.rows[0].count) > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Stoku olan depo silinemez' }, { status: 400 })
    }

    await client.query('DELETE FROM warehouse_sections WHERE "warehouseId" = $1', [id])
    await client.query('DELETE FROM warehouses WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Depo silindi' })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
