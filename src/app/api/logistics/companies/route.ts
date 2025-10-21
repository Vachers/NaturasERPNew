import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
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
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const isActive = searchParams.get("isActive")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { contactPerson: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } }
      ]
    }
    
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true"
    }

    // Get total count for pagination
    const totalCount = await prisma.logisticCompany.count({ where })
    const totalPages = Math.ceil(totalCount / limit)

    // Fetch companies with pagination and relations
    const companies = await prisma.logisticCompany.findMany({
      where,
      include: {
        drivers: {
          where: { isActive: true },
          select: { id: true, firstName: true, lastName: true, phone: true }
        },
        vehicles: {
          where: { isActive: true },
          select: { id: true, plate: true, brand: true, model: true, vehicleType: true }
        },
        shipments: {
          where: {
            status: { in: ["PLANNED", "IN_TRANSIT"] }
          },
          select: { id: true, code: true, status: true }
        },
        _count: {
          select: {
            drivers: true,
            vehicles: true,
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
      active: await prisma.logisticCompany.count({ where: { isActive: true } }),
      inactive: await prisma.logisticCompany.count({ where: { isActive: false } }),
      totalDrivers: await prisma.logisticDriver.count(),
      totalVehicles: await prisma.logisticVehicle.count(),
      activeShipments: await prisma.shipment.count({
        where: {
          logisticCompanyId: { not: null },
          status: { in: ["PLANNED", "IN_TRANSIT"] }
        }
      })
    }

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
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch logistics companies" },
      { status: 500 }
    )
  }
}

// POST: Create new logistics company
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createCompanySchema.parse(body)

    // Check if code already exists
    const existingCompany = await prisma.logisticCompany.findUnique({
      where: { code: validatedData.code }
    })

    if (existingCompany) {
      return NextResponse.json(
        { success: false, error: "Company code already exists" },
        { status: 400 }
      )
    }

    // Create the company
    const company = await prisma.logisticCompany.create({
      data: {
        ...validatedData,
        contractStart: validatedData.contractStart ? new Date(validatedData.contractStart) : null,
        contractEnd: validatedData.contractEnd ? new Date(validatedData.contractEnd) : null
      },
      include: {
        _count: {
          select: {
            drivers: true,
            vehicles: true,
            shipments: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: company,
      message: "Logistics company created successfully"
    })
  } catch (error: any) {
    console.error("Error creating logistics company:", error)
    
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
  try {
    const body = await request.json()
    const validatedData = updateCompanySchema.parse(body)
    const { id, ...updateData } = validatedData

    // Check if company exists
    const existingCompany = await prisma.logisticCompany.findUnique({
      where: { id }
    })

    if (!existingCompany) {
      return NextResponse.json(
        { success: false, error: "Logistics company not found" },
        { status: 404 }
      )
    }

    // Check if code conflicts with another company
    if (updateData.code && updateData.code !== existingCompany.code) {
      const codeExists = await prisma.logisticCompany.findFirst({
        where: { 
          code: updateData.code,
          id: { not: id }
        }
      })

      if (codeExists) {
        return NextResponse.json(
          { success: false, error: "Company code already exists" },
          { status: 400 }
        )
      }
    }

    // Update the company
    const company = await prisma.logisticCompany.update({
      where: { id },
      data: {
        ...updateData,
        contractStart: updateData.contractStart ? new Date(updateData.contractStart) : undefined,
        contractEnd: updateData.contractEnd ? new Date(updateData.contractEnd) : undefined
      },
      include: {
        drivers: {
          select: { id: true, firstName: true, lastName: true, phone: true }
        },
        vehicles: {
          select: { id: true, plate: true, brand: true, model: true }
        },
        _count: {
          select: {
            drivers: true,
            vehicles: true,
            shipments: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: company,
      message: "Logistics company updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating logistics company:", error)
    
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
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Company ID is required" },
        { status: 400 }
      )
    }

    // Check if company exists
    const company = await prisma.logisticCompany.findUnique({
      where: { id },
      include: {
        shipments: {
          where: { status: { in: ["PLANNED", "IN_TRANSIT"] } }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: "Logistics company not found" },
        { status: 404 }
      )
    }

    // Don't delete if there are active shipments
    if (company.shipments.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete company with active shipments" },
        { status: 400 }
      )
    }

    // Delete the company (cascade will handle related records)
    await prisma.logisticCompany.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: "Logistics company deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting logistics company:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete logistics company" },
      { status: 500 }
    )
  }
}