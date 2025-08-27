import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Validation schemas
const createShipmentSchema = z.object({
  shipmentNumber: z.string().optional(),
  customerId: z.string().min(1, "Customer is required"),
  customerName: z.string().min(1, "Customer name is required"),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  loadDate: z.string().datetime(),
  deliveryDate: z.string().datetime().optional().nullable(),
  vehicleType: z.string().min(1, "Vehicle type is required"),
  vehiclePlate: z.string().optional().nullable(),
  driverName: z.string().optional().nullable(),
  driverPhone: z.string().optional().nullable(),
  driverLicense: z.string().optional().nullable(),
  loadType: z.string().min(1, "Load type is required"),
  loadAmount: z.number().positive("Load amount must be positive"),
  loadUnit: z.string().min(1, "Load unit is required"),
  distance: z.number().positive().optional().nullable(),
  price: z.number().positive("Price must be positive"),
  currency: z.string().default("TRY"),
  paymentStatus: z.enum(["pending", "partial", "paid"]).default("pending"),
  status: z.enum(["pending", "loading", "in_transit", "delivered", "cancelled"]).default("pending"),
  notes: z.string().optional().nullable(),
  transportCompany: z.string().optional().nullable(),
  transportContact: z.string().optional().nullable(),
  waybillNumber: z.string().optional().nullable(),
  invoiceNumber: z.string().optional().nullable()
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
    const status = searchParams.get("status")
    const customerId = searchParams.get("customerId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const paymentStatus = searchParams.get("paymentStatus")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { shipmentNumber: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { origin: { contains: search, mode: "insensitive" } },
        { destination: { contains: search, mode: "insensitive" } },
        { vehiclePlate: { contains: search, mode: "insensitive" } },
        { driverName: { contains: search, mode: "insensitive" } },
        { waybillNumber: { contains: search, mode: "insensitive" } },
        { invoiceNumber: { contains: search, mode: "insensitive" } }
      ]
    }
    
    if (status) {
      where.status = status
    }
    
    if (customerId) {
      where.customerId = customerId
    }
    
    if (paymentStatus) {
      where.paymentStatus = paymentStatus
    }
    
    if (startDate || endDate) {
      where.loadDate = {}
      if (startDate) where.loadDate.gte = new Date(startDate)
      if (endDate) where.loadDate.lte = new Date(endDate)
    }

    // Get total count for pagination
    const totalCount = await prisma.shipment.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch shipments with pagination
    const shipments = await prisma.shipment.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    })

    // Calculate statistics
    const statistics = await prisma.shipment.aggregate({
      where,
      _count: {
        id: true
      },
      _sum: {
        price: true,
        distance: true,
        loadAmount: true
      }
    })

    const statusCounts = await prisma.shipment.groupBy({
      by: ["status"],
      _count: {
        id: true
      }
    })

    const paymentCounts = await prisma.shipment.groupBy({
      by: ["paymentStatus"],
      _count: {
        id: true
      }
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
      total: statistics._count.id,
      totalRevenue: statistics._sum.price || 0,
      totalDistance: statistics._sum.distance || 0,
      totalLoad: statistics._sum.loadAmount || 0,
      todayCount,
      pending: statusCounts.find(s => s.status === "pending")?._count.id || 0,
      loading: statusCounts.find(s => s.status === "loading")?._count.id || 0,
      inTransit: statusCounts.find(s => s.status === "in_transit")?._count.id || 0,
      delivered: statusCounts.find(s => s.status === "delivered")?._count.id || 0,
      cancelled: statusCounts.find(s => s.status === "cancelled")?._count.id || 0,
      paymentPending: paymentCounts.find(p => p.paymentStatus === "pending")?._count.id || 0,
      paymentPartial: paymentCounts.find(p => p.paymentStatus === "partial")?._count.id || 0,
      paymentPaid: paymentCounts.find(p => p.paymentStatus === "paid")?._count.id || 0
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

    // Generate shipment number if not provided
    if (!validatedData.shipmentNumber) {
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
      validatedData.shipmentNumber = `SEV-${year}${month}${day}-${sequence}`
    }

    // If driver info is provided, save to driver table
    if (validatedData.driverName && validatedData.driverPhone && validatedData.driverLicense) {
      // Check if driver exists
      const existingDriver = await prisma.driver.findFirst({
        where: {
          OR: [
            { licenseNumber: validatedData.driverLicense },
            { phone: validatedData.driverPhone }
          ]
        }
      })

      if (!existingDriver) {
        // Create new driver
        await prisma.driver.create({
          data: {
            name: validatedData.driverName,
            phone: validatedData.driverPhone,
            licenseNumber: validatedData.driverLicense,
            licenseType: "E", // Default for truck drivers
            status: "active",
            available: false,
            notes: `Taşıma Firması: ${validatedData.transportCompany || 'Belirtilmemiş'}`
          }
        })
      }
    }

    // Create the shipment
    const shipment = await prisma.shipment.create({
      data: {
        ...validatedData,
        loadDate: new Date(validatedData.loadDate),
        deliveryDate: validatedData.deliveryDate ? new Date(validatedData.deliveryDate) : null
      }
    })

    return NextResponse.json({
      success: true,
      data: shipment,
      message: "Shipment created successfully"
    })
  } catch (error: any) {
    console.error("Error creating shipment:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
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
    const { id, ...updateData } = validatedData

    // Check if shipment exists
    const existingShipment = await prisma.shipment.findUnique({
      where: { id }
    })

    if (!existingShipment) {
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    // Update driver info if changed
    if (updateData.driverName && updateData.driverPhone && updateData.driverLicense) {
      // Check if driver exists
      const existingDriver = await prisma.driver.findFirst({
        where: {
          OR: [
            { licenseNumber: updateData.driverLicense },
            { phone: updateData.driverPhone }
          ]
        }
      })

      if (!existingDriver) {
        // Create new driver
        await prisma.driver.create({
          data: {
            name: updateData.driverName,
            phone: updateData.driverPhone,
            licenseNumber: updateData.driverLicense,
            licenseType: "E",
            status: "active",
            available: false,
            notes: `Taşıma Firması: ${updateData.transportCompany || 'Belirtilmemiş'}`
          }
        })
      }
    }

    // Update the shipment
    const shipment = await prisma.shipment.update({
      where: { id },
      data: {
        ...updateData,
        loadDate: updateData.loadDate ? new Date(updateData.loadDate) : undefined,
        deliveryDate: updateData.deliveryDate ? new Date(updateData.deliveryDate) : undefined
      }
    })

    return NextResponse.json({
      success: true,
      data: shipment,
      message: "Shipment updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating shipment:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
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

    // Don't delete if shipment is in transit
    if (shipment.status === "in_transit" || shipment.status === "loading") {
      return NextResponse.json(
        { success: false, error: "Cannot delete shipment that is in transit or loading" },
        { status: 400 }
      )
    }

    // Delete the shipment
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
