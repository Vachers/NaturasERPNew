import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { z } from 'zod'

const CreateQualityCheckSchema = z.object({
  executionId: z.string().min(1),
  checkType: z.enum(['PRE_PRODUCTION', 'IN_PROCESS', 'POST_PRODUCTION', 'BATCH_RELEASE', 'STABILITY']),
  checkPhase: z.enum(['RAW_MATERIAL', 'INTERMEDIATE', 'FINAL_PRODUCT', 'PACKAGING']).default('FINAL_PRODUCT'),
  result: z.enum(['PASS', 'FAIL', 'WARNING', 'PENDING']).default('PENDING'),
})

// GET /api/dosage/quality-checks - List quality checks
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const offset = (page - 1) * limit

    const executionId = searchParams.get('executionId')
    const checkType = searchParams.get('checkType')
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'ASC' : 'DESC'
    const minScore = parseFloat(searchParams.get('minScore') || '0')
    const maxDeviation = parseFloat(searchParams.get('maxDeviation') || '999999')

    // Build dynamic WHERE
    const conditions: string[] = ['1=1']
    const params: any[] = []
    let idx = 1

    if (executionId) { conditions.push(`qc."executionId" = $${idx++}`); params.push(executionId) }
    if (checkType) { conditions.push(`qc."checkType" = $${idx++}`); params.push(checkType) }
    if (status) { conditions.push(`qc.status = $${idx++}`); params.push(status) }
    if (priority) { conditions.push(`qc.priority = $${idx++}`); params.push(priority) }
    if (minScore > 0) { conditions.push(`qc.score >= $${idx++}`); params.push(minScore) }
    if (maxDeviation < 999999) { conditions.push(`qc."deviationFromTarget" <= $${idx++}`); params.push(maxDeviation) }
    if (dateFrom) { conditions.push(`qc."createdAt" >= $${idx++}`); params.push(new Date(dateFrom)) }
    if (dateTo) { conditions.push(`qc."createdAt" <= $${idx++}`); params.push(new Date(dateTo)) }
    if (search) {
      conditions.push(`(qc."checkDescription" ILIKE $${idx} OR qc."operatorName" ILIKE $${idx} OR qc.notes ILIKE $${idx} OR e."executionCode" ILIKE $${idx})`)
      params.push(`%${search}%`); idx++
    }

    const whereClause = conditions.join(' AND ')
    const allowedSorts: Record<string, string> = { createdAt: 'qc."createdAt"', score: 'qc.score', status: 'qc.status', checkType: 'qc."checkType"' }
    const orderCol = allowedSorts[sortBy] || 'qc."createdAt"'

    const [dataRes, countRes, statsRes, statusDistRes] = await Promise.all([
      client.query(
        `SELECT qc.*,
          json_build_object('id', e.id, 'executionCode', e."executionCode", 'status', e.status, 'operatorName', e."operatorName",
            'recipe', json_build_object('id', r.id, 'code', r.code, 'name', r.name, 'category', r.category)
          ) as execution
        FROM quality_control_checks qc
        LEFT JOIN dosage_executions e ON qc."executionId" = e.id
        LEFT JOIN dosage_recipes r ON e."recipeId" = r.id
        WHERE ${whereClause}
        ORDER BY ${orderCol} ${sortOrder}
        LIMIT $${idx} OFFSET $${idx + 1}`,
        [...params, limit, offset]
      ),
      client.query(`SELECT COUNT(*) FROM quality_control_checks qc LEFT JOIN dosage_executions e ON qc."executionId" = e.id WHERE ${whereClause}`, params),
      client.query(
        `SELECT AVG(score) as avg_score, AVG(protein) as avg_protein, AVG(fat) as avg_fat,
                AVG(moisture) as avg_moisture, AVG(ash) as avg_ash, AVG("deviationFromTarget") as avg_deviation, COUNT(*) as total
         FROM quality_control_checks qc LEFT JOIN dosage_executions e ON qc."executionId" = e.id WHERE ${whereClause}`, params
      ),
      client.query(
        `SELECT status, COUNT(*) as count FROM quality_control_checks qc LEFT JOIN dosage_executions e ON qc."executionId" = e.id WHERE ${whereClause} GROUP BY status`, params
      )
    ])

    const totalCount = parseInt(countRes.rows[0].count)
    const s = statsRes.rows[0]
    const statusDistribution: Record<string, number> = {}
    statusDistRes.rows.forEach((r: any) => { statusDistribution[r.status] = parseInt(r.count) })

    await client.end()
    return NextResponse.json({
      qualityChecks: dataRes.rows,
      pagination: {
        page, limit, totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1,
      },
      stats: {
        averageScore: parseFloat(s.avg_score) || 0,
        averageProtein: parseFloat(s.avg_protein) || 0,
        averageFat: parseFloat(s.avg_fat) || 0,
        averageMoisture: parseFloat(s.avg_moisture) || 0,
        averageAsh: parseFloat(s.avg_ash) || 0,
        averageDeviation: parseFloat(s.avg_deviation) || 0,
        totalChecks: parseInt(s.total) || 0,
        statusDistribution
      }
    })
  } catch (error) {
    await client.end()
    console.error('Error fetching quality checks:', error)
    return NextResponse.json({ error: 'Failed to fetch quality checks' }, { status: 500 })
  }
}

// POST /api/dosage/quality-checks - Create new quality check
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const validatedData = CreateQualityCheckSchema.parse(body)

    // Verify execution exists
    const execRes = await client.query(
      `SELECT e.id, e.status, e."executionCode", e."operatorName",
        json_build_object('id', r.id, 'code', r.code, 'name', r.name) as recipe
       FROM dosage_executions e LEFT JOIN dosage_recipes r ON e."recipeId" = r.id
       WHERE e.id = $1`,
      [validatedData.executionId]
    )
    if (execRes.rows.length === 0) {
      await client.end()
      return NextResponse.json({ error: 'Execution not found' }, { status: 404 })
    }

    const res = await client.query(
      `INSERT INTO quality_control_checks (id, "executionId", "checkType", "checkPhase", result, status, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'PENDING', NOW(), NOW()) RETURNING *`,
      [validatedData.executionId, validatedData.checkType, validatedData.checkPhase, validatedData.result]
    )

    const qualityCheck = { ...res.rows[0], execution: execRes.rows[0] }

    await client.end()
    return NextResponse.json(qualityCheck, { status: 201 })
  } catch (error) {
    await client.end()
    console.error('Error creating quality check:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create quality check' }, { status: 500 })
  }
}
