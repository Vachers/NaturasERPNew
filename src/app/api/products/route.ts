import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const search = request.nextUrl.searchParams.get('search') || ''
    const categoryId = request.nextUrl.searchParams.get('categoryId')
    const activeOnly = request.nextUrl.searchParams.get('activeOnly') !== 'false'

    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (activeOnly) {
      conditions.push('p."isActive" = true')
    }
    if (search) {
      const p = '$' + paramIndex
      conditions.push('(p.name ILIKE ' + p + ' OR p.code ILIKE ' + p + ')')
      values.push('%' + search + '%')
      paramIndex++
    }
    if (categoryId) {
      conditions.push('p."categoryId" = $' + paramIndex)
      values.push(categoryId)
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''

    const result = await client.query(
      `SELECT p.*,
        json_build_object('id', pc.id, 'name', pc.name) as category_info,
        json_build_object('id', pt.id, 'name', pt.name) as type_info,
        COALESCE((SELECT SUM(s.quantity) FROM stocks s WHERE s."productId" = p.id), 0) as "totalStock"
       FROM products p
       LEFT JOIN product_categories pc ON p."categoryId" = pc.id
       LEFT JOIN product_types pt ON p."typeId" = pt.id
       ${whereClause}
       ORDER BY p.name ASC`,
      values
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
    const { name, code, category, categoryId, typeId, unit, description, brand } = body

    if (!name) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Ürün adı zorunludur' }, { status: 400 })
    }

    // Generate code if not provided
    const productCode = code || `PRD-${Date.now()}`

    const result = await client.query(
      `INSERT INTO products (name, code, category, "categoryId", "typeId", unit, description, brand, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW()) RETURNING *`,
      [name, productCode, category || null, categoryId || null, typeId || null,
       unit || 'KG', description || null, brand || null]
    )
    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    console.error('Product POST error:', error)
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
    const { id, name, code, category, categoryId, typeId, unit, description, brand, isActive } = body

    if (!id) {
      await client.end()
      return NextResponse.json({ success: false, error: 'ID zorunludur' }, { status: 400 })
    }

    const result = await client.query(
      `UPDATE products SET
        name = COALESCE($1, name), code = COALESCE($2, code), category = $3,
        "categoryId" = $4, "typeId" = $5, unit = COALESCE($6, unit),
        description = $7, brand = $8,
        "isActive" = COALESCE($9, "isActive"), "updatedAt" = NOW()
       WHERE id = $10 RETURNING *`,
      [name, code, category, categoryId || null, typeId || null, unit,
       description, brand, isActive, id]
    )
    await client.end()
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Ürün bulunamadı' }, { status: 404 })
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

    await client.query('DELETE FROM products WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Ürün silindi' })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
