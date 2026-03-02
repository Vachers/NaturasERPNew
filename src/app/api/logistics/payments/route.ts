import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

// GET /api/logistics/payments - List payments
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  const searchParams = request.nextUrl.searchParams
  const search = searchParams.get('search') || ''
  const status = searchParams.get('status') || ''

  try {
    let query = `
      SELECT 
        s.id,
        s.code as shipment_code,
        s.id as shipment_id,
        s."driverFullName" as driver_name,
        s."shippingCost" as amount,
        s."departureDate" as payment_date,
        s."truckPlate" as truck_plate,
        s.notes,
        CASE 
          WHEN s."shippingCost" IS NULL THEN 'PENDING'
          WHEN s."departureDate" < NOW() - INTERVAL '30 days' THEN 'OVERDUE'
          ELSE 'PAID'
        END as status
      FROM shipments s
      WHERE s."shippingCost" IS NOT NULL
        AND s."driverFullName" IS NOT NULL
    `

    const params: any[] = []
    let paramIndex = 1

    if (search) {
      query += ` AND (s.code ILIKE $${paramIndex} OR s."driverFullName" ILIKE $${paramIndex})`
      params.push(`%${search}%`)
      paramIndex++
    }

    if (status && status !== 'all') {
      // Status filtering will be done in memory since it's calculated
    }

    query += ` ORDER BY s."departureDate" DESC LIMIT 100`

    const result = await client.query(query, params)

    let payments = result.rows.map(row => ({
      id: row.id,
      shipmentCode: row.shipment_code,
      shipmentId: row.shipment_id,
      driverName: row.driver_name,
      amount: parseFloat(row.amount || '0'),
      paymentDate: row.payment_date,
      status: row.status,
      notes: row.notes,
      truckPlate: row.truck_plate
    }))

    // Filter by status if needed
    if (status && status !== 'all') {
      payments = payments.filter(p => p.status === status)
    }

    return NextResponse.json({
      success: true,
      data: payments
    })
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { success: false, error: 'Ödemeler alınamadı' },
      { status: 500 }
    )
  } finally {
    await client.end()
  }
}
