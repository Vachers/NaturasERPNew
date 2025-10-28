import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateQualityCheckSchema = z.object({
  result: z.number().optional(),
  resultText: z.string().optional(),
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
  { params }: { params: { id: string } }
) {
  try {
    const qualityCheck = await prisma.dosageQualityCheck.findUnique({
      where: { id: params.id },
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
            details: {
              select: {
                id: true,
                bunkerNumber: true,
                targetPercentage: true,
                actualPercentage: true,
                status: true,
                bunkerConfig: {
                  select: {
                    id: true,
                    name: true,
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
              orderBy: { bunkerNumber: 'asc' }
            }
          }
        },
        laboratoryResult: {
          select: {
            id: true,
            sampleCode: true,
            proteinResult: true,
            fatResult: true,
            moistureResult: true,
            ashResult: true,
            status: true,
            testDate: true,
            testMethod: true,
            technician: true,
            notes: true,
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

    if (qualityCheck.result !== null && qualityCheck.expectedValue !== null) {
      const deviation = Math.abs(qualityCheck.result - qualityCheck.expectedValue)
      const tolerance = qualityCheck.tolerance || 0
      
      qualityMetrics.targetDeviation = deviation
      qualityMetrics.complianceStatus = deviation <= tolerance ? 'COMPLIANT' : 'NON_COMPLIANT'
      
      // Quality grading
      if (deviation <= tolerance * 0.5) {
        qualityMetrics.qualityGrade = 'EXCELLENT'
      } else if (deviation <= tolerance) {
        qualityMetrics.qualityGrade = 'GOOD'
      } else if (deviation <= tolerance * 1.5) {
        qualityMetrics.qualityGrade = 'FAIR'
        qualityMetrics.riskLevel = 'MEDIUM'
      } else {
        qualityMetrics.qualityGrade = 'POOR'
        qualityMetrics.riskLevel = 'HIGH'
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
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = UpdateQualityCheckSchema.parse(body)

    // Check if quality check exists
    const existingCheck = await prisma.dosageQualityCheck.findUnique({
      where: { id: params.id },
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

    // Auto-calculate score and deviation if result is provided
    let calculatedScore = validatedData.score
    let calculatedDeviation = validatedData.deviationFromTarget

    if (validatedData.result !== undefined && existingCheck.expectedValue !== null) {
      calculatedDeviation = Math.abs(validatedData.result - existingCheck.expectedValue)
      
      if (existingCheck.tolerance !== null && existingCheck.tolerance > 0) {
        const deviationRatio = calculatedDeviation / existingCheck.tolerance
        calculatedScore = Math.max(0, Math.round((1 - deviationRatio) * 100))
      }
    }

    // Auto-set completion time if status is being set to COMPLETED
    let completedAt = validatedData.completedAt ? new Date(validatedData.completedAt) : undefined
    if (validatedData.status === 'COMPLETED' && existingCheck.status !== 'COMPLETED' && !completedAt) {
      completedAt = new Date()
    }

    const updatedCheck = await prisma.dosageQualityCheck.update({
      where: { id: params.id },
      data: {
        ...validatedData,
        score: calculatedScore,
        deviationFromTarget: calculatedDeviation,
        completedAt,
        updatedAt: new Date(),
      },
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
        },
        laboratoryResult: {
          select: {
            id: true,
            sampleCode: true,
            proteinResult: true,
            fatResult: true,
            moistureResult: true,
            ashResult: true,
            status: true,
          }
        }
      }
    })

    return NextResponse.json(updatedCheck)
  } catch (error) {
    console.error('Error updating quality check:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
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
  { params }: { params: { id: string } }
) {
  try {
    // Check if quality check exists
    const existingCheck = await prisma.dosageQualityCheck.findUnique({
      where: { id: params.id },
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
    await prisma.dosageQualityCheck.delete({
      where: { id: params.id }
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