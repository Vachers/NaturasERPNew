import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { OnayServisi } from "@/lib/services/approval-service"

const approvalSchema = z.object({
  action: z.enum(["approve", "reject"]),
  userId: z.string().min(1, "User ID is required"),
  notes: z.string().optional(),
  reason: z.string().optional()
})

// POST: Approve or reject shipment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = approvalSchema.parse(body)

    // Get approval status for this shipment
    const approvals = await OnayServisi.getApprovalStatus(id)
    
    if (!approvals || approvals.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: "Bu sevkiyat için onay kaydı bulunamadı" 
      }, { status: 404 })
    }

    // Get the latest pending approval
    const pendingApproval = approvals.find(a => a.status === "PENDING")
    
    if (!pendingApproval) {
      return NextResponse.json({ 
        success: false, 
        error: "Bu sevkiyat için bekleyen onay bulunamadı" 
      }, { status: 400 })
    }

    let result
    if (validatedData.action === "approve") {
      result = await OnayServisi.approve(
        pendingApproval.id,
        validatedData.userId,
        validatedData.notes
      )
    } else {
      if (!validatedData.reason) {
        return NextResponse.json({ 
          success: false, 
          error: "Red nedeni zorunludur" 
        }, { status: 400 })
      }
      result = await OnayServisi.reject(
        pendingApproval.id,
        validatedData.userId,
        validatedData.reason
      )
    }
    
    return NextResponse.json({ 
      success: true, 
      data: result, 
      message: validatedData.action === "approve" ? "Sevkiyat onaylandı" : "Sevkiyat reddedildi" 
    })
  } catch (error: any) {
    console.error("Error processing approval:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
