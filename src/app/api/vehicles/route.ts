import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { plate: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    // Only filter by isActive if needed
    if (status === 'active') {
      where.isActive = true
    } else if (status === 'inactive') {
      where.isActive = false
    }
    
    // Execute queries
    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: {
          shipments: {
            where: {
              status: { in: ['PLANNED', 'IN_TRANSIT'] }
            },
            select: {
              id: true,
              code: true,
              status: true
            }
          },
          _count: {
            select: {
              shipments: true
            }
          }
        },
        orderBy: {
          [sortBy]: sortOrder
        },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.vehicle.count({ where })
    ])
    
    // Get statistics
    const [activeCount, inactiveCount, totalCapacity] = await Promise.all([
      prisma.vehicle.count({ where: { isActive: true } }),
      prisma.vehicle.count({ where: { isActive: false } }),
      prisma.vehicle.aggregate({
        where: { isActive: true },
        _sum: { capacity: true }
      })
    ])
    
    return NextResponse.json({
      success: true,
      data: vehicles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      statistics: {
        total,
        active: activeCount,
        inactive: inactiveCount,
        totalCapacity: totalCapacity._sum.capacity || 0
      }
    })
  } catch (error) {
    console.error('Error fetching vehicles:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vehicles' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.plate) {
      return NextResponse.json(
        { success: false, error: 'Plate is required' },
        { status: 400 }
      )
    }
    
    // Check if plate already exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { plate: body.plate }
    })
    
    if (existingVehicle) {
      return NextResponse.json(
        { success: false, error: 'Vehicle with this plate already exists' },
        { status: 400 }
      )
    }
    
    // Create vehicle
    const vehicle = await prisma.vehicle.create({
      data: {
        plate: body.plate,
        brand: body.brand || null,
        model: body.model || null,
        year: body.year ? parseInt(body.year) : null,
        capacity: body.capacity ? parseFloat(body.capacity) : null,
        driverName: body.driverName || null,
        driverPhone: body.driverPhone || null,
        isActive: body.isActive !== false
      }
    })
    
    return NextResponse.json({
      success: true,
      data: vehicle
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating vehicle:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create vehicle' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json(
        { success: false, error: 'Vehicle ID is required' },
        { status: 400 }
      )
    }
    
    // Check if vehicle exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id: body.id }
    })
    
    if (!existingVehicle) {
      return NextResponse.json(
        { success: false, error: 'Vehicle not found' },
        { status: 404 }
      )
    }
    
    // Check if new plate already exists (if plate is being changed)
    if (body.plate && body.plate !== existingVehicle.plate) {
      const plateExists = await prisma.vehicle.findUnique({
        where: { plate: body.plate }
      })
      
      if (plateExists) {
        return NextResponse.json(
          { success: false, error: 'Another vehicle with this plate already exists' },
          { status: 400 }
        )
      }
    }
    
    // Update vehicle
    const updatedVehicle = await prisma.vehicle.update({
      where: { id: body.id },
      data: {
        plate: body.plate || existingVehicle.plate,
        brand: body.brand !== undefined ? body.brand : existingVehicle.brand,
        model: body.model !== undefined ? body.model : existingVehicle.model,
        year: body.year !== undefined ? (body.year ? parseInt(body.year) : null) : existingVehicle.year,
        capacity: body.capacity !== undefined ? (body.capacity ? parseFloat(body.capacity) : null) : existingVehicle.capacity,
        driverName: body.driverName !== undefined ? body.driverName : existingVehicle.driverName,
        driverPhone: body.driverPhone !== undefined ? body.driverPhone : existingVehicle.driverPhone,
        isActive: body.isActive !== undefined ? body.isActive : existingVehicle.isActive
      },
      include: {
        _count: {
          select: {
            shipments: true
          }
        }
      }
    })
    
    return NextResponse.json({
      success: true,
      data: updatedVehicle
    })
  } catch (error) {
    console.error('Error updating vehicle:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update vehicle' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Vehicle ID is required' },
        { status: 400 }
      )
    }
    
    // Check if vehicle has active shipments
    const activeShipments = await prisma.shipment.count({
      where: {
        vehicleId: id,
        status: { in: ['PLANNED', 'IN_TRANSIT'] }
      }
    })
    
    if (activeShipments > 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete vehicle with active shipments' },
        { status: 400 }
      )
    }
    
    // Delete vehicle
    await prisma.vehicle.delete({
      where: { id }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Vehicle deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting vehicle:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete vehicle' },
      { status: 500 }
    )
  }
}
