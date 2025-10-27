import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { CariType } from "@prisma/client"
import { transformDbAccountToFrontend, transformDbMovementsToFrontend } from "@/lib/current-accounts-transformer"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    console.log(`📖 Fetching account with ID: ${id}`)
    
    const cari = await prisma.cariler.findUnique({
      where: { id },
      include: {
        cari_movements: {
          orderBy: { date: 'desc' },
          take: 10
        },
        _count: {
          select: {
            cari_movements: true,
            shipments: true,
            documents: true
          }
        }
      }
    })

    if (!cari) {
      console.log(`❌ Account not found: ${id}`)
      return NextResponse.json(
        {
          success: false,
          error: "Current account not found"
        },
        { status: 404 }
      )
    }

    console.log(`✅ Found account: ${cari.name} (${cari.code})`)

    // Transform the account data using the transformer
    const transformedAccount = transformDbAccountToFrontend(cari)
    
    // Transform recent movements if they exist
    const transformedMovements = cari.cari_movements.length > 0
      ? transformDbMovementsToFrontend(cari.cari_movements)
      : []

    const response = {
      success: true,
      data: {
        ...transformedAccount,
        recentMovements: transformedMovements,
        movementCount: cari._count?.cari_movements || 0,
        shipmentCount: cari._count?.shipments || 0,
        documentCount: cari._count?.documents || 0
      }
    }

    console.log(`📊 Returning transformed account data for: ${cari.name}`)
    
    return NextResponse.json(response)
  } catch (error) {
    console.error("❌ Error fetching current account:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch current account",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    
    console.log(`🔄 Updating account with ID: ${id}`)
    console.log(`📝 Update data:`, body)
    
    // Type mapping from frontend to database
    const typeMap: Record<string, CariType> = {
      "CUSTOMER": "MUSTERI",
      "SUPPLIER": "TEDARIKCI",
      "EMPLOYEE": "PERSONEL",
      "BOTH": "MUSTERI",
      "OTHER": "DIGER"
    }

    const cari = await prisma.cariler.update({
      where: { id },
      data: {
        code: body.code,
        name: body.name,
        type: body.type ? typeMap[body.type] || "DIGER" : undefined,
        taxNumber: body.taxNumber,
        taxOffice: body.taxOffice,
        identityNumber: body.identityNumber,
        mersisNumber: body.mersisNumber,
        tradeRegisterNumber: body.tradeRegisterNumber,
        isVatExempt: body.isVatExempt,
        vatRate: body.vatRate,
        billingStreet: body.billingStreet,
        billingDistrict: body.billingDistrict,
        billingCity: body.billingCity,
        billingPostalCode: body.billingPostalCode,
        billingCountry: body.billingCountry,
        billingFullAddress: body.billingFullAddress,
        shippingStreet: body.shippingStreet,
        shippingDistrict: body.shippingDistrict,
        shippingCity: body.shippingCity,
        shippingPostalCode: body.shippingPostalCode,
        shippingCountry: body.shippingCountry,
        shippingFullAddress: body.shippingFullAddress,
        phone: body.phone,
        mobile: body.mobile,
        fax: body.fax,
        email: body.email,
        website: body.website,
        contactPerson: body.contactPerson,
        contactTitle: body.contactTitle,
        contactPhone: body.contactPhone,
        contactEmail: body.contactEmail,
        creditLimit: body.creditLimit,
        riskLimit: body.riskLimit,
        paymentTermDays: body.paymentTermDays,
        discountRate: body.discountRate,
        earlyPaymentDiscount: body.earlyPaymentDiscount,
        latePaymentInterest: body.latePaymentInterest,
        notes: body.notes,
        isActive: body.isActive,
        updatedAt: new Date()
      }
    })

    console.log(`✅ Account updated successfully: ${cari.name} (${cari.code})`)

    // Transform the response using the transformer
    const transformedAccount = transformDbAccountToFrontend(cari)

    const response = {
      success: true,
      data: transformedAccount,
      message: "Account updated successfully"
    }

    return NextResponse.json(response)
  } catch (error: any) {
    console.error("❌ Error updating cari:", error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: "Current account not found"
        },
        { status: 404 }
      )
    }
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: "Account code already exists"
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update current account",
        details: error.message
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Check if cari has related records
    const cari = await prisma.cariler.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            cari_movements: true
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

    const hasRelatedRecords = cari._count.cari_movements > 0

    if (hasRelatedRecords) {
      return NextResponse.json(
        { error: "Cannot delete cari with related records. Please delete related records first or deactivate the cari." },
        { status: 400 }
      )
    }

    await prisma.cariler.delete({
      where: { id }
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
