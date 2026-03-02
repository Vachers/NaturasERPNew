import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { ShipmentService } from "@/lib/services/shipment-service"

const createShipmentSchema = z.object({
  code: z.string().optional(),
  type: z.enum(["GIDEN", "GELEN"]).default("GIDEN"),
  cariId: z.string().min(1, "Customer is required"),
  vehicleId: z.string().optional().nullable(),
  departureDate: z.string(),
  arrivalDate: z.string().optional().nullable(),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  status: z.enum(["DRAFT", "PLANNED", "PENDING_APPROVAL", "APPROVED", "REJECTED", "IN_TRANSIT", "DELAYED", "DELIVERED", "CANCELLED", "INTEGRATION_ERROR"]).default("PLANNED"),
  weight: z.number().optional().nullable(),
  volume: z.number().optional().nullable(),
  cost: z.number().optional().nullable(),
  notes: z.string().optional().nullable(),
  logisticCompanyId: z.string().optional().nullable(),
  logisticDriverId: z.string().optional().nullable(),
  logisticVehicleId: z.string().optional().nullable(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT", "CRITICAL"]).optional().nullable(),
  urgencyLevel: z.enum(["STANDARD", "EXPRESS", "SAME_DAY", "IMMEDIATE"]).default("STANDARD"),
  specialInstructions: z.string().optional().nullable(),
  requiresApproval: z.boolean().default(false),
  estimatedCost: z.number().optional().nullable(),
  actualCost: z.number().optional().nullable(),
  supplierWaybillNo: z.string().optional().nullable(),
  departureWarehouseId: z.string().optional().nullable(),
  arrivalWarehouseId: z.string().min(1, "Varış deposu seçilmelidir"),
  manufacturerName: z.string().optional().nullable(),
  manufacturerCompany: z.string().optional().nullable(),
  vehicleInfo: z.object({
    truckPlate: z.string().min(1),
    trailerPlate: z.string().optional().nullable(),
    driverFullName: z.string().optional().nullable(),
    driverIdNumber: z.string().regex(/^\d{11}$/, "TC Kimlik No 11 haneli olmalıdır").optional().nullable()
  }).optional().nullable(),
  paymentType: z.enum(["paid", "cash_on_delivery"]).default("cash_on_delivery"),
  invoiceTitle: z.string().optional().nullable(),
  taxNumber: z.string().optional().nullable(),
  taxOffice: z.string().optional().nullable(),
  invoiceNumber: z.string().optional().nullable(),
  shippingCost: z.number().positive("Nakliye bedeli pozitif olmalıdır").optional().nullable(),
  supplierWeighbridge: z.number().optional().nullable(),
  naturasWeighbridge: z.number().optional().nullable(),
  paymentStatus: z.boolean().optional().nullable(),
  templateId: z.string().optional().nullable(),
  productionId: z.string().optional().nullable(),
  expectedDeliveryDate: z.string().optional().nullable(),
  createdBy: z.string().optional().nullable(),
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

// GET: Fetch shipments with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    
    const filters = {
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || undefined,
      type: searchParams.get("type") || undefined,
      cariId: searchParams.get("cariId") || undefined,
      month: searchParams.get("month") ? parseInt(searchParams.get("month")!) : undefined,
      year: searchParams.get("year") ? parseInt(searchParams.get("year")!) : undefined,
      startDate: searchParams.get("startDate") ? new Date(searchParams.get("startDate")!) : undefined,
      endDate: searchParams.get("endDate") ? new Date(searchParams.get("endDate")!) : undefined,
      vehicleId: searchParams.get("vehicleId") || undefined,
      driverId: searchParams.get("driverId") || undefined,
      priority: searchParams.get("priority") || undefined,
      warehouseId: searchParams.get("warehouseId") || undefined,
      minCost: searchParams.get("minCost") ? parseFloat(searchParams.get("minCost")!) : undefined,
      maxCost: searchParams.get("maxCost") ? parseFloat(searchParams.get("maxCost")!) : undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: (searchParams.get("sortOrder") || "desc") as "asc" | "desc",
      page,
      limit
    }

    const result = await ShipmentService.listShipments(filters)
    
    return NextResponse.json({
      success: true,
      data: result.shipments || [],
      pagination: {
        page,
        limit,
        total: result.total || 0
      }
    })
  } catch (error: any) {
    console.error("Error fetching shipments:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// POST: Create new shipment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Received shipment data:', JSON.stringify(body, null, 2))
    
    const validatedData = createShipmentSchema.parse(body)
    console.log('Validated data:', JSON.stringify(validatedData, null, 2))

    // Validate at least one product item
    if (!validatedData.items || validatedData.items.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: "En az bir ürün eklenmelidir" 
      }, { status: 400 })
    }

    // Convert date strings to Date objects
    const shipmentData = {
      ...validatedData,
      departureDate: new Date(validatedData.departureDate),
      arrivalDate: validatedData.arrivalDate ? new Date(validatedData.arrivalDate) : undefined,
      expectedDeliveryDate: validatedData.expectedDeliveryDate ? new Date(validatedData.expectedDeliveryDate) : undefined,
    }

    console.log('Creating shipment with data:', JSON.stringify(shipmentData, null, 2))
    const shipment = await ShipmentService.createShipment(shipmentData)
    console.log('Shipment created successfully:', shipment.id)
    
    return NextResponse.json({ 
      success: true, 
      data: shipment, 
      message: "Sevkiyat oluşturuldu" 
    })
  } catch (error: any) {
    console.error("Error creating shipment:", error)
    console.error("Error stack:", error.stack)
    if (error instanceof z.ZodError) {
      console.error("Zod validation errors:", JSON.stringify(error.issues, null, 2))
      return NextResponse.json({ 
        success: false, 
        error: error.issues[0].message,
        details: error.issues 
      }, { status: 400 })
    }
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Bilinmeyen hata",
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 })
  }
}
