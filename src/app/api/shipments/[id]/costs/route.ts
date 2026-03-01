import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { MaliyetHesaplayici } from "@/lib/services/cost-calculator"

const costItemSchema = z.object({
  costType: z.enum(["NAKLIYE", "YAKIT", "SIGORTA", "YUKLEME_BOSALTMA", "DIGER"]),
  amount: z.number().positive("Tutar pozitif olmalıdır"),
  description: z.string().optional(),
  isEstimated: z.boolean().default(false)
})

// GET: Get cost breakdown for a shipment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const searchParams = request.nextUrl.searchParams
    const includeDeviation = searchParams.get("includeDeviation") === "true"
    
    const breakdown = await MaliyetHesaplayici.getCostBreakdown(id)
    
    let deviation: any = null
    if (includeDeviation) {
      try {
        deviation = await MaliyetHesaplayici.calculateDeviation(id)
      } catch (error) {
        // Deviation calculation might fail if no estimated costs exist
        console.log("Could not calculate deviation:", error)
      }
    }
    
    return NextResponse.json({
      success: true,
      data: {
        breakdown,
        deviation
      }
    })
  } catch (error: any) {
    console.error("Error fetching cost breakdown:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Add cost item to shipment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = costItemSchema.parse(body)

    const costItem = await MaliyetHesaplayici.addCostItem(id, validatedData)
    
    // Get updated totals
    const totals = await MaliyetHesaplayici.calculateTotals(id)
    
    return NextResponse.json({ 
      success: true, 
      data: {
        costItem,
        totals
      },
      message: "Maliyet kalemi eklendi" 
    })
  } catch (error: any) {
    console.error("Error adding cost item:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
