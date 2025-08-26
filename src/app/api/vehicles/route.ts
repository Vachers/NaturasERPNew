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
    const type = searchParams.get('type')
    const available = searchParams.get('available')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build where clause
    const where: any = {}
    
    if (status) {
      where.status = status
    }
    
    if (type) {
      where.type = type
    }
    
    if (available !== null && available !== undefined) {
      where.available = available === 'true'
    }
    
    if (search) {
      where.OR = [
        { plate: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { registrationNumber: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    // Execute queries
    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: {
          driver: {
            select: {
              id: true,
              name: true,
              phone: true
            }
          },
          shipments: {
            where: {
              status: { in: ['pending', 'in_transit'] }
            },
            select: {
              id: true,
              shipmentNumber: true,
              status: true
            }
          },
          _count: {
            select: {
              shipments: true,
              maintenances: true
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
    const [activeCount, inServiceCount, maintenanceCount, totalCapacity] = await Promise.all([
      prisma.vehicle.count({ where: { status: 'active' } }),
      prisma.vehicle.count({ where: { status: 'in_service' } }),
      prisma.vehicle.count({ where: { status: 'maintenance' } }),
      prisma.vehicle.aggregate({
        where: { status: 'active' },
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
        inService: inServiceCount,
        maintenance: maintenanceCount,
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
    const requiredFields = ['plate', 'brand', 'model', 'type', 'year', 'capacity']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `${field} is required` },
          { status: 400 }
        )
      }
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
        brand: body.brand,
        model: body.model,
        type: body.type,
        year: parseInt(body.year),
        color: body.color,
        capacity: parseFloat(body.capacity),
        capacityUnit: body.capacityUnit || 'ton',
        fuelType: body.fuelType,
        registrationNumber: body.registrationNumber,
        chassisNumber: body.chassisNumber,
        engineNumber: body.engineNumber,
        registrationDate: body.registrationDate ? new Date(body.registrationDate) : null,
        insuranceExpiry: body.insuranceExpiry ? new Date(body.insuranceExpiry) : null,
        inspectionExpiry: body.inspectionExpiry ? new Date(body.inspectionExpiry) : null,
        status: body.status || 'active',
        available: body.available !== false,
        kmReading: body.kmReading ? parseInt(body.kmReading) : 0,
        lastServiceKm: body.lastServiceKm ? parseInt(body.lastServiceKm) : null,
        nextServiceKm: body.nextServiceKm ? parseInt(body.nextServiceKm) : null,
        lastServiceDate: body.lastServiceDate ? new Date(body.lastServiceDate) : null,
        nextServiceDate: body.nextServiceDate ? new Date(body.nextServiceDate) : null,
        notes: body.notes,
        driverId: body.driverId
      },
      include: {
        driver: true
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
        brand: body.brand || existingVehicle.brand,
        model: body.model || existingVehicle.model,
        type: body.type || existingVehicle.type,
        year: body.year ? parseInt(body.year) : existingVehicle.year,
        color: body.color !== undefined ? body.color : existingVehicle.color,
        capacity: body.capacity ? parseFloat(body.capacity) : existingVehicle.capacity,
        capacityUnit: body.capacityUnit || existingVehicle.capacityUnit,
        fuelType: body.fuelType !== undefined ? body.fuelType : existingVehicle.fuelType,
        registrationNumber: body.registrationNumber !== undefined ? body.registrationNumber : existingVehicle.registrationNumber,
        chassisNumber: body.chassisNumber !== undefined ? body.chassisNumber : existingVehicle.chassisNumber,
        engineNumber: body.engineNumber !== undefined ? body.engineNumber : existingVehicle.engineNumber,
        registrationDate: body.registrationDate !== undefined ? (body.registrationDate ? new Date(body.registrationDate) : null) : existingVehicle.registrationDate,
        insuranceExpiry: body.insuranceExpiry !== undefined ? (body.insuranceExpiry ? new Date(body.insuranceExpiry) : null) : existingVehicle.insuranceExpiry,
        inspectionExpiry: body.inspectionExpiry !== undefined ? (body.inspectionExpiry ? new Date(body.inspectionExpiry) : null) : existingVehicle.inspectionExpiry,
        status: body.status || existingVehicle.status,
        available: body.available !== undefined ? body.available : existingVehicle.available,
        kmReading: body.kmReading !== undefined ? parseInt(body.kmReading) : existingVehicle.kmReading,
        lastServiceKm: body.lastServiceKm !== undefined ? (body.lastServiceKm ? parseInt(body.lastServiceKm) : null) : existingVehicle.lastServiceKm,
        nextServiceKm: body.nextServiceKm !== undefined ? (body.nextServiceKm ? parseInt(body.nextServiceKm) : null) : existingVehicle.nextServiceKm,
        lastServiceDate: body.lastServiceDate !== undefined ? (body.lastServiceDate ? new Date(body.lastServiceDate) : null) : existingVehicle.lastServiceDate,
        nextServiceDate: body.nextServiceDate !== undefined ? (body.nextServiceDate ? new Date(body.nextServiceDate) : null) : existingVehicle.nextServiceDate,
        notes: body.notes !== undefined ? body.notes : existingVehicle.notes,
        driverId: body.driverId !== undefined ? body.driverId : existingVehicle.driverId
      },
      include: {
        driver: true,
        _count: {
          select: {
            shipments: true,
            maintenances: true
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
        status: { in: ['pending', 'in_transit', 'loading'] }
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
