import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const CreateExecutionSchema = z.object({
  recipeId: z.string().min(1),
  executionCode: z.string().min(1).optional(),
  operatorName: z.string().min(1),
  shiftInfo: z.string().optional(),
  plannedBatchSize: z.number().positive(),
  targetProtein: z.number().optional(),
  targetFat: z.number().optional(),
  targetMoisture: z.number().optional(),
  targetAsh: z.number().optional(),
  toleranceProtein: z.number().optional(),
  toleranceFat: z.number().optional(),
  toleranceMoisture: z.number().optional(),
  toleranceAsh: z.number().optional(),
  expectedDuration: z.number().positive().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  notes: z.string().optional(),
})

const UpdateExecutionSchema = z.object({
  status: z.enum(['PLANNED', 'READY', 'EXECUTING', 'PAUSED', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  actualBatchSize: z.number().positive().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  actualDuration: z.number().optional(),
  actualProtein: z.number().optional(),
  actualFat: z.number().optional(),
  actualMoisture: z.number().optional(),
  actualAsh: z.number().optional(),
  efficiency: z.number().min(0).max(100).optional(),
  accuracy: z.number().min(0).max(100).optional(),
  qualityScore: z.number().min(0).max(100).optional(),
  wastageAmount: z.number().optional(),
  notes: z.string().optional(),
  failureReason: z.string().optional(),
})

// GET /api/dosage/executions - List executions with advanced filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const offset = (page - 1) * limit

    // Filters
    const recipeId = searchParams.get('recipeId')
    const status = searchParams.get('status')
    const operatorName = searchParams.get('operatorName')
    const priority = searchParams.get('priority')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const shiftInfo = searchParams.get('shiftInfo')
    
    // Search
    const search = searchParams.get('search')
    
    // Sorting
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Advanced filters
    const minEfficiency = parseFloat(searchParams.get('minEfficiency') || '0')
    const maxWastage = parseFloat(searchParams.get('maxWastage') || '999999')
    const qualityScoreMin = parseFloat(searchParams.get('qualityScoreMin') || '0')

    // Build where clause
    const where: any = {}

    if (recipeId) where.recipeId = recipeId
    if (status) where.status = status
    if (operatorName) where.operatorName = { contains: operatorName, mode: 'insensitive' }
    if (priority) where.priority = priority
    if (shiftInfo) where.shiftInfo = { contains: shiftInfo, mode: 'insensitive' }
    if (minEfficiency > 0) where.efficiency = { gte: minEfficiency }
    if (maxWastage < 999999) where.wastageAmount = { lte: maxWastage }
    if (qualityScoreMin > 0) where.qualityScore = { gte: qualityScoreMin }

    if (dateFrom || dateTo) {
      where.createdAt = {}
      if (dateFrom) where.createdAt.gte = new Date(dateFrom)
      if (dateTo) where.createdAt.lte = new Date(dateTo)
    }

    if (search) {
      where.OR = [
        { executionCode: { contains: search, mode: 'insensitive' } },
        { operatorName: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
        { recipe: { name: { contains: search, mode: 'insensitive' } } },
        { recipe: { code: { contains: search, mode: 'insensitive' } } }
      ]
    }

    const [executions, totalCount] = await Promise.all([
      prisma.dosageExecution.findMany({
        where,
        include: {
          recipe: {
            select: {
              id: true,
              code: true,
              name: true,
              version: true,
              recipeType: true,
              category: true,
              batchSize: true,
              unit: true,
            }
          },
          details: {
            include: {
              bunkerConfig: {
                select: {
                  id: true,
                  bunkerNumber: true,
                  name: true,
                  product: {
                    select: {
                      id: true,
                      code: true,
                      name: true,
                    }
                  }
                }
              }
            },
            orderBy: { bunkerNumber: 'asc' }
          },
          qualityChecks: {
            select: {
              id: true,
              checkType: true,
              result: true,
              score: true,
              status: true,
              createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 3
          },
          _count: {
            select: {
              details: true,
              qualityChecks: true,
            }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        skip: offset,
        take: limit,
      }),
      prisma.dosageExecution.count({ where })
    ])

    // Calculate summary statistics
    const stats = await prisma.dosageExecution.aggregate({
      where,
      _avg: {
        efficiency: true,
        accuracy: true,
        qualityScore: true,
        actualDuration: true,
      },
      _sum: {
        actualBatchSize: true,
        wastageAmount: true,
      },
      _count: {
        _all: true,
      }
    })

    return NextResponse.json({
      executions,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1,
      },
      stats: {
        averageEfficiency: stats._avg.efficiency || 0,
        averageAccuracy: stats._avg.accuracy || 0,
        averageQualityScore: stats._avg.qualityScore || 0,
        averageDuration: stats._avg.actualDuration || 0,
        totalBatchSize: stats._sum.actualBatchSize || 0,
        totalWastage: stats._sum.wastageAmount || 0,
        totalExecutions: stats._count._all,
      }
    })
  } catch (error) {
    console.error('Error fetching executions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch executions' },
      { status: 500 }
    )
  }
}

// POST /api/dosage/executions - Create new execution
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateExecutionSchema.parse(body)

    // Verify recipe exists and is active
    const recipe = await prisma.dosageRecipe.findUnique({
      where: { id: validatedData.recipeId },
      include: {
        items: {
          include: {
            bunkerConfig: {
              select: {
                id: true,
                bunkerNumber: true,
                isActive: true,
                currentLevel: true,
                capacity: true,
                product: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!recipe) {
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    if (!recipe.isActive) {
      return NextResponse.json(
        { error: 'Recipe is not active' },
        { status: 400 }
      )
    }

    // Check bunker availability and levels
    const insufficientBunkers = recipe.items.filter(item => {
      const bunker = item.bunkerConfig
      if (!bunker.isActive) return true
      
      const requiredAmount = (validatedData.plannedBatchSize * item.targetPercentage) / 100
      const availableAmount = (bunker.currentLevel / 100) * bunker.capacity
      
      return availableAmount < requiredAmount
    })

    if (insufficientBunkers.length > 0) {
      return NextResponse.json(
        { 
          error: 'Insufficient material in bunkers',
          details: insufficientBunkers.map(item => ({
            bunkerNumber: item.bunkerConfig.bunkerNumber,
            product: item.bunkerConfig.product?.name,
            required: (validatedData.plannedBatchSize * item.targetPercentage) / 100,
            available: (item.bunkerConfig.currentLevel / 100) * item.bunkerConfig.capacity
          }))
        },
        { status: 400 }
      )
    }

    // Generate execution code if not provided
    const executionCode = validatedData.executionCode || 
      `EXE-${recipe.code}-${Date.now().toString().slice(-6)}`

    // Create execution with transaction
    const execution = await prisma.$transaction(async (tx) => {
      // Create execution
      const newExecution = await tx.dosageExecution.create({
        data: {
          ...validatedData,
          executionCode,
          status: 'PLANNED',
          targetProtein: validatedData.targetProtein || recipe.targetProtein,
          targetFat: validatedData.targetFat || recipe.targetFat,
          targetMoisture: validatedData.targetMoisture || recipe.targetMoisture,
          targetAsh: validatedData.targetAsh || recipe.targetAsh,
          toleranceProtein: validatedData.toleranceProtein || recipe.toleranceProtein,
          toleranceFat: validatedData.toleranceFat || recipe.toleranceFat,
          toleranceMoisture: validatedData.toleranceMoisture || recipe.toleranceMoisture,
          toleranceAsh: validatedData.toleranceAsh || recipe.toleranceAsh,
        },
        include: {
          recipe: {
            select: {
              id: true,
              code: true,
              name: true,
              version: true,
            }
          }
        }
      })

      // Create execution details for each recipe item
      const executionDetails = await Promise.all(
        recipe.items.map(async (item) => {
          const plannedAmount = (validatedData.plannedBatchSize * item.targetPercentage) / 100
          
          return await tx.dosageExecutionDetail.create({
            data: {
              executionId: newExecution.id,
              bunkerConfigId: item.bunkerConfigId,
              bunkerNumber: item.bunkerConfig.bunkerNumber,
              plannedPercentage: item.targetPercentage,
              plannedAmount,
              targetPercentage: item.targetPercentage,
              minPercentage: item.minPercentage,
              maxPercentage: item.maxPercentage,
              status: 'WAITING',
              priority: item.priority,
            }
          })
        })
      )

      return { ...newExecution, details: executionDetails }
    })

    return NextResponse.json(execution, { status: 201 })
  } catch (error) {
    console.error('Error creating execution:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create execution' },
      { status: 500 }
    )
  }
}