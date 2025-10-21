import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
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
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const companyId = searchParams.get("companyId")
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { licenseNumber: { contains: search, mode: "insensitive" } },
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } }
      ]
    }
    
    if (companyId) {
      where.companyId = companyId
    }
    
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true"
    }

    // Get total count for pagination
    const totalCount = await prisma.logisticDriver.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch drivers with pagination and relations
    const drivers = await prisma.logisticDriver.findMany({
      where,
      include: {
        company: {
          select: { id: true, name: true, code: true, phone: true }
        },
        shipments: {
          where: {
            status: { in: ["PLANNED", "IN_TRANSIT"] }
          },
          select: { id: true, code: true, status: true, departureDate: true }
        },
        trackings: {
          orderBy: { timestamp: 'desc' },
          take: 1,
          select: { id: true, status: true, timestamp: true, address: true }
        },
        _count: {
          select: {
            shipments: true,
            trackings: true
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
    const stats = {
      total: totalCount,
      active: await prisma.logisticDriver.count({ where: { isActive: true } }),
      inactive: await prisma.logisticDriver.count({ where: { isActive: false } }),
      activeShipments: await prisma.shipment.count({
        where: {
          logisticDriverId: { not: null },
          status: { in: ["PLANNED", "IN_TRANSIT"] }
        }
      }),
      averageRating: await prisma.logisticDriver.aggregate({
        where: { rating: { not: null } },
        _avg: { rating: true }
      }).then(result => result._avg.rating || 0),
      byCompany: await prisma.logisticDriver.groupBy({
        by: ["companyId"],
        _count: { id: true }
      }).catch(() => [])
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
    console.error("Error fetching logistics drivers:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch logistics drivers" },
      { status: 500 }
    )
  }
}

// POST: Create new logistics driver
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createDriverSchema.parse(body)

    // Check if company exists
    const company = await prisma.logisticCompany.findUnique({
      where: { id: validatedData.companyId }
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: "Logistics company not found" },
        { status: 400 }
      )
    }

    // Check if license number already exists
    const existingDriver = await prisma.logisticDriver.findUnique({
      where: { licenseNumber: validatedData.licenseNumber }
    })

    if (existingDriver) {
      return NextResponse.json(
        { success: false, error: "License number already exists" },
        { status: 400 }
      )
    }

    // Create the driver
    const driver = await prisma.logisticDriver.create({
      data: validatedData,
      include: {
        company: {
          select: { id: true, name: true, code: true }
        },
        _count: {
          select: {
            shipments: true,
            trackings: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Logistics driver created successfully"
    })
  } catch (error: any) {
    console.error("Error creating logistics driver:", error)
    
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
  try {
    const body = await request.json()
    const validatedData = updateDriverSchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if driver exists
    const existingDriver = await prisma.logisticDriver.findUnique({
      where: { id }
    })

    if (!existingDriver) {
      return NextResponse.json(
        { success: false, error: "Logistics driver not found" },
        { status: 404 }
      )
    }

    // Check if company exists (if being updated)
    if (updateData.companyId) {
      const company = await prisma.logisticCompany.findUnique({
        where: { id: updateData.companyId }
      })

      if (!company) {
        return NextResponse.json(
          { success: false, error: "Logistics company not found" },
          { status: 400 }
        )
      }
    }

    // Check if license number conflicts with another driver
    if (updateData.licenseNumber && updateData.licenseNumber !== existingDriver.licenseNumber) {
      const licenseExists = await prisma.logisticDriver.findFirst({
        where: { 
          licenseNumber: updateData.licenseNumber,
          id: { not: id }
        }
      })

      if (licenseExists) {
        return NextResponse.json(
          { success: false, error: "License number already exists" },
          { status: 400 }
        )
      }
    }

    // Update the driver
    const driver = await prisma.logisticDriver.update({
      where: { id },
      data: updateData,
      include: {
        company: {
          select: { id: true, name: true, code: true }
        },
        shipments: {
          where: { status: { in: ["PLANNED", "IN_TRANSIT"] } },
          select: { id: true, code: true, status: true }
        },
        _count: {
          select: {
            shipments: true,
            trackings: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: driver,
      message: "Logistics driver updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating logistics driver:", error)
    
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
    const driver = await prisma.logisticDriver.findUnique({
      where: { id },
      include: {
        shipments: {
          where: { status: { in: ["PLANNED", "IN_TRANSIT"] } }
        }
      }
    })

    if (!driver) {
      return NextResponse.json(
        { success: false, error: "Logistics driver not found" },
        { status: 404 }
      )
    }

    // Don't delete if there are active shipments
    if (driver.shipments.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete driver with active shipments" },
        { status: 400 }
      )
    }

    // Delete the driver (cascade will handle related records)
    await prisma.logisticDriver.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: "Logistics driver deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting logistics driver:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete logistics driver" },
      { status: 500 }
    )
  }
}