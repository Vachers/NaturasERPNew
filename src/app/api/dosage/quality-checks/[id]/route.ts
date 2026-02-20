import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { z } from 'zod'

const UpdateQualityCheckSchema = z.object({
  result: z.enum(['PASS', 'WARNING', 'FAIL']).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  score: z.number().min(0).max(100).optional(),
  deviationFromTarget: z.number().optional(),
  laboratoryResultId: z.string().optional(),
  completedAt: z.string().datetime().optional(),
  reviewedBy: z.string().optional(),
  reviewNotes: z.string().optional(),
  correctiveAction: z.string().optional(),
  notes: z.string().optional(),
  checkLocation: z.string().optional(),
  samplingMethod: z.string().optional(),
  operatorName: z.string().optional(),
})

// GET /api/dosage/quality-checks/[id] - Get specific quality check
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    const qualityCheckQuery = `
      SELECT 
        dqc.*,
        json_build_object(
          'id', de.id,
          'executionCode', de."executionCode",
          'status', de.status,
          'recipe', json_build_object(
            'id', dr.id,
            'code', dr.code,
            'name', dr.name,
            'version', dr.version,
            'category', dr.category,
            'targetProduct', dr."targetProduct",
            'targetProtein', dr."targetProtein",
            'targetFat', dr."targetFat",
            'targetMoisture', dr."targetMoisture",
            'targetAsh', dr."targetAsh"
          ),
          'items', (
            SELECT json_agg(
              json_build_object(
                'id', dei.id,
                'actualPercentage', dei."actualPercentage",
                'status', dei.status,
                'bunkerConfig', json_build_object(
                  'id', abc.id,
                  'name', abc.name,
                  'bunkerNumber', abc."bunkerNumber",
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
          )
        ) as execution
      FROM quality_control_checks dqc
      LEFT JOIN dosage_executions de ON dqc."executionId" = de.id
      LEFT JOIN dosage_recipes dr ON de."recipeId" = dr.id
      WHERE dqc.id = $1
    `
    
    const result = await client.query(qualityCheckQuery, [id])
    await client.end()

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Quality check not found' },
        { status: 404 }
      )
    }

    const qualityCheck = result.rows[0]

    // Calculate quality metrics
    const qualityMetrics = {
      complianceStatus: 'UNKNOWN',
      targetDeviation: 0,
      qualityGrade: 'PENDING',
      riskLevel: 'LOW'
    }

    // Calculate quality metrics based on result and score
    if (qualityCheck.result && qualityCheck.score !== null) {
      const score = qualityCheck.score || 0
      
      qualityMetrics.complianceStatus = qualityCheck.result === 'PASS' ? 'COMPLIANT' : 'NON_COMPLIANT'
      
      // Quality grading based on score
      if (score >= 90) {
        qualityMetrics.qualityGrade = 'EXCELLENT'
      } else if (score >= 75) {
        qualityMetrics.qualityGrade = 'GOOD'
      } else if (score >= 60) {
        qualityMetrics.qualityGrade = 'FAIR'
        qualityMetrics.riskLevel = 'MEDIUM'
      } else {
        qualityMetrics.qualityGrade = 'POOR'
        qualityMetrics.riskLevel = 'HIGH'
      }
      
      // Set target deviation if available
      if (qualityCheck.deviationFromTarget !== null) {
        qualityMetrics.targetDeviation = qualityCheck.deviationFromTarget
      }
    }

    return NextResponse.json({
      ...qualityCheck,
      qualityMetrics
    })
  } catch (error) {
    console.error('Error fetching quality check:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to fetch quality check' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/quality-checks/[id] - Update quality check
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateQualityCheckSchema.parse(body)

    // Check if quality check exists
    const existingResult = await client.query(
      'SELECT id, status FROM quality_control_checks WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Quality check not found' },
        { status: 404 }
      )
    }

    const existingCheck = existingResult.rows[0]

    // Auto-calculate score based on result if provided
    let calculatedScore = validatedData.score
    
    if (validatedData.result && !calculatedScore) {
      // Simple score calculation based on result
      switch (validatedData.result) {
        case 'PASS':
          calculatedScore = 100
          break
        case 'WARNING':
          calculatedScore = 75
          break
        case 'FAIL':
          calculatedScore = 25
          break
      }
    }

    // Auto-set completion time if status is being set to COMPLETED
    let completedAt = validatedData.completedAt ? new Date(validatedData.completedAt) : undefined
    if (validatedData.status === 'COMPLETED' && existingCheck.status !== 'COMPLETED' && !completedAt) {
      completedAt = new Date()
    }

    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    if (validatedData.result !== undefined) {
      updateFields.push(`result = $${paramIndex}`)
      updateValues.push(validatedData.result)
      paramIndex++
    }
    if (validatedData.status !== undefined) {
      updateFields.push(`status = $${paramIndex}`)
      updateValues.push(validatedData.status)
      paramIndex++
    }
    if (calculatedScore !== undefined) {
      updateFields.push(`score = $${paramIndex}`)
      updateValues.push(calculatedScore)
      paramIndex++
    }
    if (validatedData.deviationFromTarget !== undefined) {
      updateFields.push(`"deviationFromTarget" = $${paramIndex}`)
      updateValues.push(validatedData.deviationFromTarget)
      paramIndex++
    }
    if (validatedData.laboratoryResultId !== undefined) {
      updateFields.push(`"laboratoryResultId" = $${paramIndex}`)
      updateValues.push(validatedData.laboratoryResultId)
      paramIndex++
    }
    if (completedAt) {
      updateFields.push(`"completedAt" = $${paramIndex}`)
      updateValues.push(completedAt)
      paramIndex++
    }
    if (validatedData.reviewedBy !== undefined) {
      updateFields.push(`"reviewedBy" = $${paramIndex}`)
      updateValues.push(validatedData.reviewedBy)
      paramIndex++
    }
    if (validatedData.reviewNotes !== undefined) {
      updateFields.push(`"reviewNotes" = $${paramIndex}`)
      updateValues.push(validatedData.reviewNotes)
      paramIndex++
    }
    if (validatedData.correctiveAction !== undefined) {
      updateFields.push(`"correctiveAction" = $${paramIndex}`)
      updateValues.push(validatedData.correctiveAction)
      paramIndex++
    }
    if (validatedData.notes !== undefined) {
      updateFields.push(`notes = $${paramIndex}`)
      updateValues.push(validatedData.notes)
      paramIndex++
    }
    if (validatedData.checkLocation !== undefined) {
      updateFields.push(`"checkLocation" = $${paramIndex}`)
      updateValues.push(validatedData.checkLocation)
      paramIndex++
    }
    if (validatedData.samplingMethod !== undefined) {
      updateFields.push(`"samplingMethod" = $${paramIndex}`)
      updateValues.push(validatedData.samplingMethod)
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
      UPDATE quality_control_checks 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    await client.query(updateQuery, updateValues)

    // Fetch with relations
    const fullQuery = `
      SELECT 
        dqc.*,
        json_build_object(
          'id', de.id,
          'executionCode', de."executionCode",
          'status', de.status,
          'recipe', json_build_object(
            'id', dr.id,
            'code', dr.code,
            'name', dr.name
          )
        ) as execution
      FROM quality_control_checks dqc
      LEFT JOIN dosage_executions de ON dqc."executionId" = de.id
      LEFT JOIN dosage_recipes dr ON de."recipeId" = dr.id
      WHERE dqc.id = $1
    `
    const fullResult = await client.query(fullQuery, [id])
    const updatedCheck = fullResult.rows[0]

    await client.end()

    return NextResponse.json(updatedCheck)
  } catch (error) {
    console.error('Error updating quality check:', error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update quality check' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/quality-checks/[id] - Delete quality check
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Check if quality check exists
    const existingResult = await client.query(
      'SELECT id, status FROM quality_control_checks WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Quality check not found' },
        { status: 404 }
      )
    }

    const existingCheck = existingResult.rows[0]

    // Don't allow deletion of completed quality checks for audit trail
    if (existingCheck.status === 'COMPLETED') {
      await client.end()
      return NextResponse.json(
        { 
          error: 'Cannot delete completed quality check',
          reason: 'Audit trail preservation'
        },
        { status: 409 }
      )
    }

    // Delete quality check
    await client.query('DELETE FROM quality_control_checks WHERE id = $1', [id])
    await client.end()

    return NextResponse.json(
      { message: 'Quality check deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting quality check:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to delete quality check' },
      { status: 500 }
    )
  }
}