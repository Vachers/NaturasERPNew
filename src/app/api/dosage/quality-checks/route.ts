import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const CreateQualityCheckSchema = z.object({
  executionId: z.string().min(1),
  checkType: z.enum([
    'PRE_PRODUCTION', 'DURING_PRODUCTION', 'POST_PRODUCTION', 
    'FINAL_PRODUCT', 'NUTRITIONAL_ANALYSIS', 'PHYSICAL_PROPERTIES',
    'CONTAMINATION_CHECK', 'MOISTURE_CHECK', 'DENSITY_CHECK'
  ]),
  checkDescription: z.string().min(1),
  expectedValue: z.number().optional(),
  tolerance: z.number().optional(),
  unit: z.string().optional(),
  samplingMethod: z.string().optional(),
  checkLocation: z.string().optional(),
  operatorName: z.string().min(1),
  notes: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
})

const UpdateQualityCheckSchema = z.object({
  result: z.number().optional(),
  resultText: z.string().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  score: z.number().min(0).max(100).optional(),
  deviationFromTarget: z.number().optional(),
  laboratoryResultId: z.string().optional(),
  completedAt: z.string().datetime().optional(),
  reviewedBy: z.string().optional(),
  reviewNotes: z.string().optional(),
  corrective_action: z.string().optional(),
  notes: z.string().optional(),
})

// GET /api/dosage/quality-checks - List quality checks
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const offset = (page - 1) * limit

    // Filters
    const executionId = searchParams.get('executionId')
    const checkType = searchParams.get('checkType')
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const operatorName = searchParams.get('operatorName')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    
    // Search
    const search = searchParams.get('search')
    
    // Sorting
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Quality filters
    const minScore = parseFloat(searchParams.get('minScore') || '0')
    const maxDeviation = parseFloat(searchParams.get('maxDeviation') || '999999')

    // Build where clause
    const where: any = {}

    if (executionId) where.executionId = executionId
    if (checkType) where.checkType = checkType
    if (status) where.status = status
    if (priority) where.priority = priority
    if (operatorName) where.operatorName = { contains: operatorName, mode: 'insensitive' }
    if (minScore > 0) where.score = { gte: minScore }
    if (maxDeviation < 999999) where.deviationFromTarget = { lte: maxDeviation }

    if (dateFrom || dateTo) {
      where.createdAt = {}
      if (dateFrom) where.createdAt.gte = new Date(dateFrom)
      if (dateTo) where.createdAt.lte = new Date(dateTo)
    }

    if (search) {
      where.OR = [
        { checkDescription: { contains: search, mode: 'insensitive' } },
        { operatorName: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
        { resultText: { contains: search, mode: 'insensitive' } },
        { execution: { executionCode: { contains: search, mode: 'insensitive' } } }
      ]
    }

    const [qualityChecks, totalCount] = await Promise.all([
      prisma.dosageQualityCheck.findMany({
        where,
        include: {
          execution: {
            select: {
              id: true,
              executionCode: true,
              status: true,
              operatorName: true,
              recipe: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                  category: true,
                }
              }
            }
          },
          laboratoryResult: {
            select: {
              id: true,
              sampleCode: true,
              proteinResult: true,
              fatResult: true,
              moistureResult: true,
              ashResult: true,
              status: true,
              testDate: true,
            }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        skip: offset,
        take: limit,
      }),
      prisma.dosageQualityCheck.count({ where })
    ])

    // Calculate summary statistics
    const stats = await prisma.dosageQualityCheck.aggregate({
      where,
      _avg: {
        score: true,
        result: true,
        deviationFromTarget: true,
      },
      _count: {
        _all: true,
      }
    })

    // Status distribution
    const statusDistribution = await prisma.dosageQualityCheck.groupBy({
      by: ['status'],
      where,
      _count: {
        _all: true,
      }
    })

    return NextResponse.json({
      qualityChecks,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1,
      },
      stats: {
        averageScore: stats._avg.score || 0,
        averageResult: stats._avg.result || 0,
        averageDeviation: stats._avg.deviationFromTarget || 0,
        totalChecks: stats._count._all,
        statusDistribution: statusDistribution.reduce((acc, item) => {
          acc[item.status] = item._count._all
          return acc
        }, {} as Record<string, number>)
      }
    })
  } catch (error) {
    console.error('Error fetching quality checks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quality checks' },
      { status: 500 }
    )
  }
}

// POST /api/dosage/quality-checks - Create new quality check
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateQualityCheckSchema.parse(body)

    // Verify execution exists
    const execution = await prisma.dosageExecution.findUnique({
      where: { id: validatedData.executionId },
      select: { 
        id: true, 
        status: true, 
        executionCode: true,
        recipe: {
          select: {
            id: true,
            code: true,
            name: true,
          }
        }
      }
    })

    if (!execution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    // Create quality check
    const qualityCheck = await prisma.dosageQualityCheck.create({
      data: {
        ...validatedData,
        status: 'PENDING',
      },
      include: {
        execution: {
          select: {
            id: true,
            executionCode: true,
            status: true,
            operatorName: true,
            recipe: {
              select: {
                id: true,
                code: true,
                name: true,
              }
            }
          }
        }
      }
    })

    return NextResponse.json(qualityCheck, { status: 201 })
  } catch (error) {
    console.error('Error creating quality check:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create quality check' },
      { status: 500 }
    )
  }
}