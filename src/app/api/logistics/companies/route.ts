import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET: List all logistics companies
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const isActive = searchParams.get('isActive')
    
    let query = `
      SELECT 
        lc.*,
        COUNT(DISTINCT ld.id) as driver_count,
        COUNT(DISTINCT li.id) as invoice_count,
        COALESCE(SUM(li.total_amount), 0) as total_amount
      FROM logistics_companies lc
      LEFT JOIN logistics_drivers ld ON lc.id = ld.logistics_company_id
      LEFT JOIN logistics_invoices li ON lc.id = li.logistics_company_id
      WHERE 1=1
    `
    const params: any[] = []
    let paramIndex = 1
    
    if (search) {
      query += ` AND (lc.name ILIKE $${paramIndex} OR lc.code ILIKE $${paramIndex})`
      params.push(`%${search}%`)
      paramIndex++
    }
    
    if (isActive !== null && isActive !== undefined) {
      query += ` AND lc.is_active = $${paramIndex}`
      params.push(isActive === 'true')
      paramIndex++
    }
    
    query += ` GROUP BY lc.id ORDER BY lc.name ASC`
    
    const result = await client.query(query, params)
    
    return NextResponse.json({
      success: true,
      data: result.rows
    })
  } catch (error: any) {
    console.error('Error fetching companies:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}

// POST: Create new logistics company
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    const result = await client.query(`
      INSERT INTO logistics_companies (
        name, code, contact_person, phone, email, address,
        tax_number, tax_office, payment_terms, rating, notes, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [
      body.name,
      body.code,
      body.contactPerson || null,
      body.phone || null,
      body.email || null,
      body.address || null,
      body.taxNumber || null,
      body.taxOffice || null,
      body.paymentTerms || 30,
      body.rating || 0,
      body.notes || null,
      body.isActive !== undefined ? body.isActive : true
    ])
    
    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Nakliye firması oluşturuldu'
    })
  } catch (error: any) {
    console.error('Error creating company:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}
