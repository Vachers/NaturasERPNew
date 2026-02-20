import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getDbClient } from '@/lib/db-direct'

// Update production schema
const updateProductionSchema = z.object({
  batchNumber: z.string().optional(),
  date: z.string().datetime().optional(),
  bunker1ProductId: z.string().optional().nullable(),
  bunker2ProductId: z.string().optional().nullable(),
  bunker3ProductId: z.string().optional().nullable(),
  bunker4ProductId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
})

// GET - Belirli bir otomasyon üretimini getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params

    // Get production with related data
    const productionQuery = `
      SELECT 
        ap.*,
        json_build_object(
          'id', p1.id, 'code', p1.code, 'name', p1.name, 'unit', p1.unit
        ) as "bunker1Product",
        json_build_object(
          'id', p2.id, 'code', p2.code, 'name', p2.name, 'unit', p2.unit
        ) as "bunker2Product",
        json_build_object(
          'id', p3.id, 'code', p3.code, 'name', p3.name, 'unit', p3.unit
        ) as "bunker3Product",
        json_build_object(
          'id', p4.id, 'code', p4.code, 'name', p4.name, 'unit', p4.unit
        ) as "bunker4Product"
      FROM automation_productions ap
      LEFT JOIN products p1 ON ap."bunker1ProductId" = p1.id
      LEFT JOIN products p2 ON ap."bunker2ProductId" = p2.id
      LEFT JOIN products p3 ON ap."bunker3ProductId" = p3.id
      LEFT JOIN products p4 ON ap."bunker4ProductId" = p4.id
      WHERE ap.id = $1
    `
    const productionResult = await client.query(productionQuery, [id])

    if (productionResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    const production = productionResult.rows[0]

    // Get batches
    const batchesQuery = `
      SELECT 
        id, "rowNumber", date, "bunker1Amount", "bunker2Amount",
        "bunker3Amount", "bunker4Amount", "bunker1Percentage", "bunker2Percentage",
        "bunker3Percentage", "bunker4Percentage", "bunker1Sigma", "bunker2Sigma",
        "bunker3Sigma", "bunker4Sigma", "totalAmount", "totalProtein",
        "createdAt", "updatedAt"
      FROM automation_batches
      WHERE "productionId" = $1
      ORDER BY "rowNumber" ASC
    `
    const batchesResult = await client.query(batchesQuery, [id])
    production.batches = batchesResult.rows

    // Get bunker data
    const bunkerDataQuery = `
      SELECT 
        id, "bunkerNumber", protein, fat, ash, moisture,
        digestibility, ffa, peroxide, tvbn, "createdAt", "updatedAt"
      FROM bunker_analysis_data
      WHERE "productionId" = $1
      ORDER BY "bunkerNumber" ASC
    `
    const bunkerDataResult = await client.query(bunkerDataQuery, [id])
    production.bunkerData = bunkerDataResult.rows

    // Add counts
    production._count = {
      batches: production.batches.length,
      bunkerData: production.bunkerData.length
    }

    await client.end()

    return NextResponse.json({
      success: true,
      data: production
    })

  } catch (error) {
    console.error('Error fetching automation production:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimi alınamadı' },
      { status: 500 }
    )
  }
}

// PUT - Otomasyon üretimini güncelle
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = updateProductionSchema.parse(body)

    // Check if production exists
    const existingResult = await client.query(
      'SELECT id FROM automation_productions WHERE id = $1',
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    // Build update query
    const updateFields: string[] = []
    const updateValues: any[] = []
    let paramIndex = 1

    if (validatedData.batchNumber !== undefined) {
      updateFields.push(`"batchNumber" = $${paramIndex}`)
      updateValues.push(validatedData.batchNumber)
      paramIndex++
    }
    if (validatedData.date !== undefined) {
      updateFields.push(`date = $${paramIndex}`)
      updateValues.push(new Date(validatedData.date))
      paramIndex++
    }
    if (validatedData.bunker1ProductId !== undefined) {
      updateFields.push(`"bunker1ProductId" = $${paramIndex}`)
      updateValues.push(validatedData.bunker1ProductId)
      paramIndex++
    }
    if (validatedData.bunker2ProductId !== undefined) {
      updateFields.push(`"bunker2ProductId" = $${paramIndex}`)
      updateValues.push(validatedData.bunker2ProductId)
      paramIndex++
    }
    if (validatedData.bunker3ProductId !== undefined) {
      updateFields.push(`"bunker3ProductId" = $${paramIndex}`)
      updateValues.push(validatedData.bunker3ProductId)
      paramIndex++
    }
    if (validatedData.bunker4ProductId !== undefined) {
      updateFields.push(`"bunker4ProductId" = $${paramIndex}`)
      updateValues.push(validatedData.bunker4ProductId)
      paramIndex++
    }
    if (validatedData.notes !== undefined) {
      updateFields.push(`notes = $${paramIndex}`)
      updateValues.push(validatedData.notes)
      paramIndex++
    }
    if (validatedData.status !== undefined) {
      updateFields.push(`status = $${paramIndex}`)
      updateValues.push(validatedData.status)
      paramIndex++
    }

    updateFields.push(`"updatedAt" = NOW()`)
    updateValues.push(id)

    const updateQuery = `
      UPDATE automation_productions
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    const updateResult = await client.query(updateQuery, updateValues)
    const production = updateResult.rows[0]

    // Get related products
    const productIds = [
      production.bunker1ProductId,
      production.bunker2ProductId,
      production.bunker3ProductId,
      production.bunker4ProductId
    ].filter(Boolean)

    if (productIds.length > 0) {
      const productsResult = await client.query(
        `SELECT id, code, name, unit FROM products WHERE id = ANY($1)`,
        [productIds]
      )
      
      const productsMap = productsResult.rows.reduce((acc, p) => {
        acc[p.id] = p
        return acc
      }, {} as Record<string, any>)

      production.bunker1Product = production.bunker1ProductId ? productsMap[production.bunker1ProductId] : null
      production.bunker2Product = production.bunker2ProductId ? productsMap[production.bunker2ProductId] : null
      production.bunker3Product = production.bunker3ProductId ? productsMap[production.bunker3ProductId] : null
      production.bunker4Product = production.bunker4ProductId ? productsMap[production.bunker4ProductId] : null
    }

    // Get batch count
    const countResult = await client.query(
      'SELECT COUNT(*) as count FROM automation_batches WHERE "productionId" = $1',
      [id]
    )
    production._count = { batches: parseInt(countResult.rows[0].count) }

    await client.end()

    return NextResponse.json({
      success: true,
      data: production,
      message: 'Otomasyon üretimi başarıyla güncellendi'
    })

  } catch (error) {
    await client.end()
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Geçersiz veri', 
          details: error.issues 
        },
        { status: 400 }
      )
    }

    console.error('Error updating automation production:', error)
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimi güncellenemedi' },
      { status: 500 }
    )
  }
}

// DELETE - Otomasyon üretimini sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  
  try {
    const { id } = await params

    // Check if production exists and has batches
    const existingResult = await client.query(
      `SELECT 
        ap.id,
        (SELECT COUNT(*) FROM automation_batches WHERE "productionId" = ap.id) as "batchCount"
      FROM automation_productions ap
      WHERE ap.id = $1`,
      [id]
    )

    if (existingResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    const batchCount = parseInt(existingResult.rows[0].batchCount)

    // Delete related batches first
    if (batchCount > 0) {
      await client.query('DELETE FROM automation_batches WHERE "productionId" = $1', [id])
    }

    // Delete bunker analysis data
    await client.query('DELETE FROM bunker_analysis_data WHERE "productionId" = $1', [id])

    // Delete production (cascade will handle related records)
    await client.query('DELETE FROM automation_productions WHERE id = $1', [id])
    await client.end()

    return NextResponse.json({
      success: true,
      message: 'Otomasyon üretimi başarıyla silindi'
    })

  } catch (error) {
    console.error('Error deleting automation production:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimi silinemedi' },
      { status: 500 }
    )
  }
}
