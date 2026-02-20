import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

// Validation schemas
const createCompanySchema = z.object({
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
  contactPerson: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  address: z.string().optional().nullable(),
  taxNumber: z.string().optional().nullable(),
  contractStart: z.string().datetime().optional().nullable(),
  contractEnd: z.string().datetime().optional().nullable(),
  isActive: z.boolean().default(true),
  rating: z.number().min(1).max(10).optional().nullable()
})

const updateCompanySchema = createCompanySchema.partial().extend({
  id: z.string().min(1, "Company ID is required")
})

// GET: Fetch logistics companies with filters
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        lc.code ILIKE $${paramIndex} OR 
        lc.name ILIKE $${paramIndex} OR 
        lc."contactPerson" ILIKE $${paramIndex} OR 
        lc.phone ILIKE $${paramIndex} OR 
        lc.email ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (isActive !== null && isActive !== undefined) {
      conditions.push(`lc."isActive" = $${paramIndex}`)
      values.push(isActive === "true")
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM logistic_companies lc ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch companies with relations
    const companiesQuery = `
      SELECT 
        lc.*,
        (
          SELECT json_agg(json_build_object('id', ld.id, 'firstName', ld."firstName", 'lastName', ld."lastName", 'phone', ld.phone))
          FROM logistic_drivers ld
          WHERE ld."companyId" = lc.id AND ld."isActive" = true
        ) as drivers,
        (
          SELECT json_agg(json_build_object('id', lv.id, 'plate', lv.plate, 'brand', lv.brand, 'model', lv.model, 'vehicleType', lv."vehicleType"))
          FROM logistic_vehicles lv
          WHERE lv."companyId" = lc.id AND lv."isActive" = true
        ) as vehicles,
        (
          SELECT json_agg(json_build_object('id', s.id, 'code', s.code, 'status', s.status))
          FROM shipments s
          WHERE s."logisticCompanyId" = lc.id AND s.status IN ('PLANNED', 'IN_TRANSIT')
        ) as shipments,
        (SELECT COUNT(*) FROM logistic_drivers WHERE "companyId" = lc.id) as "driverCount",
        (SELECT COUNT(*) FROM logistic_vehicles WHERE "companyId" = lc.id) as "vehicleCount",
        (SELECT COUNT(*) FROM shipments WHERE "logisticCompanyId" = lc.id) as "shipmentCount"
      FROM logistic_companies lc
      ${whereClause}
      ORDER BY lc."${sortBy}" ${sortOrder.toUpperCase()}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * limit)
    
    const companiesResult = await client.query(companiesQuery, values)
    const companies = companiesResult.rows.map(row => ({
      ...row,
      drivers: row.drivers || [],
      vehicles: row.vehicles || [],
      shipments: row.shipments || [],
      _count: {
        drivers: parseInt(row.driverCount || 0),
        vehicles: parseInt(row.vehicleCount || 0),
        shipments: parseInt(row.shipmentCount || 0)
      }
    }))

    // Calculate statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active,
        COUNT(CASE WHEN "isActive" = false THEN 1 END) as inactive,
        (SELECT COUNT(*) FROM logistic_drivers) as "totalDrivers",
        (SELECT COUNT(*) FROM logistic_vehicles) as "totalVehicles",
        (SELECT COUNT(*) FROM shipments WHERE "logisticCompanyId" IS NOT NULL AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments"
      FROM logistic_companies
    `
    const statsResult = await client.query(statsQuery)
    const stats = {
      total: parseInt(statsResult.rows[0].total),
      active: parseInt(statsResult.rows[0].active),
      inactive: parseInt(statsResult.rows[0].inactive),
      totalDrivers: parseInt(statsResult.rows[0].totalDrivers),
      totalVehicles: parseInt(statsResult.rows[0].totalVehicles),
      activeShipments: parseInt(statsResult.rows[0].activeShipments)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: companies,
      statistics: stats,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching logistics companies:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch logistics companies" },
      { status: 500 }
    )
  }
}

// POST: Create new logistics company
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = createCompanySchema.parse(body)

    // Check if code already exists
    const existingResult = await client.query(
      'SELECT id FROM logistic_companies WHERE code = $1',
      [validatedData.code]
    )

    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Company code already exists" },
        { status: 400 }
      )
    }

    // Create the company
    const insertQuery = `
      INSERT INTO logistic_companies (
        code, name, "contactPerson", phone, email, address, "taxNumber",
        "contractStart", "contractEnd", "isActive", rating, "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
      RETURNING *
    `
    
    const companyResult = await client.query(insertQuery, [
      validatedData.code,
      validatedData.name,
      validatedData.contactPerson || null,
      validatedData.phone || null,
      validatedData.email || null,
      validatedData.address || null,
      validatedData.taxNumber || null,
      validatedData.contractStart ? new Date(validatedData.contractStart) : null,
      validatedData.contractEnd ? new Date(validatedData.contractEnd) : null,
      validatedData.isActive,
      validatedData.rating || null
    ])

    const company = companyResult.rows[0]

    // Get counts
    const countsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM logistic_drivers WHERE "companyId" = $1) as drivers,
        (SELECT COUNT(*) FROM logistic_vehicles WHERE "companyId" = $1) as vehicles,
        (SELECT COUNT(*) FROM shipments WHERE "logisticCompanyId" = $1) as shipments
    `
    const countsResult = await client.query(countsQuery, [company.id])
    
    company._count = {
      drivers: parseInt(countsResult.rows[0].drivers),
      vehicles: parseInt(countsResult.rows[0].vehicles),
      shipments: parseInt(countsResult.rows[0].shipments)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: company,
      message: "Logistics company created successfully"
    })
  } catch (error: any) {
    console.error("Error creating logistics company:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create logistics company" },
      { status: 500 }
    )
  }
}

// PUT: Update logistics company
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = updateCompanySchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if company exists
    const existingResult = await client.query(
      'SELECT id, code FROM logistic_companies WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics company not found" },
        { status: 404 }
      )
    }

    const existingCompany = existingResult.rows[0]

    // Check if code conflicts with another company
    if (updateData.code && updateData.code !== existingCompany.code) {
      const codeResult = await client.query(
        'SELECT id FROM logistic_companies WHERE code = $1 AND id != $2',
        [updateData.code, id]
      )

      if (codeResult.rows.length > 0) {
        await client.end()
        return NextResponse.json(
          { success: false, error: "Company code already exists" },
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
        if (key === 'contractStart' || key === 'contractEnd') {
          updateFields.push(`"${key}" = $${paramIndex}`)
          updateValues.push(value ? new Date(value as string) : null)
        } else {
          updateFields.push(`"${key}" = $${paramIndex}`)
          updateValues.push(value)
        }
        paramIndex++
      }
    })

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(id)

    const updateQuery = `
      UPDATE logistic_companies 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    const companyResult = await client.query(updateQuery, updateValues)
    const company = companyResult.rows[0]

    // Fetch relations
    const relationsQuery = `
      SELECT 
        json_agg(json_build_object('id', ld.id, 'firstName', ld."firstName", 'lastName', ld."lastName", 'phone', ld.phone)) as drivers
      FROM logistic_drivers ld
      WHERE ld."companyId" = $1
    `
    const driversResult = await client.query(relationsQuery, [id])
    
    const vehiclesQuery = `
      SELECT 
        json_agg(json_build_object('id', lv.id, 'plate', lv.plate, 'brand', lv.brand, 'model', lv.model)) as vehicles
      FROM logistic_vehicles lv
      WHERE lv."companyId" = $1
    `
    const vehiclesResult = await client.query(vehiclesQuery, [id])

    const countsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM logistic_drivers WHERE "companyId" = $1) as drivers,
        (SELECT COUNT(*) FROM logistic_vehicles WHERE "companyId" = $1) as vehicles,
        (SELECT COUNT(*) FROM shipments WHERE "logisticCompanyId" = $1) as shipments
    `
    const countsResult = await client.query(countsQuery, [id])

    company.drivers = driversResult.rows[0].drivers || []
    company.vehicles = vehiclesResult.rows[0].vehicles || []
    company._count = {
      drivers: parseInt(countsResult.rows[0].drivers),
      vehicles: parseInt(countsResult.rows[0].vehicles),
      shipments: parseInt(countsResult.rows[0].shipments)
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: company,
      message: "Logistics company updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating logistics company:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update logistics company" },
      { status: 500 }
    )
  }
}

// DELETE: Delete logistics company
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Company ID is required" },
        { status: 400 }
      )
    }

    // Check if company exists and has active shipments
    const companyResult = await client.query(
      `SELECT lc.id,
        (SELECT COUNT(*) FROM shipments WHERE "logisticCompanyId" = lc.id AND status IN ('PLANNED', 'IN_TRANSIT')) as "activeShipments"
       FROM logistic_companies lc
       WHERE lc.id = $1`,
      [id]
    )

    if (companyResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Logistics company not found" },
        { status: 404 }
      )
    }

    const company = companyResult.rows[0]

    if (parseInt(company.activeShipments) > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Cannot delete company with active shipments" },
        { status: 400 }
      )
    }

    // Delete the company (cascade will handle related records)
    await client.query('DELETE FROM logistic_companies WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({
      success: true,
      message: "Logistics company deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting logistics company:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete logistics company" },
      { status: 500 }
    )
  }
}