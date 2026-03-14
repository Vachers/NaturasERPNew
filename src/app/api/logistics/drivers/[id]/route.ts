import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET: Get single driver by ID with shipments
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = context.params
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Get driver details
    const driverResult = await client.query(`
      SELECT 
        d.*,
        lc.name as company_name,
        lc.code as company_code,
        COUNT(DISTINCT s.id) as total_trips
      FROM logistics_drivers d
      LEFT JOIN logistics_companies lc ON d.logistics_company_id = lc.id
      LEFT JOIN shipments s ON d.id::text = s."logisticDriverId"
      WHERE d.id = $1
      GROUP BY d.id, lc.name, lc.code
    `, [id])
    
    if (driverResult.rows.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'Şoför bulunamadı' 
      }, { status: 404 })
    }
    
    const driver = driverResult.rows[0]
    
    // Get shipments for this driver
    const shipmentsResult = await client.query(`
      SELECT 
        s.id,
        s.code,
        s.type,
        s."departureDate",
        s.origin,
        s.destination,
        s.status,
        s."truckPlate",
        s."trailerPlate",
        c.name as "cariName"
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      WHERE s."logisticDriverId" = $1
      ORDER BY s."departureDate" DESC
    `, [id])
    
    return NextResponse.json({
      success: true,
      data: {
        driver: {
          id: driver.id,
          logisticsCompanyId: driver.logistics_company_id,
          fullName: driver.full_name,
          idNumber: driver.id_number,
          phone: driver.phone,
          phoneSecondary: driver.phone_secondary,
          email: driver.email,
          address: driver.address,
          licenseNumber: driver.license_number,
          licenseType: driver.license_type,
          licenseExpiryDate: driver.license_expiry_date,
          srcNumber: driver.src_number,
          srcExpiryDate: driver.src_expiry_date,
          truckPlate: driver.truck_plate,
          trailerPlate: driver.trailer_plate,
          notes: driver.notes,
          isActive: driver.is_active,
          rating: parseFloat(driver.rating) || 0,
          totalTrips: parseInt(driver.total_trips) || 0,
          companyName: driver.company_name,
          companyCode: driver.company_code,
          createdAt: driver.created_at,
          updatedAt: driver.updated_at
        },
        shipments: shipmentsResult.rows
      }
    })
  } catch (error: any) {
    console.error('Error fetching driver:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}

// PUT: Update driver
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = context.params
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    
    const result = await client.query(`
      UPDATE logistics_drivers SET
        logistics_company_id = $1,
        full_name = $2,
        id_number = $3,
        phone = $4,
        phone_secondary = $5,
        email = $6,
        address = $7,
        license_number = $8,
        license_type = $9,
        license_expiry_date = $10,
        src_number = $11,
        src_expiry_date = $12,
        truck_plate = $13,
        trailer_plate = $14,
        notes = $15,
        is_active = $16,
        updated_at = NOW()
      WHERE id = $17
      RETURNING *
    `, [
      body.logisticsCompanyId || null,
      body.fullName,
      body.idNumber || null,
      body.phone,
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
      body.isActive !== undefined ? body.isActive : true,
      id
    ])
    
    if (result.rows.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'Şoför bulunamadı' 
      }, { status: 404 })
    }
    
    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Şoför güncellendi'
    })
  } catch (error: any) {
    console.error('Error updating driver:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}

// DELETE: Delete driver
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = context.params
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Check if driver has any shipments
    const shipmentsCheck = await client.query(`
      SELECT COUNT(*) as count
      FROM shipments
      WHERE "logisticDriverId" = $1
    `, [id])
    
    const shipmentCount = parseInt(shipmentsCheck.rows[0].count)
    
    if (shipmentCount > 0) {
      return NextResponse.json({ 
        success: false, 
        error: `Bu şoförün ${shipmentCount} adet sevkiyat kaydı var. Önce sevkiyatları silmeniz veya başka şoföre atamanız gerekiyor.`
      }, { status: 400 })
    }
    
    const result = await client.query(`
      DELETE FROM logistics_drivers
      WHERE id = $1
      RETURNING id
    `, [id])
    
    if (result.rows.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'Şoför bulunamadı' 
      }, { status: 404 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Şoför silindi'
    })
  } catch (error: any) {
    console.error('Error deleting driver:', error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  } finally {
    await client.end()
  }
}
