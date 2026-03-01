import { NextRequest, NextResponse } from "next/server"
import { ShipmentService } from "@/lib/services/shipment-service"

// GET: Get account-based shipment report
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const cariId = searchParams.get("cariId")
    
    if (!cariId) {
      return NextResponse.json({ 
        success: false, 
        error: "cariId parametresi gereklidir" 
      }, { status: 400 })
    }
    
    const report = await ShipmentService.getAccountReport(cariId)
    
    return NextResponse.json({
      success: true,
      data: report
    })
  } catch (error: any) {
    console.error("Error fetching account report:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
