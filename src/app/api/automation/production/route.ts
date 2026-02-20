import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getDbClient } from '@/lib/db-direct'

// Create production schema
const createProductionSchema = z.object({
  batchNumber: z.string().min(1, 'Batch numarası gerekli'),
  date: z.string().datetime().optional(),
  bunker1ProductId: z.string().optional(),
  bunker2ProductId: z.string().optional(),
  bunker3ProductId: z.string().optional(),
  bunker4ProductId: z.string().optional(),
  notes: z.string().optional(),
  createdBy: z.string().optional(),
})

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

// GET - Tüm otomasyon üretimlerini getir
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const skip = (page - 1) * limit

    // Build filter conditions
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (status) {
      conditions.push(`ap.status = $${paramIndex}`)
      values.push(status)
      paramIndex++
    }
    
    if (search) {
      conditions.push(`(
        ap.code ILIKE $${paramIndex} OR 
        ap."batchNumber" ILIKE $${paramIndex} OR 
        ap.notes ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get productions with related data
    const query = `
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
        ) as "bunker4Product",
        (SELECT COUNT(*) FROM automation_batches WHERE "productionId" = ap.id) as "batchCount"
      FROM automation_productions ap
      LEFT JOIN products p1 ON ap."bunker1ProductId" = p1.id
      LEFT JOIN products p2 ON ap."bunker2ProductId" = p2.id
      LEFT JOIN products p3 ON ap."bunker3ProductId" = p3.id
      LEFT JOIN products p4 ON ap."bunker4ProductId" = p4.id
      ${whereClause}
      ORDER BY ap."createdAt" DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(limit, skip)

    const result = await client.query(query, values)
    const productions = result.rows

    // Get batches for each production
    if (productions.length > 0) {
      const productionIds = productions.map(p => p.id)
      const batchesQuery = `
        SELECT 
          id, "productionId", "rowNumber", date, "totalAmount", "totalProtein"
        FROM automation_batches
        WHERE "productionId" = ANY($1)
        ORDER BY "rowNumber" ASC
      `
      const batchesResult = await client.query(batchesQuery, [productionIds])
      
      const batchesByProduction = batchesResult.rows.reduce((acc, batch) => {
        if (!acc[batch.productionId]) acc[batch.productionId] = []
        acc[batch.productionId].push(batch)
        return acc
      }, {} as Record<string, any[]>)
      
      productions.forEach(production => {
        production.batches = batchesByProduction[production.id] || []
        production._count = { batches: production.batchCount || 0 }
        delete production.batchCount
      })
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as count
      FROM automation_productions ap
      ${whereClause}
    `
    const countResult = await client.query(countQuery, values.slice(0, paramIndex - 3))
    const total = parseInt(countResult.rows[0].count)

    await client.end()

    return NextResponse.json({
      success: true,
      data: productions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching automation productions:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimleri alınamadı' },
      { status: 500 }
    )
  }
}

// POST - Yeni otomasyon üretimi oluştur
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    const validatedData = createProductionSchema.parse(body)

    // Generate unique code
    const lastProductionResult = await client.query(
      `SELECT code FROM automation_productions ORDER BY "createdAt" DESC LIMIT 1`
    )

    let nextNumber = 1
    if (lastProductionResult.rows.length > 0 && lastProductionResult.rows[0].code) {
      const match = lastProductionResult.rows[0].code.match(/AUTO-(\d+)/)
      if (match) {
        nextNumber = parseInt(match[1]) + 1
      }
    }

    const code = `AUTO-${nextNumber.toString().padStart(3, '0')}`

    // Create production
    const productionResult = await client.query(
      `INSERT INTO automation_productions (
        id, code, "batchNumber", date, status, "bunker1ProductId", "bunker2ProductId",
        "bunker3ProductId", "bunker4ProductId", notes, "createdBy",
        "createdAt", "updatedAt"
      ) VALUES (gen_random_uuid(), $1, $2, $3, 'PLANNING', $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING *`,
      [
        code,
        validatedData.batchNumber,
        validatedData.date ? new Date(validatedData.date) : new Date(),
        validatedData.bunker1ProductId || null,
        validatedData.bunker2ProductId || null,
        validatedData.bunker3ProductId || null,
        validatedData.bunker4ProductId || null,
        validatedData.notes || null,
        validatedData.createdBy || null
      ]
    )

    const production = productionResult.rows[0]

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

    await client.end()

    return NextResponse.json({
      success: true,
      data: production,
      message: 'Otomasyon üretimi başarıyla oluşturuldu'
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

    console.error('Error creating automation production:', error)
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimi oluşturulamadı' },
      { status: 500 }
    )
  }
}
