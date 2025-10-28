import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Bunker Configuration Schema
const CreateBunkerSchema = z.object({
  bunkerNumber: z.number().min(1).max(4),
  name: z.string().min(1),
  productId: z.string().optional(),
  capacity: z.number().positive(),
  unit: z.string().default('kg'),
  isActive: z.boolean().default(true),
  location: z.string().optional(),
  dimensions: z.string().optional(), // JSON string
  materialType: z.string().optional(),
  minLevel: z.number().optional(),
  maxLevel: z.number().optional(),
  optimalLevel: z.number().optional(),
  fillRate: z.number().optional(),
  dischargeRate: z.number().optional(),
  temperatureRange: z.string().optional(), // JSON string
  humidityRange: z.string().optional(), // JSON string
  plcAddress: z.string().optional(),
  sensorIds: z.string().optional(), // JSON string
})

const UpdateBunkerSchema = CreateBunkerSchema.partial()

// GET /api/dosage/bunkers - List all bunker configurations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const isActive = searchParams.get('isActive')
    const bunkerNumber = searchParams.get('bunkerNumber')
    
    const skip = (page - 1) * limit
    
    const where: any = {}
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === 'true'
    }
    if (bunkerNumber) {
      where.bunkerNumber = parseInt(bunkerNumber)
    }

    const [bunkers, total] = await Promise.all([
      prisma.advancedBunkerConfig.findMany({
        where,
        include: {
          product: {
            select: {
              id: true,
              code: true,
              name: true,
              unit: true,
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
        },
        orderBy: { bunkerNumber: 'asc' },
        skip,
        take: limit,
      }),
      prisma.advancedBunkerConfig.count({ where })
    ])

    return NextResponse.json({
      data: bunkers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching bunkers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bunkers' },
      { status: 500 }
    )
  }
}

// POST /api/dosage/bunkers - Create new bunker configuration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateBunkerSchema.parse(body)

    // Check if bunker number already exists
    const existingBunker = await prisma.advancedBunkerConfig.findUnique({
      where: { bunkerNumber: validatedData.bunkerNumber }
    })

    if (existingBunker) {
      return NextResponse.json(
        { error: 'Bunker number already exists' },
        { status: 400 }
      )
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

    const bunker = await prisma.advancedBunkerConfig.create({
      data: {
        ...validatedData,
        createdBy: 'system', // TODO: Get from auth context
      },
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

    return NextResponse.json(bunker, { status: 201 })
  } catch (error) {
    console.error('Error creating bunker:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create bunker' },
      { status: 500 }
    )
  }
}