import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateRecipeSchema = z.object({
  code: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  version: z.string().optional(),
  recipeType: z.enum(['STANDARD', 'PREMIUM', 'CUSTOM', 'EXPERIMENTAL', 'TEMPLATE']).optional(),
  category: z.string().optional(),
  targetProduct: z.string().optional(),
  targetProtein: z.number().optional(),
  targetFat: z.number().optional(),
  targetMoisture: z.number().optional(),
  targetAsh: z.number().optional(),
  toleranceProtein: z.number().optional(),
  toleranceFat: z.number().optional(),
  toleranceMoisture: z.number().optional(),
  toleranceAsh: z.number().optional(),
  batchSize: z.number().positive().optional(),
  unit: z.string().optional(),
  productionTime: z.number().optional(),
  optimizationAlgorithm: z.enum([
    'WEIGHTED_AVERAGE', 'LINEAR_PROGRAMMING', 'GENETIC_ALGORITHM', 
    'FUZZY_LOGIC', 'NEURAL_NETWORK', 'MONTE_CARLO', 'PARTICLE_SWARM'
  ]).optional(),
  calculationMethod: z.enum(['LEAST_COST', 'BEST_QUALITY', 'BALANCED', 'CUSTOM']).optional(),
  status: z.enum(['DRAFT', 'REVIEW', 'APPROVED', 'ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  isActive: z.boolean().optional(),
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

// GET /api/dosage/recipes/[id] - Get specific recipe
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const recipe = await prisma.dosageRecipe.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            bunkerConfig: {
              select: {
                id: true,
                bunkerNumber: true,
                name: true,
                capacity: true,
                unit: true,
                isActive: true,
                product: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                    unit: true,
                    category: true,
                  }
                }
              }
            }
          },
          orderBy: { priority: 'asc' }
        },
        executions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            executionCode: true,
            status: true,
            plannedBatchSize: true,
            actualBatchSize: true,
            efficiency: true,
            accuracy: true,
            qualityScore: true,
            createdAt: true,
          }
        },
        qualityChecks: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            checkType: true,
            result: true,
            score: true,
            deviationFromTarget: true,
            status: true,
            createdAt: true,
          }
        },
        calculationLogs: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            calculationType: true,
            algorithm: true,
            status: true,
            accuracy: true,
            efficiency: true,
            executionTime: true,
            createdAt: true,
          }
        },
        optimizations: {
          orderBy: { createdAt: 'desc' },
          take: 3,
          select: {
            id: true,
            optimizationType: true,
            algorithm: true,
            status: true,
            improvementScore: true,
            confidenceLevel: true,
            isImplemented: true,
            createdAt: true,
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
      }
    })

    if (!recipe) {
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(recipe)
  } catch (error) {
    console.error('Error fetching recipe:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recipe' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/recipes/[id] - Update recipe
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateRecipeSchema.parse(body)

    // Check if recipe exists
    const existingRecipe = await prisma.dosageRecipe.findUnique({
      where: { id },
      include: { items: true }
    })

    if (!existingRecipe) {
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    // Check if code is being changed and already exists
    if (validatedData.code && validatedData.code !== existingRecipe.code) {
      const codeExists = await prisma.dosageRecipe.findUnique({
        where: { code: validatedData.code }
      })
      
      if (codeExists) {
        return NextResponse.json(
          { error: 'Recipe code already exists' },
          { status: 400 }
        )
      }
    }

    // If items are being updated
    if (validatedData.items) {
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
      const totalTargetPercentage = validatedData.items.reduce((sum, item) => sum + item.targetPercentage, 0)
      if (Math.abs(totalTargetPercentage - 100) > 0.01) { // Allow small floating point differences
        return NextResponse.json(
          { 
            error: 'Target percentages must total 100%',
            details: { totalTargetPercentage }
          },
          { status: 400 }
        )
      }
    }

    const { items, ...recipeData } = validatedData

    // Update recipe with transaction
    const updatedRecipe = await prisma.$transaction(async (tx) => {
      // If items are provided, replace all items
      if (items) {
        // Delete existing items
        await tx.dosageRecipeItem.deleteMany({
          where: { recipeId: id }
        })

        // Create new items
        await tx.dosageRecipeItem.createMany({
          data: items.map(item => ({
            ...item,
            recipeId: id
          }))
        })
      }

      // Update recipe
      return await tx.dosageRecipe.update({
        where: { id },
        data: recipeData,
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
            },
            orderBy: { priority: 'asc' }
          }
        }
      })
    })

    return NextResponse.json(updatedRecipe)
  } catch (error) {
    console.error('Error updating recipe:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update recipe' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/recipes/[id] - Delete recipe
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Check if recipe exists
    const existingRecipe = await prisma.dosageRecipe.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            executions: true,
          }
        }
      }
    })

    if (!existingRecipe) {
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    // Check if recipe is in use (has executions)
    if (existingRecipe._count.executions > 0) {
      return NextResponse.json(
        { 
          error: 'Cannot delete recipe that has been executed',
          details: {
            executionCount: existingRecipe._count.executions
          }
        },
        { status: 409 }
      )
    }

    // Delete recipe (items will be deleted due to cascade)
    await prisma.dosageRecipe.delete({
      where: { id }
    })

    return NextResponse.json(
      { message: 'Recipe deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting recipe:', error)
    return NextResponse.json(
      { error: 'Failed to delete recipe' },
      { status: 500 }
    )
  }
}