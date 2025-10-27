import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        shipments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            cariler: {
              select: {
                name: true,
                code: true
              }
            }
          }
        },
        _count: {
          select: {
            shipments: true
          }
        }
      }
    })
    
    if (!vehicle) {
      return NextResponse.json(
        { success: false, error: 'Vehicle not found' },
        { status: 404 }
      )
    }
    
    // Calculate vehicle usage statistics
    const currentMonth = new Date()
    currentMonth.setDate(1)
    currentMonth.setHours(0, 0, 0, 0)
    
    const monthlyShipments = await prisma.shipment.count({
      where: {
        vehicleId: id,
        createdAt: { gte: currentMonth }
      }
    })
    
    const statistics = {
      monthlyShipments,
      totalShipments: vehicle._count.shipments
    }
    
    return NextResponse.json({
      success: true,
      data: vehicle,
      statistics
    })
  } catch (error) {
    console.error('Error fetching vehicle:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vehicle' },
      { status: 500 }
    )
  }
}
