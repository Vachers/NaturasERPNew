import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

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
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const skip = (page - 1) * limit

    // Build filter conditions
    const where: any = {}
    
    if (status) {
      where.status = status
    }
    
    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { batchNumber: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Get productions with related data
    const productions = await prisma.automationProduction.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        bunker1Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        bunker2Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        bunker3Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        bunker4Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        batches: {
          select: { 
            id: true,
            rowNumber: true,
            date: true,
            totalAmount: true,
            totalProtein: true 
          },
          orderBy: { rowNumber: 'asc' }
        },
        bunkerData: {
          select: {
            id: true,
            bunkerNumber: true,
            protein: true,
            fat: true,
            ash: true
          }
        },
        _count: {
          select: { batches: true }
        }
      }
    })

    // Get total count for pagination
    const total = await prisma.automationProduction.count({ where })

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
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimleri alınamadı' },
      { status: 500 }
    )
  }
}

// POST - Yeni otomasyon üretimi oluştur
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createProductionSchema.parse(body)

    // Generate unique code
    const lastProduction = await prisma.automationProduction.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { code: true }
    })

    let nextNumber = 1
    if (lastProduction && lastProduction.code) {
      const match = lastProduction.code.match(/AUTO-(\d+)/)
      if (match) {
        nextNumber = parseInt(match[1]) + 1
      }
    }

    const code = `AUTO-${nextNumber.toString().padStart(3, '0')}`

    // Create production
    const production = await prisma.automationProduction.create({
      data: {
        code,
        batchNumber: validatedData.batchNumber,
        date: validatedData.date ? new Date(validatedData.date) : new Date(),
        bunker1ProductId: validatedData.bunker1ProductId,
        bunker2ProductId: validatedData.bunker2ProductId,
        bunker3ProductId: validatedData.bunker3ProductId,
        bunker4ProductId: validatedData.bunker4ProductId,
        notes: validatedData.notes,
        createdBy: validatedData.createdBy,
      },
      include: {
        bunker1Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        bunker2Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        bunker3Product: {
          select: { id: true, code: true, name: true, unit: true }
        },
        bunker4Product: {
          select: { id: true, code: true, name: true, unit: true }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: production,
      message: 'Otomasyon üretimi başarıyla oluşturuldu'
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

    console.error('Error creating automation production:', error)
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimi oluşturulamadı' },
      { status: 500 }
    )
  }
}