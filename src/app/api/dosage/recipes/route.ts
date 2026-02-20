import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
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
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const recipeType = searchParams.get('recipeType')
    const isActive = searchParams.get('isActive')
    const search = searchParams.get('search')
    
    const skip = (page - 1) * limit
    
    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (status) {
      conditions.push(`dr.status = $${paramIndex}`)
      values.push(status)
      paramIndex++
    }
    if (recipeType) {
      conditions.push(`dr."recipeType" = $${paramIndex}`)
      values.push(recipeType)
      paramIndex++
    }
    if (isActive !== null && isActive !== undefined) {
      conditions.push(`dr."isActive" = $${paramIndex}`)
      values.push(isActive === 'true')
      paramIndex++
    }
    if (search) {
      conditions.push(`(dr.code ILIKE $${paramIndex} OR dr.name ILIKE $${paramIndex} OR dr.description ILIKE $${paramIndex})`)
      values.push(`%${search}%`)
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM dosage_recipes dr ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const total = parseInt(countResult.rows[0].count)

    // Fetch recipes with relations
    const recipesQuery = `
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
                'product', json_build_object(
                  'id', p.id,
                  'code', p.code,
                  'name', p.name,
                  'unit', p.unit
                )
              )
            )
          )
          FROM dosage_recipe_items dri
          LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
          LEFT JOIN products p ON abc."productId" = p.id
          WHERE dri."recipeId" = dr.id
        ) as items,
        (SELECT COUNT(*) FROM dosage_executions WHERE "recipeId" = dr.id) as "executionCount",
        (SELECT COUNT(*) FROM quality_control_checks WHERE "recipeId" = dr.id) as "qualityCheckCount",
        (SELECT COUNT(*) FROM dosage_calculation_logs WHERE "recipeId" = dr.id) as "calculationLogCount",
        (SELECT COUNT(*) FROM dosage_optimizations WHERE "recipeId" = dr.id) as "optimizationCount"
      FROM dosage_recipes dr
      ${whereClause}
      ORDER BY dr.status ASC, dr."updatedAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, skip)
    
    const recipesResult = await client.query(recipesQuery, values)
    const recipes = recipesResult.rows.map(row => ({
      ...row,
      items: row.items || [],
      _count: {
        executions: parseInt(row.executionCount || 0),
        qualityChecks: parseInt(row.qualityCheckCount || 0),
        calculationLogs: parseInt(row.calculationLogCount || 0),
        optimizations: parseInt(row.optimizationCount || 0)
      }
    }))

    await client.end()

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
    await client.end()
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    )
  }
}

// POST /api/dosage/recipes - Create new recipe
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = CreateRecipeSchema.parse(body)

    // Check if recipe code already exists
    const existingResult = await client.query(
      'SELECT id FROM dosage_recipes WHERE code = $1',
      [validatedData.code]
    )

    if (existingResult.rows.length > 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Recipe code already exists' },
        { status: 400 }
      )
    }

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

    if (totalTargetPercentage !== 100) {
      await client.end()
      return NextResponse.json(
        { 
          error: 'Target percentages must total 100%',
          details: { totalTargetPercentage }
        },
        { status: 400 }
      )
    }

    const { items, ...recipeData } = validatedData

    // Start transaction
    await client.query('BEGIN')

    try {
      // Create recipe
      const recipeInsertQuery = `
        INSERT INTO dosage_recipes (
          code, name, description, version, "recipeType", category, "targetProduct",
          "targetProtein", "targetFat", "targetMoisture", "targetAsh",
          "toleranceProtein", "toleranceFat", "toleranceMoisture", "toleranceAsh",
          "batchSize", unit, "productionTime", "optimizationAlgorithm", "calculationMethod",
          "createdBy", "createdAt", "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW(), NOW()
        ) RETURNING *
      `
      
      const recipeResult = await client.query(recipeInsertQuery, [
        recipeData.code,
        recipeData.name,
        recipeData.description || null,
        recipeData.version,
        recipeData.recipeType,
        recipeData.category || null,
        recipeData.targetProduct || null,
        recipeData.targetProtein || null,
        recipeData.targetFat || null,
        recipeData.targetMoisture || null,
        recipeData.targetAsh || null,
        recipeData.toleranceProtein,
        recipeData.toleranceFat,
        recipeData.toleranceMoisture,
        recipeData.toleranceAsh,
        recipeData.batchSize,
        recipeData.unit,
        recipeData.productionTime || null,
        recipeData.optimizationAlgorithm,
        recipeData.calculationMethod,
        'system' // TODO: Get from auth context
      ])

      const recipe = recipeResult.rows[0]

      // Create recipe items
      for (const item of items) {
        await client.query(`
          INSERT INTO dosage_recipe_items (
            "recipeId", "bunkerConfigId", "minPercentage", "maxPercentage", "targetPercentage",
            priority, "proteinContribution", "fatContribution", "moistureContribution", "ashContribution",
            "costPerKg", "availabilityFactor", "qualityFactor", "minBatchSize", "maxBatchSize",
            "dischargeDuration", "createdAt", "updatedAt"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW(), NOW())
        `, [
          recipe.id,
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

      // Fetch complete recipe with relations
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
              )
            )
            FROM dosage_recipe_items dri
            LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
            LEFT JOIN products p ON abc."productId" = p.id
            WHERE dri."recipeId" = dr.id
          ) as items
        FROM dosage_recipes dr
        WHERE dr.id = $1
      `
      const fullRecipeResult = await client.query(fullRecipeQuery, [recipe.id])
      const fullRecipe = fullRecipeResult.rows[0]
      fullRecipe.items = fullRecipe.items || []

      await client.query('COMMIT')
      await client.end()

      return NextResponse.json(fullRecipe, { status: 201 })
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } catch (error) {
    console.error('Error creating recipe:', error)
    await client.end()
    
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