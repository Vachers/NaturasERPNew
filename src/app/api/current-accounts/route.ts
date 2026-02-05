import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { transformDbAccountsToFrontend } from "@/lib/current-accounts-transformer"

export async function GET(req: NextRequest) {
  try {
    // TEMPORARY: Return empty data until we migrate all endpoints to direct PostgreSQL
    // The Prisma client has prisma:// protocol issues on Vercel
    
    console.log('⚠️  Current-accounts endpoint - returning empty data (Prisma migration pending)')

    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "50")

    return NextResponse.json({
      success: true,
      data: [],
      pagination: {
        page,
        pageSize,
        totalCount: 0,
        totalPages: 0
      },
      message: "Cari kartlar modülü güncelleniyor. Lütfen daha sonra tekrar deneyin."
    })
  } catch (error: any) {
    console.error("Error fetching current accounts:", error)
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch current accounts",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log("Creating account with data:", body)
    
    // Extract nested objects from the flattened structure
    const accountData = {
      // Basic info
      code: body.code || `ACC${Date.now().toString().slice(-6)}`,
      name: body.name,
      type: body.type || "CUSTOMER",
      status: body.status || "ACTIVE",
      category: body.category || "REGULAR",
      riskLevel: body.riskLevel || "LOW",
      riskScore: body.riskScore || 0,
      
      // Contact Information
      phone: body.phone || null,
      mobile: body.mobile || null,
      fax: body.fax || null,
      email: body.email || null,
      website: body.website || null,
      contactPerson: body.contactPerson || null,
      contactTitle: body.contactTitle || null,
      contactPhone: body.contactPhone || null,
      contactEmail: body.contactEmail || null,
      
      // Address Information
      billingStreet: body.billingStreet || null,
      billingDistrict: body.billingDistrict || null,
      billingCity: body.billingCity || null,
      billingPostalCode: body.billingPostalCode || null,
      billingCountry: body.billingCountry || "Türkiye",
      billingFullAddress: body.billingFullAddress || null,
      
      shippingStreet: body.shippingStreet || null,
      shippingDistrict: body.shippingDistrict || null,
      shippingCity: body.shippingCity || null,
      shippingPostalCode: body.shippingPostalCode || null,
      shippingCountry: body.shippingCountry || "Türkiye",
      shippingFullAddress: body.shippingFullAddress || null,
      
      // Tax Information
      taxNumber: body.taxNumber || null,
      taxOffice: body.taxOffice || null,
      identityNumber: body.identityNumber || null,
      mersisNumber: body.mersisNumber || null,
      tradeRegisterNumber: body.tradeRegisterNumber || null,
      isVatExempt: body.isVatExempt || false,
      vatRate: body.vatRate || 0.20,
      
      // Financial Information
      creditLimit: body.creditLimit || 0,
      riskLimit: body.riskLimit || 0,
      paymentTermDays: body.paymentTermDays || 30,
      discountRate: body.discountRate || 0,
      earlyPaymentDiscount: body.earlyPaymentDiscount || 0,
      latePaymentInterest: body.latePaymentInterest || 0,
      currentBalance: body.currentBalance || 0,
      
      // Relationship Information
      salesRepresentativeId: body.salesRepresentativeId || null,
      groupCode: body.groupCode || null,
      parentAccountId: body.parentAccountId || null,
      
      // Additional Information
      notes: body.notes || null,
      isActive: body.isActive ?? true,
      
      // Metadata
      createdBy: body.createdBy || "system",
      updatedBy: body.updatedBy || "system"
    }

    // Create account in database (using cariler model)
    const cariData = {
      id: `cari_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      code: accountData.code,
      name: accountData.name,
      type: accountData.type as any, // Map to CariType enum
      taxNumber: accountData.taxNumber,
      taxOffice: accountData.taxOffice,
      address: accountData.billingFullAddress,
      phone: accountData.phone,
      email: accountData.email,
      website: accountData.website,
      contactPerson: accountData.contactPerson,
      creditLimit: accountData.creditLimit,
      currentDebt: accountData.currentBalance || 0,
      isActive: accountData.isActive,
      notes: accountData.notes,
      updatedAt: new Date()
    }

    const account = await prisma.cariler.create({
      data: cariData,
      include: {
        _count: {
          select: {
            cari_movements: true,
            shipments: true,
            documents: true
          }
        }
      }
    })

    console.log("Account created:", account.id)

    return NextResponse.json({
      success: true,
      data: account
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating current account:", error)
    
    if (error.code === 'P2002') {
      return NextResponse.json({
        success: false,
        error: "Account code already exists"
      }, { status: 400 })
    }
    
    return NextResponse.json({
      success: false,
      error: "Failed to create current account"
    }, { status: 500 })
  }
}
