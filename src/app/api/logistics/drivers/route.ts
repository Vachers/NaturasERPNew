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
        COUNT(DISTINCT s.id) as total_trips
      FROM logistics_drivers d
      LEFT JOIN logistics_companies lc ON d.logistics_company_id = lc.id
      LEFT JOIN shipments s ON d.id::text = s."logisticDriverId"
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
        logisticsCompanyId: row.logistics_company_id,
        fullName: row.full_name,
        idNumber: row.id_number,
        phone: row.phone,
        phoneSecondary: row.phone_secondary,
        email: row.email,
        address: row.address,
        licenseNumber: row.license_number,
        licenseType: row.license_type,
        licenseExpiryDate: row.license_expiry_date,
        srcNumber: row.src_number,
        srcExpiryDate: row.src_expiry_date,
        truckPlate: row.truck_plate,
        trailerPlate: row.trailer_plate,
        notes: row.notes,
        isActive: row.is_active,
        companyName: row.company_name,
        companyCode: row.company_code,
        totalTrips: parseInt(row.total_trips) || 0,
        createdAt: row.created_at,
        updatedAt: row.updated_at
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
    
    // Check for duplicate truck plate if provided
    if (body.truckPlate) {
      const duplicateCheck = await client.query(`
        SELECT id, full_name, truck_plate 
        FROM logistics_drivers 
        WHERE truck_plate = $1 AND is_active = true
      `, [body.truckPlate])
      
      if (duplicateCheck.rows.length > 0) {
        const existing = duplicateCheck.rows[0]
        return NextResponse.json({ 
          success: false, 
          error: `Bu çekici plaka (${body.truckPlate}) zaten kayıtlı: ${existing.full_name}. Lütfen farklı bir plaka girin veya mevcut kaydı güncelleyin.`
        }, { status: 400 })
      }
    }
    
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
