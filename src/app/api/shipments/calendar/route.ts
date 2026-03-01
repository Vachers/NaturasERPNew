import { NextRequest, NextResponse } from "next/server"
import { ShipmentService } from "@/lib/services/shipment-service"

// GET: Get calendar data for shipments
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    
    if (!startDate || !endDate) {
      return NextResponse.json({ 
        success: false, 
        error: "startDate ve endDate parametreleri gereklidir" 
      }, { status: 400 })
    }
    
    const calendarData = await ShipmentService.getCalendarData(
      new Date(startDate),
      new Date(endDate)
    )
    
    return NextResponse.json({
      success: true,
      data: calendarData
    })
  } catch (error: any) {
    console.error("Error fetching calendar data:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
