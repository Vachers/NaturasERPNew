import { NextRequest, NextResponse } from "next/server"
import { ShipmentService } from "@/lib/services/shipment-service"

// GET: Export filtered shipment data
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const format = searchParams.get("format") || "excel"
    
    // Build filters from query params
    const filters = {
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || undefined,
      type: searchParams.get("type") || undefined,
      cariId: searchParams.get("cariId") || undefined,
      startDate: searchParams.get("startDate") ? new Date(searchParams.get("startDate")!) : undefined,
      endDate: searchParams.get("endDate") ? new Date(searchParams.get("endDate")!) : undefined,
      vehicleId: searchParams.get("vehicleId") || undefined,
      driverId: searchParams.get("driverId") || undefined,
      priority: searchParams.get("priority") || undefined,
      warehouseId: searchParams.get("warehouseId") || undefined,
      minCost: searchParams.get("minCost") ? parseFloat(searchParams.get("minCost")!) : undefined,
      maxCost: searchParams.get("maxCost") ? parseFloat(searchParams.get("maxCost")!) : undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: (searchParams.get("sortOrder") || "desc") as "asc" | "desc",
      page: 1,
      limit: 10000 // Get all records for export
    }

    const report = await ShipmentService.getFilteredReport(filters)
    
    if (format === "pdf") {
      // For PDF export, we would need a PDF generation library
      // For now, return JSON with a message
      return NextResponse.json({
        success: false,
        error: "PDF export not yet implemented. Use Excel format."
      }, { status: 501 })
    }
    
    // For Excel, return the data as JSON
    // The frontend can use a library like xlsx to convert to Excel
    return NextResponse.json({
      success: true,
      data: report,
      format: "excel"
    })
  } catch (error: any) {
    console.error("Error exporting report:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
