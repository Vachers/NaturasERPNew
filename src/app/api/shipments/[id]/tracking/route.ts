import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Validation schemas
const addTrackingSchema = z.object({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  status: z.enum(["DEPARTED", "IN_TRANSIT", "REST_STOP", "CUSTOMS", "ARRIVED_DESTINATION", "DELIVERED", "DELAYED", "PROBLEM"]),
  description: z.string().optional(),
  estimatedTime: z.string().datetime().optional()
})

// GET: Fetch shipment tracking history
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if shipment exists
    const shipment = await prisma.shipment.findUnique({
      where: { id },
      include: {
        cariler: {
          select: { name: true, code: true }
        }
      }
    })

    if (!shipment) {
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    // Fetch tracking records
    const trackingHistory = await prisma.shipmentTracking.findMany({
      where: { shipmentId: id },
      orderBy: { timestamp: 'desc' },
      include: {
        driver: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
            licenseNumber: true
          }
        }
      }
    })

    // Calculate tracking statistics
    const currentLocation = trackingHistory[0] || null
    const totalDistance = trackingHistory.reduce((total, track, index) => {
      if (index === 0) return 0
      const prev = trackingHistory[index]
      // Check for valid coordinates before calculation
      if (!track.latitude || !track.longitude || !prev.latitude || !prev.longitude) {
        return total
      }
      // Simplified distance calculation - in production, use proper geospatial calculations
      const latDiff = track.latitude - prev.latitude
      const lngDiff = track.longitude - prev.longitude
      return total + Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111 // Rough km conversion
    }, 0)

    const statusCounts = trackingHistory.reduce((acc, track) => {
      acc[track.status] = (acc[track.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return NextResponse.json({
      success: true,
      data: {
        shipment: {
          id: shipment.id,
          code: shipment.code,
          status: shipment.status,
          departureDate: shipment.departureDate,
          arrivalDate: shipment.arrivalDate,
          carrier: shipment.cariler
        },
        currentLocation,
        trackingHistory,
        statistics: {
          totalTracking: trackingHistory.length,
          totalDistance: Math.round(totalDistance),
          statusBreakdown: statusCounts,
          lastUpdate: trackingHistory[0]?.timestamp || null
        }
      }
    })
  } catch (error: any) {
    console.error("Error fetching shipment tracking:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch shipment tracking" },
      { status: 500 }
    )
  }
}

// POST: Add new tracking record
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = addTrackingSchema.parse(body)

    // Check if shipment exists
    const shipment = await prisma.shipment.findUnique({
      where: { id }
    })

    if (!shipment) {
      return NextResponse.json(
        { success: false, error: "Shipment not found" },
        { status: 404 }
      )
    }

    // Create tracking record
    const trackingRecord = await prisma.shipmentTracking.create({
      data: {
        shipmentId: id,
        ...validatedData,
        estimatedTime: validatedData.estimatedTime
          ? new Date(validatedData.estimatedTime)
          : null
      },
      include: {
        driver: {
          select: {
            firstName: true,
            lastName: true,
            phone: true
          }
        }
      }
    })

    // Update shipment status if it's a significant update
    if (validatedData.status === "DELIVERED") {
      await prisma.shipment.update({
        where: { id },
        data: { 
          status: "DELIVERED",
          arrivalDate: new Date()
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: trackingRecord,
      message: "Tracking record added successfully"
    })
  } catch (error: any) {
    console.error("Error adding tracking record:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || "Failed to add tracking record" },
      { status: 500 }
    )
  }
}