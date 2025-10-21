import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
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

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { plate: { contains: search, mode: "insensitive" } },
        { brand: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } }
      ]
    }
    
    if (companyId) {
      where.companyId = companyId
    }
    
    if (vehicleType) {
      where.vehicleType = vehicleType
    }
    
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true"
    }

    // Get total count for pagination
    const totalCount = await prisma.logisticVehicle.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch vehicles with pagination and relations
    const vehicles = await prisma.logisticVehicle.findMany({
      where,
      include: {
        company: {
          select: { id: true, name: true, code: true, phone: true }
        },
        shipments: {
          where: {
            status: { in: ["PLANNED", "IN_TRANSIT"] }
          },
          select: { id: true, code: true, status: true, departureDate: true },
          orderBy: { departureDate: 'desc' },
          take: 5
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
    const stats = {
      total: totalCount,
      active: await prisma.logisticVehicle.count({ where: { isActive: true } }),
      inactive: await prisma.logisticVehicle.count({ where: { isActive: false } }),
      activeShipments: await prisma.shipment.count({
        where: {
          logisticVehicleId: { not: null },
          status: { in: ["PLANNED", "IN_TRANSIT"] }
        }
      }),
      byType: {
        truck: await prisma.logisticVehicle.count({ where: { vehicleType: "TRUCK" } }),
        van: await prisma.logisticVehicle.count({ where: { vehicleType: "VAN" } }),
        pickup: await prisma.logisticVehicle.count({ where: { vehicleType: "PICKUP" } }),
        trailer: await prisma.logisticVehicle.count({ where: { vehicleType: "TRAILER" } }),
        container: await prisma.logisticVehicle.count({ where: { vehicleType: "CONTAINER" } })
      },
      totalCapacity: await prisma.logisticVehicle.aggregate({
        where: { capacity: { not: null }, isActive: true },
        _sum: { capacity: true }
      }).then(result => result._sum.capacity || 0),
      byCompany: await prisma.logisticVehicle.groupBy({
        by: ["companyId"],
        _count: { id: true }
      }).catch(() => [])
    }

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
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch logistics vehicles" },
      { status: 500 }
    )
  }
}

// POST: Create new logistics vehicle
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createVehicleSchema.parse(body)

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

    // Check if license plate already exists
    const existingVehicle = await prisma.logisticVehicle.findUnique({
      where: { plate: validatedData.plate }
    })

    if (existingVehicle) {
      return NextResponse.json(
        { success: false, error: "License plate already exists" },
        { status: 400 }
      )
    }

    // Create the vehicle
    const vehicle = await prisma.logisticVehicle.create({
      data: validatedData,
      include: {
        company: {
          select: { id: true, name: true, code: true }
        },
        _count: {
          select: {
            shipments: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: vehicle,
      message: "Logistics vehicle created successfully"
    })
  } catch (error: any) {
    console.error("Error creating logistics vehicle:", error)
    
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
  try {
    const body = await request.json()
    const validatedData = updateVehicleSchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if vehicle exists
    const existingVehicle = await prisma.logisticVehicle.findUnique({
      where: { id }
    })

    if (!existingVehicle) {
      return NextResponse.json(
        { success: false, error: "Logistics vehicle not found" },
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

    // Check if license plate conflicts with another vehicle
    if (updateData.plate && updateData.plate !== existingVehicle.plate) {
      const plateExists = await prisma.logisticVehicle.findFirst({
        where: { 
          plate: updateData.plate,
          id: { not: id }
        }
      })

      if (plateExists) {
        return NextResponse.json(
          { success: false, error: "License plate already exists" },
          { status: 400 }
        )
      }
    }

    // Update the vehicle
    const vehicle = await prisma.logisticVehicle.update({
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
            shipments: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: vehicle,
      message: "Logistics vehicle updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating logistics vehicle:", error)
    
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
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Vehicle ID is required" },
        { status: 400 }
      )
    }

    // Check if vehicle exists
    const vehicle = await prisma.logisticVehicle.findUnique({
      where: { id },
      include: {
        shipments: {
          where: { status: { in: ["PLANNED", "IN_TRANSIT"] } }
        }
      }
    })

    if (!vehicle) {
      return NextResponse.json(
        { success: false, error: "Logistics vehicle not found" },
        { status: 404 }
      )
    }

    // Don't delete if there are active shipments
    if (vehicle.shipments.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete vehicle with active shipments" },
        { status: 400 }
      )
    }

    // Delete the vehicle (cascade will handle related records)
    await prisma.logisticVehicle.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: "Logistics vehicle deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting logistics vehicle:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete logistics vehicle" },
      { status: 500 }
    )
  }
}