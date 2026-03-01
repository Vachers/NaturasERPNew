import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { ShipmentService } from "@/lib/services/shipment-service"

const changeStatusSchema = z.object({
  newStatus: z.enum(["DRAFT", "PLANNED", "PENDING_APPROVAL", "APPROVED", "REJECTED", "IN_TRANSIT", "DELAYED", "DELIVERED", "CANCELLED", "INTEGRATION_ERROR"]),
  userId: z.string().min(1, "User ID is required"),
  notes: z.string().optional()
})

// PUT: Change shipment status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = changeStatusSchema.parse(body)

    const shipment = await ShipmentService.changeStatus(
      id,
      validatedData.newStatus,
      validatedData.userId,
      validatedData.notes
    )
    
    return NextResponse.json({ 
      success: true, 
      data: shipment, 
      message: "Sevkiyat durumu güncellendi" 
    })
  } catch (error: any) {
    console.error("Error changing shipment status:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    if (error.message.includes("geçersiz") || error.message.includes("invalid")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
