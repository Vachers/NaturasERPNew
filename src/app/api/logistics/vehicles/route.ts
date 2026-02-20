import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

// Validation schemas
const createVehicleSchema = z.object({
  companyId: z.string().min(1, "Company ID is required"),
  plate: z.string().min(1, "License plate is required"),
  brand: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional().nullable(),
  capacity: z.number().positive().optional().nullable(),
  vehicleType: z.enum(["TRUCK", "VAN", "PICKUP", "TRAILER", "CONTAINER"]).default("TRUCK"),
  isActive: z.boolean().default(true)
})

const updateVehicleSchema = createVehicleSchema.partial().extend({
  id: z.string().min(1, "Vehicle ID is required")
})

// GET: Fetch logistics vehicles with filters
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const companyId = searchParams.get("companyId")
    const vehicleType = searchParams.get("vehicleType") as "TRUCK" | "VAN" | "PICKUP" | "TRAILER" | "CONTAINER" | null
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        lv.plate ILIKE $${paramIndex} OR 
        lv.brand ILIKE $${paramIndex} OR 
        lv.model ILIKE $${paramIndex} OR
        lc.name ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (companyId) {
      conditions.push(`lv."companyId" = $${paramIndex}`)
      values.push(companyId)
      paramIndex++
    }

    if (vehicleType) {
      conditions.push(`lv."vehicleType" = $${paramIndex}`)
      values.push(vehicleType)
      paramIndex++
    }

    if (isActive !== null && isActive !== undefined) {
      conditions.push(`lv."isActive" = $${paramIndex}`)
      values.push(isActive === "true")
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM logistic_vehicles lv LEFT JOIN logistic_companies lc ON lv."companyId" = lc.id ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch vehicles with relations
    const vehiclesQuery = `
      SELECT 
        lv.*,
        json_build_object(
          'id', lc.id,
          'name', lc.name,
          'code', lc.code,
          'phone', lc.phone
        ) as company,
        (
          SELECT json_agg(json_build_object('id', s.id, 'code', s.code, 'status', s.status, 'departureDate', s."departureDate"))
          FROM (
            SELECT * FROM shipments
            WHERE "logisticVehicleId" = lv.id AND status IN ('PLANNED', 'IN_TRANSIT')
            ORDER BY "departureDate" DESC
            LIMIT 5
          ) s
        ) as shipments,
        (SELECT COUNT(*) FROM shipments WHERE "logisticVehicleId" = lv.id) as "shipmentCount"
      FROM logistic_vehicles lv
      LEFT JOIN logistic_companies lc ON lv."companyId" = lc.id
      ${whereClause}
      ORDER BY lv."${sortBy}" ${sortOrder.toUpperCase()}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * limit)
    
    const vehiclesResult = await client.query(vehiclesQuery, values)
    const vehicles = vehiclesResult.rows.map(row => ({
      ...row,
      shipments: row.shipments || [],
      _count: {
        shipments: parseInt(row.shipmentCount || 0)
      }
    }))

    // Calculate statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active,
        COUNT(CASE WHEN "isActive" = false THEN 1 END) as inactive,
        (SELECT COUNT(*) FROM shipments WHERE "logisticVehicleId" IS NOT NULL AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments",
        COUNT(CASE WHEN "vehicleType" = 'TRUCK' THEN 1 END) as truck,
        COUNT(CASE WHEN "vehicleType" = 'VAN' THEN 1 END) as van,
        COUNT(CASE WHEN "vehicleType" = 'PICKUP' THEN 1 END) as pickup,
        COUNT(CASE WHEN "vehicleType" = 'TRAILER' THEN 1 END) as trailer,
        COUNT(CASE WHEN "vehicleType" = 'CONTAINER' THEN 1 END) as container,
        (SELECT SUM(capacity) FROM logistic_vehicles WHERE capacity IS NOT NULL AND "isActive" = true) as "totalCapacity"
      FROM logistic_vehicles
    `
    const statsResult = await client.query(statsQuery)
    
    const byCompanyQuery = `
      SELECT "companyId", COUNT(*) as count
      FROM logistic_vehicles
      GROUP BY "companyId"
    `
    const byCompanyResult = await client.query(byCompanyQuery)
    
    const stats = {
      total: parseInt(statsResult.rows[0].total),
      active: parseInt(statsResult.rows[0].active),
      inactive: parseInt(statsResult.rows[0].inactive),
      activeShipments: parseInt(statsResult.rows[0].activeShipments),
      byType: {
        truck: parseInt(statsResult.rows[0].truck),
        van: parseInt(statsResult.rows[0].van),
        pickup: parseInt(statsResult.rows[0].pickup),
        trailer: parseInt(statsResult.rows[0].trailer),
        container: parseInt(statsResult.rows[0].container)
      },
      totalCapacity: parseFloat(statsResult.rows[0].totalCapacity || 0),
      byCompany: byCompanyResult.rows.map(r => ({ companyId: r.companyId, _count: { id: parseInt(r.count) } }))
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: vehicles,
      statistics: stats,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching logistics vehicles:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch logistics vehicles" },
      { status: 500 }
    )
  }
}

// POST: Create new logistics vehicle
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = createVehicleSchema.parse(body)

    // Check if company exists
    const companyResult = await client.query(
      'SELECT id FROM logistic_companies WHERE id = $1',
      [validatedData.companyId]
    )

    if (companyResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics company not found" },
        { status: 400 }
      )
    }

    // Check if license plate already exists
    const existingResult = await client.query(
      'SELECT id FROM logistic_vehicles WHERE plate = $1',
      [validatedData.plate]
    )

    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "License plate already exists" },
        { status: 400 }
      )
    }

    // Create the vehicle
    const insertQuery = `
      INSERT INTO logistic_vehicles (
        "companyId", plate, brand, model, year, capacity, "vehicleType", "isActive", "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *
    `
    
    const vehicleResult = await client.query(insertQuery, [
      validatedData.companyId,
      validatedData.plate,
      validatedData.brand || null,
      validatedData.model || null,
      validatedData.year || null,
      validatedData.capacity || null,
      validatedData.vehicleType,
      validatedData.isActive
    ])

    const vehicle = vehicleResult.rows[0]

    // Fetch company info
    const companyInfoQuery = `
      SELECT json_build_object('id', id, 'name', name, 'code', code) as company
      FROM logistic_companies
      WHERE id = $1
    `
    const companyInfo = await client.query(companyInfoQuery, [vehicle.companyId])
    vehicle.company = companyInfo.rows[0].company

    // Get counts
    const countsQuery = `
      SELECT COUNT(*) as shipments
      FROM shipments
      WHERE "logisticVehicleId" = $1
    `
    const countsResult = await client.query(countsQuery, [vehicle.id])
    vehicle._count = {
      shipments: parseInt(countsResult.rows[0].shipments)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: vehicle,
      message: "Logistics vehicle created successfully"
    })
  } catch (error: any) {
    console.error("Error creating logistics vehicle:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create logistics vehicle" },
      { status: 500 }
    )
  }
}

// PUT: Update logistics vehicle
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = updateVehicleSchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if vehicle exists
    const existingResult = await client.query(
      'SELECT id, plate FROM logistic_vehicles WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics vehicle not found" },
        { status: 404 }
      )
    }

    const existingVehicle = existingResult.rows[0]

    // Check if company exists (if being updated)
    if (updateData.companyId) {
      const companyResult = await client.query(
        'SELECT id FROM logistic_companies WHERE id = $1',
        [updateData.companyId]
      )

      if (companyResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Logistics company not found" },
          { status: 400 }
        )
      }
    }

    // Check if license plate conflicts
    if (updateData.plate && updateData.plate !== existingVehicle.plate) {
      const plateResult = await client.query(
        'SELECT id FROM logistic_vehicles WHERE plate = $1 AND id != $2',
        [updateData.plate, id]
      )

      if (plateResult.rows.length > 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "License plate already exists" },
          { status: 400 }
        )
      }
    }

    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`"${key}" = $${paramIndex}`)
        updateValues.push(value)
        paramIndex++
      }
    })

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(id)

    const updateQuery = `
      UPDATE logistic_vehicles 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    const vehicleResult = await client.query(updateQuery, updateValues)
    const vehicle = vehicleResult.rows[0]

    // Fetch relations
    const companyQuery = `
      SELECT json_build_object('id', id, 'name', name, 'code', code) as company
      FROM logistic_companies
      WHERE id = $1
    `
    const companyInfo = await client.query(companyQuery, [vehicle.companyId])
    vehicle.company = companyInfo.rows[0].company

    const shipmentsQuery = `
      SELECT json_agg(json_build_object('id', id, 'code', code, 'status', status)) as shipments
      FROM shipments
      WHERE "logisticVehicleId" = $1 AND status IN ('PLANNED', 'IN_TRANSIT')
    `
    const shipmentsInfo = await client.query(shipmentsQuery, [vehicle.id])
    vehicle.shipments = shipmentsInfo.rows[0].shipments || []

    const countsQuery = `
      SELECT COUNT(*) as shipments
      FROM shipments
      WHERE "logisticVehicleId" = $1
    `
    const countsResult = await client.query(countsQuery, [vehicle.id])
    vehicle._count = {
      shipments: parseInt(countsResult.rows[0].shipments)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: vehicle,
      message: "Logistics vehicle updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating logistics vehicle:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update logistics vehicle" },
      { status: 500 }
    )
  }
}

// DELETE: Delete logistics vehicle
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Vehicle ID is required" },
        { status: 400 }
      )
    }

    // Check if vehicle exists and has active shipments
    const vehicleResult = await client.query(
      `SELECT lv.id,
        (SELECT COUNT(*) FROM shipments WHERE "logisticVehicleId" = lv.id AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments"
       FROM logistic_vehicles lv
       WHERE lv.id = $1`,
      [id]
    )

    if (vehicleResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics vehicle not found" },
        { status: 404 }
      )
    }

    const vehicle = vehicleResult.rows[0]

    if (parseInt(vehicle.activeShipments) > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Cannot delete vehicle with active shipments" },
        { status: 400 }
      )
    }

    // Delete the vehicle
    await client.query('DELETE FROM logistic_vehicles WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({
      success: true,
      message: "Logistics vehicle deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting logistics vehicle:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete logistics vehicle" },
      { status: 500 }
    )
  }
}