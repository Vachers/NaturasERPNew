import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { z } from "zod"

const addTrackingSchema = z.object({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  status: z.enum(["DEPARTED", "IN_TRANSIT", "REST_STOP", "CUSTOMS", "ARRIVED_DESTINATION", "DELIVERED", "DELAYED", "PROBLEM"]),
  description: z.string().optional(),
  estimatedTime: z.string().datetime().optional()
})

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const shipment = await client.query('SELECT s.*, json_build_object(\'name\', c.name, \'code\', c.code) as cariler FROM shipments s LEFT JOIN cariler c ON s."cariId" = c.id WHERE s.id = $1', [id])
    if (shipment.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: "Shipment not found" }, { status: 404 }) }

    const tracking = await client.query(`SELECT st.*, CASE WHEN st."driverId" IS NOT NULL THEN json_build_object('firstName', d."firstName", 'lastName', d."lastName", 'phone', d.phone, 'licenseNumber', d."licenseNumber") ELSE NULL END as driver FROM shipment_tracking st LEFT JOIN drivers d ON st."driverId" = d.id WHERE st."shipmentId" = $1 ORDER BY st.timestamp DESC`, [id])

    const currentLocation = tracking.rows[0] || null
    const statusCounts = tracking.rows.reduce((acc: any, t: any) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc }, {})

    await client.end()
    return NextResponse.json({ success: true, data: { shipment: { id: shipment.rows[0].id, code: shipment.rows[0].code, status: shipment.rows[0].status, departureDate: shipment.rows[0].departureDate, arrivalDate: shipment.rows[0].arrivalDate, carrier: shipment.rows[0].cariler }, currentLocation, trackingHistory: tracking.rows, statistics: { totalTracking: tracking.rows.length, statusBreakdown: statusCounts, lastUpdate: tracking.rows[0]?.timestamp || null } } })
  } catch (error: any) {
    console.error("Error fetching shipment tracking:", error)
    await client.end()
    return NextResponse.json({ success: false, error: error.message || "Failed to fetch shipment tracking" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = addTrackingSchema.parse(body)

    const shipment = await client.query('SELECT id FROM shipments WHERE id = $1', [id])
    if (shipment.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: "Shipment not found" }, { status: 404 }) }

    const result = await client.query(`INSERT INTO shipment_tracking ("shipmentId", latitude, longitude, status, description, "estimatedTime", timestamp, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,NOW(),NOW(),NOW()) RETURNING *`, [id, validatedData.latitude, validatedData.longitude, validatedData.status, validatedData.description, validatedData.estimatedTime ? new Date(validatedData.estimatedTime) : null])

    if (validatedData.status === "DELIVERED") {
      await client.query(`UPDATE shipments SET status = 'DELIVERED', "arrivalDate" = NOW() WHERE id = $1`, [id])
    }

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: "Tracking record added successfully" })
  } catch (error: any) {
    console.error("Error adding tracking record:", error)
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    return NextResponse.json({ success: false, error: error.message || "Failed to add tracking record" }, { status: 500 })
  }
}
