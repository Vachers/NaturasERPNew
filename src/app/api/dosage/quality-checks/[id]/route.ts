import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateQualityCheckSchema = z.object({
  result: z.enum(['PASS', 'WARNING', 'FAIL']).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  score: z.number().min(0).max(100).optional(),
  deviationFromTarget: z.number().optional(),
  laboratoryResultId: z.string().optional(),
  completedAt: z.string().datetime().optional(),
  reviewedBy: z.string().optional(),
  reviewNotes: z.string().optional(),
  correctiveAction: z.string().optional(),
  notes: z.string().optional(),
  checkLocation: z.string().optional(),
  samplingMethod: z.string().optional(),
  operatorName: z.string().optional(),
})

// GET /api/dosage/quality-checks/[id] - Get specific quality check
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const qualityCheck = await prisma.qualityControlCheck.findUnique({
      where: { id },
      include: {
        execution: {
          include: {
            recipe: {
              select: {
                id: true,
                code: true,
                name: true,
                version: true,
                category: true,
                targetProduct: true,
                targetProtein: true,
                targetFat: true,
                targetMoisture: true,
                targetAsh: true,
              }
            },
            items: {
              select: {
                id: true,
                actualPercentage: true,
                status: true,
                bunkerConfig: {
                  select: {
                    id: true,
                    name: true,
                    bunkerNumber: true,
                    product: {
                      select: {
                        id: true,
                        code: true,
                        name: true,
                      }
                    }
                  }
                }
              },
              orderBy: { bunkerConfig: { bunkerNumber: 'asc' } }
            }
          }
        }
      }
    })

    if (!qualityCheck) {
      return NextResponse.json(
        { error: 'Quality check not found' },
        { status: 404 }
      )
    }

    // Calculate quality metrics
    const qualityMetrics = {
      complianceStatus: 'UNKNOWN',
      targetDeviation: 0,
      qualityGrade: 'PENDING',
      riskLevel: 'LOW'
    }

    // Calculate quality metrics based on result and score
    if (qualityCheck.result && qualityCheck.score !== null) {
      const score = qualityCheck.score || 0
      
      qualityMetrics.complianceStatus = qualityCheck.result === 'PASS' ? 'COMPLIANT' : 'NON_COMPLIANT'
      
      // Quality grading based on score
      if (score >= 90) {
        qualityMetrics.qualityGrade = 'EXCELLENT'
      } else if (score >= 75) {
        qualityMetrics.qualityGrade = 'GOOD'
      } else if (score >= 60) {
        qualityMetrics.qualityGrade = 'FAIR'
        qualityMetrics.riskLevel = 'MEDIUM'
      } else {
        qualityMetrics.qualityGrade = 'POOR'
        qualityMetrics.riskLevel = 'HIGH'
      }
      
      // Set target deviation if available
      if (qualityCheck.deviationFromTarget !== null) {
        qualityMetrics.targetDeviation = qualityCheck.deviationFromTarget
      }
    }

    return NextResponse.json({
      ...qualityCheck,
      qualityMetrics
    })
  } catch (error) {
    console.error('Error fetching quality check:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quality check' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/quality-checks/[id] - Update quality check
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateQualityCheckSchema.parse(body)

    // Check if quality check exists
    const existingCheck = await prisma.qualityControlCheck.findUnique({
      where: { id },
      include: {
        execution: {
          select: { id: true, status: true }
        }
      }
    })

    if (!existingCheck) {
      return NextResponse.json(
        { error: 'Quality check not found' },
        { status: 404 }
      )
    }

    // Auto-calculate score based on result if provided
    let calculatedScore = validatedData.score
    
    if (validatedData.result && !calculatedScore) {
      // Simple score calculation based on result
      switch (validatedData.result) {
        case 'PASS':
          calculatedScore = 100
          break
        case 'WARNING':
          calculatedScore = 75
          break
        case 'FAIL':
          calculatedScore = 25
          break
      }
    }

    // Auto-set completion time if status is being set to COMPLETED
    let completedAt = validatedData.completedAt ? new Date(validatedData.completedAt) : undefined
    if (validatedData.status === 'COMPLETED' && existingCheck.status !== 'COMPLETED' && !completedAt) {
      completedAt = new Date()
    }

    const updateData: any = {
      ...validatedData,
      updatedAt: new Date(),
    }

    if (calculatedScore !== undefined) {
      updateData.score = calculatedScore
    }

    if (completedAt) {
      updateData.completedAt = completedAt
    }

    const updatedCheck = await prisma.qualityControlCheck.update({
      where: { id },
      data: updateData,
      include: {
        execution: {
          select: {
            id: true,
            executionCode: true,
            status: true,
            recipe: {
              select: {
                id: true,
                code: true,
                name: true,
              }
            }
          }
        }
      }
    })

    return NextResponse.json(updatedCheck)
  } catch (error) {
    console.error('Error updating quality check:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update quality check' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/quality-checks/[id] - Delete quality check
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Check if quality check exists
    const existingCheck = await prisma.qualityControlCheck.findUnique({
      where: { id },
      include: {
        execution: {
          select: { status: true }
        }
      }
    })

    if (!existingCheck) {
      return NextResponse.json(
        { error: 'Quality check not found' },
        { status: 404 }
      )
    }

    // Don't allow deletion of completed quality checks for audit trail
    if (existingCheck.status === 'COMPLETED') {
      return NextResponse.json(
        { 
          error: 'Cannot delete completed quality check',
          reason: 'Audit trail preservation'
        },
        { status: 409 }
      )
    }

    // Delete quality check
    await prisma.qualityControlCheck.delete({
      where: { id }
    })

    return NextResponse.json(
      { message: 'Quality check deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting quality check:', error)
    return NextResponse.json(
      { error: 'Failed to delete quality check' },
      { status: 500 }
    )
  }
}