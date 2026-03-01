import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = (searchParams.get('sortOrder') || 'desc').toUpperCase()
    
    // Build where clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (search) {
      conditions.push(`(
        v.plate ILIKE $${paramIndex} OR 
        v.brand ILIKE $${paramIndex} OR 
        v.model ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }
    
    if (status === 'active') {
      conditions.push(`v."isActive" = true`)
    } else if (status === 'inactive') {
      conditions.push(`v."isActive" = false`)
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    // Get vehicles with shipments
    const vehiclesQuery = `
      SELECT 
        v.*,
        (SELECT COUNT(*) FROM shipments WHERE "vehicleId" = v.id) as "shipmentCount"
      FROM vehicles v
      ${whereClause}
      ORDER BY v."${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * limit)
    
    const vehiclesResult = await client.query(vehiclesQuery, values)
    const vehicles = vehiclesResult.rows

    
    // Get active shipments for each vehicle
    if (vehicles.length > 0) {
      const vehicleIds = vehicles.map(v => v.id)
      const shipmentsQuery = `
        SELECT id, code, status, "vehicleId"
        FROM shipments
        WHERE "vehicleId" = ANY($1) AND status IN ('PLANNED', 'IN_TRANSIT')
      `
      const shipmentsResult = await client.query(shipmentsQuery, [vehicleIds])
      
      const shipmentsByVehicle = shipmentsResult.rows.reduce((acc, shipment) => {
        if (!acc[shipment.vehicleId]) acc[shipment.vehicleId] = []
        acc[shipment.vehicleId].push(shipment)
        return acc
      }, {} as Record<string, any[]>)
      
      vehicles.forEach(vehicle => {
        vehicle.shipments = shipmentsByVehicle[vehicle.id] || []
        vehicle._count = { shipments: parseInt(vehicle.shipmentCount) || 0 }
        delete vehicle.shipmentCount
      })
    }
    
    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM vehicles v ${whereClause}`
    const countValues = search ? [values[0]] : []
    const countResult = await client.query(countQuery, countValues)
    const total = parseInt(countResult.rows[0].count)
    
    // Get statistics
    const statsQuery = `
      SELECT 
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active,
        COUNT(CASE WHEN "isActive" = false THEN 1 END) as inactive,
        COALESCE(SUM(CASE WHEN "isActive" = true THEN capacity ELSE 0 END), 0) as "totalCapacity"
      FROM vehicles
    `
    const statsResult = await client.query(statsQuery)
    const stats = statsResult.rows[0]
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: vehicles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      statistics: {
        total,
        active: parseInt(stats.active),
        inactive: parseInt(stats.inactive),
        totalCapacity: parseFloat(stats.totalCapacity)
      }
    })
  } catch (error) {
    console.error('Error fetching vehicles:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vehicles' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.plate) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Plate is required' },
        { status: 400 }
      )
    }
    
    // Check if plate already exists
    const existingResult = await client.query(
      'SELECT id FROM vehicles WHERE plate = $1',
      [body.plate]
    )
    
    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Vehicle with this plate already exists' },
        { status: 400 }
      )
    }
    
    // Create vehicle
    const vehicleResult = await client.query(
      `INSERT INTO vehicles (
        plate, brand, model, year, capacity, "driverName", "driverPhone", "isActive",
        "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *`,
      [
        body.plate,
        body.brand || null,
        body.model || null,
        body.year ? parseInt(body.year) : null,
        body.capacity ? parseFloat(body.capacity) : null,
        body.driverName || null,
        body.driverPhone || null,
        body.isActive !== false
      ]
    )
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: vehicleResult.rows[0]
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating vehicle:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to create vehicle' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    if (!body.id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Vehicle ID is required' },
        { status: 400 }
      )
    }
    
    // Check if vehicle exists
    const existingResult = await client.query(
      'SELECT * FROM vehicles WHERE id = $1',
      [body.id]
    )
    
    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Vehicle not found' },
        { status: 404 }
      )
    }
    
    const existingVehicle = existingResult.rows[0]
    
    // Check if new plate already exists (if plate is being changed)
    if (body.plate && body.plate !== existingVehicle.plate) {
      const plateResult = await client.query(
        'SELECT id FROM vehicles WHERE plate = $1',
        [body.plate]
      )
      
      if (plateResult.rows.length > 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: 'Another vehicle with this plate already exists' },
          { status: 400 }
        )
      }
    }
    
    // Update vehicle
    const updateResult = await client.query(
      `UPDATE vehicles SET
        plate = $1,
        brand = $2,
        model = $3,
        year = $4,
        capacity = $5,
        "driverName" = $6,
        "driverPhone" = $7,
        "isActive" = $8,
        "updatedAt" = NOW()
      WHERE id = $9
      RETURNING *`,
      [
        body.plate || existingVehicle.plate,
        body.brand !== undefined ? body.brand : existingVehicle.brand,
        body.model !== undefined ? body.model : existingVehicle.model,
        body.year !== undefined ? (body.year ? parseInt(body.year) : null) : existingVehicle.year,
        body.capacity !== undefined ? (body.capacity ? parseFloat(body.capacity) : null) : existingVehicle.capacity,
        body.driverName !== undefined ? body.driverName : existingVehicle.driverName,
        body.driverPhone !== undefined ? body.driverPhone : existingVehicle.driverPhone,
        body.isActive !== undefined ? body.isActive : existingVehicle.isActive,
        body.id
      ]
    )
    
    const updatedVehicle = updateResult.rows[0]
    
    // Get shipment count
    const countResult = await client.query(
      'SELECT COUNT(*) as count FROM shipments WHERE "vehicleId" = $1',
      [body.id]
    )
    updatedVehicle._count = { shipments: parseInt(countResult.rows[0].count) }
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: updatedVehicle
    })
  } catch (error) {
    console.error('Error updating vehicle:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to update vehicle' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')
    
    if (!id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Vehicle ID is required' },
        { status: 400 }
      )
    }
    
    // Check if vehicle has active shipments
    const activeShipmentsResult = await client.query(
      `SELECT COUNT(*) as count FROM shipments 
       WHERE "vehicleId" = $1 AND status IN ('PLANNED', 'IN_TRANSIT')`,
      [id]
    )
    
    const activeShipments = parseInt(activeShipmentsResult.rows[0].count)
    
    if (activeShipments > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Cannot delete vehicle with active shipments' },
        { status: 400 }
      )
    }
    
    // Delete vehicle
    await client.query('DELETE FROM vehicles WHERE id = $1', [id])
    await client.end()
    
    return NextResponse.json({
      success: true,
      message: 'Vehicle deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting vehicle:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Failed to delete vehicle' },
      { status: 500 }
    )
  }
}
