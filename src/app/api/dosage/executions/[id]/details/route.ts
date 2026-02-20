import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { z } from 'zod'

const ExecutionDetailUpdateSchema = z.object({
  detailId: z.string(),
  actualPercentage: z.number().min(0).max(100).optional(),
  actualAmount: z.number().optional(),
  dischargeDuration: z.number().optional(),
  status: z.enum(['PENDING', 'LOADING', 'COMPLETED', 'FAILED', 'SKIPPED']).optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  notes: z.string().optional(),
  dischargeRate: z.number().optional(),
  temperatureBefore: z.number().optional(),
  temperatureAfter: z.number().optional(),
  vibrationLevel: z.number().optional(),
  pressureLevel: z.number().optional(),
})

const UpdateMultipleDetailsSchema = z.object({
  details: z.array(ExecutionDetailUpdateSchema)
})

// GET /api/dosage/executions/[id]/details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params

    const execRes = await client.query(
      'SELECT id, status, "executionCode" FROM dosage_executions WHERE id = $1', [id]
    )
    if (execRes.rows.length === 0) {
      await client.end()
      return NextResponse.json({ error: 'Execution not found' }, { status: 404 })
    }
    const execution = execRes.rows[0]

    const detailsRes = await client.query(
      `SELECT di.*,
        json_build_object('id', b.id, 'bunkerNumber', b."bunkerNumber", 'name', b.name,
          'capacity', b.capacity, 'optimalLevel', b."optimalLevel", 'unit', b.unit,
          'isActive', b."isActive", 'minLevel', b."minLevel", 'maxLevel', b."maxLevel",
          'product', CASE WHEN p.id IS NOT NULL THEN json_build_object('id', p.id, 'code', p.code, 'name', p.name, 'unit', p.unit, 'category', p.category) ELSE NULL END
        ) as "bunkerConfig"
      FROM dosage_execution_items di
      LEFT JOIN advanced_bunker_configs b ON di."bunkerConfigId" = b.id
      LEFT JOIN products p ON b."productId" = p.id
      WHERE di."executionId" = $1
      ORDER BY b."bunkerNumber" ASC`, [id]
    )
    const details = detailsRes.rows

    const enrichedDetails = details.map((detail: any) => {
      const bunker = detail.bunkerConfig
      const availableAmount = bunker ? ((bunker.optimalLevel || 0) / 100) * bunker.capacity : 0
      const requiredAmount = detail.plannedAmount || 0
      return {
        ...detail,
        metrics: {
          availableAmount, requiredAmount,
          availabilityStatus: availableAmount >= requiredAmount ? 'SUFFICIENT' : 'INSUFFICIENT',
          availabilityPercentage: requiredAmount > 0 ? Math.min((availableAmount / requiredAmount) * 100, 100) : 100,
          variance: detail.actualPercentage ? Math.abs(detail.actualPercentage - detail.plannedPercentage) : 0,
          compliance: detail.actualPercentage ? Math.max(0, 100 - Math.abs(detail.actualPercentage - detail.plannedPercentage)) : 0,
          dischargeEfficiency: detail.duration && detail.actualAmount ? (detail.actualAmount / detail.duration) : 0
        }
      }
    })

    await client.end()
    return NextResponse.json({
      executionId: id, executionCode: execution.executionCode, status: execution.status,
      details: enrichedDetails,
      summary: {
        totalDetails: details.length,
        completedDetails: details.filter((d: any) => d.status === 'COMPLETED').length,
        failedDetails: details.filter((d: any) => d.status === 'FAILED').length,
        totalPlannedAmount: details.reduce((s: number, d: any) => s + (d.plannedAmount || 0), 0),
        totalActualAmount: details.reduce((s: number, d: any) => s + (d.actualAmount || 0), 0),
        overallCompliance: details.length > 0 ?
          details.reduce((s: number, d: any) => {
            const v = d.actualPercentage ? Math.abs(d.actualPercentage - d.plannedPercentage) : 100
            return s + Math.max(0, 100 - v)
          }, 0) / details.length : 0
      }
    })
  } catch (error) {
    await client.end()
    console.error('Error fetching execution details:', error)
    return NextResponse.json({ error: 'Failed to fetch execution details' }, { status: 500 })
  }
}

// PUT /api/dosage/executions/[id]/details
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateMultipleDetailsSchema.parse(body)

    const execRes = await client.query(
      `SELECT e.id, e.status FROM dosage_executions e WHERE e.id = $1`, [id]
    )
    if (execRes.rows.length === 0) { await client.end(); return NextResponse.json({ error: 'Execution not found' }, { status: 404 }) }
    const execution = execRes.rows[0]

    if (execution.status === 'COMPLETED' || execution.status === 'CANCELLED') {
      await client.end()
      return NextResponse.json({ error: 'Cannot update details of completed or cancelled execution' }, { status: 400 })
    }

    // Get all item IDs for this execution
    const itemsRes = await client.query('SELECT id, status FROM dosage_execution_items WHERE "executionId" = $1', [id])
    const executionDetailIds = itemsRes.rows.map((r: any) => r.id)
    const detailIds = validatedData.details.map(d => d.detailId)
    const invalidIds = detailIds.filter(did => !executionDetailIds.includes(did))
    if (invalidIds.length > 0) { await client.end(); return NextResponse.json({ error: 'Invalid detail IDs', invalidIds }, { status: 400 }) }

    await client.query('BEGIN')
    const results: any[] = []

    for (const du of validatedData.details) {
      let calcDuration = du.dischargeDuration
      if (du.startTime && du.endTime) {
        calcDuration = Math.round((new Date(du.endTime).getTime() - new Date(du.startTime).getTime()) / 1000)
      }

      const sets: string[] = ['"updatedAt" = NOW()']
      const vals: any[] = []
      let pi = 1
      if (du.actualPercentage !== undefined) { sets.push('"actualPercentage" = $' + pi); vals.push(du.actualPercentage); pi++ }
      if (du.actualAmount !== undefined) { sets.push('"actualAmount" = $' + pi); vals.push(du.actualAmount); pi++ }
      if (calcDuration !== undefined) { sets.push('duration = $' + pi); vals.push(calcDuration); pi++ }
      if (du.status) { sets.push('status = $' + pi); vals.push(du.status); pi++ }
      if (du.startTime) { sets.push('"startTime" = $' + pi); vals.push(new Date(du.startTime)); pi++ }
      if (du.endTime) { sets.push('"endTime" = $' + pi); vals.push(new Date(du.endTime)); pi++ }

      vals.push(du.detailId)
      const updRes = await client.query(
        `UPDATE dosage_execution_items SET ${sets.join(', ')} WHERE id = $${pi} RETURNING *`, vals
      )

      // Get bunker info
      if (updRes.rows.length > 0) {
        const bRes = await client.query(
          `SELECT b.id, b."bunkerNumber", b.name, json_build_object('id',p.id,'code',p.code,'name',p.name) as product
           FROM advanced_bunker_configs b LEFT JOIN products p ON b."productId"=p.id WHERE b.id=$1`,
          [updRes.rows[0].bunkerConfigId]
        )
        results.push({ ...updRes.rows[0], bunkerConfig: bRes.rows[0] || null })
      }
    }

    await client.query('COMMIT')

    // Check completion status
    const allDets = await client.query('SELECT status FROM dosage_execution_items WHERE "executionId"=$1', [id])
    const completedCount = allDets.rows.filter((d: any) => d.status === 'COMPLETED').length
    const failedCount = allDets.rows.filter((d: any) => d.status === 'FAILED').length

    let newStatus = execution.status
    if (completedCount === allDets.rows.length) newStatus = 'COMPLETED'
    else if (failedCount > 0 && execution.status === 'RUNNING') newStatus = 'CANCELLED'

    if (newStatus !== execution.status) {
      const updateData: any[] = [newStatus, id]
      let q = 'UPDATE dosage_executions SET status = $1'
      if (newStatus === 'COMPLETED') { q += ', "actualEndTime" = NOW()' }
      q += ' WHERE id = $2'
      await client.query(q, updateData)
    }

    await client.end()
    return NextResponse.json({
      message: 'Execution details updated successfully',
      updatedDetails: results, executionStatus: newStatus,
      summary: { totalDetails: allDets.rows.length, completedDetails: completedCount, failedDetails: failedCount, statusChanged: newStatus !== execution.status }
    })
  } catch (error) {
    try { await client.query('ROLLBACK') } catch (_) {}
    await client.end()
    console.error('Error updating execution details:', error)
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 })
    return NextResponse.json({ error: 'Failed to update execution details' }, { status: 500 })
  }
}
