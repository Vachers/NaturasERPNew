import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Validation schemas
const createDriverSchema = z.object({
  companyId: z.string().min(1, "Company ID is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  licenseNumber: z.string().min(1, "License number is required"),
  isActive: z.boolean().default(true),
  rating: z.number().min(0).max(5).optional().nullable()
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
    const companyId = searchParams.get("companyId")
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { licenseNumber: { contains: search, mode: "insensitive" } }
      ]
    }
    
    if (companyId) {
      where.companyId = companyId
    }
    
    if (isActive !== null && isActive !== undefined && isActive !== "") {
      where.isActive = isActive === "true"
    }

    // Get total count for pagination
    const totalCount = await prisma.logisticDriver.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch drivers with pagination
    const drivers = await prisma.logisticDriver.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        shipments: {
          where: {
            status: { in: ["PLANNED", "IN_TRANSIT"] }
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
    const statistics = await prisma.logisticDriver.aggregate({
      where,
      _count: {
        id: true
      }
    })

    const activeCount = await prisma.logisticDriver.count({
      where: { isActive: true }
    })

    const stats = {
      total: statistics._count.id,
      active: activeCount,
      inactive: statistics._count.id - activeCount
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
    const existingDriver = await prisma.logisticDriver.findFirst({
      where: { licenseNumber: validatedData.licenseNumber }
    })

    if (existingDriver) {
      return NextResponse.json(
        { success: false, error: "A driver with this license number already exists" },
        { status: 400 }
      )
    }

    // Check if company exists
    const company = await prisma.logisticCompany.findUnique({
      where: { id: validatedData.companyId }
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 400 }
      )
    }

    // Create the driver
    const driver = await prisma.logisticDriver.create({
      data: validatedData,
      include: {
        company: true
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
        { success: false, error: error.issues[0].message },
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
    const existingDriver = await prisma.logisticDriver.findUnique({
      where: { id },
      include: { company: true }
    })

    if (!existingDriver) {
      return NextResponse.json(
        { success: false, error: "Driver not found" },
        { status: 404 }
      )
    }

    // Check for duplicate license number if it's being changed
    if (updateData.licenseNumber && updateData.licenseNumber !== existingDriver.licenseNumber) {
      const duplicateDriver = await prisma.logisticDriver.findFirst({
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

    // If companyId is being changed, check if company exists
    if (updateData.companyId && updateData.companyId !== existingDriver.companyId) {
      const company = await prisma.logisticCompany.findUnique({
        where: { id: updateData.companyId }
      })

      if (!company) {
        return NextResponse.json(
          { success: false, error: "Company not found" },
          { status: 400 }
        )
      }
    }

    // Update the driver
    const driver = await prisma.logisticDriver.update({
      where: { id },
      data: updateData,
      include: {
        company: true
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
        { success: false, error: error.issues[0].message },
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
    const driver = await prisma.logisticDriver.findUnique({
      where: { id },
      include: {
        shipments: {
          where: {
            status: { in: ["PLANNED", "IN_TRANSIT"] }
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
    await prisma.logisticDriver.delete({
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
