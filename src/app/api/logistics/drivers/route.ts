import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

// Validation schemas
const createDriverSchema = z.object({
  companyId: z.string().min(1, "Company ID is required"),
  licenseNumber: z.string().min(1, "License number is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  isActive: z.boolean().default(true),
  rating: z.number().min(1).max(10).optional().nullable()
})

const updateDriverSchema = createDriverSchema.partial().extend({
  id: z.string().min(1, "Driver ID is required")
})

// GET: Fetch logistics drivers with filters
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const companyId = searchParams.get("companyId")
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        ld."licenseNumber" ILIKE $${paramIndex} OR 
        ld."firstName" ILIKE $${paramIndex} OR 
        ld."lastName" ILIKE $${paramIndex} OR 
        ld.phone ILIKE $${paramIndex} OR 
        ld.email ILIKE $${paramIndex} OR
        lc.name ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (companyId) {
      conditions.push(`ld."companyId" = $${paramIndex}`)
      values.push(companyId)
      paramIndex++
    }

    if (isActive !== null && isActive !== undefined) {
      conditions.push(`ld."isActive" = $${paramIndex}`)
      values.push(isActive === "true")
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM logistic_drivers ld LEFT JOIN logistic_companies lc ON ld."companyId" = lc.id ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch drivers with relations
    const driversQuery = `
      SELECT 
        ld.*,
        json_build_object(
          'id', lc.id,
          'name', lc.name,
          'code', lc.code,
          'phone', lc.phone
        ) as company,
        (
          SELECT json_agg(json_build_object('id', s.id, 'code', s.code, 'status', s.status, 'departureDate', s."departureDate"))
          FROM shipments s
          WHERE s."logisticDriverId" = ld.id AND s.status IN ('PLANNED', 'IN_TRANSIT')
        ) as shipments,
        (
          SELECT json_agg(json_build_object('id', t.id, 'status', t.status, 'timestamp', t.timestamp, 'address', t.address))
          FROM (
            SELECT * FROM shipment_trackings st
            WHERE st."driverId" = ld.id
            ORDER BY st.timestamp DESC
            LIMIT 1
          ) t
        ) as trackings,
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" = ld.id) as "shipmentCount",
        (SELECT COUNT(*) FROM shipment_trackings WHERE "driverId" = ld.id) as "trackingCount"
      FROM logistic_drivers ld
      LEFT JOIN logistic_companies lc ON ld."companyId" = lc.id
      ${whereClause}
      ORDER BY ld."${sortBy}" ${sortOrder.toUpperCase()}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * limit)
    
    const driversResult = await client.query(driversQuery, values)
    const drivers = driversResult.rows.map(row => ({
      ...row,
      shipments: row.shipments || [],
      trackings: row.trackings || [],
      _count: {
        shipments: parseInt(row.shipmentCount || 0),
        trackings: parseInt(row.trackingCount || 0)
      }
    }))

    // Calculate statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active,
        COUNT(CASE WHEN "isActive" = false THEN 1 END) as inactive,
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" IS NOT NULL AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments",
        (SELECT AVG(rating) FROM logistic_drivers WHERE rating IS NOT NULL) as "averageRating"
      FROM logistic_drivers
    `
    const statsResult = await client.query(statsQuery)
    
    const byCompanyQuery = `
      SELECT "companyId", COUNT(*) as count
      FROM logistic_drivers
      GROUP BY "companyId"
    `
    const byCompanyResult = await client.query(byCompanyQuery)
    
    const stats = {
      total: parseInt(statsResult.rows[0].total),
      active: parseInt(statsResult.rows[0].active),
      inactive: parseInt(statsResult.rows[0].inactive),
      activeShipments: parseInt(statsResult.rows[0].activeShipments),
      averageRating: parseFloat(statsResult.rows[0].averageRating || 0),
      byCompany: byCompanyResult.rows.map(r => ({ companyId: r.companyId, _count: { id: parseInt(r.count) } }))
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: drivers,
      statistics: stats,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching logistics drivers:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch logistics drivers" },
      { status: 500 }
    )
  }
}

// POST: Create new logistics driver
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = createDriverSchema.parse(body)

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

    // Check if license number already exists
    const existingResult = await client.query(
      'SELECT id FROM logistic_drivers WHERE "licenseNumber" = $1',
      [validatedData.licenseNumber]
    )

    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "License number already exists" },
        { status: 400 }
      )
    }

    // Create the driver
    const insertQuery = `
      INSERT INTO logistic_drivers (
        "companyId", "licenseNumber", "firstName", "lastName", phone, email, "isActive", rating, "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *
    `
    
    const driverResult = await client.query(insertQuery, [
      validatedData.companyId,
      validatedData.licenseNumber,
      validatedData.firstName,
      validatedData.lastName,
      validatedData.phone || null,
      validatedData.email || null,
      validatedData.isActive,
      validatedData.rating || null
    ])

    const driver = driverResult.rows[0]

    // Fetch company info
    const companyInfoQuery = `
      SELECT json_build_object('id', id, 'name', name, 'code', code) as company
      FROM logistic_companies
      WHERE id = $1
    `
    const companyInfo = await client.query(companyInfoQuery, [driver.companyId])
    driver.company = companyInfo.rows[0].company

    // Get counts
    const countsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" = $1) as shipments,
        (SELECT COUNT(*) FROM shipment_trackings WHERE "driverId" = $1) as trackings
    `
    const countsResult = await client.query(countsQuery, [driver.id])
    driver._count = {
      shipments: parseInt(countsResult.rows[0].shipments),
      trackings: parseInt(countsResult.rows[0].trackings)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Logistics driver created successfully"
    })
  } catch (error: any) {
    console.error("Error creating logistics driver:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create logistics driver" },
      { status: 500 }
    )
  }
}

// PUT: Update logistics driver
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = updateDriverSchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if driver exists
    const existingResult = await client.query(
      'SELECT id, "licenseNumber" FROM logistic_drivers WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics driver not found" },
        { status: 404 }
      )
    }

    const existingDriver = existingResult.rows[0]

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

    // Check if license number conflicts
    if (updateData.licenseNumber && updateData.licenseNumber !== existingDriver.licenseNumber) {
      const licenseResult = await client.query(
        'SELECT id FROM logistic_drivers WHERE "licenseNumber" = $1 AND id != $2',
        [updateData.licenseNumber, id]
      )

      if (licenseResult.rows.length > 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "License number already exists" },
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
      UPDATE logistic_drivers 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    const driverResult = await client.query(updateQuery, updateValues)
    const driver = driverResult.rows[0]

    // Fetch relations
    const companyQuery = `
      SELECT json_build_object('id', id, 'name', name, 'code', code) as company
      FROM logistic_companies
      WHERE id = $1
    `
    const companyInfo = await client.query(companyQuery, [driver.companyId])
    driver.company = companyInfo.rows[0].company

    const shipmentsQuery = `
      SELECT json_agg(json_build_object('id', id, 'code', code, 'status', status)) as shipments
      FROM shipments
      WHERE "logisticDriverId" = $1 AND status IN ('PLANNED', 'IN_TRANSIT')
    `
    const shipmentsInfo = await client.query(shipmentsQuery, [driver.id])
    driver.shipments = shipmentsInfo.rows[0].shipments || []

    const countsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" = $1) as shipments,
        (SELECT COUNT(*) FROM shipment_trackings WHERE "driverId" = $1) as trackings
    `
    const countsResult = await client.query(countsQuery, [driver.id])
    driver._count = {
      shipments: parseInt(countsResult.rows[0].shipments),
      trackings: parseInt(countsResult.rows[0].trackings)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Logistics driver updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating logistics driver:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update logistics driver" },
      { status: 500 }
    )
  }
}

// DELETE: Delete logistics driver
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Driver ID is required" },
        { status: 400 }
      )
    }

    // Check if driver exists and has active shipments
    const driverResult = await client.query(
      `SELECT ld.id,
        (SELECT COUNT(*) FROM shipments WHERE "logisticDriverId" = ld.id AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments"
       FROM logistic_drivers ld
       WHERE ld.id = $1`,
      [id]
    )

    if (driverResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics driver not found" },
        { status: 404 }
      )
    }

    const driver = driverResult.rows[0]

    if (parseInt(driver.activeShipments) > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Cannot delete driver with active shipments" },
        { status: 400 }
      )
    }

    // Delete the driver
    await client.query('DELETE FROM logistic_drivers WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({
      success: true,
      message: "Logistics driver deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting logistics driver:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete logistics driver" },
      { status: 500 }
    )
  }
}