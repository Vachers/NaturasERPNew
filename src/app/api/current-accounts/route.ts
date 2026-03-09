import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { transformDbAccountsToFrontend } from "@/lib/current-accounts-transformer"

export async function GET(req: NextRequest) {
  const client = await getDbClient()
  
  try {
    const searchParams = req.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "50")
    const search = searchParams.get("search") || ""
    const type = searchParams.get("type")
    const status = searchParams.get("status")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase()

    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        c.code ILIKE $${paramIndex} OR 
        c.name ILIKE $${paramIndex} OR 
        c.email ILIKE $${paramIndex} OR 
        c.phone ILIKE $${paramIndex} OR
        c."taxNumber" ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (type) {
      // Include MUSTERI_TEDARIKCI for both MUSTERI and TEDARIKCI queries
      if (type === 'MUSTERI' || type === 'TEDARIKCI') {
        conditions.push(`(c.type = $${paramIndex} OR c.type = 'MUSTERI_TEDARIKCI')`)
        values.push(type)
        paramIndex++
      } else {
        conditions.push(`c.type = $${paramIndex}`)
        values.push(type)
        paramIndex++
      }
    }

    if (status === 'active') {
      conditions.push(`c."isActive" = true`)
    } else if (status === 'inactive') {
      conditions.push(`c."isActive" = false`)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM cariler c ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)
    const totalPages = Math.ceil(totalCount / pageSize)

    // Fetch accounts with counts
    const accountsQuery = `
      SELECT 
        c.*,
        (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = c.id) as "movementCount",
        (SELECT COUNT(*) FROM shipments WHERE "cariId" = c.id) as "shipmentCount",
        (SELECT COUNT(*) FROM documents WHERE "cariId" = c.id) as "documentCount",
        (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = 'ALACAK') as "totalCreditAmount",
        (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE "cariId" = c.id AND type = 'BORC') as "totalDebitAmount"
      FROM cariler c
      ${whereClause}
      ORDER BY c."${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(pageSize, (page - 1) * pageSize)
    
    const accountsResult = await client.query(accountsQuery, values)
    const accounts = accountsResult.rows.map(account => {
      // Calculate current balance: ALACAK - BORC (positive = we owe them, negative = they owe us)
      const totalCredit = parseFloat(account.totalCreditAmount || '0')
      const totalDebit = parseFloat(account.totalDebitAmount || '0')
      const currentBalance = totalCredit - totalDebit
      
      return {
        ...account,
        currentBalance: currentBalance, // Override with calculated balance
        _count: {
          cari_movements: parseInt(account.movementCount || 0),
          shipments: parseInt(account.shipmentCount || 0),
          documents: parseInt(account.documentCount || 0)
        }
      }
    })

    await client.end()

    return NextResponse.json({
      success: true,
      data: accounts,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages
      }
    })
  } catch (error: any) {
    console.error("Error fetching current accounts:", error)
    await client.end()
    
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
  const client = await getDbClient()
  
  try {
    const body = await req.json()
    console.log("Creating account with data:", body)
    
    // Generate sequential code if not provided
    let code = body.code
    if (!code) {
      // Get the highest existing code number
      const maxCodeResult = await client.query(`
        SELECT code FROM cariler 
        WHERE code ~ '^[0-9]+$'
        ORDER BY CAST(code AS INTEGER) DESC 
        LIMIT 1
      `)
      
      let nextNumber = 1
      if (maxCodeResult.rows.length > 0) {
        const maxCode = maxCodeResult.rows[0].code
        nextNumber = parseInt(maxCode) + 1
      }
      
      // Format as 5-digit number with leading zeros
      code = nextNumber.toString().padStart(5, '0')
      console.log('Generated sequential code:', code)
    }
    
    // Check if code already exists
    const existingResult = await client.query(
      'SELECT id FROM cariler WHERE code = $1',
      [code]
    )
    
    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json({
        success: false,
        error: "Account code already exists"
      }, { status: 400 })
    }

    // Create account
    const insertQuery = `
      INSERT INTO cariler (
        code, name, type, "taxNumber", "taxOffice", "identityNumber",
        "billingCity", "billingFullAddress",
        phone, mobile, email, website,
        "contactPerson", "contactTitle", "contactPhone",
        "creditLimit", "paymentTermDays", "currentBalance", "isActive", notes,
        "createdAt", "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, NOW(), NOW()
      ) RETURNING *
    `
    
    // Map frontend type values to DB enum values
    const typeMap: Record<string, string> = {
      'CUSTOMER': 'MUSTERI', 'SUPPLIER': 'TEDARIKCI', 'PERSONNEL': 'PERSONEL', 'OTHER': 'DIGER',
      'MUSTERI': 'MUSTERI', 'TEDARIKCI': 'TEDARIKCI', 'PERSONEL': 'PERSONEL', 'DIGER': 'DIGER',
      'BANKA': 'BANKA', 'BANK': 'BANKA', 'BOTH': 'MUSTERI_TEDARIKCI', 'MUSTERI_TEDARIKCI': 'MUSTERI_TEDARIKCI',
    }
    const dbType = typeMap[(body.type || 'MUSTERI').toUpperCase()] || 'MUSTERI'
    
    const accountResult = await client.query(insertQuery, [
      code,
      body.name,
      dbType,
      body.taxNumber || null,
      body.taxOffice || null,
      body.identityNumber || null,
      body.billingCity || null,
      body.billingFullAddress || body.address || null,
      body.phone || null,
      body.mobile || null,
      body.email || null,
      body.website || null,
      body.contactPerson || null,
      body.contactTitle || null,
      body.contactPhone || null,
      body.creditLimit || 0,
      body.paymentTermDays || 30,
      body.currentBalance || 0,
      body.isActive ?? true,
      body.notes || null
    ])

    const account = accountResult.rows[0]
    account._count = {
      cari_movements: 0,
      shipments: 0,
      documents: 0
    }

    await client.end()

    console.log("Account created:", account.id)

    return NextResponse.json({
      success: true,
      data: account
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating current account:", error)
    await client.end()
    
    return NextResponse.json({
      success: false,
      error: "Failed to create current account",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 })
  }
}
