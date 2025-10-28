import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { calculationEngine, type CalculationParams } from '@/lib/dosage/calculation-engine'

const CalculateRecipeSchema = z.object({
  recipeId: z.string().optional(),
  bunkerConfigs: z.array(z.object({
    id: z.string(),
    minPercentage: z.number().min(0).max(100),
    maxPercentage: z.number().min(0).max(100),
    targetPercentage: z.number().min(0).max(100).optional(),
    priority: z.number().default(1),
    costPerKg: z.number().optional(),
    availabilityFactor: z.number().min(0).max(1).default(1.0),
    qualityFactor: z.number().min(0).max(1).default(1.0),
  })),
  constraints: z.object({
    targetProtein: z.number().optional(),
    targetFat: z.number().optional(),
    targetMoisture: z.number().optional(),
    targetAsh: z.number().optional(),
    toleranceProtein: z.number().optional(),
    toleranceFat: z.number().optional(),
    toleranceMoisture: z.number().optional(),
    toleranceAsh: z.number().optional(),
    maxCost: z.number().optional(),
    minQuality: z.number().optional(),
    batchSize: z.number().positive(),
  }),
  algorithm: z.enum([
    'WEIGHTED_AVERAGE', 'LINEAR_PROGRAMMING', 'GENETIC_ALGORITHM',
    'FUZZY_LOGIC', 'NEURAL_NETWORK', 'MONTE_CARLO', 'PARTICLE_SWARM'
  ]).default('WEIGHTED_AVERAGE'),
  calculationMethod: z.enum(['LEAST_COST', 'BEST_QUALITY', 'BALANCED', 'CUSTOM']).default('BALANCED'),
  options: z.object({
    maxIterations: z.number().optional(),
    toleranceLevel: z.number().optional(),
    convergenceCriteria: z.number().optional(),
    populationSize: z.number().optional(),
    mutationRate: z.number().optional(),
    learningRate: z.number().optional(),
  }).optional(),
})

const RealTimeCalculationSchema = z.object({
  executionId: z.string(),
  currentBunkerLevels: z.record(z.string(), z.number().min(0).max(100)),
})

const PredictPerformanceSchema = z.object({
  recipeId: z.string(),
})

// POST /api/dosage/calculate - Optimize recipe using advanced algorithms
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CalculateRecipeSchema.parse(body)

    // Fetch bunker configurations and products
    const bunkerConfigs = await prisma.advancedBunkerConfig.findMany({
      where: { 
        id: { in: validatedData.bunkerConfigs.map(b => b.id) },
        isActive: true
      },
      include: {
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
    })

    if (bunkerConfigs.length !== validatedData.bunkerConfigs.length) {
      return NextResponse.json(
        { error: 'One or more bunker configurations not found or inactive' },
        { status: 400 }
      )
    }

    // Build bunker items for calculation engine
    const bunkerItems = bunkerConfigs.map(config => {
      const userConfig = validatedData.bunkerConfigs.find(b => b.id === config.id)!
      
      return {
        id: config.id,
        bunkerNumber: config.bunkerNumber,
        name: config.name || `Bunker ${config.bunkerNumber}`,
        capacity: config.capacity,
        currentLevel: config.optimalLevel || config.maxLevel || 0,
        minPercentage: userConfig.minPercentage,
        maxPercentage: userConfig.maxPercentage,
        targetPercentage: userConfig.targetPercentage || ((userConfig.minPercentage + userConfig.maxPercentage) / 2),
        priority: userConfig.priority,
        costPerKg: userConfig.costPerKg,
        availabilityFactor: userConfig.availabilityFactor,
        qualityFactor: userConfig.qualityFactor,
        product: config.product
      }
    })

    // Prepare calculation parameters
    const calculationParams: CalculationParams = {
      bunkerItems,
      constraints: validatedData.constraints,
      algorithm: validatedData.algorithm,
      calculationMethod: validatedData.calculationMethod,
      options: validatedData.options
    }

    // Perform calculation
    const result = await calculationEngine.calculateOptimalRecipe(calculationParams)

    // Save optimization result if recipe is provided
    if (validatedData.recipeId) {
      await prisma.dosageOptimization.create({
        data: {
          recipeId: validatedData.recipeId,
          sessionId: `calc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          optimizationType: 'COST_OPTIMIZATION',
          algorithm: validatedData.algorithm,
          constraints: JSON.stringify({
            bunkerCount: bunkerItems.length,
            batchSize: validatedData.constraints.batchSize,
            calculationMethod: validatedData.calculationMethod,
          }),
          objectives: JSON.stringify({
            primary: validatedData.calculationMethod,
            targets: {
              protein: validatedData.constraints.targetProtein,
              fat: validatedData.constraints.targetFat,
              moisture: validatedData.constraints.targetMoisture,
              ash: validatedData.constraints.targetAsh,
              maxCost: validatedData.constraints.maxCost,
              minQuality: validatedData.constraints.minQuality,
            },
          }),
          optimizedParameters: JSON.stringify({
            optimizedPercentages: result.optimizedPercentages,
            nutritionalValues: result.nutritionalValues,
            totalCost: result.totalCost,
            qualityScore: result.qualityScore,
          }),
          improvementScore: result.accuracy,
          confidenceLevel: result.confidenceLevel,
          executionTime: result.executionTime,
          isImplemented: false,
          status: result.success ? 'COMPLETED' : 'FAILED',
          backtestResults: JSON.stringify(result.metadata || {}),
        }
      })
    }

    return NextResponse.json({
      success: true,
      result,
      summary: {
        algorithm: result.algorithm,
        executionTimeMs: result.executionTime,
        accuracy: result.accuracy,
        efficiency: result.efficiency,
        confidenceLevel: result.confidenceLevel,
        constraintsSatisfied: result.constraints.satisfied,
        totalCost: result.totalCost,
        qualityScore: result.qualityScore,
      },
      recommendations: generateRecommendations(result, bunkerItems)
    })

  } catch (error) {
    console.error('Calculation error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Calculation failed', 
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// POST /api/dosage/calculate/real-time - Real-time calculation during execution
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = RealTimeCalculationSchema.parse(body)

    const result = await calculationEngine.calculateRealTimeDosage(
      validatedData.executionId,
      validatedData.currentBunkerLevels
    )

    return NextResponse.json({
      success: true,
      adjustments: result.adjustments,
      warnings: result.warnings,
      canProceed: result.canProceed,
      efficiency: result.efficiency,
      timestamp: new Date().toISOString(),
      recommendations: result.warnings.length > 0 ? 
        generateRealTimeRecommendations(result.warnings, result.adjustments) : []
    })

  } catch (error) {
    console.error('Real-time calculation error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Real-time calculation failed', 
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// GET /api/dosage/calculate/predict?recipeId=xxx - Predict recipe performance
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const recipeId = searchParams.get('recipeId')

    if (!recipeId) {
      return NextResponse.json(
        { error: 'Recipe ID is required' },
        { status: 400 }
      )
    }

    const result = await calculationEngine.predictRecipePerformance(recipeId)

    return NextResponse.json({
      success: true,
      prediction: result,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Performance prediction error:', error)
    
    return NextResponse.json(
      { 
        error: 'Performance prediction failed', 
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// Helper functions
function generateRecommendations(result: any, bunkerItems: any[]): string[] {
  const recommendations: string[] = []

  // Algorithm-specific recommendations
  if (result.confidenceLevel < 70) {
    recommendations.push(`Low confidence (${result.confidenceLevel}%). Consider using a different algorithm or adjusting parameters.`)
  }

  if (!result.success) {
    recommendations.push('Optimization failed to meet all constraints. Consider relaxing tolerance limits or adjusting bunker min/max percentages.')
  }

  // Accuracy recommendations
  if (result.accuracy < 80) {
    recommendations.push('Low accuracy achieved. Check nutritional targets and tolerance values.')
  }

  // Efficiency recommendations
  if (result.efficiency < 75) {
    recommendations.push('Low efficiency detected. Check bunker availability factors and current levels.')
  }

  // Cost recommendations
  if (result.totalCost > 5) { // Assuming cost threshold
    recommendations.push('High cost detected. Consider using LEAST_COST calculation method for cost optimization.')
  }

  // Quality recommendations
  if (result.qualityScore < 70) {
    recommendations.push('Low quality score. Consider using BEST_QUALITY calculation method or check bunker quality factors.')
  }

  // Constraint violation recommendations
  if (result.constraints.violations.length > 0) {
    recommendations.push(`Constraint violations: ${result.constraints.violations.join(', ')}`)
  }

  // Bunker-specific recommendations
  Object.entries(result.optimizedPercentages).forEach(([bunkerId, percentage]) => {
    const bunker = bunkerItems.find(b => b.id === bunkerId)
    if (bunker) {
      if (percentage as number > bunker.maxPercentage * 0.9) {
        recommendations.push(`Bunker ${bunker.bunkerNumber} is near maximum usage (${(percentage as number).toFixed(1)}%). Consider increasing capacity or using alternative materials.`)
      }
      
      if (percentage as number < bunker.minPercentage * 1.1) {
        recommendations.push(`Bunker ${bunker.bunkerNumber} is near minimum usage (${(percentage as number).toFixed(1)}%). Consider reducing minimum constraints.`)
      }
    }
  })

  return recommendations.slice(0, 10) // Limit to top 10 recommendations
}

function generateRealTimeRecommendations(warnings: string[], adjustments: Record<string, number>): string[] {
  const recommendations: string[] = []

  warnings.forEach(warning => {
    if (warning.includes('Shortage')) {
      recommendations.push('Refill low-level bunkers before continuing production.')
      recommendations.push('Consider reducing batch size to match available materials.')
    }
  })

  const hasSignificantAdjustments = Object.values(adjustments).some(adj => Math.abs(adj) > 2)
  if (hasSignificantAdjustments) {
    recommendations.push('Significant adjustments required. Review recipe formulation.')
  }

  if (Object.keys(adjustments).length > 0) {
    recommendations.push('Monitor bunker levels closely during discharge.')
  }

  return recommendations
}