import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { ShipmentService } from "@/lib/services/shipment-service"

const updateShipmentSchema = z.object({
  type: z.enum(["GIDEN", "GELEN"]).optional(),
  cariId: z.string().optional(),
  vehicleId: z.string().optional().nullable(),
  departureDate: z.string().optional(),
  arrivalDate: z.string().optional().nullable(),
  origin: z.string().optional(),
  destination: z.string().optional(),
  status: z.enum(["DRAFT", "PLANNED", "PENDING_APPROVAL", "APPROVED", "REJECTED", "IN_TRANSIT", "DELAYED", "DELIVERED", "CANCELLED", "INTEGRATION_ERROR"]).optional(),
  weight: z.number().optional().nullable(),
  volume: z.number().optional().nullable(),
  cost: z.number().optional().nullable(),
  notes: z.string().optional().nullable(),
  logisticCompanyId: z.string().optional().nullable(),
  logisticDriverId: z.string().optional().nullable(),
  logisticVehicleId: z.string().optional().nullable(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT", "CRITICAL"]).optional(),
  urgencyLevel: z.enum(["STANDARD", "EXPRESS", "SAME_DAY", "IMMEDIATE"]).optional(),
  specialInstructions: z.string().optional().nullable(),
  requiresApproval: z.boolean().optional(),
  estimatedCost: z.number().optional().nullable(),
  actualCost: z.number().optional().nullable(),
  supplierWaybillNo: z.string().optional().nullable(),
  departureWarehouseId: z.string().optional().nullable(),
  arrivalWarehouseId: z.string().optional().nullable(),
  manufacturerName: z.string().optional().nullable(),
  manufacturerCompany: z.string().optional().nullable(),
  vehicleInfo: z.object({
    truckPlate: z.string().min(1),
    trailerPlate: z.string().optional().nullable(),
    driverFullName: z.string().optional().nullable(),
    driverIdNumber: z.string().regex(/^\d{11}$/).optional().nullable()
  }).optional().nullable(),
  paymentType: z.enum(["paid", "cash_on_delivery"]).optional(),
  invoiceTitle: z.string().optional().nullable(),
  taxNumber: z.string().optional().nullable(),
  taxOffice: z.string().optional().nullable(),
  invoiceNumber: z.string().optional().nullable(),
  shippingCost: z.number().optional().nullable(),
  paymentStatus: z.boolean().optional().nullable(),
  templateId: z.string().optional().nullable(),
  productionId: z.string().optional().nullable(),
  expectedDeliveryDate: z.string().optional().nullable(),
  actualDeliveryDate: z.string().optional().nullable(),
  rejectionReason: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    unit: z.string(),
    unitPrice: z.number().optional(),
    weight: z.number().optional(),
    manufacturerName: z.string().optional().nullable(),
    manufacturerCompany: z.string().optional().nullable()
  })).optional()
})

// GET: Fetch shipment details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const shipment = await ShipmentService.getShipment(id)
    
    if (!shipment) {
      return NextResponse.json({ 
        success: false, 
        error: "Sevkiyat bulunamadı" 
      }, { status: 404 })
    }
    
    return NextResponse.json({
      success: true,
      data: shipment
    })
  } catch (error: any) {
    console.error("Error fetching shipment:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// PUT: Update shipment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = updateShipmentSchema.parse(body)

    // Convert date strings to Date objects
    const updateData: any = { ...validatedData }
    if (updateData.departureDate) {
      updateData.departureDate = new Date(updateData.departureDate)
    }
    if (updateData.arrivalDate) {
      updateData.arrivalDate = new Date(updateData.arrivalDate)
    }
    if (updateData.expectedDeliveryDate) {
      updateData.expectedDeliveryDate = new Date(updateData.expectedDeliveryDate)
    }
    if (updateData.actualDeliveryDate) {
      updateData.actualDeliveryDate = new Date(updateData.actualDeliveryDate)
    }

    const shipment = await ShipmentService.updateShipment(id, updateData)
    
    return NextResponse.json({ 
      success: true, 
      data: shipment, 
      message: "Sevkiyat güncellendi" 
    })
  } catch (error: any) {
    console.error("Error updating shipment:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues[0].message }, { status: 400 })
    }
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// DELETE: Delete shipment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await ShipmentService.deleteShipment(id)
    
    return NextResponse.json({ 
      success: true, 
      message: "Sevkiyat silindi" 
    })
  } catch (error: any) {
    console.error("Error deleting shipment:", error)
    if (error.message.includes("bulunamadı") || error.message.includes("not found")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    }
    if (error.message.includes("silinemez") || error.message.includes("cannot be deleted")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
