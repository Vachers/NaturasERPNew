import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: params.id },
      include: {
        driver: true,
        shipments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            sender: {
              select: {
                name: true,
                code: true
              }
            },
            receiver: {
              select: {
                name: true,
                code: true
              }
            }
          }
        },
        maintenances: {
          orderBy: { date: 'desc' },
          take: 10
        },
        _count: {
          select: {
            shipments: true,
            maintenances: true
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
    
    const [monthlyShipments, totalDistance, averageLoadRate] = await Promise.all([
      prisma.shipment.count({
        where: {
          vehicleId: params.id,
          createdAt: { gte: currentMonth }
        }
      }),
      prisma.shipment.aggregate({
        where: { vehicleId: params.id },
        _sum: { distance: true }
      }),
      prisma.shipment.aggregate({
        where: { 
          vehicleId: params.id,
          status: 'delivered'
        },
        _avg: { loadPercentage: true }
      })
    ])
    
    const statistics = {
      monthlyShipments,
      totalDistance: totalDistance._sum.distance || 0,
      averageLoadRate: averageLoadRate._avg.loadPercentage || 0,
      totalShipments: vehicle._count.shipments,
      totalMaintenances: vehicle._count.maintenances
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
