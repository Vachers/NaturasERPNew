import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas - Updated to match Prisma schema
const createOvertimeRequestSchema = z.object({
  employeeId: z.string(),
  startDateTime: z.string().transform((str) => new Date(str)),
  endDateTime: z.string().transform((str) => new Date(str)),
  totalHours: z.number().positive(),
  overtimeType: z.enum(['WEEKDAY', 'WEEKEND', 'HOLIDAY', 'NIGHT_SHIFT', 'EMERGENCY']).optional().default('WEEKDAY'),
  reason: z.string().min(1),
  description: z.string().optional(),
  hourlyRate: z.number().optional(),
  multiplier: z.number().optional().default(1.5),
});

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  employeeId: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'PAID', 'CANCELLED']).optional(),
  department: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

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
          createdAt: 'desc'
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
      paid: await prisma.overtimeRequest.count({ where: { ...where, status: 'PAID' } }),
      totalHours: requests.reduce((sum, req) => sum + req.totalHours, 0),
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
    console.error('GET /api/personnel/overtime/requests error:', error);
    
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createOvertimeRequestSchema.parse(body);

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

    // Calculate total payment if hourlyRate is provided
    let totalPayment: number | undefined = undefined;
    if (data.hourlyRate) {
      totalPayment = data.totalHours * data.hourlyRate * (data.multiplier || 1.5);
    }

    // Check for overlapping requests
    const existingRequest = await prisma.overtimeRequest.findFirst({
      where: {
        employeeId: data.employeeId,
        startDateTime: {
          lte: data.endDateTime,
        },
        endDateTime: {
          gte: data.startDateTime,
        },
        status: {
          in: ['PENDING', 'APPROVED']
        }
      }
    });

    if (existingRequest) {
      return NextResponse.json({
        success: false,
        error: 'Employee has an overlapping overtime request for this time period',
      }, { status: 400 });
    }

    // Generate request number
    const requestNumber = await generateOvertimeRequestNumber();

    const overtimeRequest = await prisma.overtimeRequest.create({
      data: {
        ...data,
        requestNumber,
        status: 'PENDING',
        totalPayment,
        currency: 'TRY',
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
      data: overtimeRequest,
      message: 'Overtime request created successfully',
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/personnel/overtime/requests error:', error);
    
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
async function generateOvertimeRequestNumber(): Promise<string> {
  const today = new Date();
  const year = today.getFullYear().toString().slice(-2);
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  
  // Find the last request number for this month
  const lastRequest = await prisma.overtimeRequest.findFirst({
    where: {
      requestNumber: {
        startsWith: `OT${year}${month}`,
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

  return `OT${year}${month}${sequence.toString().padStart(4, '0')}`;
}

// Bulk create overtime requests
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { requests } = body;

    if (!Array.isArray(requests) || requests.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Requests array is required',
      }, { status: 400 });
    }

    // Validate all requests
    const validatedRequests = requests.map((req, index) => {
      try {
        return createOvertimeRequestSchema.parse(req);
      } catch (error) {
        throw new Error(`Validation error for request ${index + 1}: ${(error as Error).message}`);
      }
    });

    // Create requests in transaction
    const result = await prisma.$transaction(async (tx) => {
      const createdRequests: any[] = [];

      for (const requestData of validatedRequests) {
        // Generate unique request number
        const requestNumber = await generateOvertimeRequestNumber();

        // Calculate total payment if hourlyRate is provided
        let totalPayment: number | undefined = undefined;
        if (requestData.hourlyRate) {
          totalPayment = requestData.totalHours * requestData.hourlyRate * (requestData.multiplier || 1.5);
        }

        const overtimeRequest = await tx.overtimeRequest.create({
          data: {
            ...requestData,
            requestNumber,
            status: 'PENDING',
            totalPayment,
            currency: 'TRY',
          },
          include: {
            employee: {
              include: {
                department: true,
                position: true,
              }
            }
          },
        });

        createdRequests.push(overtimeRequest);
      }

      return createdRequests;
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: `${result.length} overtime requests created successfully`,
    }, { status: 201 });

  } catch (error) {
    console.error('PUT /api/personnel/overtime/requests error:', error);
    
    return NextResponse.json({
      success: false,
      error: (error as Error).message || 'Internal server error',
    }, { status: 500 });
  }
}