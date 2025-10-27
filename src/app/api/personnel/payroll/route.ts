import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schemas
const createPayrollSchema = z.object({
  employeeId: z.string(),
  month: z.number().min(1).max(12),
  year: z.number().min(2020).max(2030),
  grossSalary: z.number().min(0),
  netSalary: z.number().min(0),
  deductions: z.number().min(0).optional().default(0),
  bonuses: z.number().min(0).optional().default(0),
  overtimePayment: z.number().min(0).optional().default(0),
  benefitsValue: z.number().min(0).optional().default(0),
  taxAmount: z.number().min(0).optional().default(0),
  socialSecurityAmount: z.number().min(0).optional().default(0),
  paymentDate: z.string().transform((str) => new Date(str)).optional(),
  status: z.enum(['PENDING', 'PAID', 'CANCELLED']).default('PENDING'),
  notes: z.string().optional(),
});

const updatePayrollSchema = createPayrollSchema.partial();

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  employeeId: z.string().optional(),
  department: z.string().optional(),
  status: z.enum(['PENDING', 'PAID', 'CANCELLED']).optional(),
  month: z.string().optional().transform((val) => val ? Number(val) : undefined),
  year: z.string().optional().transform((val) => val ? Number(val) : undefined),
});

const bulkPayrollSchema = z.object({
  month: z.number().min(1).max(12),
  year: z.number().min(2020).max(2030),
  departmentIds: z.array(z.string()).optional(),
  employeeIds: z.array(z.string()).optional(),
  includeBenefits: z.boolean().default(true),
  includeOvertimePayment: z.boolean().default(true),
  paymentDate: z.string().transform((str) => new Date(str)).optional(),
});

// GET - List Payroll Records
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

    if (query.month) {
      where.month = query.month;
    }

    if (query.year) {
      where.year = query.year;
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

    const [payrolls, total] = await Promise.all([
      prisma.salary.findMany({
        where,
        include: {
          employee: {
            include: {
              department: true,
              position: true,
            }
          }
        },
        orderBy: [
          { year: 'desc' },
          { month: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: query.limit,
      }),
      prisma.salary.count({ where }),
    ]);

    // Calculate statistics
    const stats = {
      total,
      pending: await prisma.salary.count({ where: { ...where, status: 'PENDING' } }),
      paid: await prisma.salary.count({ where: { ...where, status: 'PAID' } }),
      cancelled: await prisma.salary.count({ where: { ...where, status: 'CANCELLED' } }),
      totalGrossSalary: payrolls.reduce((sum, p) => sum + p.grossSalary, 0),
      totalNetSalary: payrolls.reduce((sum, p) => sum + p.netSalary, 0),
      totalDeductions: payrolls.reduce((sum, p) => sum + (p.deductions || 0), 0),
      totalBonuses: payrolls.reduce((sum, p) => sum + (p.bonuses || 0), 0),
      byDepartment: {},
      byStatus: {
        PENDING: payrolls.filter(p => p.status === 'PENDING').length,
        PAID: payrolls.filter(p => p.status === 'PAID').length,
        CANCELLED: payrolls.filter(p => p.status === 'CANCELLED').length,
      },
    };

    // Calculate department statistics
    const departmentStats: { [key: string]: any } = {};
    payrolls.forEach(payroll => {
      const deptName = payroll.employee.department?.name || 'No Department';
      if (!departmentStats[deptName]) {
        departmentStats[deptName] = {
          count: 0,
          totalGross: 0,
          totalNet: 0,
          totalDeductions: 0,
          totalBonuses: 0,
        };
      }
      departmentStats[deptName].count += 1;
      departmentStats[deptName].totalGross += payroll.grossSalary;
      departmentStats[deptName].totalNet += payroll.netSalary;
      departmentStats[deptName].totalDeductions += payroll.deductions || 0;
      departmentStats[deptName].totalBonuses += payroll.bonuses || 0;
    });
    stats.byDepartment = departmentStats;

    return NextResponse.json({
      success: true,
      data: payrolls,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
      stats,
    });

  } catch (error) {
    console.error('GET /api/personnel/payroll error:', error);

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

// POST - Create Payroll Record or Bulk Generate
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action || 'create'; // 'create' or 'bulk_generate'

    if (action === 'create') {
      const data = createPayrollSchema.parse(body);

      // Validate employee exists
      const employee = await prisma.employee.findUnique({
        where: { id: data.employeeId },
        include: {
          department: true,
          position: true,
          benefits: {
            where: {
              status: 'ACTIVE',
              startDate: { lte: new Date() },
              OR: [
                { endDate: null },
                { endDate: { gte: new Date() } }
              ]
            },
            include: { benefitType: true }
          }
        }
      });

      if (!employee) {
        return NextResponse.json({
          success: false,
          error: 'Employee not found',
        }, { status: 404 });
      }

      // Check if payroll already exists for this month/year
      const existingPayroll = await prisma.salary.findUnique({
        where: {
          employeeId_month_year: {
            employeeId: data.employeeId,
            month: data.month,
            year: data.year,
          }
        }
      });

      if (existingPayroll) {
        return NextResponse.json({
          success: false,
          error: 'Payroll record already exists for this employee for the specified month/year',
        }, { status: 400 });
      }

      const payroll = await prisma.salary.create({
        data,
        include: {
          employee: {
            include: {
              department: true,
              position: true,
            }
          }
        },
      });

      return NextResponse.json({
        success: true,
        data: payroll,
        message: 'Payroll record created successfully',
      }, { status: 201 });

    } else if (action === 'bulk_generate') {
      const data = bulkPayrollSchema.parse(body);

      // Get employees based on filter
      const employeeFilter: any = {
        isActive: true,
      };

      if (data.employeeIds && data.employeeIds.length > 0) {
        employeeFilter.id = { in: data.employeeIds };
      } else if (data.departmentIds && data.departmentIds.length > 0) {
        employeeFilter.departmentId = { in: data.departmentIds };
      }

      const employees = await prisma.employee.findMany({
        where: employeeFilter,
        include: {
          department: true,
          position: true,
          benefits: {
            where: {
              status: 'ACTIVE',
              startDate: { lte: new Date() },
              OR: [
                { endDate: null },
                { endDate: { gte: new Date() } }
              ]
            },
            include: { benefitType: true }
          },
          overtimeRequests: data.includeOvertimePayment ? {
            where: {
              status: 'APPROVED',
              startDateTime: {
                gte: new Date(data.year, data.month - 1, 1),
                lt: new Date(data.year, data.month, 1),
              }
            }
          } : false,
        }
      });

      if (employees.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'No active employees found matching the criteria',
        }, { status: 404 });
      }

      // Check for existing payroll records
      const existingPayrolls = await prisma.salary.findMany({
        where: {
          employeeId: { in: employees.map(e => e.id) },
          month: data.month,
          year: data.year,
        }
      });

      if (existingPayrolls.length > 0) {
        return NextResponse.json({
          success: false,
          error: `Payroll records already exist for ${existingPayrolls.length} employees for ${data.month}/${data.year}`,
        }, { status: 400 });
      }

      // Generate payroll records
      const payrollData = employees.map(employee => {
        const baseSalary = employee.baseSalary || 0;
        
        // Calculate benefits value
        let benefitsValue = 0;
        if (data.includeBenefits && employee.benefits) {
          benefitsValue = employee.benefits.reduce((sum, benefit) => {
            if (benefit.benefitType.isMonetary && benefit.amount) {
              return sum + benefit.amount;
            }
            return sum;
          }, 0);
        }

        // Calculate overtime payment
        let overtimePayment = 0;
        if (data.includeOvertimePayment && Array.isArray(employee.overtimeRequests)) {
          overtimePayment = employee.overtimeRequests.reduce((sum, ot) => sum + (ot.totalPayment || 0), 0);
        }

        // Simple tax calculation (15% income tax + 14% SSI employee contribution)
        const grossSalary = baseSalary + benefitsValue + overtimePayment;
        const taxAmount = grossSalary * 0.15; // 15% income tax
        const socialSecurityAmount = baseSalary * 0.14; // 14% SSI employee contribution
        const totalDeductions = taxAmount + socialSecurityAmount;
        const netSalary = grossSalary - totalDeductions;

        return {
          employeeId: employee.id,
          month: data.month,
          year: data.year,
          grossSalary,
          netSalary,
          deductions: totalDeductions,
          bonuses: 0,
          paymentDate: data.paymentDate,
          status: 'PENDING' as const,
          notes: `Auto-generated payroll for ${data.month}/${data.year}`,
        };
      });

      const createdPayrolls = await prisma.salary.createMany({
        data: payrollData,
      });

      return NextResponse.json({
        success: true,
        data: {
          created: createdPayrolls.count,
          month: data.month,
          year: data.year,
        },
        message: `${createdPayrolls.count} payroll records generated successfully`,
      }, { status: 201 });

    } else {
      return NextResponse.json({
        success: false,
        error: 'Invalid action. Use "create" or "bulk_generate"',
      }, { status: 400 });
    }

  } catch (error) {
    console.error('POST /api/personnel/payroll error:', error);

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

// PUT - Update Payroll Records
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action || 'update'; // 'update' or 'bulk_update'

    if (action === 'update') {
      const { id, ...data } = updatePayrollSchema.extend({ id: z.string() }).parse(body);

      const updatedPayroll = await prisma.salary.update({
        where: { id },
        data,
        include: {
          employee: {
            include: {
              department: true,
              position: true,
            }
          }
        },
      });

      return NextResponse.json({
        success: true,
        data: updatedPayroll,
        message: 'Payroll record updated successfully',
      });

    } else if (action === 'bulk_update') {
      const { payrolls } = z.object({
        payrolls: z.array(z.object({
          id: z.string(),
          data: updatePayrollSchema,
        }))
      }).parse(body);

      const updatePromises = payrolls.map(({ id, data }) =>
        prisma.salary.update({
          where: { id },
          data,
        })
      );

      const updatedPayrolls = await Promise.all(updatePromises);

      return NextResponse.json({
        success: true,
        data: updatedPayrolls,
        message: `${updatedPayrolls.length} payroll records updated successfully`,
      });

    } else if (action === 'mark_paid') {
      const { ids } = z.object({
        ids: z.array(z.string()),
      }).parse(body);

      const updatedPayrolls = await prisma.salary.updateMany({
        where: { id: { in: ids } },
        data: {
          status: 'PAID',
          paymentDate: new Date(),
        }
      });

      return NextResponse.json({
        success: true,
        message: `${updatedPayrolls.count} payroll records marked as paid`,
      });

    } else {
      return NextResponse.json({
        success: false,
        error: 'Invalid action. Use "update", "bulk_update", or "mark_paid"',
      }, { status: 400 });
    }

  } catch (error) {
    console.error('PUT /api/personnel/payroll error:', error);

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

// DELETE - Delete Payroll Record
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const payrollId = searchParams.get('id');
    const payrollIds = searchParams.get('ids'); // For bulk delete

    if (!payrollId && !payrollIds) {
      return NextResponse.json({
        success: false,
        error: 'id or ids parameter is required',
      }, { status: 400 });
    }

    if (payrollIds) {
      // Bulk delete
      const idsArray = payrollIds.split(',');
      
      // Check if any payrolls are already paid (cannot delete paid payrolls)
      const paidPayrolls = await prisma.salary.findMany({
        where: {
          id: { in: idsArray },
          status: 'PAID'
        }
      });

      if (paidPayrolls.length > 0) {
        return NextResponse.json({
          success: false,
          error: `Cannot delete ${paidPayrolls.length} paid payroll records. Only pending or cancelled records can be deleted.`,
        }, { status: 400 });
      }

      const deleteResult = await prisma.salary.deleteMany({
        where: {
          id: { in: idsArray },
          status: { in: ['PENDING', 'CANCELLED'] }
        }
      });

      return NextResponse.json({
        success: true,
        message: `${deleteResult.count} payroll records deleted successfully`,
      });
    } else {
      // Single delete
      const payroll = await prisma.salary.findUnique({
        where: { id: payrollId! }
      });

      if (!payroll) {
        return NextResponse.json({
          success: false,
          error: 'Payroll record not found',
        }, { status: 404 });
      }

      if (payroll.status === 'PAID') {
        return NextResponse.json({
          success: false,
          error: 'Cannot delete paid payroll record',
        }, { status: 400 });
      }

      const deletedPayroll = await prisma.salary.delete({
        where: { id: payrollId! }
      });

      return NextResponse.json({
        success: true,
        data: deletedPayroll,
        message: 'Payroll record deleted successfully',
      });
    }

  } catch (error) {
    console.error('DELETE /api/personnel/payroll error:', error);

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}