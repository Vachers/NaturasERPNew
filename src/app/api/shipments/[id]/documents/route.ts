import { NextRequest, NextResponse } from "next/server"
import { BelgeUretici } from "@/lib/services/document-generator"

// GET: List all documents for a shipment
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const documents = await BelgeUretici.getShipmentDocuments(params.id)
    
    return NextResponse.json({
      success: true,
      data: documents
    })
  } catch (error: any) {
    console.error("Error fetching shipment documents:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
