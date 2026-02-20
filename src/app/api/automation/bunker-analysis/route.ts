import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getDbClient } from '@/lib/db-direct'

const bunkerAnalysisSchema = z.object({
  productionId: z.string().min(1, 'Production ID gerekli'),
  bunkerData: z.array(z.object({
    bunkerNumber: z.number().int().min(1).max(4),
    protein: z.number().min(0).max(100).optional(),
    fat: z.number().min(0).max(100).optional(),
    ash: z.number().min(0).max(100).optional(),
    moisture: z.number().min(0).max(100).optional(),
    digestibility: z.number().min(0).max(100).optional(),
    ffa: z.number().min(0).optional(),
    peroxide: z.number().min(0).optional(),
    tvbn: z.number().min(0).optional(),
  })),
  createdBy: z.string().optional()
})

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const productionId = searchParams.get('productionId')
    if (!productionId) { await client.end(); return NextResponse.json({ success: false, error: 'Production ID gerekli' }, { status: 400 }) }

    const prodRes = await client.query('SELECT id FROM automation_productions WHERE id=$1', [productionId])
    if (prodRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Otomasyon üretimi bulunamadı' }, { status: 404 }) }

    const res = await client.query('SELECT * FROM bunker_analysis_data WHERE "productionId"=$1 ORDER BY "bunkerNumber" ASC', [productionId])

    const completeData = Array.from({ length: 4 }, (_, index) => {
      const bn = index + 1
      const existing = res.rows.find((b: any) => b.bunkerNumber === bn)
      return existing || { id: null, productionId, bunkerNumber: bn, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0, createdAt: null, updatedAt: null, createdBy: null }
    })

    await client.end()
    return NextResponse.json({ success: true, data: completeData })
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Bunker analiz verileri alınamadı' }, { status: 500 }) }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json()
    const validatedData = bunkerAnalysisSchema.parse(body)

    const prodRes = await client.query('SELECT id FROM automation_productions WHERE id=$1', [validatedData.productionId])
    if (prodRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Otomasyon üretimi bulunamadı' }, { status: 404 }) }

    const savedData: any[] = []
    for (const bd of validatedData.bunkerData) {
      const existRes = await client.query('SELECT id FROM bunker_analysis_data WHERE "productionId"=$1 AND "bunkerNumber"=$2', [validatedData.productionId, bd.bunkerNumber])
      let res;
      if (existRes.rows.length > 0) {
        res = await client.query(
          'UPDATE bunker_analysis_data SET protein=$1, fat=$2, ash=$3, moisture=$4, digestibility=$5, ffa=$6, peroxide=$7, tvbn=$8, "createdBy"=$9, "updatedAt"=NOW() WHERE id=$10 RETURNING *',
          [bd.protein??0, bd.fat??0, bd.ash??0, bd.moisture??0, bd.digestibility??0, bd.ffa??0, bd.peroxide??0, bd.tvbn??0, validatedData.createdBy||null, existRes.rows[0].id]
        )
      } else {
        res = await client.query(
          'INSERT INTO bunker_analysis_data (id,"productionId","bunkerNumber",protein,fat,ash,moisture,digestibility,ffa,peroxide,tvbn,"createdBy","createdAt","updatedAt") VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NOW()) RETURNING *',
          [validatedData.productionId, bd.bunkerNumber, bd.protein??0, bd.fat??0, bd.ash??0, bd.moisture??0, bd.digestibility??0, bd.ffa??0, bd.peroxide??0, bd.tvbn??0, validatedData.createdBy||null]
        )
      }
      savedData.push(res.rows[0])
    }

    await recalculateBatchProteins(client, validatedData.productionId)
    await client.end()
    return NextResponse.json({ success: true, data: savedData, message: 'Bunker analiz verileri başarıyla kaydedildi' })
  } catch (error) {
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri', details: error.issues }, { status: 400 })
    console.error('Error:', error)
    return NextResponse.json({ success: false, error: 'Bunker analiz verileri kaydedilemedi' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url)
    const productionId = searchParams.get('productionId')
    const bunkerNumber = searchParams.get('bunkerNumber')
    if (!productionId) { await client.end(); return NextResponse.json({ success: false, error: 'Production ID gerekli' }, { status: 400 }) }

    if (bunkerNumber) {
      await client.query('DELETE FROM bunker_analysis_data WHERE "productionId"=$1 AND "bunkerNumber"=$2', [productionId, parseInt(bunkerNumber)])
    } else {
      await client.query('DELETE FROM bunker_analysis_data WHERE "productionId"=$1', [productionId])
    }

    await recalculateBatchProteins(client, productionId)
    await client.end()
    return NextResponse.json({ success: true, message: bunkerNumber ? 'Bunker ' + bunkerNumber + ' analiz verileri silindi' : 'Tüm bunker analiz verileri silindi' })
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Bunker analiz verileri silinemedi' }, { status: 500 }) }
}

async function recalculateBatchProteins(client: any, productionId: string) {
  try {
    const bunkerData = (await client.query('SELECT * FROM bunker_analysis_data WHERE "productionId"=$1', [productionId])).rows
    const batches = (await client.query('SELECT * FROM automation_batches WHERE "productionId"=$1', [productionId])).rows

    for (const batch of batches) {
      const b1 = batch.bunker1Amount ?? 0, b2 = batch.bunker2Amount ?? 0, b3 = batch.bunker3Amount ?? 0, b4 = batch.bunker4Amount ?? 0
      const total = b1 + b2 + b3 + b4
      let totalProtein = 0
      if (total > 0 && bunkerData.length > 0) {
        const bd1 = bunkerData.find((b: any) => b.bunkerNumber === 1)
        const bd2 = bunkerData.find((b: any) => b.bunkerNumber === 2)
        const bd3 = bunkerData.find((b: any) => b.bunkerNumber === 3)
        const bd4 = bunkerData.find((b: any) => b.bunkerNumber === 4)
        totalProtein = (b1*(bd1?.protein||0) + b2*(bd2?.protein||0) + b3*(bd3?.protein||0) + b4*(bd4?.protein||0)) / total
      }
      await client.query('UPDATE automation_batches SET "totalProtein"=$1 WHERE id=$2', [Math.round(totalProtein*100)/100, batch.id])
    }
  } catch (error) { console.error('Error recalculating batch proteins:', error) }
}
