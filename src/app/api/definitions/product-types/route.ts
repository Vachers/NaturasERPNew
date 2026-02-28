import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET() {
  const client = await getDbClient()
  try {
    const result = await client.query(
      'SELECT * FROM product_types ORDER BY name ASC'
    )
    await client.end()
    return NextResponse.json({ success: true, data: result.rows })
  } catch (error: any) {
    console.error('Product types GET error:', error)
    await client.end()
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      details: error.stack 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const { name, code, description } = body

    if (!name) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Tip adı zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `INSERT INTO product_types (name, code, description, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, true, NOW(), NOW()) RETURNING *`,
      [name, code || null, description || null]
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
    const { id, name, code, description, isActive } = body

    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: 'ID zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `UPDATE product_types SET
        name = COALESCE($1, name),
        code = COALESCE($2, code),
        description = $3,
        "isActive" = COALESCE($4, "isActive"),
        "updatedAt" = NOW()
       WHERE id = $5 RETURNING *`,
      [name, code, description, isActive, id]
    )
    await client.end()
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Tip bulunamadı' }, { status: 404 })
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
    await client.query('DELETE FROM product_types WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Tip silindi' })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
