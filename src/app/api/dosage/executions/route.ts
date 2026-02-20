import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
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

// GET /api/dosage/executions - List executions
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const offset = (page - 1) * limit

    const recipeId = searchParams.get('recipeId')
    const status = searchParams.get('status')
    const operatorName = searchParams.get('operatorName')
    const priority = searchParams.get('priority')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'ASC' : 'DESC'

    const conditions: string[] = ['1=1']
    const params: any[] = []
    let idx = 1

    if (recipeId) { conditions.push(`e."recipeId" = $${idx++}`); params.push(recipeId) }
    if (status) { conditions.push(`e.status = $${idx++}`); params.push(status) }
    if (operatorName) { conditions.push(`e."operatorName" ILIKE $${idx++}`); params.push(`%${operatorName}%`) }
    if (priority) { conditions.push(`e.priority = $${idx++}`); params.push(priority) }
    if (dateFrom) { conditions.push(`e."createdAt" >= $${idx++}`); params.push(new Date(dateFrom)) }
    if (dateTo) { conditions.push(`e."createdAt" <= $${idx++}`); params.push(new Date(dateTo)) }
    if (search) {
      conditions.push(`(e."executionCode" ILIKE $${idx} OR e."operatorName" ILIKE $${idx} OR e.notes ILIKE $${idx} OR r.name ILIKE $${idx} OR r.code ILIKE $${idx})`)
      params.push(`%${search}%`); idx++
    }

    const whereClause = conditions.join(' AND ')
    const allowedSorts: Record<string, string> = {
      createdAt: 'e."createdAt"', status: 'e.status', efficiency: 'e.efficiency',
      operatorName: 'e."operatorName"', executionCode: 'e."executionCode"'
    }
    const orderCol = allowedSorts[sortBy] || 'e."createdAt"'

    const [dataRes, countRes, statsRes] = await Promise.all([
      client.query(
        `SELECT e.*,
          json_build_object('id', r.id, 'code', r.code, 'name', r.name, 'version', r.version,
            'recipeType', r."recipeType", 'category', r.category, 'batchSize', r."batchSize", 'unit', r.unit
          ) as recipe,
          (SELECT COUNT(*) FROM dosage_execution_items WHERE "executionId" = e.id) as items_count,
          (SELECT COUNT(*) FROM quality_control_checks WHERE "executionId" = e.id) as quality_checks_count,
          COALESCE((SELECT json_agg(json_build_object(
            'id', qc.id, 'checkType', qc."checkType", 'result', qc.result, 'score', qc.score, 'status', qc.status, 'createdAt', qc."createdAt"
          ) ORDER BY qc."createdAt" DESC) FROM (SELECT * FROM quality_control_checks WHERE "executionId" = e.id ORDER BY "createdAt" DESC LIMIT 3) qc), '[]') as "qualityChecks"
        FROM dosage_executions e
        LEFT JOIN dosage_recipes r ON e."recipeId" = r.id
        WHERE ${whereClause}
        ORDER BY ${orderCol} ${sortOrder}
        LIMIT $${idx} OFFSET $${idx + 1}`,
        [...params, limit, offset]
      ),
      client.query(`SELECT COUNT(*) FROM dosage_executions e LEFT JOIN dosage_recipes r ON e."recipeId" = r.id WHERE ${whereClause}`, params),
      client.query(
        `SELECT AVG(efficiency) as avg_eff, AVG(accuracy) as avg_acc, AVG("qualityScore") as avg_qs,
                SUM("actualBatchSize") as total_batch, SUM("wastePercentage") as total_waste, COUNT(*) as total
         FROM dosage_executions e LEFT JOIN dosage_recipes r ON e."recipeId" = r.id WHERE ${whereClause}`, params
      )
    ])

    const totalCount = parseInt(countRes.rows[0].count)
    const st = statsRes.rows[0]

    // Parse qualityChecks from JSON string if needed
    const executions = dataRes.rows.map((row: any) => ({
      ...row,
      _count: { items: parseInt(row.items_count) || 0, qualityChecks: parseInt(row.quality_checks_count) || 0 }
    }))

    await client.end()
    return NextResponse.json({
      executions,
      pagination: {
        page, limit, totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1,
      },
      stats: {
        averageEfficiency: parseFloat(st.avg_eff) || 0,
        averageAccuracy: parseFloat(st.avg_acc) || 0,
        averageQualityScore: parseFloat(st.avg_qs) || 0,
        totalBatchSize: parseFloat(st.total_batch) || 0,
        totalWastage: parseFloat(st.total_waste) || 0,
        totalExecutions: parseInt(st.total) || 0,
      }
    })
  } catch (error) {
    await client.end()
    console.error('Error fetching executions:', error)
    return NextResponse.json({ error: 'Failed to fetch executions' }, { status: 500 })
  }
}

// POST /api/dosage/executions - Create new execution
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const validatedData = CreateExecutionSchema.parse(body)

    // Verify recipe exists and is active
    const recipeRes = await client.query(
      `SELECT r.*, COALESCE((SELECT json_agg(json_build_object(
          'id', ri.id, 'bunkerConfigId', ri."bunkerConfigId", 'targetPercentage', ri."targetPercentage",
          'bunkerConfig', json_build_object('id', b.id, 'bunkerNumber', b."bunkerNumber", 'name', b.name,
            'isActive', b."isActive", 'optimalLevel', b."optimalLevel", 'capacity', b.capacity,
            'product', json_build_object('id', p.id, 'code', p.code, 'name', p.name))
        )) FROM dosage_recipe_items ri
        LEFT JOIN advanced_bunker_configs b ON ri."bunkerConfigId" = b.id
        LEFT JOIN products p ON b."productId" = p.id
        WHERE ri."recipeId" = r.id), '[]') as items
       FROM dosage_recipes r WHERE r.id = $1`,
      [validatedData.recipeId]
    )

    if (recipeRes.rows.length === 0) {
      await client.end()
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 })
    }

    const recipe = recipeRes.rows[0]
    if (!recipe.isActive) {
      await client.end()
      return NextResponse.json({ error: 'Recipe is not active' }, { status: 400 })
    }

    const items = typeof recipe.items === 'string' ? JSON.parse(recipe.items) : recipe.items

    // Check bunker availability
    const insufficientBunkers = items.filter((item: any) => {
      const bunker = item.bunkerConfig
      if (!bunker.isActive) return true
      const requiredAmount = (validatedData.plannedBatchSize * item.targetPercentage) / 100
      const availableAmount = ((bunker.optimalLevel || 0) / 100) * bunker.capacity
      return availableAmount < requiredAmount
    })

    if (insufficientBunkers.length > 0) {
      await client.end()
      return NextResponse.json({
        error: 'Insufficient material in bunkers',
        details: insufficientBunkers.map((item: any) => ({
          bunkerNumber: item.bunkerConfig.bunkerNumber,
          product: item.bunkerConfig.product?.name,
          required: (validatedData.plannedBatchSize * item.targetPercentage) / 100,
          available: ((item.bunkerConfig.optimalLevel || 0) / 100) * item.bunkerConfig.capacity
        }))
      }, { status: 400 })
    }

    const executionCode = validatedData.executionCode || `EXE-${recipe.code}-${Date.now().toString().slice(-6)}`

    await client.query('BEGIN')

    const execRes = await client.query(
      `INSERT INTO dosage_executions (id, "recipeId", "executionCode", "batchNumber", "operatorName", "shiftId",
        "plannedBatchSize", "plannedStartTime", status, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW(), 'PLANNED', NOW(), NOW()) RETURNING *`,
      [validatedData.recipeId, executionCode, `BATCH-${Date.now().toString().slice(-6)}`,
       validatedData.operatorName, validatedData.shiftInfo || null, validatedData.plannedBatchSize]
    )
    const newExecution = execRes.rows[0]

    // Create execution items
    const executionItems: any[] = []
    for (const item of items) {
      const plannedAmount = (validatedData.plannedBatchSize * item.targetPercentage) / 100
      const itemRes = await client.query(
        `INSERT INTO dosage_execution_items (id, "executionId", "bunkerConfigId", "plannedPercentage", "plannedAmount", status, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, 'PENDING', NOW(), NOW()) RETURNING *`,
        [newExecution.id, item.bunkerConfigId, item.targetPercentage, plannedAmount]
      )
      executionItems.push(itemRes.rows[0])
    }

    await client.query('COMMIT')

    // Get recipe info for response
    const recipeInfo = { id: recipe.id, code: recipe.code, name: recipe.name, version: recipe.version }

    await client.end()
    return NextResponse.json({ ...newExecution, recipe: recipeInfo, items: executionItems }, { status: 201 })
  } catch (error) {
    try { await client.query('ROLLBACK') } catch (_) {}
    await client.end()
    console.error('Error creating execution:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create execution' }, { status: 500 })
  }
}
