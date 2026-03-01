import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { ShipmentService } from "@/lib/services/shipment-service"

const bulkStatusSchema = z.object({
  shipmentIds: z.array(z.string()).min(1, "En az bir sevkiyat seçilmelidir"),
  newStatus: z.enum(["DRAFT", "PLANNED", "PENDING_APPROVAL", "APPROVED", "REJECTED", "IN_TRANSIT", "DELAYED", "DELIVERED", "CANCELLED", "INTEGRATION_ERROR"]),
  userId: z.string().min(1, "User ID is required")
})

// POST: Bulk status change for multiple shipments
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = bulkStatusSchema.parse(body)

    const result = await ShipmentService.bulkChangeStatus(
      validatedData.shipmentIds,
      validatedData.newStatus,
      validatedData.userId
    )
    
    return NextResponse.json({ 
      success: true, 
      data: result,
      message: `${result.successCount} sevkiyat güncellendi, ${result.failureCount} hata oluştu` 
    })
  } catch (error: any) {
    console.error("Error in bulk status change:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
