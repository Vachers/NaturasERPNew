import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

// GET /api/logistics/drivers/[id] - Get driver details
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const client = await getDbClient()

  try {
    // Get driver details
    const driverResult = await client.query(
      `SELECT * FROM logistics_drivers WHERE id = $1`,
      [id]
    )

    if (driverResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Şoför bulunamadı' },
        { status: 404 }
      )
    }

    const driver = driverResult.rows[0]

    // Get shipments for this driver (matching by driverFullName)
    const shipmentsResult = await client.query(
      `SELECT 
        s.id,
        s.code,
        s.type,
        s."departureDate",
        s.origin,
        s.destination,
        s.status,
        s."truckPlate",
        s."trailerPlate",
        c.name as cari_name
       FROM shipments s
       LEFT JOIN cariler c ON s."cariId" = c.id
       WHERE s."driverFullName" = $1
       ORDER BY s."departureDate" DESC
       LIMIT 50`,
      [driver.full_name]
    )

    return NextResponse.json({
      success: true,
      data: {
        driver: {
          id: driver.id,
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
          isActive: driver.is_active,
          rating: driver.rating,
          totalTrips: driver.total_trips,
          notes: driver.notes,
          createdAt: driver.created_at,
          updatedAt: driver.updated_at
        },
        shipments: shipmentsResult.rows.map(s => ({
          id: s.id,
          code: s.code,
          type: s.type,
          departureDate: s.departureDate,
          origin: s.origin,
          destination: s.destination,
          status: s.status,
          truckPlate: s.truckPlate,
          trailerPlate: s.trailerPlate,
          cariName: s.cari_name
        }))
      }
    })
  } catch (error) {
    console.error('Error fetching driver:', error)
    return NextResponse.json(
      { success: false, error: 'Şoför bilgileri alınamadı' },
      { status: 500 }
    )
  } finally {
    await client.end()
  }
}

// PUT /api/logistics/drivers/[id] - Update driver
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const client = await getDbClient()

  try {
    const body = await request.json()

    const result = await client.query(
      `UPDATE logistics_drivers SET
        full_name = COALESCE($1, full_name),
        id_number = COALESCE($2, id_number),
        phone = COALESCE($3, phone),
        phone_secondary = $4,
        email = $5,
        address = $6,
        license_number = $7,
        license_type = $8,
        license_expiry_date = $9,
        src_number = $10,
        src_expiry_date = $11,
        is_active = COALESCE($12, is_active),
        notes = $13,
        updated_at = NOW()
       WHERE id = $14
       RETURNING *`,
      [
        body.fullName,
        body.idNumber,
        body.phone,
        body.phoneSecondary || null,
        body.email || null,
        body.address || null,
        body.licenseNumber || null,
        body.licenseType || null,
        body.licenseExpiryDate || null,
        body.srcNumber || null,
        body.srcExpiryDate || null,
        body.isActive,
        body.notes || null,
        id
      ]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Şoför bulunamadı' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    console.error('Error updating driver:', error)
    return NextResponse.json(
      { success: false, error: 'Şoför güncellenemedi' },
      { status: 500 }
    )
  } finally {
    await client.end()
  }
}
