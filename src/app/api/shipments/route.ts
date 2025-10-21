import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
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
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") as "PLANNED" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED" | null
    const type = searchParams.get("type") as "GIDEN" | "GELEN" | null
    const cariId = searchParams.get("cariId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { origin: { contains: search, mode: "insensitive" } },
        { destination: { contains: search, mode: "insensitive" } },
        { notes: { contains: search, mode: "insensitive" } },
        { cariler: { name: { contains: search, mode: "insensitive" } } }
      ]
    }
    
    if (status) {
      where.status = status
    }
    
    if (type) {
      where.type = type
    }
    
    if (cariId) {
      where.cariId = cariId
    }
    
    if (startDate || endDate) {
      where.departureDate = {}
      if (startDate) where.departureDate.gte = new Date(startDate)
      if (endDate) where.departureDate.lte = new Date(endDate)
    }

    // Get total count for pagination
    const totalCount = await prisma.shipment.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch shipments with pagination and relations
    const shipments = await prisma.shipment.findMany({
      where,
      include: {
        cariler: {
          select: { name: true, code: true, phone: true }
        },
        vehicle: {
          select: { plate: true, brand: true, model: true }
        },
        items: {
          include: {
            product: {
              select: { name: true, code: true, unit: true }
            }
          }
        }
      },
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    })

    // Calculate statistics
    const statistics = await prisma.shipment.aggregate({
      where,
      _count: { id: true },
      _sum: {
        cost: true,
        weight: true,
        volume: true
      }
    })

    const statusCounts = await prisma.shipment.groupBy({
      by: ["status"],
      _count: { id: true }
    })

    const typeCounts = await prisma.shipment.groupBy({
      by: ["type"],
      _count: { id: true }
    })

    // Count today's shipments
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayCount = await prisma.shipment.count({
      where: {
        createdAt: { gte: today }
      }
    })

    const stats = {
      total: statistics._count.id || 0,
      totalCost: statistics._sum.cost || 0,
      totalWeight: statistics._sum.weight || 0,
      totalVolume: statistics._sum.volume || 0,
      todayCount,
      planned: statusCounts.find(s => s.status === "PLANNED")?._count.id || 0,
      inTransit: statusCounts.find(s => s.status === "IN_TRANSIT")?._count.id || 0,
      delivered: statusCounts.find(s => s.status === "DELIVERED")?._count.id || 0,
      cancelled: statusCounts.find(s => s.status === "CANCELLED")?._count.id || 0,
      outgoing: typeCounts.find(t => t.type === "GIDEN")?._count.id || 0,
      incoming: typeCounts.find(t => t.type === "GELEN")?._count.id || 0
    }

    return NextResponse.json({
      success: true,
      data: shipments,
      statistics: stats,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching shipments:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch shipments" },
      { status: 500 }
    )
  }
}

// POST: Create new shipment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createShipmentSchema.parse(body)

    // Generate shipment code if needed (auto-generated on frontend)
    if (!validatedData.code) {
      const date = new Date()
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      
      // Get today's shipment count for sequence
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayCount = await prisma.shipment.count({
        where: {
          createdAt: { gte: today }
        }
      })
      
      const sequence = String(todayCount + 1).padStart(4, '0')
      validatedData.code = `SEV-${year}${month}${day}-${sequence}`
    }

    // Check if customer exists
    const customer = await prisma.cariler.findUnique({
      where: { id: validatedData.cariId }
    })

    if (!customer) {
      return NextResponse.json(
        { success: false, error: "Customer not found" },
        { status: 400 }
      )
    }

    // Start transaction for shipment creation
    const result = await prisma.$transaction(async (tx) => {
      // Create the shipment
      const { items, ...shipmentData } = validatedData
      const shipment = await tx.shipment.create({
        data: {
          ...shipmentData,
          departureDate: new Date(validatedData.departureDate),
          arrivalDate: validatedData.arrivalDate ? new Date(validatedData.arrivalDate) : null
        }
      })

      // Create shipment items if provided
      if (items && items.length > 0) {
        await tx.shipmentItem.createMany({
          data: items.map(item => ({
            shipmentId: shipment.id,
            productId: item.productId,
            quantity: item.quantity,
            unit: item.unit
          }))
        })

        // TODO: Add stock reservations for outgoing shipments
        // Will be implemented after ensuring basic functionality works
      }

      return shipment
    })

    return NextResponse.json({
      success: true,
      data: result,
      message: "Shipment created successfully"
    })
  } catch (error: any) {
    console.error("Error creating shipment:", error)
    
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
  try {
    const body = await request.json()
    const validatedData = updateShipmentSchema.parse(body)
    const { id, items, ...updateData } = validatedData

    // Check if shipment exists
    const existingShipment = await prisma.shipment.findUnique({
      where: { id },
      include: { items: true }
    })

    if (!existingShipment) {
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    // Start transaction for update
    const result = await prisma.$transaction(async (tx) => {
      // Update the shipment
      const updatedShipment = await tx.shipment.update({
        where: { id },
        data: {
          ...updateData,
          departureDate: updateData.departureDate ? new Date(updateData.departureDate) : undefined,
          arrivalDate: updateData.arrivalDate ? new Date(updateData.arrivalDate) : undefined
        }
      })

      // Update items if provided
      if (items) {
        // Delete existing items
        await tx.shipmentItem.deleteMany({
          where: { shipmentId: id }
        })

        // Create new items
        if (items.length > 0) {
          await tx.shipmentItem.createMany({
            data: items.map(item => ({
              shipmentId: id,
              productId: item.productId,
              quantity: item.quantity,
              unit: item.unit
            }))
          })
        }
        
        // TODO: Add stock reservation update logic
      }

      return updatedShipment
    })

    return NextResponse.json({
      success: true,
      data: result,
      message: "Shipment updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating shipment:", error)
    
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
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Shipment ID is required" },
        { status: 400 }
      )
    }

    // Check if shipment exists
    const shipment = await prisma.shipment.findUnique({
      where: { id }
    })

    if (!shipment) {
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    // Don't delete if shipment is in transit or delivered
    if (shipment.status === "IN_TRANSIT" || shipment.status === "DELIVERED") {
      return NextResponse.json(
        { success: false, error: "Cannot delete shipment that is in transit or delivered" },
        { status: 400 }
      )
    }

    // Delete the shipment (cascade will handle related records)
    await prisma.shipment.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: "Shipment deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting shipment:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete shipment" },
      { status: 500 }
    )
  }
}
