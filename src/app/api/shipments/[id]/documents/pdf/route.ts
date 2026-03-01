import { NextRequest, NextResponse } from "next/server"
import { BelgeUretici } from "@/lib/services/document-generator"

// GET: Download document as PDF
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await params // Await params even if not used
    const searchParams = request.nextUrl.searchParams
    const documentId = searchParams.get("documentId")
    
    if (!documentId) {
      return NextResponse.json({ 
        success: false, 
        error: "Document ID is required" 
      }, { status: 400 })
    }

    const pdfBuffer = await BelgeUretici.generatePDF(documentId)
    
    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="document-${documentId}.pdf"`
      }
    })
  } catch (error: any) {
    console.error("Error generating PDF:", error)
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
