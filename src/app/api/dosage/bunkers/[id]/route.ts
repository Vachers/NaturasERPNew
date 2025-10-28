import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateBunkerSchema = z.object({
  bunkerNumber: z.number().min(1).max(4).optional(),
  name: z.string().min(1).optional(),
  productId: z.string().optional(),
  capacity: z.number().positive().optional(),
  unit: z.string().optional(),
  isActive: z.boolean().optional(),
  location: z.string().optional(),
  dimensions: z.string().optional(),
  materialType: z.string().optional(),
  minLevel: z.number().optional(),
  maxLevel: z.number().optional(),
  optimalLevel: z.number().optional(),
  fillRate: z.number().optional(),
  dischargeRate: z.number().optional(),
  temperatureRange: z.string().optional(),
  humidityRange: z.string().optional(),
  plcAddress: z.string().optional(),
  sensorIds: z.string().optional(),
})

// GET /api/dosage/bunkers/[id] - Get specific bunker configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bunker = await prisma.advancedBunkerConfig.findUnique({
      where: { id },
      include: {
        product: {
          select: {
            id: true,
            code: true,
            name: true,
            unit: true,
            category: true,
          }
        },
        recipeItems: {
          include: {
            recipe: {
              select: {
                id: true,
                code: true,
                name: true,
                status: true,
              }
            }
          }
        },
        maintenanceRecords: {
          orderBy: { scheduledDate: 'desc' },
          take: 5,
          select: {
            id: true,
            maintenanceType: true,
            status: true,
            scheduledDate: true,
            completedDate: true,
          }
        },
        alerts: {
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            alertType: true,
            severity: true,
            title: true,
            message: true,
            createdAt: true,
          }
        },
        _count: {
          select: {
            recipeItems: true,
            executionItems: true,
            maintenanceRecords: true,
            alerts: true,
          }
        }
      }
    })

    if (!bunker) {
      return NextResponse.json(
        { error: 'Bunker not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(bunker)
  } catch (error) {
    console.error('Error fetching bunker:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bunker' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/bunkers/[id] - Update bunker configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateBunkerSchema.parse(body)

    // Check if bunker exists
    const existingBunker = await prisma.advancedBunkerConfig.findUnique({
      where: { id }
    })

    if (!existingBunker) {
      return NextResponse.json(
        { error: 'Bunker not found' },
        { status: 404 }
      )
    }

    // Check if bunker number is being changed and already exists
    if (validatedData.bunkerNumber && validatedData.bunkerNumber !== existingBunker.bunkerNumber) {
      const bunkerNumberExists = await prisma.advancedBunkerConfig.findUnique({
        where: { bunkerNumber: validatedData.bunkerNumber }
      })
      
      if (bunkerNumberExists) {
        return NextResponse.json(
          { error: 'Bunker number already exists' },
          { status: 400 }
        )
      }
    }

    // Validate product exists if provided
    if (validatedData.productId) {
      const product = await prisma.product.findUnique({
        where: { id: validatedData.productId }
      })
      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 400 }
        )
      }
    }

    const updatedBunker = await prisma.advancedBunkerConfig.update({
      where: { id },
      data: validatedData,
      include: {
        product: {
          select: {
            id: true,
            code: true,
            name: true,
            unit: true,
          }
        }
      }
    })

    return NextResponse.json(updatedBunker)
  } catch (error) {
    console.error('Error updating bunker:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update bunker' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/bunkers/[id] - Delete bunker configuration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Check if bunker exists
    const existingBunker = await prisma.advancedBunkerConfig.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            recipeItems: true,
            executionItems: true,
          }
        }
      }
    })

    if (!existingBunker) {
      return NextResponse.json(
        { error: 'Bunker not found' },
        { status: 404 }
      )
    }

    // Check if bunker is in use
    if (existingBunker._count.recipeItems > 0 || existingBunker._count.executionItems > 0) {
      return NextResponse.json(
        { 
          error: 'Cannot delete bunker that is referenced in recipes or executions',
          details: {
            recipeItems: existingBunker._count.recipeItems,
            executionItems: existingBunker._count.executionItems
          }
        },
        { status: 409 }
      )
    }

    await prisma.advancedBunkerConfig.delete({
      where: { id }
    })

    return NextResponse.json(
      { message: 'Bunker deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting bunker:', error)
    return NextResponse.json(
      { error: 'Failed to delete bunker' },
      { status: 500 }
    )
  }
}