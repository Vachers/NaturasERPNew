import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { transformDbAccountToFrontend, transformDbMovementsToFrontend } from "@/lib/current-accounts-transformer"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    console.log(`📖 Fetching account with ID: ${id}`)
    
    const cariQuery = `
      SELECT 
        c.*,
        (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = c.id) as "movementCount",
        (SELECT COUNT(*) FROM shipments WHERE "cariId" = c.id) as "shipmentCount",
        (SELECT COUNT(*) FROM documents WHERE "cariId" = c.id) as "documentCount"
      FROM cariler c
      WHERE c.id = $1
    `
    
    const cariResult = await client.query(cariQuery, [id])

    if (cariResult.rows.length === 0) {
      await client.end()
      console.log(`❌ Account not found: ${id}`)
      return NextResponse.json(
        {
          success: false,
          error: "Current account not found"
        },
        { status: 404 }
      )
    }

    const cari = cariResult.rows[0]
    console.log(`✅ Found account: ${cari.name} (${cari.code})`)

    // Fetch recent movements
    const movementsQuery = `
      SELECT * FROM cari_movements 
      WHERE "cariId" = $1 
      ORDER BY date DESC 
      LIMIT 10
    `
    const movementsResult = await client.query(movementsQuery, [id])

    await client.end()

    // Transform the account data using the transformer
    const transformedAccount = transformDbAccountToFrontend(cari)
    
    // Transform recent movements if they exist
    const transformedMovements = movementsResult.rows.length > 0
      ? transformDbMovementsToFrontend(movementsResult.rows)
      : []

    const response = {
      success: true,
      data: {
        ...transformedAccount,
        recentMovements: transformedMovements,
        movementCount: parseInt(cari.movementCount || 0),
        shipmentCount: parseInt(cari.shipmentCount || 0),
        documentCount: parseInt(cari.documentCount || 0)
      }
    }

    console.log(`📊 Returning transformed account data for: ${cari.name}`)
    
    return NextResponse.json(response)
  } catch (error) {
    console.error("❌ Error fetching current account:", error)
    await client.end()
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
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await req.json()
    
    console.log(`🔄 Updating account with ID: ${id}`)
    console.log(`📝 Update data:`, body)
    
    // Type mapping from frontend to database
    const typeMap: Record<string, string> = {
      "CUSTOMER": "MUSTERI",
      "SUPPLIER": "TEDARIKCI",
      "EMPLOYEE": "PERSONEL",
      "BOTH": "MUSTERI_TEDARIKCI",
      "OTHER": "DIGER",
      "MUSTERI": "MUSTERI",
      "TEDARIKCI": "TEDARIKCI",
      "PERSONEL": "PERSONEL",
      "MUSTERI_TEDARIKCI": "MUSTERI_TEDARIKCI",
      "BANKA": "BANKA",
      "DIGER": "DIGER"
    }

    // Build update query dynamically
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    const fieldMappings: Record<string, any> = {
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
      isActive: body.isActive
    }

    Object.entries(fieldMappings).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`"${key}" = $${paramIndex}`)
        updateValues.push(value)
        paramIndex++
      }
    })

    if (updateFields.length === 0) {
      await client.end()
      return NextResponse.json({
        success: false,
        error: "No fields to update"
      }, { status: 400 })
    }

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(id)

    const updateQuery = `
      UPDATE cariler 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    const result = await client.query(updateQuery, updateValues)

    if (result.rows.length === 0) {
      await client.end()
      return NextResponse.json({
        success: false,
        error: "Current account not found"
      }, { status: 404 })
    }

    const cari = result.rows[0]
    await client.end()

    console.log('Account updated successfully: ' + cari.name)

    // Transform the response - wrap in try-catch for safety
    let transformedAccount
    try {
      transformedAccount = transformDbAccountToFrontend(cari)
    } catch (transformError: any) {
      console.error('Transform error:', transformError)
      // Return raw data if transform fails
      return NextResponse.json({
        success: true,
        data: cari,
        message: "Account updated (raw)"
      })
    }

    return NextResponse.json({
      success: true,
      data: transformedAccount,
      message: "Account updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating cari:", error?.message, error?.stack)
    try { await client.end() } catch (_) {}
    
    if (error.code === '23505') { // Unique violation
      return NextResponse.json({
        success: false,
        error: "Account code already exists"
      }, { status: 400 })
    }
    
    return NextResponse.json({
      success: false,
      error: "Failed to update current account",
      details: error.message
    }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Check if cari has related records
    const countQuery = `
      SELECT 
        (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = $1) as "movementCount"
    `
    const countResult = await client.query(countQuery, [id])

    if (countResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: "Cari not found" },
        { status: 404 }
      )
    }

    const hasRelatedRecords = parseInt(countResult.rows[0].movementCount) > 0

    if (hasRelatedRecords) {
      await client.end()
      return NextResponse.json(
        { error: "Cannot delete cari with related records. Please delete related records first or deactivate the cari." },
        { status: 400 }
      )
    }

    await client.query('DELETE FROM cariler WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting cari:", error)
    await client.end()
    return NextResponse.json(
      { error: "Failed to delete cari" },
      { status: 500 }
    )
  }
}
