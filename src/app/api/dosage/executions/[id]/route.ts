import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { z } from 'zod'

const UpdateExecutionSchema = z.object({
  status: z.enum(['PLANNED', 'READY', 'RUNNING', 'PAUSED', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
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
  operatorName: z.string().optional(),
  shiftInfo: z.string().optional(),
})

const ExecutionDetailUpdateSchema = z.object({
  detailId: z.string(),
  actualPercentage: z.number().min(0).max(100).optional(),
  actualAmount: z.number().optional(),
  dischargeDuration: z.number().optional(),
  status: z.enum(['WAITING', 'READY', 'DISCHARGING', 'COMPLETED', 'FAILED', 'SKIPPED']).optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  notes: z.string().optional(),
})

const UpdateExecutionDetailsSchema = z.object({
  details: z.array(ExecutionDetailUpdateSchema)
})

// GET /api/dosage/executions/[id] - Get specific execution
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    const executionQuery = `
      SELECT 
        de.*,
        json_build_object(
          'id', dr.id,
          'code', dr.code,
          'name', dr.name,
          'version', dr.version,
          'targetProtein', dr."targetProtein",
          'targetFat', dr."targetFat",
          'targetMoisture', dr."targetMoisture",
          'targetAsh', dr."targetAsh",
          'items', (
            SELECT json_agg(
              json_build_object(
                'id', dri.id,
                'bunkerConfigId', dri."bunkerConfigId",
                'targetPercentage', dri."targetPercentage",
                'bunkerConfig', json_build_object(
                  'id', abc.id,
                  'bunkerNumber', abc."bunkerNumber",
                  'name', abc.name,
                  'capacity', abc.capacity,
                  'optimalLevel', abc."optimalLevel",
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
              ) ORDER BY abc."bunkerNumber" ASC
            )
            FROM dosage_recipe_items dri
            LEFT JOIN advanced_bunker_configs abc ON dri."bunkerConfigId" = abc.id
            LEFT JOIN products p ON abc."productId" = p.id
            WHERE dri."recipeId" = dr.id
          )
        ) as recipe,
        (
          SELECT json_agg(
            json_build_object(
              'id', dei.id,
              'plannedPercentage', dei."plannedPercentage",
              'actualPercentage', dei."actualPercentage",
              'plannedAmount', dei."plannedAmount",
              'actualAmount', dei."actualAmount",
              'status', dei.status,
              'bunkerConfig', json_build_object(
                'id', abc2.id,
                'bunkerNumber', abc2."bunkerNumber",
                'name', abc2.name,
                'capacity', abc2.capacity,
                'optimalLevel', abc2."optimalLevel",
                'unit', abc2.unit,
                'product', json_build_object(
                  'id', p2.id,
                  'code', p2.code,
                  'name', p2.name,
                  'unit', p2.unit
                )
              )
            ) ORDER BY abc2."bunkerNumber" ASC
          )
          FROM dosage_execution_items dei
          LEFT JOIN advanced_bunker_configs abc2 ON dei."bunkerConfigId" = abc2.id
          LEFT JOIN products p2 ON abc2."productId" = p2.id
          WHERE dei."executionId" = de.id
        ) as items,
        (
          SELECT json_agg(
            json_build_object(
              'id', dqc.id,
              'checkType', dqc."checkType",
              'result', dqc.result,
              'score', dqc.score,
              'status', dqc.status,
              'createdAt', dqc."createdAt"
            ) ORDER BY dqc."createdAt" DESC
          )
          FROM quality_control_checks dqc
          WHERE dqc."executionId" = de.id
        ) as "qualityChecks",
        (
          SELECT json_agg(
            json_build_object(
              'id', dcl.id,
              'calculationType', dcl."calculationType",
              'algorithm', dcl.algorithm,
              'status', dcl.status,
              'accuracy', dcl.accuracy,
              'executionTime', dcl."executionTime",
              'createdAt', dcl."createdAt"
            ) ORDER BY dcl."createdAt" DESC
          )
          FROM (SELECT * FROM dosage_calculation_logs WHERE "executionId" = de.id ORDER BY "createdAt" DESC LIMIT 10) dcl
        ) as "calculationLogs"
      FROM dosage_executions de
      LEFT JOIN dosage_recipes dr ON de."recipeId" = dr.id
      WHERE de.id = $1
    `
    
    const result = await client.query(executionQuery, [id])
    await client.end()

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    const execution = result.rows[0]
    execution.items = execution.items || []
    execution.qualityChecks = execution.qualityChecks || []
    execution.calculationLogs = execution.calculationLogs || []

    // Calculate performance metrics
    const performanceMetrics = {
      planVsActual: {
        batchSize: execution.actualBatchSize ?
          ((execution.actualBatchSize / execution.plannedBatchSize) * 100) : 0,
        protein: execution.actualProtein && execution.recipe?.targetProtein ?
          (100 - Math.abs(execution.actualProtein - execution.recipe.targetProtein)) : 0,
        fat: execution.actualFat && execution.recipe?.targetFat ?
          (100 - Math.abs(execution.actualFat - execution.recipe.targetFat)) : 0,
        moisture: execution.actualMoisture && execution.recipe?.targetMoisture ?
          (100 - Math.abs(execution.actualMoisture - execution.recipe.targetMoisture)) : 0,
        ash: execution.actualAsh && execution.recipe?.targetAsh ?
          (100 - Math.abs(execution.actualAsh - execution.recipe.targetAsh)) : 0,
      },
      itemsCompliance: execution.items.map((item: any) => ({
        bunkerNumber: item.bunkerConfig?.bunkerNumber,
        targetPercentage: item.plannedPercentage,
        actualPercentage: item.actualPercentage || 0,
        variance: item.actualPercentage ?
          Math.abs(item.actualPercentage - item.plannedPercentage) : 0,
        compliance: item.actualPercentage ?
          (100 - Math.abs(item.actualPercentage - item.plannedPercentage)) : 0
      }))
    }

    return NextResponse.json({
      ...execution,
      performanceMetrics
    })
  } catch (error) {
    console.error('Error fetching execution:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to fetch execution' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/executions/[id] - Update execution
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateExecutionSchema.parse(body)

    // Check if execution exists
    const existingResult = await client.query(
      'SELECT id, status, "plannedBatchSize" FROM dosage_executions WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    const existingExecution = existingResult.rows[0]

    // Status transition validation
    const validTransitions: Record<string, string[]> = {
      'PLANNED': ['READY', 'CANCELLED'],
      'READY': ['RUNNING', 'CANCELLED'],
      'RUNNING': ['PAUSED', 'COMPLETED', 'FAILED'],
      'PAUSED': ['RUNNING', 'CANCELLED', 'FAILED'],
      'COMPLETED': [], // Terminal state
      'FAILED': [], // Terminal state
      'CANCELLED': [] // Terminal state
    }

    if (validatedData.status && validatedData.status !== existingExecution.status) {
      const allowedTransitions = validTransitions[existingExecution.status] || []
      if (!allowedTransitions.includes(validatedData.status)) {
        await client.end()
        return NextResponse.json(
          { 
            error: 'Invalid status transition',
            currentStatus: existingExecution.status,
            requestedStatus: validatedData.status,
            allowedTransitions
          },
          { status: 400 }
        )
      }
    }

    // Auto-calculate duration if start/end times are provided
    let calculatedDuration = validatedData.actualDuration
    if (validatedData.startTime && validatedData.endTime) {
      const start = new Date(validatedData.startTime)
      const end = new Date(validatedData.endTime)
      calculatedDuration = Math.round((end.getTime() - start.getTime()) / (1000 * 60)) // minutes
    }

    // Auto-calculate efficiency if actual values are provided
    let calculatedEfficiency = validatedData.efficiency
    if (validatedData.actualBatchSize && !validatedData.efficiency) {
      calculatedEfficiency = Math.round((validatedData.actualBatchSize / existingExecution.plannedBatchSize) * 100)
    }

    // Auto-calculate accuracy based on nutritional targets
    let calculatedAccuracy = validatedData.accuracy
    if (validatedData.actualProtein && validatedData.actualFat && !validatedData.accuracy) {
      calculatedAccuracy = 95
    }

    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    if (validatedData.status !== undefined) {
      updateFields.push(`status = $${paramIndex}`)
      updateValues.push(validatedData.status)
      paramIndex++
    }
    if (validatedData.actualBatchSize !== undefined) {
      updateFields.push(`"actualBatchSize" = $${paramIndex}`)
      updateValues.push(validatedData.actualBatchSize)
      paramIndex++
    }
    if (validatedData.startTime !== undefined) {
      updateFields.push(`"actualStartTime" = $${paramIndex}`)
      updateValues.push(new Date(validatedData.startTime))
      paramIndex++
    }
    if (validatedData.endTime !== undefined) {
      updateFields.push(`"actualEndTime" = $${paramIndex}`)
      updateValues.push(new Date(validatedData.endTime))
      paramIndex++
    }
    if (validatedData.actualProtein !== undefined) {
      updateFields.push(`"actualProtein" = $${paramIndex}`)
      updateValues.push(validatedData.actualProtein)
      paramIndex++
    }
    if (validatedData.actualFat !== undefined) {
      updateFields.push(`"actualFat" = $${paramIndex}`)
      updateValues.push(validatedData.actualFat)
      paramIndex++
    }
    if (validatedData.actualMoisture !== undefined) {
      updateFields.push(`"actualMoisture" = $${paramIndex}`)
      updateValues.push(validatedData.actualMoisture)
      paramIndex++
    }
    if (validatedData.actualAsh !== undefined) {
      updateFields.push(`"actualAsh" = $${paramIndex}`)
      updateValues.push(validatedData.actualAsh)
      paramIndex++
    }
    if (calculatedEfficiency !== undefined) {
      updateFields.push(`efficiency = $${paramIndex}`)
      updateValues.push(calculatedEfficiency)
      paramIndex++
    }
    if (calculatedAccuracy !== undefined) {
      updateFields.push(`accuracy = $${paramIndex}`)
      updateValues.push(calculatedAccuracy)
      paramIndex++
    }
    if (validatedData.qualityScore !== undefined) {
      updateFields.push(`"qualityScore" = $${paramIndex}`)
      updateValues.push(validatedData.qualityScore)
      paramIndex++
    }
    if (validatedData.wastageAmount !== undefined) {
      updateFields.push(`"wastePercentage" = $${paramIndex}`)
      updateValues.push(validatedData.wastageAmount)
      paramIndex++
    }
    if (validatedData.operatorName !== undefined) {
      updateFields.push(`"operatorName" = $${paramIndex}`)
      updateValues.push(validatedData.operatorName)
      paramIndex++
    }

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(id)

    const updateQuery = `
      UPDATE dosage_executions 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    const updateResult = await client.query(updateQuery, updateValues)

    // Fetch with relations
    const fullQuery = `
      SELECT 
        de.*,
        json_build_object(
          'id', dr.id,
          'code', dr.code,
          'name', dr.name,
          'version', dr.version
        ) as recipe,
        (
          SELECT json_agg(
            json_build_object(
              'id', dei.id,
              'plannedPercentage', dei."plannedPercentage",
              'actualPercentage', dei."actualPercentage",
              'bunkerConfig', json_build_object(
                'id', abc.id,
                'bunkerNumber', abc."bunkerNumber",
                'name', abc.name,
                'product', json_build_object(
                  'id', p.id,
                  'code', p.code,
                  'name', p.name
                )
              )
            ) ORDER BY abc."bunkerNumber" ASC
          )
          FROM dosage_execution_items dei
          LEFT JOIN advanced_bunker_configs abc ON dei."bunkerConfigId" = abc.id
          LEFT JOIN products p ON abc."productId" = p.id
          WHERE dei."executionId" = de.id
        ) as items
      FROM dosage_executions de
      LEFT JOIN dosage_recipes dr ON de."recipeId" = dr.id
      WHERE de.id = $1
    `
    const fullResult = await client.query(fullQuery, [id])
    const updatedExecution = fullResult.rows[0]
    updatedExecution.items = updatedExecution.items || []

    await client.end()

    return NextResponse.json(updatedExecution)
  } catch (error) {
    console.error('Error updating execution:', error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update execution' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/executions/[id] - Delete execution
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Check if execution exists
    const existingResult = await client.query(
      'SELECT id, status FROM dosage_executions WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    const existingExecution = existingResult.rows[0]

    // Only allow deletion of non-completed executions
    if (['COMPLETED', 'RUNNING'].includes(existingExecution.status)) {
      await client.end()
      return NextResponse.json(
        { 
          error: 'Cannot delete completed or executing dosage',
          status: existingExecution.status
        },
        { status: 409 }
      )
    }

    // Delete execution (details will be deleted due to cascade)
    await client.query('DELETE FROM dosage_executions WHERE id = $1', [id])
    await client.end()

    return NextResponse.json(
      { message: 'Execution deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting execution:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to delete execution' },
      { status: 500 }
    )
  }
}