import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"

// GET: Get timeline/tracking history for a shipment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const client = await getDbClient()
  try {
    // Get shipment tracking records
    const trackingResult = await client.query(
      `SELECT 
        st.*,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'email', u.email
        ) as user
      FROM shipment_trackings st
      LEFT JOIN users u ON st."userId" = u.id
      WHERE st."shipmentId" = $1
      ORDER BY st."createdAt" ASC`,
      [id]
    )
    
    const timeline = trackingResult.rows
    
    await client.end()
    return NextResponse.json({
      success: true,
      data: timeline
    })
  } catch (error: any) {
    console.error("Error fetching shipment timeline:", error)
    await client.end()
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
