import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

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
  try {
    const { id } = await params

    const production = await prisma.automationProduction.findUnique({
      where: { id },
      include: {
        bunker1Product: {
          select: { 
            id: true, 
            code: true, 
            name: true, 
            unit: true,
            stocks: {
              select: {
                quantity: true,
                warehouse: {
                  select: { name: true }
                }
              }
            }
          }
        },
        bunker2Product: {
          select: { 
            id: true, 
            code: true, 
            name: true, 
            unit: true,
            stocks: {
              select: {
                quantity: true,
                warehouse: {
                  select: { name: true }
                }
              }
            }
          }
        },
        bunker3Product: {
          select: { 
            id: true, 
            code: true, 
            name: true, 
            unit: true,
            stocks: {
              select: {
                quantity: true,
                warehouse: {
                  select: { name: true }
                }
              }
            }
          }
        },
        bunker4Product: {
          select: { 
            id: true, 
            code: true, 
            name: true, 
            unit: true,
            stocks: {
              select: {
                quantity: true,
                warehouse: {
                  select: { name: true }
                }
              }
            }
          }
        },
        batches: {
          select: {
            id: true,
            rowNumber: true,
            date: true,
            bunker1Amount: true,
            bunker2Amount: true,
            bunker3Amount: true,
            bunker4Amount: true,
            bunker1Percentage: true,
            bunker2Percentage: true,
            bunker3Percentage: true,
            bunker4Percentage: true,
            bunker1Sigma: true,
            bunker2Sigma: true,
            bunker3Sigma: true,
            bunker4Sigma: true,
            totalAmount: true,
            totalProtein: true,
            createdAt: true,
            updatedAt: true
          },
          orderBy: { rowNumber: 'asc' }
        },
        bunkerData: {
          select: {
            id: true,
            bunkerNumber: true,
            protein: true,
            fat: true,
            ash: true,
            moisture: true,
            digestibility: true,
            ffa: true,
            peroxide: true,
            tvbn: true,
            createdAt: true,
            updatedAt: true
          },
          orderBy: { bunkerNumber: 'asc' }
        },
        _count: {
          select: { 
            batches: true,
            bunkerData: true 
          }
        }
      }
    })

    if (!production) {
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: production
    })

  } catch (error) {
    console.error('Error fetching automation production:', error)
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
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = updateProductionSchema.parse(body)

    // Check if production exists
    const existingProduction = await prisma.automationProduction.findUnique({
      where: { id }
    })

    if (!existingProduction) {
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    // Update production
    const production = await prisma.automationProduction.update({
      where: { id },
      data: {
        ...(validatedData.batchNumber && { batchNumber: validatedData.batchNumber }),
        ...(validatedData.date && { date: new Date(validatedData.date) }),
        ...(validatedData.bunker1ProductId !== undefined && { bunker1ProductId: validatedData.bunker1ProductId }),
        ...(validatedData.bunker2ProductId !== undefined && { bunker2ProductId: validatedData.bunker2ProductId }),
        ...(validatedData.bunker3ProductId !== undefined && { bunker3ProductId: validatedData.bunker3ProductId }),
        ...(validatedData.bunker4ProductId !== undefined && { bunker4ProductId: validatedData.bunker4ProductId }),
        ...(validatedData.notes !== undefined && { notes: validatedData.notes }),
        ...(validatedData.status && { status: validatedData.status }),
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
        },
        _count: {
          select: { batches: true }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: production,
      message: 'Otomasyon üretimi başarıyla güncellendi'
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
  try {
    const { id } = await params

    // Check if production exists
    const existingProduction = await prisma.automationProduction.findUnique({
      where: { id },
      include: {
        _count: {
          select: { batches: true }
        }
      }
    })

    if (!existingProduction) {
      return NextResponse.json(
        { success: false, error: 'Otomasyon üretimi bulunamadı' },
        { status: 404 }
      )
    }

    // Check if production has batches
    if (existingProduction._count.batches > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Bu üretimin batch verileri bulunuyor. Önce batch verilerini silmeniz gerekiyor.' 
        },
        { status: 400 }
      )
    }

    // Delete production (cascade will handle related records)
    await prisma.automationProduction.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Otomasyon üretimi başarıyla silindi'
    })

  } catch (error) {
    console.error('Error deleting automation production:', error)
    return NextResponse.json(
      { success: false, error: 'Otomasyon üretimi silinemedi' },
      { status: 500 }
    )
  }
}