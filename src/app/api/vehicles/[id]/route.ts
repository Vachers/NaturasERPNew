import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Get vehicle
    const vehicleResult = await client.query(
      'SELECT * FROM vehicles WHERE id = $1',
      [id]
    )
    
    if (vehicleResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Vehicle not found' },
        { status: 404 }
      )
    }
    
    const vehicle = vehicleResult.rows[0]
    
    // Get recent shipments
    const shipmentsResult = await client.query(
      `SELECT 
        s.*,
        json_build_object('name', c.name, 'code', c.code) as cariler
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      WHERE s."vehicleId" = $1
      ORDER BY s."createdAt" DESC
      LIMIT 10`,
      [id]
    )
    
    vehicle.shipments = shipmentsResult.rows
    
    // Get total shipment count
    const countResult = await client.query(
      'SELECT COUNT(*) as count FROM shipments WHERE "vehicleId" = $1',
      [id]
    )
    vehicle._count = { shipments: parseInt(countResult.rows[0].count) }
    
    // Calculate vehicle usage statistics
    const currentMonth = new Date()
    currentMonth.setDate(1)
    currentMonth.setHours(0, 0, 0, 0)
    
    const monthlyResult = await client.query(
      'SELECT COUNT(*) as count FROM shipments WHERE "vehicleId" = $1 AND "createdAt" >= $2',
      [id, currentMonth]
    )
    
    const statistics = {
      monthlyShipments: parseInt(monthlyResult.rows[0].count),
      totalShipments: vehicle._count.shipments
    }
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: vehicle,
      statistics
    })
  } catch (error) {
    console.error('Error fetching vehicle:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vehicle' },
      { status: 500 }
    )
  }
}
