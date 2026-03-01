import { NextRequest, NextResponse } from "next/server"
import { ShipmentService } from "@/lib/services/shipment-service"

// PUT: Update template (not implemented in service yet, placeholder)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await params // Await params even if not used
    // This would require implementing updateTemplate in ShipmentService
    return NextResponse.json({ 
      success: false, 
      error: "Template update not yet implemented" 
    }, { status: 501 })
  } catch (error: any) {
    console.error("Error updating template:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// DELETE: Delete template
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await ShipmentService.deleteTemplate(id)
    
    return NextResponse.json({ 
      success: true, 
      message: "Şablon silindi" 
    })
  } catch (error: any) {
    console.error("Error deleting template:", error)
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
