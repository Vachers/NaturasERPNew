import { NextRequest, NextResponse } from "next/server"
import { changeStatus } from "@/lib/services/shipment-service"

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { newStatus, userId } = body

    if (!newStatus) {
      return NextResponse.json(
        { success: false, error: "Yeni durum belirtilmedi" },
        { status: 400 }
      )
    }

    const updatedShipment = await changeStatus(id, newStatus, userId || "system")

    return NextResponse.json({
      success: true,
      data: updatedShipment,
    })
  } catch (error: any) {
    console.error("Status change error:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Durum değiştirilemedi" },
      { status: 500 }
    )
  }
}
