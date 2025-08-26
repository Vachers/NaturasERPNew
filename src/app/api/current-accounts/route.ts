import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { CariType } from "@prisma/client"

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const search = searchParams.get("search") || ""
    const type = searchParams.get("type") as CariType | "all" || "all"
    const status = searchParams.get("status") || "all"
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build where conditions
    const where: any = {}
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { taxNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    if (type !== "all") {
      where.type = type
    }
    
    if (status !== "all") {
      where.isActive = status === "active"
    }

    // Get total count
    const totalCount = await db.cari.count({ where })

    // Get paginated data
    const cariList = await db.cari.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: {
          select: {
            movements: true,
            shipments: true,
            documents: true
          }
        }
      }
    })

    // Calculate balance for each cari
    const cariWithBalance = await Promise.all(
      cariList.map(async (cari) => {
        const movements = await db.cariMovement.findMany({
          where: { cariId: cari.id }
        })
        
        const balance = movements.reduce((acc, movement) => {
          if (movement.type === "BORC") {
            return acc - movement.amount
          } else {
            return acc + movement.amount
          }
        }, 0)

        return {
          ...cari,
          balance
        }
      })
    )

    return NextResponse.json({
      data: cariWithBalance,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    })
  } catch (error) {
    console.error("Error fetching cari list:", error)
    return NextResponse.json(
      { error: "Failed to fetch cari list" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Type mapping from frontend to database
    const typeMap: Record<string, CariType> = {
      "customer": "MUSTERI",
      "supplier": "TEDARIKCI", 
      "employee": "PERSONEL",
      "both": "MUSTERI", // Both means customer in this context
      "other": "DIGER"
    }

    const cari = await db.cari.create({
      data: {
        code: body.code,
        name: body.name,
        type: typeMap[body.type] || "DIGER",
        taxNumber: body.taxNumber || null,
        taxOffice: body.taxOffice || null,
        address: body.address || null,
        phone: body.phone || null,
        email: body.email || null,
        website: body.website || null,
        contactPerson: body.contactPerson || null,
        creditLimit: body.creditLimit || null,
        notes: body.notes || null,
        isActive: body.isActive ?? true
      }
    })

    return NextResponse.json(cari, { status: 201 })
  } catch (error: any) {
    console.error("Error creating cari:", error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: "Cari code already exists" },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to create cari" },
      { status: 500 }
    )
  }
}
