import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Validation schemas
const createDriverSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email().optional().nullable(),
  licenseNumber: z.string().min(1, "License number is required"),
  licenseType: z.string().min(1, "License type is required"),
  licenseExpiry: z.string().datetime().optional().nullable(),
  nationalId: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  emergencyPhone: z.string().optional().nullable(),
  bloodType: z.string().optional().nullable(),
  status: z.enum(["active", "inactive", "on_leave"]).default("active"),
  available: z.boolean().default(true),
  joinedDate: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
  vehicleId: z.string().optional().nullable()
})

const updateDriverSchema = createDriverSchema.partial().extend({
  id: z.string().min(1, "Driver ID is required")
})

// GET: Fetch drivers with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const available = searchParams.get("available")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { licenseNumber: { contains: search, mode: "insensitive" } },
        { nationalId: { contains: search, mode: "insensitive" } }
      ]
    }
    
    if (status) {
      where.status = status
    }
    
    if (available !== null && available !== undefined && available !== "") {
      where.available = available === "true"
    }

    // Get total count for pagination
    const totalCount = await prisma.driver.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch drivers with pagination
    const drivers = await prisma.driver.findMany({
      where,
      include: {
        vehicle: {
          select: {
            id: true,
            plate: true,
            brand: true,
            model: true,
            type: true
          }
        },
        shipments: {
          where: {
            status: { in: ["pending", "in_transit", "loading"] }
          },
          select: {
            id: true,
            status: true
          }
        },
        _count: {
          select: {
            shipments: true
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
    const statistics = await prisma.driver.aggregate({
      where,
      _count: {
        id: true
      }
    })

    const statusCounts = await prisma.driver.groupBy({
      by: ["status"],
      _count: {
        id: true
      }
    })

    const availableCount = await prisma.driver.count({
      where: { available: true, status: "active" }
    })

    const stats = {
      total: statistics._count.id,
      active: statusCounts.find(s => s.status === "active")?._count.id || 0,
      inactive: statusCounts.find(s => s.status === "inactive")?._count.id || 0,
      onLeave: statusCounts.find(s => s.status === "on_leave")?._count.id || 0,
      available: availableCount
    }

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
    console.error("Error fetching drivers:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch drivers" },
      { status: 500 }
    )
  }
}

// POST: Create new driver
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createDriverSchema.parse(body)

    // Check for duplicate license number
    const existingDriver = await prisma.driver.findFirst({
      where: { licenseNumber: validatedData.licenseNumber }
    })

    if (existingDriver) {
      return NextResponse.json(
        { success: false, error: "A driver with this license number already exists" },
        { status: 400 }
      )
    }

    // If vehicleId is provided, check if vehicle exists and is available
    if (validatedData.vehicleId) {
      const vehicle = await prisma.vehicle.findUnique({
        where: { id: validatedData.vehicleId },
        include: { driver: true }
      })

      if (!vehicle) {
        return NextResponse.json(
          { success: false, error: "Vehicle not found" },
          { status: 400 }
        )
      }

      if (vehicle.driver) {
        return NextResponse.json(
          { success: false, error: "Vehicle is already assigned to another driver" },
          { status: 400 }
        )
      }
    }

    // Create the driver
    const driver = await prisma.driver.create({
      data: {
        ...validatedData,
        licenseExpiry: validatedData.licenseExpiry ? new Date(validatedData.licenseExpiry) : null,
        joinedDate: validatedData.joinedDate ? new Date(validatedData.joinedDate) : new Date()
      },
      include: {
        vehicle: true
      }
    })

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Driver created successfully"
    })
  } catch (error: any) {
    console.error("Error creating driver:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create driver" },
      { status: 500 }
    )
  }
}

// PUT: Update driver
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = updateDriverSchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if driver exists
    const existingDriver = await prisma.driver.findUnique({
      where: { id },
      include: { vehicle: true }
    })

    if (!existingDriver) {
      return NextResponse.json(
        { success: false, error: "Driver not found" },
        { status: 404 }
      )
    }

    // Check for duplicate license number if it's being changed
    if (updateData.licenseNumber && updateData.licenseNumber !== existingDriver.licenseNumber) {
      const duplicateDriver = await prisma.driver.findFirst({
        where: {
          licenseNumber: updateData.licenseNumber,
          NOT: { id }
        }
      })

      if (duplicateDriver) {
        return NextResponse.json(
          { success: false, error: "Another driver with this license number already exists" },
          { status: 400 }
        )
      }
    }

    // If vehicleId is being changed, check availability
    if (updateData.vehicleId && updateData.vehicleId !== existingDriver.vehicleId) {
      const vehicle = await prisma.vehicle.findUnique({
        where: { id: updateData.vehicleId },
        include: { driver: true }
      })

      if (!vehicle) {
        return NextResponse.json(
          { success: false, error: "Vehicle not found" },
          { status: 400 }
        )
      }

      if (vehicle.driver && vehicle.driver.id !== id) {
        return NextResponse.json(
          { success: false, error: "Vehicle is already assigned to another driver" },
          { status: 400 }
        )
      }
    }

    // Update the driver
    const driver = await prisma.driver.update({
      where: { id },
      data: {
        ...updateData,
        licenseExpiry: updateData.licenseExpiry ? new Date(updateData.licenseExpiry) : undefined,
        joinedDate: updateData.joinedDate ? new Date(updateData.joinedDate) : undefined
      },
      include: {
        vehicle: true
      }
    })

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Driver updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating driver:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update driver" },
      { status: 500 }
    )
  }
}

// DELETE: Delete driver
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Driver ID is required" },
        { status: 400 }
      )
    }

    // Check if driver exists
    const driver = await prisma.driver.findUnique({
      where: { id },
      include: {
        shipments: {
          where: {
            status: { in: ["pending", "in_transit", "loading"] }
          }
        }
      }
    })

    if (!driver) {
      return NextResponse.json(
        { success: false, error: "Driver not found" },
        { status: 404 }
      )
    }

    // Check if driver has active shipments
    if (driver.shipments.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete driver with active shipments" },
        { status: 400 }
      )
    }

    // Delete the driver
    await prisma.driver.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: "Driver deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting driver:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete driver" },
      { status: 500 }
    )
  }
}
