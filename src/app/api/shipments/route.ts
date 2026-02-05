import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

// Validation schemas based on the new Prisma schema
const createShipmentSchema = z.object({
  code: z.string().min(1, "Code is required"),
  type: z.enum(["GIDEN", "GELEN"]).default("GIDEN"),
  cariId: z.string().min(1, "Customer is required"),
  vehicleId: z.string().optional().nullable(),
  departureDate: z.string().datetime(),
  arrivalDate: z.string().datetime().optional().nullable(),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  status: z.enum(["PLANNED", "IN_TRANSIT", "DELIVERED", "CANCELLED"]).default("PLANNED"),
  weight: z.number().positive().optional().nullable(),
  volume: z.number().positive().optional().nullable(),
  cost: z.number().positive().optional().nullable(),
  notes: z.string().optional().nullable(),
  // New logistics integration fields
  logisticCompanyId: z.string().optional().nullable(),
  logisticDriverId: z.string().optional().nullable(),
  logisticVehicleId: z.string().optional().nullable(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT", "CRITICAL"]).default("NORMAL"),
  urgencyLevel: z.enum(["STANDARD", "EXPRESS", "SAME_DAY", "IMMEDIATE"]).default("STANDARD"),
  specialInstructions: z.string().optional().nullable(),
  requiresApproval: z.boolean().default(false),
  estimatedCost: z.number().positive().optional().nullable(),
  actualCost: z.number().positive().optional().nullable(),
  // Products for stock integration
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    unit: z.string()
  })).optional()
})

const updateShipmentSchema = createShipmentSchema.partial().extend({
  id: z.string().min(1, "Shipment ID is required")
})

// GET: Fetch shipments with filters
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const type = searchParams.get("type")
    const cariId = searchParams.get("cariId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase()

    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        s.code ILIKE $${paramIndex} OR 
        s.origin ILIKE $${paramIndex} OR 
        s.destination ILIKE $${paramIndex} OR 
        s.notes ILIKE $${paramIndex} OR
        c.name ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (status) {
      conditions.push(`s.status = $${paramIndex}`)
      values.push(status)
      paramIndex++
    }

    if (type) {
      conditions.push(`s.type = $${paramIndex}`)
      values.push(type)
      paramIndex++
    }

    if (cariId) {
      conditions.push(`s."cariId" = $${paramIndex}`)
      values.push(cariId)
      paramIndex++
    }

    if (startDate) {
      conditions.push(`s."departureDate" >= $${paramIndex}`)
      values.push(new Date(startDate))
      paramIndex++
    }

    if (endDate) {
      conditions.push(`s."departureDate" <= $${paramIndex}`)
      values.push(new Date(endDate))
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as count
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      ${whereClause}
    `
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch shipments with relations
    const shipmentsQuery = `
      SELECT 
        s.*,
        json_build_object(
          'name', c.name,
          'code', c.code,
          'phone', c.phone
        ) as cariler,
        json_build_object(
          'plate', v.plate,
          'brand', v.brand,
          'model', v.model
        ) as vehicle
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      LEFT JOIN vehicles v ON s."vehicleId" = v.id
      ${whereClause}
      ORDER BY s."${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, (page - 1) * limit)
    
    const shipmentsResult = await client.query(shipmentsQuery, values)
    const shipments = shipmentsResult.rows

    // Get shipment items for each shipment
    if (shipments.length > 0) {
      const shipmentIds = shipments.map(s => s.id)
      const itemsQuery = `
        SELECT 
          si.*,
          json_build_object(
            'name', p.name,
            'code', p.code,
            'unit', p.unit
          ) as product
        FROM "ShipmentItem" si
        LEFT JOIN products p ON si."productId" = p.id
        WHERE si."shipmentId" = ANY($1)
      `
      const itemsResult = await client.query(itemsQuery, [shipmentIds])
      
      // Group items by shipmentId
      const itemsByShipment = itemsResult.rows.reduce((acc, item) => {
        if (!acc[item.shipmentId]) acc[item.shipmentId] = []
        acc[item.shipmentId].push(item)
        return acc
      }, {} as Record<string, any[]>)
      
      // Attach items to shipments
      shipments.forEach(shipment => {
        shipment.items = itemsByShipment[shipment.id] || []
      })
    }

    // Calculate statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COALESCE(SUM(cost), 0) as "totalCost",
        COALESCE(SUM(weight), 0) as "totalWeight",
        COALESCE(SUM(volume), 0) as "totalVolume",
        COUNT(CASE WHEN status = 'PLANNED' THEN 1 END) as planned,
        COUNT(CASE WHEN status = 'IN_TRANSIT' THEN 1 END) as "inTransit",
        COUNT(CASE WHEN status = 'DELIVERED' THEN 1 END) as delivered,
        COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled,
        COUNT(CASE WHEN type = 'GIDEN' THEN 1 END) as outgoing,
        COUNT(CASE WHEN type = 'GELEN' THEN 1 END) as incoming,
        COUNT(CASE WHEN DATE("createdAt") = CURRENT_DATE THEN 1 END) as "todayCount"
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      ${whereClause}
    `
    const statsResult = await client.query(statsQuery, values.slice(0, paramIndex - 3))
    const stats = statsResult.rows[0]

    await client.end()

    return NextResponse.json({
      success: true,
      data: shipments,
      statistics: {
        total: parseInt(stats.total),
        totalCost: parseFloat(stats.totalCost),
        totalWeight: parseFloat(stats.totalWeight),
        totalVolume: parseFloat(stats.totalVolume),
        todayCount: parseInt(stats.todayCount),
        planned: parseInt(stats.planned),
        inTransit: parseInt(stats.inTransit),
        delivered: parseInt(stats.delivered),
        cancelled: parseInt(stats.cancelled),
        outgoing: parseInt(stats.outgoing),
        incoming: parseInt(stats.incoming)
      },
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching shipments:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch shipments" },
      { status: 500 }
    )
  }
}

// POST: Create new shipment
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = createShipmentSchema.parse(body)

    // Generate shipment code if needed
    if (!validatedData.code) {
      const date = new Date()
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      
      // Get today's shipment count
      const countResult = await client.query(
        `SELECT COUNT(*) as count FROM shipments WHERE DATE("createdAt") = CURRENT_DATE`
      )
      const todayCount = parseInt(countResult.rows[0].count)
      
      const sequence = String(todayCount + 1).padStart(4, '0')
      validatedData.code = `SEV-${year}${month}${day}-${sequence}`
    }

    // Check if customer exists
    const customerResult = await client.query(
      'SELECT id FROM cariler WHERE id = $1',
      [validatedData.cariId]
    )

    if (customerResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Customer not found" },
        { status: 400 }
      )
    }

    // Start transaction
    await client.query('BEGIN')

    try {
      // Create the shipment
      const { items, ...shipmentData } = validatedData
      
      const shipmentResult = await client.query(
        `INSERT INTO shipments (
          code, type, "cariId", "vehicleId", "departureDate", "arrivalDate",
          origin, destination, status, weight, volume, cost, notes,
          "logisticCompanyId", "logisticDriverId", "logisticVehicleId",
          priority, "urgencyLevel", "specialInstructions", "requiresApproval",
          "estimatedCost", "actualCost", "createdAt", "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          $14, $15, $16, $17, $18, $19, $20, $21, $22, NOW(), NOW()
        ) RETURNING *`,
        [
          shipmentData.code,
          shipmentData.type,
          shipmentData.cariId,
          shipmentData.vehicleId,
          new Date(shipmentData.departureDate),
          shipmentData.arrivalDate ? new Date(shipmentData.arrivalDate) : null,
          shipmentData.origin,
          shipmentData.destination,
          shipmentData.status,
          shipmentData.weight,
          shipmentData.volume,
          shipmentData.cost,
          shipmentData.notes,
          shipmentData.logisticCompanyId,
          shipmentData.logisticDriverId,
          shipmentData.logisticVehicleId,
          shipmentData.priority,
          shipmentData.urgencyLevel,
          shipmentData.specialInstructions,
          shipmentData.requiresApproval,
          shipmentData.estimatedCost,
          shipmentData.actualCost
        ]
      )

      const shipment = shipmentResult.rows[0]

      // Create shipment items if provided
      if (items && items.length > 0) {
        for (const item of items) {
          await client.query(
            `INSERT INTO "ShipmentItem" ("shipmentId", "productId", quantity, unit, "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, NOW(), NOW())`,
            [shipment.id, item.productId, item.quantity, item.unit]
          )
        }
      }

      await client.query('COMMIT')
      await client.end()

      return NextResponse.json({
        success: true,
        data: shipment,
        message: "Shipment created successfully"
      })
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error: any) {
    console.error("Error creating shipment:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create shipment" },
      { status: 500 }
    )
  }
}

// PUT: Update shipment
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = updateShipmentSchema.parse(body)
    const { id, items, ...updateData } = validatedData

    // Check if shipment exists
    const existingResult = await client.query(
      'SELECT * FROM shipments WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    // Start transaction
    await client.query('BEGIN')

    try {
      // Build update query dynamically
      const updateFields: string[] = []
      const updateValues: any[] = []
      let paramIndex = 1

      Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key === 'departureDate' || key === 'arrivalDate') {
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
        UPDATE shipments 
        SET ${updateFields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `

      const updateResult = await client.query(updateQuery, updateValues)
      const updatedShipment = updateResult.rows[0]

      // Update items if provided
      if (items !== undefined) {
        // Delete existing items
        await client.query('DELETE FROM "ShipmentItem" WHERE "shipmentId" = $1', [id])

        // Create new items
        if (items.length > 0) {
          for (const item of items) {
            await client.query(
              `INSERT INTO "ShipmentItem" ("shipmentId", "productId", quantity, unit, "createdAt", "updatedAt")
               VALUES ($1, $2, $3, $4, NOW(), NOW())`,
              [id, item.productId, item.quantity, item.unit]
            )
          }
        }
      }

      await client.query('COMMIT')
      await client.end()

      return NextResponse.json({
        success: true,
        data: updatedShipment,
        message: "Shipment updated successfully"
      })
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error: any) {
    console.error("Error updating shipment:", error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update shipment" },
      { status: 500 }
    )
  }
}

// DELETE: Delete shipment
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Shipment ID is required" },
        { status: 400 }
      )
    }

    // Check if shipment exists
    const shipmentResult = await client.query(
      'SELECT status FROM shipments WHERE id = $1',
      [id]
    )

    if (shipmentResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    const shipment = shipmentResult.rows[0]

    // Don't delete if shipment is in transit or delivered
    if (shipment.status === "IN_TRANSIT" || shipment.status === "DELIVERED") {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Cannot delete shipment that is in transit or delivered" },
        { status: 400 }
      )
    }

    // Delete the shipment (cascade will handle related records)
    await client.query('DELETE FROM shipments WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({
      success: true,
      message: "Shipment deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting shipment:", error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete shipment" },
      { status: 500 }
    )
  }
}
