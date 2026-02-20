import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type')
    const status = searchParams.get('status')

    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      const p = '$' + paramIndex
      conditions.push('(wb.code ILIKE ' + p + ' OR wb."supplierWaybillNo" ILIKE ' + p + ' OR c.name ILIKE ' + p + ')')
      values.push('%' + search + '%')
      paramIndex++
    }
    if (type) {
      conditions.push('wb.type = $' + paramIndex)
      values.push(type)
      paramIndex++
    }
    if (status) {
      conditions.push('wb.status = $' + paramIndex)
      values.push(status)
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''
    const filterParamCount = values.length

    const countResult = await client.query(
      'SELECT COUNT(*) as count FROM waybills wb LEFT JOIN cariler c ON wb."cariId" = c.id ' + whereClause,
      values.slice(0, filterParamCount)
    )
    const total = parseInt(countResult.rows[0].count)

    const query = `SELECT wb.*,
      json_build_object('id', c.id, 'name', c.name, 'code', c.code) as cari,
      (SELECT COUNT(*) FROM waybill_items wi WHERE wi."waybillId" = wb.id) as "itemCount"
      FROM waybills wb
      LEFT JOIN cariler c ON wb."cariId" = c.id
      ${whereClause}
      ORDER BY wb."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`
    values.push(limit, (page - 1) * limit)

    const result = await client.query(query, values)
    await client.end()

    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: { page, limit, totalCount: total, totalPages: Math.ceil(total / limit) }
    })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const { type, shipmentId, cariId, supplierWaybillNo, issueDate, deliveryDate, description, items } = body

    // Generate code
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const countResult = await client.query(
      "SELECT COUNT(*) as count FROM waybills WHERE DATE(\"createdAt\") = CURRENT_DATE"
    )
    const seq = String(parseInt(countResult.rows[0].count) + 1).padStart(4, '0')
    const code = (type === 'GIRIS' ? 'GRS' : 'CKS') + '-' + dateStr + '-' + seq

    await client.query('BEGIN')
    try {
      const wbResult = await client.query(
        `INSERT INTO waybills (code, type, "shipmentId", "cariId", "supplierWaybillNo", "issueDate", "deliveryDate", description, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'DRAFT', NOW(), NOW()) RETURNING *`,
        [code, type || 'GIRIS', shipmentId || null, cariId || null, supplierWaybillNo || null,
         issueDate ? new Date(issueDate) : new Date(), deliveryDate ? new Date(deliveryDate) : null, description || null]
      )
      const waybill = wbResult.rows[0]

      let totalAmount = 0
      let totalWeight = 0
      if (items && items.length > 0) {
        for (const item of items) {
          const itemTotal = (item.quantity || 0) * (item.unitPrice || 0)
          totalAmount += itemTotal
          totalWeight += item.weight || 0
          await client.query(
            `INSERT INTO waybill_items ("waybillId", "productId", quantity, unit, "unitPrice", "totalPrice", weight, notes, "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
            [waybill.id, item.productId, item.quantity || 0, item.unit || 'KG', item.unitPrice || 0, itemTotal, item.weight || 0, item.notes || null]
          )
        }
        await client.query(
          'UPDATE waybills SET "totalAmount" = $1, "totalWeight" = $2 WHERE id = $3',
          [totalAmount, totalWeight, waybill.id]
        )
      }

      await client.query('COMMIT')
      await client.end()
      return NextResponse.json({ success: true, data: { ...waybill, totalAmount, totalWeight } })
    } catch (txErr) {
      await client.query('ROLLBACK')
      throw txErr
    }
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
    await client.query('DELETE FROM waybill_items WHERE "waybillId" = $1', [id])
    await client.query('DELETE FROM waybills WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'İrsaliye silindi' })
  } catch (error: any) {
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
