import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { z } from 'zod'

const CreateBunkerSchema = z.object({
  bunkerNumber: z.number().min(1).max(4),
  name: z.string().min(1),
  productId: z.string().optional(),
  capacity: z.number().positive(),
  unit: z.string().default('kg'),
  isActive: z.boolean().default(true),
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

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const isActive = searchParams.get('isActive')
    const bunkerNumber = searchParams.get('bunkerNumber')
    const offset = (page - 1) * limit

    const conds: string[] = ['1=1']
    const p: any[] = []
    let i = 1
    if (isActive && isActive !== '') {
      conds.push('b."isActive" = $' + i); p.push(isActive === 'true'); i++
    }
    if (bunkerNumber) {
      conds.push('b."bunkerNumber" = $' + i); p.push(parseInt(bunkerNumber)); i++
    }
    const wh = conds.join(' AND ')

    const [dataRes, countRes] = await Promise.all([
      client.query(
        'SELECT b.*, CASE WHEN pr.id IS NOT NULL THEN json_build_object(\'id\',pr.id,\'code\',pr.code,\'name\',pr.name,\'unit\',pr.unit) ELSE NULL END as product, (SELECT COUNT(*) FROM dosage_recipe_items WHERE "bunkerConfigId"=b.id) as ri_cnt, (SELECT COUNT(*) FROM dosage_execution_items WHERE "bunkerConfigId"=b.id) as ei_cnt FROM advanced_bunker_configs b LEFT JOIN products pr ON b."productId"=pr.id WHERE ' + wh + ' ORDER BY b."bunkerNumber" ASC LIMIT $' + i + ' OFFSET $' + (i+1),
        [...p, limit, offset]
      ),
      client.query('SELECT COUNT(*) FROM advanced_bunker_configs b WHERE ' + wh, p)
    ])
    const total = parseInt(countRes.rows[0].count)
    const bunkers = dataRes.rows.map((r: any) => ({
      ...r, _count: { recipeItems: parseInt(r.ri_cnt)||0, executionItems: parseInt(r.ei_cnt)||0 }
    }))
    await client.end()
    return NextResponse.json({ data: bunkers, pagination: { page, limit, total, pages: Math.ceil(total/limit) } })
  } catch (error) {
    await client.end()
    console.error('Error fetching bunkers:', error)
    return NextResponse.json({ error: 'Failed to fetch bunkers' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const d = CreateBunkerSchema.parse(body)
    const exRes = await client.query('SELECT id FROM advanced_bunker_configs WHERE "bunkerNumber"=$1', [d.bunkerNumber])
    if (exRes.rows.length > 0) { await client.end(); return NextResponse.json({ error: 'Bunker number already exists' }, { status: 400 }) }
    if (d.productId) {
      const pR = await client.query('SELECT id FROM products WHERE id=$1', [d.productId])
      if (pR.rows.length === 0) { await client.end(); return NextResponse.json({ error: 'Product not found' }, { status: 400 }) }
    }
    const res = await client.query(
      'INSERT INTO advanced_bunker_configs (id,"bunkerNumber",name,"productId",capacity,unit,"isActive",location,dimensions,"materialType","minLevel","maxLevel","optimalLevel","fillRate","dischargeRate","temperatureRange","humidityRange","plcAddress","sensorIds","createdBy","createdAt","updatedAt") VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,\'system\',NOW(),NOW()) RETURNING *',
      [d.bunkerNumber,d.name,d.productId||null,d.capacity,d.unit,d.isActive,d.location||null,d.dimensions||null,d.materialType||null,d.minLevel||null,d.maxLevel||null,d.optimalLevel||null,d.fillRate||null,d.dischargeRate||null,d.temperatureRange||null,d.humidityRange||null,d.plcAddress||null,d.sensorIds||null]
    )
    let product = null
    if (d.productId) {
      const pR = await client.query('SELECT id,code,name,unit FROM products WHERE id=$1', [d.productId])
      if (pR.rows.length > 0) product = pR.rows[0]
    }
    await client.end()
    return NextResponse.json({ ...res.rows[0], product }, { status: 201 })
  } catch (error) {
    await client.end()
    console.error('Error creating bunker:', error)
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 })
    return NextResponse.json({ error: 'Failed to create bunker' }, { status: 500 })
  }
}