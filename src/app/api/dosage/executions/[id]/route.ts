import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateExecutionSchema = z.object({
  status: z.enum(['PLANNED', 'READY', 'EXECUTING', 'PAUSED', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  actualBatchSize: z.number().positive().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  actualDuration: z.number().optional(),
  actualProtein: z.number().optional(),
  actualFat: z.number().optional(),
  actualMoisture: z.number().optional(),
  actualAsh: z.number().optional(),
  efficiency: z.number().min(0).max(100).optional(),
  accuracy: z.number().min(0).max(100).optional(),
  qualityScore: z.number().min(0).max(100).optional(),
  wastageAmount: z.number().optional(),
  notes: z.string().optional(),
  failureReason: z.string().optional(),
  operatorName: z.string().optional(),
  shiftInfo: z.string().optional(),
})

const ExecutionDetailUpdateSchema = z.object({
  detailId: z.string(),
  actualPercentage: z.number().min(0).max(100).optional(),
  actualAmount: z.number().optional(),
  dischargeDuration: z.number().optional(),
  status: z.enum(['WAITING', 'READY', 'DISCHARGING', 'COMPLETED', 'FAILED', 'SKIPPED']).optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  notes: z.string().optional(),
})

const UpdateExecutionDetailsSchema = z.object({
  details: z.array(ExecutionDetailUpdateSchema)
})

// GET /api/dosage/executions/[id] - Get specific execution
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const execution = await prisma.dosageExecution.findUnique({
      where: { id: params.id },
      include: {
        recipe: {
          include: {
            items: {
              include: {
                bunkerConfig: {
                  select: {
                    id: true,
                    bunkerNumber: true,
                    name: true,
                    capacity: true,
                    currentLevel: true,
                    unit: true,
                    isActive: true,
                    product: {
                      select: {
                        id: true,
                        code: true,
                        name: true,
                        unit: true,
                        category: true,
                        proteinContent: true,
                        fatContent: true,
                        moistureContent: true,
                        ashContent: true,
                      }
                    }
                  }
                }
              }
            }
          }
        },
        details: {
          include: {
            bunkerConfig: {
              select: {
                id: true,
                bunkerNumber: true,
                name: true,
                capacity: true,
                currentLevel: true,
                unit: true,
                product: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                    unit: true,
                    proteinContent: true,
                    fatContent: true,
                    moistureContent: true,
                    ashContent: true,
                  }
                }
              }
            }
          },
          orderBy: { bunkerNumber: 'asc' }
        },
        qualityChecks: {
          orderBy: { createdAt: 'desc' },
          include: {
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
              }
            }
          }
        },
        calculationLogs: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        optimizations: {
          orderBy: { createdAt: 'desc' },
          include: {
            parameters: true,
            results: true
          }
        },
      }
    })

    if (!execution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    // Calculate performance metrics
    const performanceMetrics = {
      planVsActual: {
        batchSize: execution.actualBatchSize ? 
          ((execution.actualBatchSize / execution.plannedBatchSize) * 100) : 0,
        protein: execution.actualProtein && execution.targetProtein ? 
          (100 - Math.abs(execution.actualProtein - execution.targetProtein)) : 0,
        fat: execution.actualFat && execution.targetFat ? 
          (100 - Math.abs(execution.actualFat - execution.targetFat)) : 0,
        moisture: execution.actualMoisture && execution.targetMoisture ? 
          (100 - Math.abs(execution.actualMoisture - execution.targetMoisture)) : 0,
        ash: execution.actualAsh && execution.targetAsh ? 
          (100 - Math.abs(execution.actualAsh - execution.targetAsh)) : 0,
      },
      detailsCompliance: execution.details.map(detail => ({
        bunkerNumber: detail.bunkerNumber,
        targetPercentage: detail.targetPercentage,
        actualPercentage: detail.actualPercentage || 0,
        variance: detail.actualPercentage ? 
          Math.abs(detail.actualPercentage - detail.targetPercentage) : 0,
        compliance: detail.actualPercentage ? 
          (100 - Math.abs(detail.actualPercentage - detail.targetPercentage)) : 0
      }))
    }

    return NextResponse.json({
      ...execution,
      performanceMetrics
    })
  } catch (error) {
    console.error('Error fetching execution:', error)
    return NextResponse.json(
      { error: 'Failed to fetch execution' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/executions/[id] - Update execution
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = UpdateExecutionSchema.parse(body)

    // Check if execution exists
    const existingExecution = await prisma.dosageExecution.findUnique({
      where: { id: params.id },
      include: { details: true }
    })

    if (!existingExecution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    // Status transition validation
    const validTransitions: Record<string, string[]> = {
      'PLANNED': ['READY', 'CANCELLED'],
      'READY': ['EXECUTING', 'CANCELLED'],
      'EXECUTING': ['PAUSED', 'COMPLETED', 'FAILED'],
      'PAUSED': ['EXECUTING', 'CANCELLED', 'FAILED'],
      'COMPLETED': [], // Terminal state
      'FAILED': [], // Terminal state
      'CANCELLED': [] // Terminal state
    }

    if (validatedData.status && validatedData.status !== existingExecution.status) {
      const allowedTransitions = validTransitions[existingExecution.status] || []
      if (!allowedTransitions.includes(validatedData.status)) {
        return NextResponse.json(
          { 
            error: 'Invalid status transition',
            currentStatus: existingExecution.status,
            requestedStatus: validatedData.status,
            allowedTransitions
          },
          { status: 400 }
        )
      }
    }

    // Auto-calculate duration if start/end times are provided
    let calculatedDuration = validatedData.actualDuration
    if (validatedData.startTime && validatedData.endTime) {
      const start = new Date(validatedData.startTime)
      const end = new Date(validatedData.endTime)
      calculatedDuration = Math.round((end.getTime() - start.getTime()) / (1000 * 60)) // minutes
    }

    // Auto-calculate efficiency if actual values are provided
    let calculatedEfficiency = validatedData.efficiency
    if (validatedData.actualBatchSize && !validatedData.efficiency) {
      calculatedEfficiency = Math.round((validatedData.actualBatchSize / existingExecution.plannedBatchSize) * 100)
    }

    // Auto-calculate accuracy based on nutritional targets
    let calculatedAccuracy = validatedData.accuracy
    if (validatedData.actualProtein && validatedData.actualFat && !validatedData.accuracy) {
      const proteinAccuracy = existingExecution.targetProtein ? 
        (100 - Math.abs(validatedData.actualProtein - existingExecution.targetProtein)) : 100
      const fatAccuracy = existingExecution.targetFat ? 
        (100 - Math.abs(validatedData.actualFat - existingExecution.targetFat)) : 100
      
      calculatedAccuracy = Math.round((proteinAccuracy + fatAccuracy) / 2)
    }

    const updatedExecution = await prisma.dosageExecution.update({
      where: { id: params.id },
      data: {
        ...validatedData,
        actualDuration: calculatedDuration,
        efficiency: calculatedEfficiency,
        accuracy: calculatedAccuracy,
        updatedAt: new Date(),
      },
      include: {
        recipe: {
          select: {
            id: true,
            code: true,
            name: true,
            version: true,
          }
        },
        details: {
          include: {
            bunkerConfig: {
              select: {
                id: true,
                bunkerNumber: true,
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
    })

    return NextResponse.json(updatedExecution)
  } catch (error) {
    console.error('Error updating execution:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update execution' },
      { status: 500 }
    )
  }
}

// DELETE /api/dosage/executions/[id] - Delete execution
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if execution exists
    const existingExecution = await prisma.dosageExecution.findUnique({
      where: { id: params.id }
    })

    if (!existingExecution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    // Only allow deletion of non-completed executions
    if (['COMPLETED', 'EXECUTING'].includes(existingExecution.status)) {
      return NextResponse.json(
        { 
          error: 'Cannot delete completed or executing dosage',
          status: existingExecution.status
        },
        { status: 409 }
      )
    }

    // Delete execution (details will be deleted due to cascade)
    await prisma.dosageExecution.delete({
      where: { id: params.id }
    })

    return NextResponse.json(
      { message: 'Execution deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting execution:', error)
    return NextResponse.json(
      { error: 'Failed to delete execution' },
      { status: 500 }
    )
  }
}