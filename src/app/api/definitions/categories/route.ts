import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET() {
  const client = await getDbClient()
  try {
    const result = await client.query(
      'SELECT * FROM product_categories ORDER BY "sortOrder" ASC, name ASC'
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
    const { name, code, description, parentId, sortOrder } = body

    if (!name) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Kategori adı zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `INSERT INTO product_categories (name, code, description, "parentId", "sortOrder", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [name, code || null, description || null, parentId || null, sortOrder || 0]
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
    const { id, name, code, description, parentId, sortOrder, isActive } = body

    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: 'ID zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `UPDATE product_categories SET
        name = COALESCE($1, name),
        code = COALESCE($2, code),
        description = $3,
        "parentId" = $4,
        "sortOrder" = COALESCE($5, "sortOrder"),
        "isActive" = COALESCE($6, "isActive"),
        "updatedAt" = NOW()
       WHERE id = $7 RETURNING *`,
      [name, code, description, parentId || null, sortOrder, isActive, id]
    )
    await client.end()
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Kategori bulunamadı' }, { status: 404 })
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

    // Check for children
    const childCheck = await client.query(
      'SELECT COUNT(*) as count FROM product_categories WHERE "parentId" = $1', [id]
    )
    if (parseInt(childCheck.rows[0].count) > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Alt kategorileri olan kategori silinemez' }, { status: 400 })
    }

    await client.query('DELETE FROM product_categories WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Kategori silindi' })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
