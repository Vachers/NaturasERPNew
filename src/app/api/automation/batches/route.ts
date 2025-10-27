import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

// Create batch schema
const createBatchSchema = z.object({
  productionId: z.string().min(1, 'Production ID gerekli'),
  rowNumber: z.number().int().positive('Satır numarası pozitif olmalı'),
  date: z.string().datetime('Geçerli tarih formatı gerekli'),
  bunker1Amount: z.number().min(0, 'Miktar negatif olamaz').optional(),
  bunker2Amount: z.number().min(0, 'Miktar negatif olamaz').optional(),
  bunker3Amount: z.number().min(0, 'Miktar negatif olamaz').optional(),
  bunker4Amount: z.number().min(0, 'Miktar negatif olamaz').optional(),
})

// Update batch schema
const updateBatchSchema = z.object({
  date: z.string().datetime().optional(),
  bunker1Amount: z.number().min(0).optional(),
  bunker2Amount: z.number().min(0).optional(),
  bunker3Amount: z.number().min(0).optional(),
  bunker4Amount: z.number().min(0).optional(),
})

// Bulk update schema for multiple batches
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

// Hesaplama fonksiyonu
async function calculateBatchValues(
  bunker1Amount: number = 0,
  bunker2Amount: number = 0,
  bunker3Amount: number = 0,
  bunker4Amount: number = 0,
  productionId: string
) {
  const totalAmount = bunker1Amount + bunker2Amount + bunker3Amount + bunker4Amount

  if (totalAmount === 0) {
    return {
      bunker1Percentage: 0,
      bunker2Percentage: 0,
      bunker3Percentage: 0,
      bunker4Percentage: 0,
      bunker1Sigma: 0,
      bunker2Sigma: 0,
      bunker3Sigma: 0,
      bunker4Sigma: 0,
      totalAmount: 0,
      totalProtein: 0,
    }
  }

  // Yüzde hesaplamaları
  const bunker1Percentage = (bunker1Amount / totalAmount) * 100
  const bunker2Percentage = (bunker2Amount / totalAmount) * 100
  const bunker3Percentage = (bunker3Amount / totalAmount) * 100
  const bunker4Percentage = (bunker4Amount / totalAmount) * 100

  // Sigma hesaplamaları (standart sapma - şimdilik basit formül)
  const amounts = [bunker1Amount, bunker2Amount, bunker3Amount, bunker4Amount]
  const mean = totalAmount / 4
  const variance = amounts.reduce((acc, amount) => acc + Math.pow(amount - mean, 2), 0) / 4
  const standardDeviation = Math.sqrt(variance)
  
  const bunker1Sigma = bunker1Amount > 0 ? (bunker1Amount - mean) / standardDeviation : 0
  const bunker2Sigma = bunker2Amount > 0 ? (bunker2Amount - mean) / standardDeviation : 0
  const bunker3Sigma = bunker3Amount > 0 ? (bunker3Amount - mean) / standardDeviation : 0
  const bunker4Sigma = bunker4Amount > 0 ? (bunker4Amount - mean) / standardDeviation : 0

  // Protein hesapla - bunker analiz verilerini kullan
  const bunkerData = await prisma.bunkerAnalysisData.findMany({
    where: { productionId }
  })

  let totalProtein = 0
  if (bunkerData.length > 0) {
    const bunker1Data = bunkerData.find(b => b.bunkerNumber === 1)
    const bunker2Data = bunkerData.find(b => b.bunkerNumber === 2)
    const bunker3Data = bunkerData.find(b => b.bunkerNumber === 3)
    const bunker4Data = bunkerData.find(b => b.bunkerNumber === 4)

    const weightedProtein = 
      (bunker1Amount * (bunker1Data?.protein || 0)) +
      (bunker2Amount * (bunker2Data?.protein || 0)) +
      (bunker3Amount * (bunker3Data?.protein || 0)) +
      (bunker4Amount * (bunker4Data?.protein || 0))

    totalProtein = weightedProtein / totalAmount
  }

  return {
    bunker1Percentage: Math.round(bunker1Percentage * 100) / 100,
    bunker2Percentage: Math.round(bunker2Percentage * 100) / 100,
    bunker3Percentage: Math.round(bunker3Percentage * 100) / 100,
    bunker4Percentage: Math.round(bunker4Percentage * 100) / 100,
    bunker1Sigma: Math.round(bunker1Sigma * 100) / 100,
    bunker2Sigma: Math.round(bunker2Sigma * 100) / 100,
    bunker3Sigma: Math.round(bunker3Sigma * 100) / 100,
    bunker4Sigma: Math.round(bunker4Sigma * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    totalProtein: Math.round(totalProtein * 100) / 100,
  }
}

// GET - Production'a ait batch'leri getir
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productionId = searchParams.get('productionId')
    
    if (!productionId) {
      return NextResponse.json(
        { success: false, error: 'Production ID gerekli' },
        { status: 400 }
      )
    }

    const batches = await prisma.automationBatch.findMany({
      where: { productionId },
      orderBy: { rowNumber: 'asc' }
    })

    return NextResponse.json({
      success: true,
      data: batches
    })

  } catch (error) {
    console.error('Error fetching batches:', error)
    return NextResponse.json(
      { success: false, error: 'Batch verileri alınamadı' },
      { status: 500 }
    )
  }
}

// POST - Yeni batch oluştur
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createBatchSchema.parse(body)

    // Production var mı kontrol et
    const production = await prisma.automationProduction.findUnique({
      where: { id: validatedData.productionId }
    })

    if (!production) {
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    // Row number unique mı kontrol et
    const existingBatch = await prisma.automationBatch.findUnique({
      where: {
        productionId_rowNumber: {
          productionId: validatedData.productionId,
          rowNumber: validatedData.rowNumber
        }
      }
    })

    if (existingBatch) {
      return NextResponse.json(
        { success: false, error: 'Bu satır numarası zaten mevcut' },
        { status: 400 }
      )
    }

    // Hesaplamaları yap
    const calculations = await calculateBatchValues(
      validatedData.bunker1Amount,
      validatedData.bunker2Amount,
      validatedData.bunker3Amount,
      validatedData.bunker4Amount,
      validatedData.productionId
    )

    // Batch'i oluştur
    const batch = await prisma.automationBatch.create({
      data: {
        productionId: validatedData.productionId,
        rowNumber: validatedData.rowNumber,
        date: new Date(validatedData.date),
        bunker1Amount: validatedData.bunker1Amount || 0,
        bunker2Amount: validatedData.bunker2Amount || 0,
        bunker3Amount: validatedData.bunker3Amount || 0,
        bunker4Amount: validatedData.bunker4Amount || 0,
        ...calculations
      }
    })

    return NextResponse.json({
      success: true,
      data: batch,
      message: 'Batch verisi başarıyla oluşturuldu'
    })

  } catch (error) {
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

    console.error('Error creating batch:', error)
    return NextResponse.json(
      { success: false, error: 'Batch verisi oluşturulamadı' },
      { status: 500 }
    )
  }
}

// PUT - Toplu güncelleme (bulk update)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = bulkUpdateSchema.parse(body)

    const updatedBatches: any[] = []

    for (const batchData of validatedData.batches) {
      // Mevcut batch'i bul
      const existingBatch = await prisma.automationBatch.findUnique({
        where: { id: batchData.id },
        include: {
          production: { select: { id: true } }
        }
      })

      if (!existingBatch) {
        continue // Skip non-existing batches
      }

      // Yeni değerler veya mevcut değerleri kullan
      const bunker1Amount = batchData.bunker1Amount ?? existingBatch.bunker1Amount ?? 0
      const bunker2Amount = batchData.bunker2Amount ?? existingBatch.bunker2Amount ?? 0
      const bunker3Amount = batchData.bunker3Amount ?? existingBatch.bunker3Amount ?? 0
      const bunker4Amount = batchData.bunker4Amount ?? existingBatch.bunker4Amount ?? 0

      // Hesaplamaları yap
      const calculations = await calculateBatchValues(
        bunker1Amount,
        bunker2Amount,
        bunker3Amount,
        bunker4Amount,
        existingBatch.production.id
      )

      // Batch'i güncelle
      const updatedBatch = await prisma.automationBatch.update({
        where: { id: batchData.id },
        data: {
          ...(batchData.date && { date: new Date(batchData.date) }),
          ...(batchData.bunker1Amount !== undefined && { bunker1Amount: batchData.bunker1Amount }),
          ...(batchData.bunker2Amount !== undefined && { bunker2Amount: batchData.bunker2Amount }),
          ...(batchData.bunker3Amount !== undefined && { bunker3Amount: batchData.bunker3Amount }),
          ...(batchData.bunker4Amount !== undefined && { bunker4Amount: batchData.bunker4Amount }),
          ...calculations
        }
      })

      updatedBatches.push(updatedBatch)
    }

    return NextResponse.json({
      success: true,
      data: updatedBatches,
      message: `${updatedBatches.length} batch başarıyla güncellendi`
    })

  } catch (error) {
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

    console.error('Error bulk updating batches:', error)
    return NextResponse.json(
      { success: false, error: 'Batch verileri güncellenemedi' },
      { status: 500 }
    )
  }
}