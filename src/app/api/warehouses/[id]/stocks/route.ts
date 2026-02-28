import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id: warehouseId } = await params

    // Get warehouse stocks with product details
    const result = await client.query(
      `SELECT 
        s.*,
        p.code as "productCode",
        p.name as "productName",
        p.unit as "productUnit",
        p.category,
        pc.name as "categoryName"
       FROM stocks s
       INNER JOIN products p ON s."productId" = p.id
       LEFT JOIN product_categories pc ON p."categoryId" = pc.id
       WHERE s."warehouseId" = $1
       ORDER BY p.name ASC`,
      [warehouseId]
    )

    await client.end()
    return NextResponse.json({ success: true, data: result.rows })
  } catch (error: any) {
    console.error('Warehouse stocks GET error:', error)
    await client.end()
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}
