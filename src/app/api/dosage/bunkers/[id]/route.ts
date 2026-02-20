import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { z } from 'zod'

const UpdateBunkerSchema = z.object({
  bunkerNumber: z.number().min(1).max(4).optional(),
  name: z.string().min(1).optional(),
  productId: z.string().optional(),
  capacity: z.number().positive().optional(),
  unit: z.string().optional(),
  isActive: z.boolean().optional(),
  location: z.string().optional(),
  dimensions: z.string().optional(),
  materialType: z.string().optional(),
  minLevel: z.number().optional(),
  maxLevel: z.number().optional(),
  optimalLevel: z.number().optional(),
  fillRate: z.number().optional(),
  dischargeRate: z.number().optional(),
  temperatureRange: z.string().optional(),
  humidityRange: z.string().optional(),
  plcAddress: z.string().optional(),
  sensorIds: z.string().optional(),
})

// GET /api/dosage/bunkers/[id] - Get specific bunker configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    const bunkerQuery = `
      SELECT 
        abc.*,
        json_build_object(
          'id', p.id,
          'code', p.code,
          'name', p.name,
          'unit', p.unit,
          'category', p.category
        ) as product,
        (
          SELECT json_agg(
            json_build_object(
              'id', dri.id,
              'recipe', json_build_object(
                'id', dr.id,
                'code', dr.code,
                'name', dr.name,
                'status', dr.status
              )
            )
          )
          FROM dosage_recipe_items dri
          LEFT JOIN dosage_recipes dr ON dri."recipeId" = dr.id
          WHERE dri."bunkerConfigId" = abc.id
        ) as "recipeItems",
        (
          SELECT json_agg(
            json_build_object(
              'id', bmr.id,
              'maintenanceType', bmr."maintenanceType",
              'status', bmr.status,
              'scheduledDate', bmr."scheduledDate",
              'completedDate', bmr."completedDate"
            ) ORDER BY bmr."scheduledDate" DESC
          )
          FROM (
            SELECT * FROM bunker_maintenance_records
            WHERE "bunkerId" = abc.id
            ORDER BY "scheduledDate" DESC
            LIMIT 5
          ) bmr
        ) as "maintenanceRecords",
        (
          SELECT json_agg(
            json_build_object(
              'id', ba.id,
              'alertType', ba."alertType",
              'severity', ba.severity,
              'title', ba.title,
              'message', ba.message,
              'createdAt', ba."createdAt"
            ) ORDER BY ba."createdAt" DESC
          )
          FROM (
            SELECT * FROM dosage_alerts
            WHERE "bunkerId" = abc.id AND status = 'ACTIVE'
            ORDER BY "createdAt" DESC
            LIMIT 10
          ) ba
        ) as alerts,
        (SELECT COUNT(*) FROM dosage_recipe_items WHERE "bunkerConfigId" = abc.id) as "recipeItemCount",
        (SELECT COUNT(*) FROM dosage_execution_items WHERE "bunkerConfigId" = abc.id) as "executionItemCount",
        (SELECT COUNT(*) FROM bunker_maintenance_records WHERE "bunkerId" = abc.id) as "maintenanceRecordCount",
        (SELECT COUNT(*) FROM dosage_alerts WHERE "bunkerId" = abc.id) as "alertCount"
      FROM advanced_bunker_configs abc
      LEFT JOIN products p ON abc."productId" = p.id
      WHERE abc.id = $1
    `
    
    const result = await client.query(bunkerQuery, [id])
    await client.end()

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Bunker not found' },
        { status: 404 }
      )
    }

    const bunker = result.rows[0]
    bunker.recipeItems = bunker.recipeItems || []
    bunker.maintenanceRecords = bunker.maintenanceRecords || []
    bunker.alerts = bunker.alerts || []
    bunker._count = {
      recipeItems: parseInt(bunker.recipeItemCount || 0),
      executionItems: parseInt(bunker.executionItemCount || 0),
      maintenanceRecords: parseInt(bunker.maintenanceRecordCount || 0),
      alerts: parseInt(bunker.alertCount || 0)
    }

    return NextResponse.json(bunker)
  } catch (error) {
    console.error('Error fetching bunker:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to fetch bunker' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/bunkers/[id] - Update bunker configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateBunkerSchema.parse(body)

    // Check if bunker exists
    const existingResult = await client.query(
      'SELECT id, "bunkerNumber" FROM advanced_bunker_configs WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Bunker not found' },
        { status: 404 }
      )
    }

    const existingBunker = existingResult.rows[0]

    // Check if bunker number is being changed and already exists
    if (validatedData.bunkerNumber && validatedData.bunkerNumber !== existingBunker.bunkerNumber) {
      const bunkerNumberResult = await client.query(
        'SELECT id FROM advanced_bunker_configs WHERE "bunkerNumber" = $1',
        [validatedData.bunkerNumber]
      )
      
      if (bunkerNumberResult.rows.length > 0) {
        await client.end()
        return NextResponse.json(
          { error: 'Bunker number already exists' },
          { status: 400 }
        )
      }
    }

    // Validate product exists if provided
    if (validatedData.productId) {
      const productResult = await client.query(
        'SELECT id FROM products WHERE id = $1',
        [validatedData.productId]
      )
      if (productResult.rows.length === 0) {
        await client.end()
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 400 }
        )
      }
    }

    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    Object.entries(validatedData).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`"${key}" = $${paramIndex}`)
        updateValues.push(value)
        paramIndex++
      }
    })

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(id)

    const updateQuery = `
      UPDATE advanced_bunker_configs 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    await client.query(updateQuery, updateValues)

    // Fetch updated bunker with product
    const bunkerQuery = `
      SELECT 
        abc.*,
        json_build_object(
          'id', p.id,
          'code', p.code,
          'name', p.name,
          'unit', p.unit
        ) as product
      FROM advanced_bunker_configs abc
      LEFT JOIN products p ON abc."productId" = p.id
      WHERE abc.id = $1
    `
    const bunkerResult = await client.query(bunkerQuery, [id])
    const updatedBunker = bunkerResult.rows[0]

    await client.end()

    return NextResponse.json(updatedBunker)
  } catch (error) {
    console.error('Error updating bunker:', error)
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update bunker' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/bunkers/[id] - Delete bunker configuration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    
    // Check if bunker exists and is in use
    const checkQuery = `
      SELECT 
        abc.id,
        (SELECT COUNT(*) FROM dosage_recipe_items WHERE "bunkerConfigId" = abc.id) as "recipeItemCount",
        (SELECT COUNT(*) FROM dosage_execution_items WHERE "bunkerConfigId" = abc.id) as "executionItemCount"
      FROM advanced_bunker_configs abc
      WHERE abc.id = $1
    `
    const checkResult = await client.query(checkQuery, [id])

    if (checkResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { error: 'Bunker not found' },
        { status: 404 }
      )
    }

    const recipeItemCount = parseInt(checkResult.rows[0].recipeItemCount)
    const executionItemCount = parseInt(checkResult.rows[0].executionItemCount)

    if (recipeItemCount > 0 || executionItemCount > 0) {
      await client.end()
      return NextResponse.json(
        { 
          error: 'Cannot delete bunker that is referenced in recipes or executions',
          details: {
            recipeItems: recipeItemCount,
            executionItems: executionItemCount
          }
        },
        { status: 409 }
      )
    }

    await client.query('DELETE FROM advanced_bunker_configs WHERE id = $1', [id])
    await client.end()

    return NextResponse.json(
      { message: 'Bunker deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting bunker:', error)
    await client.end()
    return NextResponse.json(
      { error: 'Failed to delete bunker' },
      { status: 500 }
    )
  }
}