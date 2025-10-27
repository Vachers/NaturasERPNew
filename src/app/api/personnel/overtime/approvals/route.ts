import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const approveOvertimeSchema = z.object({
  requestIds: z.array(z.string()).min(1),
  approvedBy: z.string(),
  notes: z.string().optional(),
});

const rejectOvertimeSchema = z.object({
  requestIds: z.array(z.string()).min(1),
  approvedBy: z.string(), // Actually the rejector
  rejectionReason: z.string().min(1),
});

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional().default('PENDING'),
  department: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  approverId: z.string().optional(),
});

// GET - List Pending Overtime Approvals
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    // Build filter conditions
    const where: any = {
      status: query.status,
    };

    if (query.approverId) {
      where.approvedBy = query.approverId;
    }

    if (query.dateFrom && query.dateTo) {
      where.startDateTime = {
        gte: new Date(query.dateFrom),
        lte: new Date(query.dateTo),
      };
    }

    // Department filter through employee relationship
    if (query.department) {
      where.employee = {
        department: {
          name: {
            contains: query.department,
            mode: 'insensitive',
          }
        }
      };
    }

    const skip = (query.page - 1) * query.limit;

    const [requests, total] = await Promise.all([
      prisma.overtimeRequest.findMany({
        where,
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
        orderBy: {
          requestedAt: 'desc'
        },
        skip,
        take: query.limit,
      }),
      prisma.overtimeRequest.count({ where }),
    ]);

    // Calculate statistics
    const stats = {
      total,
      pending: await prisma.overtimeRequest.count({ where: { ...where, status: 'PENDING' } }),
      approved: await prisma.overtimeRequest.count({ where: { ...where, status: 'APPROVED' } }),
      rejected: await prisma.overtimeRequest.count({ where: { ...where, status: 'REJECTED' } }),
      totalHours: requests.reduce((sum, req) => sum + req.totalHours, 0),
      totalPayment: requests.reduce((sum, req) => sum + (req.totalPayment || 0), 0),
      byDepartment: {},
      byOvertimeType: {
        WEEKDAY: requests.filter(r => r.overtimeType === 'WEEKDAY').length,
        WEEKEND: requests.filter(r => r.overtimeType === 'WEEKEND').length,
        HOLIDAY: requests.filter(r => r.overtimeType === 'HOLIDAY').length,
        NIGHT_SHIFT: requests.filter(r => r.overtimeType === 'NIGHT_SHIFT').length,
        EMERGENCY: requests.filter(r => r.overtimeType === 'EMERGENCY').length,
      },
    };

    // Calculate department statistics
    const departmentCounts: { [key: string]: number } = {};
    requests.forEach(req => {
      const deptName = req.employee.department?.name || 'No Department';
      departmentCounts[deptName] = (departmentCounts[deptName] || 0) + 1;
    });
    stats.byDepartment = departmentCounts;

    return NextResponse.json({
      success: true,
      data: requests,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
      stats,
    });

  } catch (error) {
    console.error('GET /api/personnel/overtime/approvals error:', error);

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

// POST - Approve or Reject Overtime Requests
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action; // 'approve' or 'reject'

    if (action === 'approve') {
      const data = approveOvertimeSchema.parse(body);
      
      // Validate all requests exist and are pending
      const requests = await prisma.overtimeRequest.findMany({
        where: {
          id: { in: data.requestIds },
          status: 'PENDING'
        },
        include: {
          employee: true
        }
      });

      if (requests.length !== data.requestIds.length) {
        return NextResponse.json({
          success: false,
          error: 'Some overtime requests not found or not in pending status',
        }, { status: 404 });
      }

      // Validate approver exists
      const approver = await prisma.employee.findUnique({
        where: { id: data.approvedBy },
      });

      if (!approver) {
        return NextResponse.json({
          success: false,
          error: 'Approver not found',
        }, { status: 404 });
      }

      // Calculate rates for each request and update
      const updatePromises = requests.map(async (request) => {
        // Get overtime rate for this employee's department/position
        const overtimeRate = await prisma.overtimeRate.findFirst({
          where: {
            AND: [
              {
                OR: [
                  { departmentId: request.employee.departmentId, overtimeType: request.overtimeType },
                  { positionId: request.employee.positionId, overtimeType: request.overtimeType },
                  { departmentId: null, positionId: null, overtimeType: request.overtimeType }
                ]
              },
              { isActive: true },
              { effectiveFrom: { lte: new Date() } },
              {
                OR: [
                  { effectiveTo: null },
                  { effectiveTo: { gte: new Date() } }
                ]
              }
            ]
          },
          orderBy: [
            { departmentId: 'desc' },
            { positionId: 'desc' }
          ]
        });

        const multiplier = overtimeRate?.multiplier || 1.5;
        const baseSalary = request.employee.baseSalary || 0;
        const hourlyRate = request.hourlyRate || (baseSalary > 0 ?
          (baseSalary / 160) : 50); // Assuming 160 hours per month
        const totalPayment = request.totalHours * hourlyRate * multiplier;

        return prisma.overtimeRequest.update({
          where: { id: request.id },
          data: {
            status: 'APPROVED',
            approvedBy: data.approvedBy,
            approvedAt: new Date(),
            multiplier,
            hourlyRate,
            totalPayment,
          }
        });
      });

      const updatedRequests = await Promise.all(updatePromises);

      return NextResponse.json({
        success: true,
        data: updatedRequests,
        message: `${updatedRequests.length} overtime requests approved successfully`,
      });

    } else if (action === 'reject') {
      const data = rejectOvertimeSchema.parse(body);
      
      // Validate all requests exist and are pending
      const requests = await prisma.overtimeRequest.findMany({
        where: {
          id: { in: data.requestIds },
          status: 'PENDING'
        }
      });

      if (requests.length !== data.requestIds.length) {
        return NextResponse.json({
          success: false,
          error: 'Some overtime requests not found or not in pending status',
        }, { status: 404 });
      }

      // Validate approver exists
      const approver = await prisma.employee.findUnique({
        where: { id: data.approvedBy },
      });

      if (!approver) {
        return NextResponse.json({
          success: false,
          error: 'Approver not found',
        }, { status: 404 });
      }

      // Update requests to rejected
      const updatePromises = data.requestIds.map(requestId =>
        prisma.overtimeRequest.update({
          where: { id: requestId },
          data: {
            status: 'REJECTED',
            approvedBy: data.approvedBy,
            approvedAt: new Date(),
            rejectionReason: data.rejectionReason,
          }
        })
      );

      const updatedRequests = await Promise.all(updatePromises);

      return NextResponse.json({
        success: true,
        data: updatedRequests,
        message: `${updatedRequests.length} overtime requests rejected successfully`,
      });

    } else {
      return NextResponse.json({
        success: false,
        error: 'Invalid action. Use "approve" or "reject"',
      }, { status: 400 });
    }

  } catch (error) {
    console.error('POST /api/personnel/overtime/approvals error:', error);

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

// PUT - Update Overtime Approval Settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { approverId, requestId, notes } = body;

    // For updating approval notes or reassigning approver
    const updatedRequest = await prisma.overtimeRequest.update({
      where: { id: requestId },
      data: {
        approvedBy: approverId || undefined,
        // Add notes field to schema if needed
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
      message: 'Overtime approval updated successfully',
    });

  } catch (error) {
    console.error('PUT /api/personnel/overtime/approvals error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}