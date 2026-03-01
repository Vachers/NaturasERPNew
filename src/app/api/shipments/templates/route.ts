import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { ShipmentService } from "@/lib/services/shipment-service"

const saveTemplateSchema = z.object({
  shipmentId: z.string().min(1, "Shipment ID is required"),
  templateName: z.string().min(1, "Template name is required"),
  description: z.string().optional()
})

const createFromTemplateSchema = z.object({
  templateId: z.string().min(1, "Template ID is required"),
  overrides: z.object({
    departureDate: z.string().optional(),
    arrivalDate: z.string().optional(),
    expectedDeliveryDate: z.string().optional(),
    notes: z.string().optional(),
    createdBy: z.string().optional()
  }).optional()
})

// GET: List all templates
export async function GET(request: NextRequest) {
  try {
    const templates = await ShipmentService.listTemplates()
    
    return NextResponse.json({
      success: true,
      data: templates
    })
  } catch (error: any) {
    console.error("Error fetching templates:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Save shipment as template OR create shipment from template
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Check if this is a "save as template" or "create from template" request
    if (body.shipmentId && body.templateName) {
      // Save as template
      const validatedData = saveTemplateSchema.parse(body)
      const template = await ShipmentService.saveAsTemplate(
        validatedData.shipmentId,
        validatedData.templateName
      )
      
      return NextResponse.json({ 
        success: true, 
        data: template,
        message: "Şablon oluşturuldu" 
      })
    } else if (body.templateId) {
      // Create from template
      const validatedData = createFromTemplateSchema.parse(body)
      
      // Convert date strings to Date objects in overrides
      const overrides: any = validatedData.overrides || {}
      if (overrides.departureDate) {
        overrides.departureDate = new Date(overrides.departureDate)
      }
      if (overrides.arrivalDate) {
        overrides.arrivalDate = new Date(overrides.arrivalDate)
      }
      if (overrides.expectedDeliveryDate) {
        overrides.expectedDeliveryDate = new Date(overrides.expectedDeliveryDate)
      }
      
      const shipment = await ShipmentService.createFromTemplate(
        validatedData.templateId,
        overrides
      )
      
      return NextResponse.json({ 
        success: true, 
        data: shipment,
        message: "Şablondan sevkiyat oluşturuldu" 
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        error: "Geçersiz istek. shipmentId ve templateName veya templateId gereklidir" 
      }, { status: 400 })
    }
  } catch (error: any) {
    console.error("Error processing template request:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
