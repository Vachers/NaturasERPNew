import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getDbClient } from '@/lib/db-direct'

const createBatchSchema = z.object({
  productionId: z.string().min(1),
  rowNumber: z.number().int().positive(),
  date: z.string().datetime(),
  bunker1Amount: z.number().min(0).optional(),
  bunker2Amount: z.number().min(0).optional(),
  bunker3Amount: z.number().min(0).optional(),
  bunker4Amount: z.number().min(0).optional(),
})

const bulkUpdateSchema = z.object({
  batches: z.array(z.object({
    id: z.string(),
    date: z.string().datetime().optional(),
    bunker1Amount: z.number().min(0).optional(),
    bunker2Amount: z.number().min(0).optional(),
    bunker3Amount: z.number().min(0).optional(),
    bunker4Amount: z.number().min(0).optional(),
  }))
})

async function calculateBatchValues(client: any, b1: number, b2: number, b3: number, b4: number, productionId: string) {
  const total = b1 + b2 + b3 + b4
  if (total === 0) return { bunker1Percentage: 0, bunker2Percentage: 0, bunker3Percentage: 0, bunker4Percentage: 0, bunker1Sigma: 0, bunker2Sigma: 0, bunker3Sigma: 0, bunker4Sigma: 0, totalAmount: 0, totalProtein: 0 }

  const p1 = (b1/total)*100, p2 = (b2/total)*100, p3 = (b3/total)*100, p4 = (b4/total)*100
  const amounts = [b1, b2, b3, b4]
  const mean = total / 4
  const variance = amounts.reduce((acc, a) => acc + Math.pow(a - mean, 2), 0) / 4
  const sd = Math.sqrt(variance)
  const s1 = b1 > 0 && sd > 0 ? (b1-mean)/sd : 0
  const s2 = b2 > 0 && sd > 0 ? (b2-mean)/sd : 0
  const s3 = b3 > 0 && sd > 0 ? (b3-mean)/sd : 0
  const s4 = b4 > 0 && sd > 0 ? (b4-mean)/sd : 0

  const bdRes = await client.query('SELECT * FROM bunker_analysis_data WHERE "productionId"=$1', [productionId])
  let totalProtein = 0
  if (bdRes.rows.length > 0) {
    const bd1 = bdRes.rows.find((b: any) => b.bunkerNumber === 1)
    const bd2 = bdRes.rows.find((b: any) => b.bunkerNumber === 2)
    const bd3 = bdRes.rows.find((b: any) => b.bunkerNumber === 3)
    const bd4 = bdRes.rows.find((b: any) => b.bunkerNumber === 4)
    totalProtein = (b1*(bd1?.protein||0) + b2*(bd2?.protein||0) + b3*(bd3?.protein||0) + b4*(bd4?.protein||0)) / total
  }

  const r = (v: number) => Math.round(v * 100) / 100
  return { bunker1Percentage: r(p1), bunker2Percentage: r(p2), bunker3Percentage: r(p3), bunker4Percentage: r(p4), bunker1Sigma: r(s1), bunker2Sigma: r(s2), bunker3Sigma: r(s3), bunker4Sigma: r(s4), totalAmount: r(total), totalProtein: r(totalProtein) }
}

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const productionId = searchParams.get('productionId')
    if (!productionId) { await client.end(); return NextResponse.json({ success: false, error: 'Production ID gerekli' }, { status: 400 }) }

    const res = await client.query('SELECT * FROM automation_batches WHERE "productionId"=$1 ORDER BY "rowNumber" ASC', [productionId])
    await client.end()
    return NextResponse.json({ success: true, data: res.rows })
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Batch verileri alınamadı' }, { status: 500 }) }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const d = createBatchSchema.parse(body)

    const prodRes = await client.query('SELECT id FROM automation_productions WHERE id=$1', [d.productionId])
    if (prodRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Otomasyon üretimi bulunamadı' }, { status: 404 }) }

    const existRes = await client.query('SELECT id FROM automation_batches WHERE "productionId"=$1 AND "rowNumber"=$2', [d.productionId, d.rowNumber])
    if (existRes.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu satır numarası zaten mevcut' }, { status: 400 }) }

    const calc = await calculateBatchValues(client, d.bunker1Amount||0, d.bunker2Amount||0, d.bunker3Amount||0, d.bunker4Amount||0, d.productionId)

    const res = await client.query(
      'INSERT INTO automation_batches (id,"productionId","rowNumber",date,"bunker1Amount","bunker2Amount","bunker3Amount","bunker4Amount","bunker1Percentage","bunker2Percentage","bunker3Percentage","bunker4Percentage","bunker1Sigma","bunker2Sigma","bunker3Sigma","bunker4Sigma","totalAmount","totalProtein","createdAt","updatedAt") VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,NOW(),NOW()) RETURNING *',
      [d.productionId, d.rowNumber, new Date(d.date), d.bunker1Amount||0, d.bunker2Amount||0, d.bunker3Amount||0, d.bunker4Amount||0,
       calc.bunker1Percentage, calc.bunker2Percentage, calc.bunker3Percentage, calc.bunker4Percentage,
       calc.bunker1Sigma, calc.bunker2Sigma, calc.bunker3Sigma, calc.bunker4Sigma, calc.totalAmount, calc.totalProtein]
    )

    await client.end()
    return NextResponse.json({ success: true, data: res.rows[0], message: 'Batch verisi başarıyla oluşturuldu' })
  } catch (error) {
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri', details: error.issues }, { status: 400 })
    console.error('Error:', error)
    return NextResponse.json({ success: false, error: 'Batch verisi oluşturulamadı' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const validatedData = bulkUpdateSchema.parse(body)
    const updatedBatches: any[] = []

    for (const bd of validatedData.batches) {
      const existRes = await client.query('SELECT *, (SELECT id FROM automation_productions WHERE id="productionId") as prod_id FROM automation_batches WHERE id=$1', [bd.id])
      if (existRes.rows.length === 0) continue
      const existing = existRes.rows[0]

      const b1 = bd.bunker1Amount ?? existing.bunker1Amount ?? 0
      const b2 = bd.bunker2Amount ?? existing.bunker2Amount ?? 0
      const b3 = bd.bunker3Amount ?? existing.bunker3Amount ?? 0
      const b4 = bd.bunker4Amount ?? existing.bunker4Amount ?? 0

      const calc = await calculateBatchValues(client, b1, b2, b3, b4, existing.productionId)

      const sets: string[] = ['"updatedAt"=NOW()']; const vals: any[] = []; let idx = 1
      if (bd.date) { sets.push('date=$' + idx); vals.push(new Date(bd.date)); idx++ }
      if (bd.bunker1Amount !== undefined) { sets.push('"bunker1Amount"=$' + idx); vals.push(bd.bunker1Amount); idx++ }
      if (bd.bunker2Amount !== undefined) { sets.push('"bunker2Amount"=$' + idx); vals.push(bd.bunker2Amount); idx++ }
      if (bd.bunker3Amount !== undefined) { sets.push('"bunker3Amount"=$' + idx); vals.push(bd.bunker3Amount); idx++ }
      if (bd.bunker4Amount !== undefined) { sets.push('"bunker4Amount"=$' + idx); vals.push(bd.bunker4Amount); idx++ }

      // Add calculated fields
      for (const [k, v] of Object.entries(calc)) { sets.push('"' + k + '"=$' + idx); vals.push(v); idx++ }

      vals.push(bd.id)
      const res = await client.query('UPDATE automation_batches SET ' + sets.join(',') + ' WHERE id=$' + idx + ' RETURNING *', vals)
      if (res.rows.length > 0) updatedBatches.push(res.rows[0])
    }

    await client.end()
    return NextResponse.json({ success: true, data: updatedBatches, message: updatedBatches.length + ' batch başarıyla güncellendi' })
  } catch (error) {
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri', details: error.issues }, { status: 400 })
    console.error('Error:', error)
    return NextResponse.json({ success: false, error: 'Batch verileri güncellenemedi' }, { status: 500 })
  }
}

// DELETE - Batch sil (tek veya productionId ile toplu)
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const productionId = searchParams.get('productionId')

    if (id) {
      await client.query('DELETE FROM automation_batches WHERE id=$1', [id])
      await client.end()
      return NextResponse.json({ success: true, message: 'Batch silindi' })
    }

    if (productionId) {
      const res = await client.query('DELETE FROM automation_batches WHERE "productionId"=$1', [productionId])
      await client.end()
      return NextResponse.json({ success: true, message: res.rowCount + ' batch silindi' })
    }

    await client.end()
    return NextResponse.json({ success: false, error: 'id veya productionId gerekli' }, { status: 400 })
  } catch (error) {
    await client.end()
    console.error('Error deleting batch:', error)
    return NextResponse.json({ success: false, error: 'Batch silinemedi' }, { status: 500 })
  }
}


// DELETE - Batch sil (tek veya productionId ile toplu)
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const productionId = searchParams.get('productionId')

    if (id) {
      await client.query('DELETE FROM automation_batches WHERE id=$1', [id])
      await client.end()
      return NextResponse.json({ success: true, message: 'Batch silindi' })
    }

    if (productionId) {
      const res = await client.query('DELETE FROM automation_batches WHERE "productionId"=$1', [productionId])
      await client.end()
      return NextResponse.json({ success: true, message: res.rowCount + ' batch silindi' })
    }

    await client.end()
    return NextResponse.json({ success: false, error: 'id veya productionId gerekli' }, { status: 400 })
  } catch (error) {
    await client.end()
    console.error('Error deleting batch:', error)
    return NextResponse.json({ success: false, error: 'Batch silinemedi' }, { status: 500 })
  }
}



// DELETE - Batch sil (tek veya productionId ile toplu)
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const productionId = searchParams.get('productionId')

    if (id) {
      await client.query('DELETE FROM automation_batches WHERE id=$1', [id])
      await client.end()
      return NextResponse.json({ success: true, message: 'Batch silindi' })
    }

    if (productionId) {
      const res = await client.query('DELETE FROM automation_batches WHERE "productionId"=$1', [productionId])
      await client.end()
      return NextResponse.json({ success: true, message: res.rowCount + ' batch silindi' })
    }

    await client.end()
    return NextResponse.json({ success: false, error: 'id veya productionId gerekli' }, { status: 400 })
  } catch (error) {
    await client.end()
    console.error('Error deleting batch:', error)
    return NextResponse.json({ success: false, error: 'Batch silinemedi' }, { status: 500 })
  }
}
