import { NextRequest, NextResponse } from "next/server"
import { getDbClient } from "@/lib/db-direct"
import { changeStatus } from "@/lib/services/shipment-service"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    const { action, notes } = body

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz işlem" },
        { status: 400 }
      )
    }

    await client.query("BEGIN")

    // Get current shipment
    const shipmentResult = await client.query(
      "SELECT * FROM shipments WHERE id = $1",
      [id]
    )

    if (shipmentResult.rows.length === 0) {
      throw new Error("Sevkiyat bulunamadı")
    }

    const shipment = shipmentResult.rows[0]

    if (shipment.status !== "PENDING_APPROVAL") {
      throw new Error("Sevkiyat onay bekliyor durumunda değil")
    }

    if (action === "approve") {
      // Update shipment to APPROVED
      await client.query(
        `UPDATE shipments 
         SET status = 'APPROVED', 
             "isApproved" = true,
             "approvedAt" = NOW(),
             "approvedBy" = $1,
             "updatedAt" = NOW()
         WHERE id = $2`,
        ["system", id] // TODO: Get actual user
      )

      await client.query("COMMIT")

      // Use changeStatus to trigger integrations
      await changeStatus(id, "APPROVED", "system", notes)
    } else {
      // Reject
      await client.query(
        `UPDATE shipments 
         SET status = 'REJECTED',
             "rejectionReason" = $1,
             "updatedAt" = NOW()
         WHERE id = $2`,
        [notes || "Onaylanmadı", id]
      )

      await client.query("COMMIT")

      // Use changeStatus for tracking
      await changeStatus(id, "REJECTED", "system", notes)
    }

    return NextResponse.json({
      success: true,
      message: action === "approve" ? "Sevkiyat onaylandı" : "Sevkiyat reddedildi",
    })
  } catch (error: any) {
    await client.query("ROLLBACK")
    console.error("Approval error:", error)
    return NextResponse.json(
      { success: false, error: error.message || "İşlem başarısız" },
      { status: 500 }
    )
  } finally {
    await client.end()
  }
}
