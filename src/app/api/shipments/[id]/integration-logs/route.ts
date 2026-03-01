import { NextRequest, NextResponse } from "next/server"
import { EntegrasyonServisi } from "@/lib/services/integration-service"

// GET: Get integration logs for a shipment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const logs = await EntegrasyonServisi.getIntegrationLogs(id)
    
    return NextResponse.json({
      success: true,
      data: logs
    })
  } catch (error: any) {
    console.error("Error fetching integration logs:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
