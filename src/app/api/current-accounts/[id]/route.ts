import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { CariType } from "@prisma/client"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cari = await db.cari.findUnique({
      where: { id: params.id },
      include: {
        movements: {
          orderBy: { date: 'desc' },
          take: 10
        },
        shipments: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        documents: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        _count: {
          select: {
            movements: true,
            shipments: true,
            documents: true
          }
        }
      }
    })

    if (!cari) {
      return NextResponse.json(
        { error: "Cari not found" },
        { status: 404 }
      )
    }

    // Calculate balance
    const allMovements = await db.cariMovement.findMany({
      where: { cariId: cari.id }
    })
    
    const balance = allMovements.reduce((acc, movement) => {
      if (movement.type === "BORC") {
        return acc - movement.amount
      } else {
        return acc + movement.amount
      }
    }, 0)

    return NextResponse.json({
      ...cari,
      balance
    })
  } catch (error) {
    console.error("Error fetching cari:", error)
    return NextResponse.json(
      { error: "Failed to fetch cari" },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    
    // Type mapping from frontend to database
    const typeMap: Record<string, CariType> = {
      "customer": "MUSTERI",
      "supplier": "TEDARIKCI",
      "employee": "PERSONEL",
      "both": "MUSTERI",
      "other": "DIGER"
    }

    const cari = await db.cari.update({
      where: { id: params.id },
      data: {
        code: body.code,
        name: body.name,
        type: body.type ? typeMap[body.type] || "DIGER" : undefined,
        taxNumber: body.taxNumber,
        taxOffice: body.taxOffice,
        address: body.address,
        phone: body.phone,
        email: body.email,
        website: body.website,
        contactPerson: body.contactPerson,
        creditLimit: body.creditLimit,
        notes: body.notes,
        isActive: body.isActive
      }
    })

    return NextResponse.json(cari)
  } catch (error: any) {
    console.error("Error updating cari:", error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: "Cari not found" },
        { status: 404 }
      )
    }
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: "Cari code already exists" },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to update cari" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if cari has related records
    const cari = await db.cari.findUnique({
      where: { id: params.id },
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

    if (!cari) {
      return NextResponse.json(
        { error: "Cari not found" },
        { status: 404 }
      )
    }

    const hasRelatedRecords = 
      cari._count.movements > 0 ||
      cari._count.shipments > 0 ||
      cari._count.documents > 0

    if (hasRelatedRecords) {
      return NextResponse.json(
        { error: "Cannot delete cari with related records. Please delete related records first or deactivate the cari." },
        { status: 400 }
      )
    }

    await db.cari.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting cari:", error)
    return NextResponse.json(
      { error: "Failed to delete cari" },
      { status: 500 }
    )
  }
}
