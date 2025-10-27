import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

// Create/Update bunker analysis schema
const bunkerAnalysisSchema = z.object({
  productionId: z.string().min(1, 'Production ID gerekli'),
  bunkerData: z.array(
    z.object({
      bunkerNumber: z.number().int().min(1).max(4, 'Bunker numarası 1-4 arasında olmalı'),
      protein: z.number().min(0).max(100, 'Protein % 0-100 arasında olmalı').optional(),
      fat: z.number().min(0).max(100, 'Yağ % 0-100 arasında olmalı').optional(),
      ash: z.number().min(0).max(100, 'Kül % 0-100 arasında olmalı').optional(),
      moisture: z.number().min(0).max(100, 'Nem % 0-100 arasında olmalı').optional(),
      digestibility: z.number().min(0).max(100, 'Sindirilebilirlik % 0-100 arasında olmalı').optional(),
      ffa: z.number().min(0, 'FFA negatif olamaz').optional(),
      peroxide: z.number().min(0, 'Peroksit negatif olamaz').optional(),
      tvbn: z.number().min(0, 'TVBN negatif olamaz').optional(),
    })
  ),
  createdBy: z.string().optional()
})

// GET - Production'a ait bunker analiz verilerini getir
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

    // Production var mı kontrol et
    const production = await prisma.automationProduction.findUnique({
      where: { id: productionId }
    })

    if (!production) {
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    // Bunker analiz verilerini getir
    const bunkerAnalysis = await prisma.bunkerAnalysisData.findMany({
      where: { productionId },
      orderBy: { bunkerNumber: 'asc' }
    })

    // Eğer veri yoksa, 4 bunker için boş veri oluştur
    if (bunkerAnalysis.length === 0) {
      const emptyData = Array.from({ length: 4 }, (_, index) => ({
        id: null,
        productionId,
        bunkerNumber: index + 1,
        protein: 0,
        fat: 0,
        ash: 0,
        moisture: 0,
        digestibility: 0,
        ffa: 0,
        peroxide: 0,
        tvbn: 0,
        createdAt: null,
        updatedAt: null,
        createdBy: null
      }))

      return NextResponse.json({
        success: true,
        data: emptyData
      })
    }

    // Eksik bunker verilerini tamamla
    const completeData = Array.from({ length: 4 }, (_, index) => {
      const bunkerNumber = index + 1
      const existingData = bunkerAnalysis.find(b => b.bunkerNumber === bunkerNumber)
      
      return existingData || {
        id: null,
        productionId,
        bunkerNumber,
        protein: 0,
        fat: 0,
        ash: 0,
        moisture: 0,
        digestibility: 0,
        ffa: 0,
        peroxide: 0,
        tvbn: 0,
        createdAt: null,
        updatedAt: null,
        createdBy: null
      }
    })

    return NextResponse.json({
      success: true,
      data: completeData
    })

  } catch (error) {
    console.error('Error fetching bunker analysis:', error)
    return NextResponse.json(
      { success: false, error: 'Bunker analiz verileri alınamadı' },
      { status: 500 }
    )
  }
}

// POST - Bunker analiz verilerini kaydet/güncelle
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = bunkerAnalysisSchema.parse(body)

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

    const savedData: any[] = []

    // Her bunker verisi için upsert işlemi yap
    for (const bunkerData of validatedData.bunkerData) {
      const savedBunkerData = await prisma.bunkerAnalysisData.upsert({
        where: {
          productionId_bunkerNumber: {
            productionId: validatedData.productionId,
            bunkerNumber: bunkerData.bunkerNumber
          }
        },
        update: {
          protein: bunkerData.protein ?? 0,
          fat: bunkerData.fat ?? 0,
          ash: bunkerData.ash ?? 0,
          moisture: bunkerData.moisture ?? 0,
          digestibility: bunkerData.digestibility ?? 0,
          ffa: bunkerData.ffa ?? 0,
          peroxide: bunkerData.peroxide ?? 0,
          tvbn: bunkerData.tvbn ?? 0,
          createdBy: validatedData.createdBy
        },
        create: {
          productionId: validatedData.productionId,
          bunkerNumber: bunkerData.bunkerNumber,
          protein: bunkerData.protein ?? 0,
          fat: bunkerData.fat ?? 0,
          ash: bunkerData.ash ?? 0,
          moisture: bunkerData.moisture ?? 0,
          digestibility: bunkerData.digestibility ?? 0,
          ffa: bunkerData.ffa ?? 0,
          peroxide: bunkerData.peroxide ?? 0,
          tvbn: bunkerData.tvbn ?? 0,
          createdBy: validatedData.createdBy
        }
      })

      savedData.push(savedBunkerData)
    }

    // Mevcut batch'lerin protein değerlerini yeniden hesapla
    await recalculateBatchProteins(validatedData.productionId)

    return NextResponse.json({
      success: true,
      data: savedData,
      message: 'Bunker analiz verileri başarıyla kaydedildi'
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

    console.error('Error saving bunker analysis:', error)
    return NextResponse.json(
      { success: false, error: 'Bunker analiz verileri kaydedilemedi' },
      { status: 500 }
    )
  }
}

// DELETE - Bunker analiz verilerini sil
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productionId = searchParams.get('productionId')
    const bunkerNumber = searchParams.get('bunkerNumber')
    
    if (!productionId) {
      return NextResponse.json(
        { success: false, error: 'Production ID gerekli' },
        { status: 400 }
      )
    }

    let whereClause: any = { productionId }
    
    if (bunkerNumber) {
      whereClause.bunkerNumber = parseInt(bunkerNumber)
    }

    // Bunker analiz verilerini sil
    await prisma.bunkerAnalysisData.deleteMany({
      where: whereClause
    })

    // Batch'lerin protein değerlerini yeniden hesapla
    await recalculateBatchProteins(productionId)

    return NextResponse.json({
      success: true,
      message: bunkerNumber 
        ? `Bunker ${bunkerNumber} analiz verileri silindi`
        : 'Tüm bunker analiz verileri silindi'
    })

  } catch (error) {
    console.error('Error deleting bunker analysis:', error)
    return NextResponse.json(
      { success: false, error: 'Bunker analiz verileri silinemedi' },
      { status: 500 }
    )
  }
}

// Batch protein değerlerini yeniden hesaplama fonksiyonu
async function recalculateBatchProteins(productionId: string) {
  try {
    // Bunker analiz verilerini al
    const bunkerData = await prisma.bunkerAnalysisData.findMany({
      where: { productionId }
    })

    // Bu production'a ait tüm batch'leri al
    const batches = await prisma.automationBatch.findMany({
      where: { productionId }
    })

    // Her batch için protein'i yeniden hesapla
    for (const batch of batches) {
      const bunker1Amount = batch.bunker1Amount ?? 0
      const bunker2Amount = batch.bunker2Amount ?? 0
      const bunker3Amount = batch.bunker3Amount ?? 0
      const bunker4Amount = batch.bunker4Amount ?? 0
      const totalAmount = bunker1Amount + bunker2Amount + bunker3Amount + bunker4Amount

      let totalProtein = 0
      if (totalAmount > 0 && bunkerData.length > 0) {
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

      // Batch'i güncelle
      await prisma.automationBatch.update({
        where: { id: batch.id },
        data: {
          totalProtein: Math.round(totalProtein * 100) / 100
        }
      })
    }
  } catch (error) {
    console.error('Error recalculating batch proteins:', error)
  }
}