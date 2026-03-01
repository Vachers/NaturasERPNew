import { NextRequest, NextResponse } from "next/server"
import { ShipmentService } from "@/lib/services/shipment-service"

// GET: Get monthly performance report
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const year = searchParams.get("year")
    const month = searchParams.get("month")
    
    if (!year || !month) {
      return NextResponse.json({ 
        success: false, 
        error: "year ve month parametreleri gereklidir" 
      }, { status: 400 })
    }
    
    const report = await ShipmentService.getMonthlyPerformance(
      parseInt(year),
      parseInt(month)
    )
    
    return NextResponse.json({
      success: true,
      data: report
    })
  } catch (error: any) {
    console.error("Error fetching monthly performance:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
