import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/shipments/tracking - Get shipment tracking data
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");

    // Build where clause for tracking data
    const where: any = {};
    
    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { cariler: { name: { contains: search, mode: "insensitive" } } }
      ];
    }
    
    if (status) {
      where.status = status;
    }

    // Get shipments with tracking information
    const shipments = await prisma.shipment.findMany({
      where,
      include: {
        cariler: {
          select: { name: true, code: true, phone: true }
        },
        vehicle: {
          select: { plate: true, brand: true, model: true }
        },
        items: {
          include: {
            product: {
              select: { name: true, code: true, unit: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });

    // Get total count for pagination
    const totalCount = await prisma.shipment.count({ where });

    // Add tracking status information
    const trackingData = shipments.map(shipment => ({
      ...shipment,
      tracking: {
        currentStatus: shipment.status,
        estimatedArrival: shipment.arrivalDate,
        actualArrival: shipment.status === 'DELIVERED' ? shipment.updatedAt : null,
        isOnTime: shipment.arrivalDate ? new Date() <= new Date(shipment.arrivalDate) : true,
        daysRemaining: shipment.arrivalDate 
          ? Math.ceil((new Date(shipment.arrivalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          : null
      }
    }));

    return NextResponse.json({
      success: true,
      data: trackingData,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error: any) {
    console.error("Error fetching tracking data:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch tracking data" },
      { status: 500 }
    );
  }
}