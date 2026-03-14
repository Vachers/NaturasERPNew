import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')
    const status = searchParams.get('status')
    const type = searchParams.get('type')

    const conditions: string[] = ['"cariId" = $1']
    const values: any[] = [id]
    let idx = 2

    if (status && status !== 'all') {
      conditions.push('status = $' + idx)
      values.push(status)
      idx++
    }
    if (type && type !== 'all') {
      conditions.push('type = $' + idx)
      values.push(type)
      idx++
    }

    const wh = conditions.join(' AND ')

    const [countRes, shipmentsRes] = await Promise.all([
      client.query('SELECT COUNT(*) FROM shipments WHERE ' + wh, values),
      client.query(
        `SELECT s.*, 
         (SELECT COALESCE(SUM(si.quantity), 0) FROM shipment_items si WHERE si."shipmentId" = s.id) as "totalQuantity",
         COALESCE(
           s.weight,
           s."naturasWeighbridge",
           s."supplierWeighbridge",
           (SELECT COALESCE(SUM(si.quantity), 0) FROM shipment_items si WHERE si."shipmentId" = s.id)
         ) as weight
         FROM shipments s WHERE ` + wh + ' ORDER BY s."departureDate" DESC LIMIT $' + idx + ' OFFSET $' + (idx + 1),
        [...values, pageSize, (page - 1) * pageSize]
      ),
    ])

    const totalCount = parseInt(countRes.rows[0].count)

    // Summary stats
    const statsRes = await client.query(
      'SELECT COUNT(*) as total, ' +
      "COUNT(CASE WHEN status = 'DELIVERED' THEN 1 END) as delivered, " +
      "COUNT(CASE WHEN status = 'IN_TRANSIT' THEN 1 END) as in_transit, " +
      "COUNT(CASE WHEN status = 'PLANNED' THEN 1 END) as planned, " +
      "COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled, " +
      'COALESCE(SUM(COALESCE(weight, "naturasWeighbridge", "supplierWeighbridge", 0)), 0) as "totalWeight", ' +
      'COALESCE(SUM(cost), 0) as "totalCost" ' +
      'FROM shipments WHERE "cariId" = $1',
      [id]
    )

    await client.end()

    return NextResponse.json({
      success: true,
      data: shipmentsRes.rows,
      summary: {
        total: parseInt(statsRes.rows[0].total),
        delivered: parseInt(statsRes.rows[0].delivered),
        inTransit: parseInt(statsRes.rows[0].in_transit),
        planned: parseInt(statsRes.rows[0].planned),
        cancelled: parseInt(statsRes.rows[0].cancelled),
        totalWeight: parseFloat(statsRes.rows[0].totalWeight),
        totalCost: parseFloat(statsRes.rows[0].totalCost),
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    })
  } catch (error) {
    await client.end()
    console.error('Error fetching account shipments:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch shipments', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    )
  }
}
