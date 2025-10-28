import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Recipe Schema
const CreateRecipeSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  version: z.string().default('1.0'),
  recipeType: z.enum(['STANDARD', 'PREMIUM', 'CUSTOM', 'EXPERIMENTAL', 'TEMPLATE']).default('STANDARD'),
  category: z.string().optional(),
  targetProduct: z.string().optional(),
  targetProtein: z.number().optional(),
  targetFat: z.number().optional(),
  targetMoisture: z.number().optional(),
  targetAsh: z.number().optional(),
  toleranceProtein: z.number().default(0.5),
  toleranceFat: z.number().default(0.3),
  toleranceMoisture: z.number().default(1.0),
  toleranceAsh: z.number().default(0.2),
  batchSize: z.number().positive(),
  unit: z.string().default('kg'),
  productionTime: z.number().optional(),
  optimizationAlgorithm: z.enum([
    'WEIGHTED_AVERAGE', 'LINEAR_PROGRAMMING', 'GENETIC_ALGORITHM', 
    'FUZZY_LOGIC', 'NEURAL_NETWORK', 'MONTE_CARLO', 'PARTICLE_SWARM'
  ]).default('WEIGHTED_AVERAGE'),
  calculationMethod: z.enum(['LEAST_COST', 'BEST_QUALITY', 'BALANCED', 'CUSTOM']).default('LEAST_COST'),
  items: z.array(z.object({
    bunkerConfigId: z.string(),
    minPercentage: z.number().min(0).max(100),
    maxPercentage: z.number().min(0).max(100),
    targetPercentage: z.number().min(0).max(100),
    priority: z.number().default(1),
    proteinContribution: z.number().optional(),
    fatContribution: z.number().optional(),
    moistureContribution: z.number().optional(),
    ashContribution: z.number().optional(),
    costPerKg: z.number().optional(),
    availabilityFactor: z.number().default(1.0),
    qualityFactor: z.number().default(1.0),
    minBatchSize: z.number().optional(),
    maxBatchSize: z.number().optional(),
    dischargeDuration: z.number().optional(),
  })).min(1)
})

const UpdateRecipeSchema = CreateRecipeSchema.partial().extend({
  items: z.array(z.object({
    id: z.string().optional(),
    bunkerConfigId: z.string(),
    minPercentage: z.number().min(0).max(100),
    maxPercentage: z.number().min(0).max(100),
    targetPercentage: z.number().min(0).max(100),
    priority: z.number().default(1),
    proteinContribution: z.number().optional(),
    fatContribution: z.number().optional(),
    moistureContribution: z.number().optional(),
    ashContribution: z.number().optional(),
    costPerKg: z.number().optional(),
    availabilityFactor: z.number().default(1.0),
    qualityFactor: z.number().default(1.0),
    minBatchSize: z.number().optional(),
    maxBatchSize: z.number().optional(),
    dischargeDuration: z.number().optional(),
  })).optional()
})

// GET /api/dosage/recipes - List all recipes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const recipeType = searchParams.get('recipeType')
    const isActive = searchParams.get('isActive')
    const search = searchParams.get('search')
    
    const skip = (page - 1) * limit
    
    const where: any = {}
    
    if (status) {
      where.status = status
    }
    if (recipeType) {
      where.recipeType = recipeType
    }
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === 'true'
    }
    if (search) {
      where.OR = [
        { code: { contains: search } },
        { name: { contains: search } },
        { description: { contains: search } },
      ]
    }

    const [recipes, total] = await Promise.all([
      prisma.dosageRecipe.findMany({
        where,
        include: {
          items: {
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
                      unit: true,
                    }
                  }
                }
              }
            }
          },
          _count: {
            select: {
              executions: true,
              qualityChecks: true,
              calculationLogs: true,
              optimizations: true,
            }
          }
        },
        orderBy: [
          { status: 'asc' },
          { updatedAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      prisma.dosageRecipe.count({ where })
    ])

    return NextResponse.json({
      data: recipes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching recipes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    )
  }
}

// POST /api/dosage/recipes - Create new recipe
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateRecipeSchema.parse(body)

    // Check if recipe code already exists
    const existingRecipe = await prisma.dosageRecipe.findUnique({
      where: { code: validatedData.code }
    })

    if (existingRecipe) {
      return NextResponse.json(
        { error: 'Recipe code already exists' },
        { status: 400 }
      )
    }

    // Validate all bunker configurations exist
    const bunkerIds = validatedData.items.map(item => item.bunkerConfigId)
    const bunkers = await prisma.advancedBunkerConfig.findMany({
      where: { id: { in: bunkerIds } },
      select: { id: true }
    })

    if (bunkers.length !== bunkerIds.length) {
      return NextResponse.json(
        { error: 'One or more bunker configurations not found' },
        { status: 400 }
      )
    }

    // Validate percentage totals
    const totalMinPercentage = validatedData.items.reduce((sum, item) => sum + item.minPercentage, 0)
    const totalMaxPercentage = validatedData.items.reduce((sum, item) => sum + item.maxPercentage, 0)
    const totalTargetPercentage = validatedData.items.reduce((sum, item) => sum + item.targetPercentage, 0)

    if (totalTargetPercentage !== 100) {
      return NextResponse.json(
        { 
          error: 'Target percentages must total 100%',
          details: { totalTargetPercentage }
        },
        { status: 400 }
      )
    }

    const { items, ...recipeData } = validatedData

    const recipe = await prisma.dosageRecipe.create({
      data: {
        ...recipeData,
        createdBy: 'system', // TODO: Get from auth context
        items: {
          create: items
        }
      },
      include: {
        items: {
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
                    unit: true,
                  }
                }
              }
            }
          }
        }
      }
    })

    return NextResponse.json(recipe, { status: 201 })
  } catch (error) {
    console.error('Error creating recipe:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create recipe' },
      { status: 500 }
    )
  }
}