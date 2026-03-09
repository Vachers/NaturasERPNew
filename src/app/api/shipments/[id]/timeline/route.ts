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
        st.id,
        st."shipmentId",
        st."driverId",
        st.latitude,
        st.longitude,
        st.address,
        st.status,
        st.description,
        st.timestamp,
        st."estimatedTime"
      FROM shipment_trackings st
      WHERE st."shipmentId" = $1
      ORDER BY st.timestamp ASC`,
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
