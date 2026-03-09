import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET - Fetch single account
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params

    const cariQuery = 'SELECT c.*, ' +
      '(SELECT COUNT(*) FROM cari_movements WHERE "cariId" = c.id) as "movementCount", ' +
      '(SELECT COUNT(*) FROM shipments WHERE "cariId" = c.id) as "shipmentCount", ' +
      '(SELECT COUNT(*) FROM documents WHERE "cariId" = c.id) as "documentCount", ' +
      '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'BORC\') as "totalDebitAmount", ' +
      '(SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = \'ALACAK\') as "totalCreditAmount" ' +
      'FROM cariler c WHERE c.id = $1'

    const cariResult = await client.query(cariQuery, [id])
    
    if (cariResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Cari hesap bulunamadi" }, { status: 404 })
    }

    const cari = cariResult.rows[0]
    
    // Calculate current balance: ALACAK - BORC (positive = we owe them, negative = they owe us)
    const totalDebit = parseFloat(cari.totalDebitAmount || '0')
    const totalCredit = parseFloat(cari.totalCreditAmount || '0')
    const currentBalance = totalCredit - totalDebit

    if (cariResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Cari hesap bulunamadi" }, { status: 404 })
    }

    const cari = cariResult.rows[0]

    // Fetch recent movements
    const movResult = await client.query(
      'SELECT * FROM cari_movements WHERE "cariId" = $1 ORDER BY date DESC LIMIT 10',
      [id]
    )

    await client.end()

    // Map type for frontend
    const typeMap: Record<string, string> = {
      MUSTERI: 'MUSTERI', TEDARIKCI: 'TEDARIKCI', PERSONEL: 'PERSONEL',
      DIGER: 'DIGER', MUSTERI_TEDARIKCI: 'MUSTERI_TEDARIKCI', BANKA: 'BANKA',
    }

    return NextResponse.json({
      success: true,
      data: {
        ...cari,
        type: typeMap[cari.type] || cari.type,
        recentMovements: movResult.rows,
        movementCount: parseInt(cari.movementCount || '0'),
        shipmentCount: parseInt(cari.shipmentCount || '0'),
        documentCount: parseInt(cari.documentCount || '0'),
        totalDebitAmount: totalDebit,
        totalCreditAmount: totalCredit,
        currentBalance: currentBalance,
      }
    })
  } catch (error: any) {
    try { await client.end() } catch (_) {}
    console.error("GET current-account error:", error?.message)
    return NextResponse.json(
      { success: false, error: "Cari hesap getirilemedi", details: error?.message },
      { status: 500 }
    )
  }
}

// PUT - Update account
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const body = await req.json()

    // Type mapping
    const typeMap: Record<string, string> = {
      CUSTOMER: 'MUSTERI', SUPPLIER: 'TEDARIKCI', EMPLOYEE: 'PERSONEL',
      BOTH: 'MUSTERI_TEDARIKCI', OTHER: 'DIGER',
      MUSTERI: 'MUSTERI', TEDARIKCI: 'TEDARIKCI', PERSONEL: 'PERSONEL',
      MUSTERI_TEDARIKCI: 'MUSTERI_TEDARIKCI', BANKA: 'BANKA', DIGER: 'DIGER',
    }

    // Build dynamic update
    const fields: string[] = []
    const values: any[] = []
    let idx = 1

    const map: Record<string, any> = {
      code: body.code,
      name: body.name,
      type: body.type ? (typeMap[body.type] || 'DIGER') : undefined,
      taxNumber: body.taxNumber,
      taxOffice: body.taxOffice,
      identityNumber: body.identityNumber,
      mersisNumber: body.mersisNumber,
      tradeRegisterNumber: body.tradeRegisterNumber,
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
    }

    for (const [key, value] of Object.entries(map)) {
      if (value !== undefined) {
        fields.push('"' + key + '" = $' + idx)
        values.push(value)
        idx++
      }
    }

    if (fields.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Guncellenecek alan yok" }, { status: 400 })
    }

    fields.push('"updatedAt" = NOW()')
    values.push(id)

    const sql = 'UPDATE cariler SET ' + fields.join(', ') + ' WHERE id = $' + idx + ' RETURNING *'

    const result = await client.query(sql, values)

    if (result.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: "Cari hesap bulunamadi" }, { status: 404 })
    }

    await client.end()
    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: "Cari hesap guncellendi"
    })
  } catch (error: any) {
    try { await client.end() } catch (_) {}
    console.error("PUT current-account error:", error?.message)

    if (error?.code === '23505') {
      return NextResponse.json({ success: false, error: "Bu kod zaten kullaniliyor" }, { status: 400 })
    }

    return NextResponse.json({
      success: false,
      error: "Cari hesap guncellenemedi",
      details: error?.message
    }, { status: 500 })
  }
}

// DELETE - Remove account
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params

    // Check for related records
    const countRes = await client.query(
      'SELECT (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = $1) as cnt',
      [id]
    )

    if (parseInt(countRes.rows[0]?.cnt || '0') > 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: "Hareketi olan cari hesap silinemez. Once hareketleri silin veya hesabi pasif yapin." },
        { status: 400 }
      )
    }

    const delRes = await client.query('DELETE FROM cariler WHERE id = $1 RETURNING id', [id])
    await client.end()

    if (delRes.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Cari hesap bulunamadi" }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: "Cari hesap silindi" })
  } catch (error: any) {
    try { await client.end() } catch (_) {}
    console.error("DELETE current-account error:", error?.message)
    return NextResponse.json(
      { success: false, error: "Cari hesap silinemedi", details: error?.message },
      { status: 500 }
    )
  }
}
