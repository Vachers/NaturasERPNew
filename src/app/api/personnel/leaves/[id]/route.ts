import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const updateLeaveRequestSchema = z.object({
  leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL', 'BEREAVEMENT', 'EMERGENCY', 'UNPAID', 'SABBATICAL']).optional(),
  startDate: z.string().transform((str) => new Date(str)).optional(),
  endDate: z.string().transform((str) => new Date(str)).optional(),
  totalDays: z.number().positive().optional(),
  reason: z.string().min(1).optional(),
  description: z.string().optional(),
  attachments: z.array(z.string()).optional(),
  emergencyContact: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
  approvedBy: z.string().optional(),
  rejectionReason: z.string().optional(),
});

// GET - Get Leave Request by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            department: true,
            position: true,
          }
        },
        approver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            fullName: true,
          }
        }
      },
    });

    if (!leaveRequest) {
      return NextResponse.json({
        success: false,
        error: 'Leave request not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: leaveRequest,
    });

  } catch (error) {
    console.error('GET /api/personnel/leaves/[id] error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

// PUT - Update Leave Request
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = updateLeaveRequestSchema.parse(body);

    // Check if leave request exists
    const existingRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        employee: true
      }
    });

    if (!existingRequest) {
      return NextResponse.json({
        success: false,
        error: 'Leave request not found',
      }, { status: 404 });
    }

    // Check for overlapping requests if dates are being updated
    if (data.startDate || data.endDate) {
      const startDate = data.startDate || existingRequest.startDate;
      const endDate = data.endDate || existingRequest.endDate;

      const overlappingRequest = await prisma.leaveRequest.findFirst({
        where: {
          id: { not: id }, // Exclude current request
          employeeId: existingRequest.employeeId,
          startDate: {
            lte: endDate,
          },
          endDate: {
            gte: startDate,
          },
          status: {
            in: ['PENDING', 'APPROVED']
          }
        }
      });

      if (overlappingRequest) {
        return NextResponse.json({
          success: false,
          error: 'Employee has an overlapping leave request for this time period',
        }, { status: 400 });
      }
    }

    // Update the request
    const updatedRequest = await prisma.leaveRequest.update({
      where: { id },
      data: {
        ...data,
        approvedAt: data.status === 'APPROVED' ? new Date() : (data.status === 'PENDING' ? null : undefined),
      },
      include: {
        employee: {
          include: {
            department: true,
            position: true,
          }
        },
        approver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            fullName: true,
          }
        }
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedRequest,
      message: 'Leave request updated successfully',
    });

  } catch (error) {
    console.error('PUT /api/personnel/leaves/[id] error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Validation error',
        details: error.issues,
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

// DELETE - Delete Leave Request
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if leave request exists
    const existingRequest = await prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!existingRequest) {
      return NextResponse.json({
        success: false,
        error: 'Leave request not found',
      }, { status: 404 });
    }

    // Check if request can be deleted (only pending requests can be deleted)
    if (existingRequest.status !== 'PENDING') {
      return NextResponse.json({
        success: false,
        error: 'Only pending leave requests can be deleted',
      }, { status: 400 });
    }

    await prisma.leaveRequest.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Leave request deleted successfully',
    });

  } catch (error) {
    console.error('DELETE /api/personnel/leaves/[id] error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}