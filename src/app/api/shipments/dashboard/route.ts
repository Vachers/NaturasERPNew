import { NextRequest, NextResponse } from "next/server"
import { ShipmentService } from "@/lib/services/shipment-service"

// GET: Get dashboard statistics
export async function GET(request: NextRequest) {
  try {
    const stats = await ShipmentService.getDashboardStats()
    
    return NextResponse.json({
      success: true,
      data: stats
    })
  } catch (error: any) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
