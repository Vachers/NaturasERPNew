import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const ExecutionDetailUpdateSchema = z.object({
  detailId: z.string(),
  actualPercentage: z.number().min(0).max(100).optional(),
  actualAmount: z.number().optional(),
  dischargeDuration: z.number().optional(),
  status: z.enum(['WAITING', 'READY', 'DISCHARGING', 'COMPLETED', 'FAILED', 'SKIPPED']).optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  notes: z.string().optional(),
  dischargeRate: z.number().optional(),
  temperatureBefore: z.number().optional(),
  temperatureAfter: z.number().optional(),
  vibrationLevel: z.number().optional(),
  pressureLevel: z.number().optional(),
})

const UpdateMultipleDetailsSchema = z.object({
  details: z.array(ExecutionDetailUpdateSchema)
})

// GET /api/dosage/executions/[id]/details - Get execution details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify execution exists
    const execution = await prisma.dosageExecution.findUnique({
      where: { id: params.id },
      select: { id: true, status: true, executionCode: true }
    })

    if (!execution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    const details = await prisma.dosageExecutionDetail.findMany({
      where: { executionId: params.id },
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
            minLevel: true,
            maxLevel: true,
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
                density: true,
              }
            }
          }
        }
      },
      orderBy: { bunkerNumber: 'asc' }
    })

    // Calculate real-time metrics for each detail
    const enrichedDetails = details.map(detail => {
      const bunker = detail.bunkerConfig
      const availableAmount = bunker ? (bunker.currentLevel / 100) * bunker.capacity : 0
      const requiredAmount = (detail.plannedAmount || 0)
      
      return {
        ...detail,
        metrics: {
          availableAmount,
          requiredAmount,
          availabilityStatus: availableAmount >= requiredAmount ? 'SUFFICIENT' : 'INSUFFICIENT',
          availabilityPercentage: requiredAmount > 0 ? Math.min((availableAmount / requiredAmount) * 100, 100) : 100,
          variance: detail.actualPercentage ? 
            Math.abs(detail.actualPercentage - detail.targetPercentage) : 0,
          compliance: detail.actualPercentage ? 
            Math.max(0, 100 - Math.abs(detail.actualPercentage - detail.targetPercentage)) : 0,
          dischargeEfficiency: detail.dischargeDuration && detail.actualAmount ? 
            (detail.actualAmount / detail.dischargeDuration) : 0
        }
      }
    })

    return NextResponse.json({
      executionId: params.id,
      executionCode: execution.executionCode,
      status: execution.status,
      details: enrichedDetails,
      summary: {
        totalDetails: details.length,
        completedDetails: details.filter(d => d.status === 'COMPLETED').length,
        failedDetails: details.filter(d => d.status === 'FAILED').length,
        totalPlannedAmount: details.reduce((sum, d) => sum + (d.plannedAmount || 0), 0),
        totalActualAmount: details.reduce((sum, d) => sum + (d.actualAmount || 0), 0),
        overallCompliance: details.length > 0 ? 
          details.reduce((sum, d) => {
            const variance = d.actualPercentage ? 
              Math.abs(d.actualPercentage - d.targetPercentage) : 100
            return sum + Math.max(0, 100 - variance)
          }, 0) / details.length : 0
      }
    })
  } catch (error) {
    console.error('Error fetching execution details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch execution details' },
      { status: 500 }
    )
  }
}

// PUT /api/dosage/executions/[id]/details - Update multiple execution details
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = UpdateMultipleDetailsSchema.parse(body)

    // Verify execution exists and is in valid state
    const execution = await prisma.dosageExecution.findUnique({
      where: { id: params.id },
      include: { 
        details: { select: { id: true, status: true } }
      }
    })

    if (!execution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    if (execution.status === 'COMPLETED' || execution.status === 'CANCELLED') {
      return NextResponse.json(
        { error: 'Cannot update details of completed or cancelled execution' },
        { status: 400 }
      )
    }

    // Validate all detail IDs belong to this execution
    const detailIds = validatedData.details.map(d => d.detailId)
    const executionDetailIds = execution.details.map(d => d.id)
    const invalidIds = detailIds.filter(id => !executionDetailIds.includes(id))
    
    if (invalidIds.length > 0) {
      return NextResponse.json(
        { error: 'Invalid detail IDs', invalidIds },
        { status: 400 }
      )
    }

    // Update details in transaction
    const updatedDetails = await prisma.$transaction(async (tx) => {
      const results = []

      for (const detailUpdate of validatedData.details) {
        // Auto-calculate duration if start/end times are provided
        let calculatedDuration = detailUpdate.dischargeDuration
        if (detailUpdate.startTime && detailUpdate.endTime) {
          const start = new Date(detailUpdate.startTime)
          const end = new Date(detailUpdate.endTime)
          calculatedDuration = Math.round((end.getTime() - start.getTime()) / 1000) // seconds
        }

        const updated = await tx.dosageExecutionDetail.update({
          where: { id: detailUpdate.detailId },
          data: {
            actualPercentage: detailUpdate.actualPercentage,
            actualAmount: detailUpdate.actualAmount,
            dischargeDuration: calculatedDuration,
            status: detailUpdate.status,
            startTime: detailUpdate.startTime ? new Date(detailUpdate.startTime) : undefined,
            endTime: detailUpdate.endTime ? new Date(detailUpdate.endTime) : undefined,
            notes: detailUpdate.notes,
            dischargeRate: detailUpdate.dischargeRate,
            temperatureBefore: detailUpdate.temperatureBefore,
            temperatureAfter: detailUpdate.temperatureAfter,
            vibrationLevel: detailUpdate.vibrationLevel,
            pressureLevel: detailUpdate.pressureLevel,
            updatedAt: new Date(),
          },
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
          }
        })

        results.push(updated)
      }

      return results
    })

    // Check if all details are completed to auto-update execution status
    const allDetails = await prisma.dosageExecutionDetail.findMany({
      where: { executionId: params.id },
      select: { status: true }
    })

    const completedCount = allDetails.filter(d => d.status === 'COMPLETED').length
    const failedCount = allDetails.filter(d => d.status === 'FAILED').length
    
    let newExecutionStatus = execution.status
    if (completedCount === allDetails.length) {
      newExecutionStatus = 'COMPLETED'
    } else if (failedCount > 0 && execution.status === 'EXECUTING') {
      newExecutionStatus = 'FAILED'
    }

    // Update execution status if needed
    if (newExecutionStatus !== execution.status) {
      await prisma.dosageExecution.update({
        where: { id: params.id },
        data: { 
          status: newExecutionStatus,
          endTime: newExecutionStatus === 'COMPLETED' ? new Date() : undefined
        }
      })
    }

    return NextResponse.json({
      message: 'Execution details updated successfully',
      updatedDetails,
      executionStatus: newExecutionStatus,
      summary: {
        totalDetails: allDetails.length,
        completedDetails: completedCount,
        failedDetails: failedCount,
        statusChanged: newExecutionStatus !== execution.status
      }
    })
  } catch (error) {
    console.error('Error updating execution details:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update execution details' },
      { status: 500 }
    )
  }
}