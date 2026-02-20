import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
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
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    const recipeQuery = `
      SELECT 
        dr.*,
        (
          SELECT json_agg(
            json_build_object(
              'id', dri.id,
              'bunkerConfigId', dri."bunkerConfigId",
              'minPercentage', dri."minPercentage",
              'maxPercentage', dri."maxPercentage",
              'targetPercentage', dri."targetPercentage",
              'priority', dri.priority,
              'proteinContribution', dri."proteinContribution",
              'fatContribution', dri."fatContribution",
              'moistureContribution', dri."moistureContribution",
              'ashContribution', dri."ashContribution",
              'costPerKg', dri."costPerKg",
              'availabilityFactor', dri."availabilityFactor",
              'qualityFactor', dri."qualityFactor",
              'minBatchSize', dri."minBatchSize",
              'maxBatchSize', dri."maxBatchSize",
              'dischargeDuration', dri."dischargeDuration",
              'bunkerConfig', json_build_object(
                'id', abc.id,
                'bunkerNumber', abc."bunkerNumber",
                'name', abc.name,
                'capacity', abc.capacity,
                'unit', abc.unit,
                'isActive', abc."isActive",
                'product', json_build_object(
                  'id', p.id,
                  'code', p.code,
                  'name', p.name,
                  'unit', p.unit,
                  'category', p.category
                )
              )
            ) ORDER BY dri.priority ASC
          )
          FROM dosage_recipe_items dri
          LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
          LEFT JOIN products p ON abc."productId" = p.id
          WHERE dri."recipeId" = dr.id
        ) as items,
        (
          SELECT json_agg(
            json_build_object(
              'id', de.id,
              'executionCode', de."executionCode",
              'status', de.status,
              'plannedBatchSize', de."plannedBatchSize",
              'actualBatchSize', de."actualBatchSize",
              'efficiency', de.efficiency,
              'accuracy', de.accuracy,
              'qualityScore', de."qualityScore",
              'createdAt', de."createdAt"
            ) ORDER BY de."createdAt" DESC
          )
          FROM (SELECT * FROM dosage_executions WHERE "recipeId" = dr.id ORDER BY "createdAt" DESC LIMIT 10) de
        ) as executions,
        (
          SELECT json_agg(
            json_build_object(
              'id', dqc.id,
              'checkType', dqc."checkType",
              'result', dqc.result,
              'score', dqc.score,
              'deviationFromTarget', dqc."deviationFromTarget",
              'status', dqc.status,
              'createdAt', dqc."createdAt"
            ) ORDER BY dqc."createdAt" DESC
          )
          FROM (SELECT * FROM quality_control_checks WHERE "recipeId" = dr.id ORDER BY "createdAt" DESC LIMIT 5) dqc
        ) as "qualityChecks",
        (
          SELECT json_agg(
            json_build_object(
              'id', dcl.id,
              'calculationType', dcl."calculationType",
              'algorithm', dcl.algorithm,
              'status', dcl.status,
              'accuracy', dcl.accuracy,
              'efficiency', dcl.efficiency,
              'executionTime', dcl."executionTime",
              'createdAt', dcl."createdAt"
            ) ORDER BY dcl."createdAt" DESC
          )
          FROM (SELECT * FROM dosage_calculation_logs WHERE "recipeId" = dr.id ORDER BY "createdAt" DESC LIMIT 5) dcl
        ) as "calculationLogs",
        (
          SELECT json_agg(
            json_build_object(
              'id', do2.id,
              'optimizationType', do2."optimizationType",
              'algorithm', do2.algorithm,
              'status', do2.status,
              'improvementScore', do2."improvementScore",
              'confidenceLevel', do2."confidenceLevel",
              'isImplemented', do2."isImplemented",
              'createdAt', do2."createdAt"
            ) ORDER BY do2."createdAt" DESC
          )
          FROM (SELECT * FROM dosage_optimizations WHERE "recipeId" = dr.id ORDER BY "createdAt" DESC LIMIT 3) do2
        ) as optimizations,
        (SELECT COUNT(*) FROM dosage_executions WHERE "recipeId" = dr.id) as "executionCount",
        (SELECT COUNT(*) FROM quality_control_checks WHERE "recipeId" = dr.id) as "qualityCheckCount",
        (SELECT COUNT(*) FROM dosage_calculation_logs WHERE "recipeId" = dr.id) as "calculationLogCount",
        (SELECT COUNT(*) FROM dosage_optimizations WHERE "recipeId" = dr.id) as "optimizationCount"
      FROM dosage_recipes dr
      WHERE dr.id = $1
    `
    
    const result = await client.query(recipeQuery, [id])
    await client.end()

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    const recipe = result.rows[0]
    recipe.items = recipe.items || []
    recipe.executions = recipe.executions || []
    recipe.qualityChecks = recipe.qualityChecks || []
    recipe.calculationLogs = recipe.calculationLogs || []
    recipe.optimizations = recipe.optimizations || []
    recipe._count = {
      executions: parseInt(recipe.executionCount || 0),
      qualityChecks: parseInt(recipe.qualityCheckCount || 0),
      calculationLogs: parseInt(recipe.calculationLogCount || 0),
      optimizations: parseInt(recipe.optimizationCount || 0)
    }

    return NextResponse.json(recipe)
  } catch (error) {
    console.error('Error fetching recipe:', error)
    await client.end()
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
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateRecipeSchema.parse(body)

    // Check if recipe exists
    const existingResult = await client.query(
      'SELECT id, code FROM dosage_recipes WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    const existingRecipe = existingResult.rows[0]

    // Check if code is being changed and already exists
    if (validatedData.code && validatedData.code !== existingRecipe.code) {
      const codeResult = await client.query(
        'SELECT id FROM dosage_recipes WHERE code = $1',
        [validatedData.code]
      )
      
      if (codeResult.rows.length > 0) {
        await client.end()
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
      const bunkersResult = await client.query(
        'SELECT id FROM advanced_bunker_configs WHERE id = ANY($1)',
        [bunkerIds]
      )

      if (bunkersResult.rows.length !== bunkerIds.length) {
        await client.end()
        return NextResponse.json(
          { error: 'One or more bunker configurations not found' },
          { status: 400 }
        )
      }

      // Validate percentage totals
      const totalTargetPercentage = validatedData.items.reduce((sum, item) => sum + item.targetPercentage, 0)
      if (Math.abs(totalTargetPercentage - 100) > 0.01) {
        await client.end()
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

    // Start transaction
    await client.query('BEGIN')

    try {
      // If items are provided, replace all items
      if (items) {
        // Delete existing items
        await client.query('DELETE FROM dosage_recipe_items WHERE "recipeId" = $1', [id])

        // Create new items
        for (const item of items) {
          await client.query(`
            INSERT INTO dosage_recipe_items (
              "recipeId", "bunkerConfigId", "minPercentage", "maxPercentage", "targetPercentage",
              priority, "proteinContribution", "fatContribution", "moistureContribution", "ashContribution",
              "costPerKg", "availabilityFactor", "qualityFactor", "minBatchSize", "maxBatchSize",
              "dischargeDuration", "createdAt", "updatedAt"
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW(), NOW())
          `, [
            id,
            item.bunkerConfigId,
            item.minPercentage,
            item.maxPercentage,
            item.targetPercentage,
            item.priority,
            item.proteinContribution || null,
            item.fatContribution || null,
            item.moistureContribution || null,
            item.ashContribution || null,
            item.costPerKg || null,
            item.availabilityFactor,
            item.qualityFactor,
            item.minBatchSize || null,
            item.maxBatchSize || null,
            item.dischargeDuration || null
          ])
        }
      }

      // Update recipe
      if (Object.keys(recipeData).length > 0) {
        const updateFields: string[] = []
        const updateValues: any[] = []
        let paramIndex = 1

        Object.entries(recipeData).forEach(([key, value]) => {
          if (value !== undefined) {
            updateFields.push(`"${key}" = $${paramIndex}`)
            updateValues.push(value)
            paramIndex++
          }
        })

        updateFields.push(`"updatedAt" = NOW()`)
        updateValues.push(id)

        const updateQuery = `
          UPDATE dosage_recipes 
          SET ${updateFields.join(', ')}
          WHERE id = $${paramIndex}
        `

        await client.query(updateQuery, updateValues)
      }

      // Fetch updated recipe with relations
      const fullRecipeQuery = `
        SELECT 
          dr.*,
          (
            SELECT json_agg(
              json_build_object(
                'id', dri.id,
                'bunkerConfigId', dri."bunkerConfigId",
                'minPercentage', dri."minPercentage",
                'maxPercentage', dri."maxPercentage",
                'targetPercentage', dri."targetPercentage",
                'priority', dri.priority,
                'bunkerConfig', json_build_object(
                  'id', abc.id,
                  'bunkerNumber', abc."bunkerNumber",
                  'name', abc.name,
                  'product', json_build_object(
                    'id', p.id,
                    'code', p.code,
                    'name', p.name,
                    'unit', p.unit
                  )
                )
              ) ORDER BY dri.priority ASC
            )
            FROM dosage_recipe_items dri
            LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
            LEFT JOIN products p ON abc."productId" = p.id
            WHERE dri."recipeId" = dr.id
          ) as items
        FROM dosage_recipes dr
        WHERE dr.id = $1
      `
      const fullRecipeResult = await client.query(fullRecipeQuery, [id])
      const updatedRecipe = fullRecipeResult.rows[0]
      updatedRecipe.items = updatedRecipe.items || []

      await client.query('COMMIT')
      await client.end()

      return NextResponse.json(updatedRecipe)
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error) {
    console.error('Error updating recipe:', error)
    await client.end()
    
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
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Check if recipe exists and has executions
    const checkQuery = `
      SELECT 
        dr.id,
        (SELECT COUNT(*) FROM dosage_executions WHERE "recipeId" = dr.id) as "executionCount"
      FROM dosage_recipes dr
      WHERE dr.id = $1
    `
    const checkResult = await client.query(checkQuery, [id])

    if (checkResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }

    const executionCount = parseInt(checkResult.rows[0].executionCount)

    if (executionCount > 0) {
      await client.end()
      return NextResponse.json(
        { 
          error: 'Cannot delete recipe that has been executed',
          details: { executionCount }
        },
        { status: 409 }
      )
    }

    // Delete recipe (items will be deleted due to cascade)
    await client.query('DELETE FROM dosage_recipes WHERE id = $1', [id])
    await client.end()

    return NextResponse.json(
      { message: 'Recipe deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting recipe:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to delete recipe' },
      { status: 500 }
    )
  }
}