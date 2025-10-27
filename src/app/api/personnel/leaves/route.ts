import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const createLeaveRequestSchema = z.object({
  employeeId: z.string(),
  leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL', 'BEREAVEMENT', 'EMERGENCY', 'UNPAID', 'SABBATICAL']),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  totalDays: z.number().positive(),
  reason: z.string().min(1),
  description: z.string().optional(),
  attachments: z.array(z.string()).optional().default([]),
  emergencyContact: z.string().optional(),
});

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  employeeId: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
  leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL', 'BEREAVEMENT', 'EMERGENCY', 'UNPAID', 'SABBATICAL']).optional(),
  department: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

// GET - List Leave Requests
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    // Build filter conditions
    const where: any = {};

    if (query.employeeId) {
      where.employeeId = query.employeeId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.leaveType) {
      where.leaveType = query.leaveType;
    }

    if (query.dateFrom && query.dateTo) {
      where.startDate = {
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
      prisma.leaveRequest.findMany({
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
          createdAt: 'desc'
        },
        skip,
        take: query.limit,
      }),
      prisma.leaveRequest.count({ where }),
    ]);

    // Calculate statistics
    const stats = {
      total,
      pending: await prisma.leaveRequest.count({ where: { ...where, status: 'PENDING' } }),
      approved: await prisma.leaveRequest.count({ where: { ...where, status: 'APPROVED' } }),
      rejected: await prisma.leaveRequest.count({ where: { ...where, status: 'REJECTED' } }),
      cancelled: await prisma.leaveRequest.count({ where: { ...where, status: 'CANCELLED' } }),
      totalDays: requests.reduce((sum, req) => sum + req.totalDays, 0),
    };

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
    console.error('GET /api/personnel/leaves error:', error);
    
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

// POST - Create Leave Request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createLeaveRequestSchema.parse(body);

    // Validate employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: data.employeeId },
      include: {
        department: true,
        position: true
      }
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        error: 'Employee not found',
      }, { status: 404 });
    }

    // Check for overlapping requests
    const existingRequest = await prisma.leaveRequest.findFirst({
      where: {
        employeeId: data.employeeId,
        startDate: {
          lte: data.endDate,
        },
        endDate: {
          gte: data.startDate,
        },
        status: {
          in: ['PENDING', 'APPROVED']
        }
      }
    });

    if (existingRequest) {
      return NextResponse.json({
        success: false,
        error: 'Employee has an overlapping leave request for this time period',
      }, { status: 400 });
    }

    // Generate request number
    const requestNumber = await generateLeaveRequestNumber();

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        ...data,
        requestNumber,
        status: 'PENDING',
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
      data: leaveRequest,
      message: 'Leave request created successfully',
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/personnel/leaves error:', error);
    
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

// Utility function to generate unique request numbers
async function generateLeaveRequestNumber(): Promise<string> {
  const today = new Date();
  const year = today.getFullYear().toString().slice(-2);
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  
  // Find the last request number for this month
  const lastRequest = await prisma.leaveRequest.findFirst({
    where: {
      requestNumber: {
        startsWith: `LV${year}${month}`,
      },
    },
    orderBy: {
      requestNumber: 'desc',
    },
  });

  let sequence = 1;
  if (lastRequest) {
    const lastSequence = parseInt(lastRequest.requestNumber.slice(-4));
    sequence = lastSequence + 1;
  }

  return `LV${year}${month}${sequence.toString().padStart(4, '0')}`;
}