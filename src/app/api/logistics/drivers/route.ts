import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET: List all drivers with search support
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const companyId = searchParams.get('companyId')
    const isActive = searchParams.get('isActive')
    
    let query = `
      SELECT 
        d.*,
        lc.name as company_name,
        lc.code as company_code,
        COALESCE(AVG(s.driver_rating), 0) as rating,
        COUNT(DISTINCT s.id) as total_trips
      FROM logistics_drivers d
      LEFT JOIN logistics_companies lc ON d.logistics_company_id = lc.id
      LEFT JOIN shipments s ON d.id = s.driver_id
      WHERE 1=1
    `
    const params: any[] = []
    let paramIndex = 1
    
    if (search) {
      query += ` AND (
        d.full_name ILIKE $${paramIndex} OR 
        d.phone ILIKE $${paramIndex} OR 
        d.id_number ILIKE $${paramIndex} OR
        d.truck_plate ILIKE $${paramIndex} OR
        d.trailer_plate ILIKE $${paramIndex}
      )`
      params.push(`%${search}%`)
      paramIndex++
    }
    
    if (companyId) {
      query += ` AND d.logistics_company_id = $${paramIndex}`
      params.push(companyId)
      paramIndex++
    }
    
    if (isActive !== null && isActive !== undefined) {
      query += ` AND d.is_active = $${paramIndex}`
      params.push(isActive === 'true')
      paramIndex++
    }
    
    query += ` GROUP BY d.id, lc.name, lc.code ORDER BY d.full_name ASC`
    
    const result = await client.query(query, params)
    
    return NextResponse.json({
      success: true,
      data: result.rows.map(row => ({
        id: row.id,
        logistics_company_id: row.logistics_company_id,
        full_name: row.full_name,
        id_number: row.id_number,
        phone: row.phone,
        phone_secondary: row.phone_secondary,
        email: row.email,
        address: row.address,
        license_number: row.license_number,
        license_type: row.license_type,
        license_expiry_date: row.license_expiry_date,
        src_number: row.src_number,
        src_expiry_date: row.src_expiry_date,
        truck_plate: row.truck_plate,
        trailer_plate: row.trailer_plate,
        notes: row.notes,
        is_active: row.is_active,
        company_name: row.company_name,
        company_code: row.company_code,
        rating: parseFloat(row.rating) || 0,
        total_trips: parseInt(row.total_trips) || 0,
        created_at: row.created_at,
        updated_at: row.updated_at
      }))
    })
  } catch (error: any) {
    console.error('Error fetching drivers:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}

// POST: Create new driver with truck/trailer plates
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    const result = await client.query(`
      INSERT INTO logistics_drivers (
        logistics_company_id, full_name, id_number, phone, phone_secondary,
        email, address, license_number, license_type, license_expiry_date,
        src_number, src_expiry_date, truck_plate, trailer_plate, notes, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `, [
      body.logisticsCompanyId || null,
      body.fullName,
      body.idNumber || null,
      body.phone || null,
      body.phoneSecondary || null,
      body.email || null,
      body.address || null,
      body.licenseNumber || null,
      body.licenseType || null,
      body.licenseExpiryDate || null,
      body.srcNumber || null,
      body.srcExpiryDate || null,
      body.truckPlate || null,
      body.trailerPlate || null,
      body.notes || null,
      body.isActive !== undefined ? body.isActive : true
    ])
    
    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Şoför oluşturuldu'
    })
  } catch (error: any) {
    console.error('Error creating driver:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}
