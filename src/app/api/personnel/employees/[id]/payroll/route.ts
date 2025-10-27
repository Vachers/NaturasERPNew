import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/employees/[id]/payroll - Get employee payroll records
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '12'); // Show 12 months by default
    const year = url.searchParams.get('year');
    const status = url.searchParams.get('status');

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { id: true, firstName: true, lastName: true, baseSalary: true }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    const where: any = { employeeId: id };
    
    if (year) {
      where.year = parseInt(year);
    }
    
    if (status) {
      where.status = status.toUpperCase();
    }

    const skip = (page - 1) * limit;

    const [salaryRecords, total] = await Promise.all([
      prisma.salary.findMany({
        where,
        orderBy: [
          { year: 'desc' },
          { month: 'desc' }
        ],
        skip,
        take: limit,
        include: {
          employee: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              code: true
            }
          }
        }
      }),
      prisma.salary.count({ where })
    ]);

    // Transform data for frontend
    const transformedRecords = salaryRecords.map(salary => {
      const period = `${salary.year}-${salary.month.toString().padStart(2, '0')}`;
      const deductions = salary.deductions || 0;
      const bonuses = salary.bonuses || 0;
      const baseSalary = salary.grossSalary;
      const overtime = (salary.grossSalary - (employee.baseSalary || salary.grossSalary)) + bonuses; // Estimate overtime from difference

      return {
        id: salary.id,
        period,
        baseSalary: employee.baseSalary || baseSalary,
        overtime: Math.max(0, overtime),
        bonuses,
        deductions,
        netSalary: salary.netSalary,
        paidAt: salary.paymentDate?.toISOString() || null,
        status: salary.status.toLowerCase(),
        createdAt: salary.createdAt.toISOString(),
        updatedAt: salary.updatedAt.toISOString()
      };
    });

    // Calculate summary statistics
    const totalGross = salaryRecords.reduce((sum, s) => sum + s.grossSalary, 0);
    const totalNet = salaryRecords.reduce((sum, s) => sum + s.netSalary, 0);
    const totalDeductions = salaryRecords.reduce((sum, s) => sum + (s.deductions || 0), 0);
    const totalBonuses = salaryRecords.reduce((sum, s) => sum + (s.bonuses || 0), 0);

    return NextResponse.json({
      success: true,
      data: transformedRecords,
      summary: {
        totalRecords: total,
        totalGrossAmount: totalGross,
        totalNetAmount: totalNet,
        totalDeductions,
        totalBonuses,
        averageNetSalary: salaryRecords.length > 0 ? totalNet / salaryRecords.length : 0
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching employee payroll records:', error);
    return NextResponse.json(
      { success: false, error: 'Bordro kayıtları alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/employees/[id]/payroll - Create new payroll record
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const {
      month,
      year,
      grossSalary,
      netSalary,
      deductions = 0,
      bonuses = 0,
      paymentDate,
      notes
    } = body;

    // Validate required fields
    if (!month || !year || !grossSalary || !netSalary) {
      return NextResponse.json(
        { success: false, error: 'Gerekli alanlar eksik' },
        { status: 400 }
      );
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { id: true, firstName: true, lastName: true }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Check if record already exists for this month/year
    const existingRecord = await prisma.salary.findUnique({
      where: {
        employeeId_month_year: {
          employeeId: id,
          month: parseInt(month),
          year: parseInt(year)
        }
      }
    });

    if (existingRecord) {
      return NextResponse.json(
        { success: false, error: 'Bu ay için bordro kaydı zaten mevcut' },
        { status: 409 }
      );
    }

    // Create payroll record
    const salaryRecord = await prisma.salary.create({
      data: {
        employeeId: id,
        month: parseInt(month),
        year: parseInt(year),
        grossSalary: parseFloat(grossSalary),
        netSalary: parseFloat(netSalary),
        deductions: parseFloat(deductions),
        bonuses: parseFloat(bonuses),
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        notes,
        status: 'PENDING'
      },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            code: true
          }
        }
      }
    });

    const period = `${salaryRecord.year}-${salaryRecord.month.toString().padStart(2, '0')}`;

    return NextResponse.json({
      success: true,
      data: {
        id: salaryRecord.id,
        period,
        baseSalary: salaryRecord.grossSalary,
        overtime: 0,
        bonuses: salaryRecord.bonuses,
        deductions: salaryRecord.deductions,
        netSalary: salaryRecord.netSalary,
        status: salaryRecord.status.toLowerCase(),
        paidAt: salaryRecord.paymentDate?.toISOString() || null,
        createdAt: salaryRecord.createdAt.toISOString()
      },
      message: 'Bordro kaydı başarıyla oluşturuldu'
    });
  } catch (error) {
    console.error('Error creating payroll record:', error);
    return NextResponse.json(
      { success: false, error: 'Bordro kaydı oluşturulamadı' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/employees/[id]/payroll - Update payroll record status (mark as paid)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const { salaryId, status, paymentDate } = body;

    if (!salaryId || !status) {
      return NextResponse.json(
        { success: false, error: 'Salary ID ve status gerekli' },
        { status: 400 }
      );
    }

    // Check if employee exists and owns the salary record
    const salaryRecord = await prisma.salary.findFirst({
      where: {
        id: salaryId,
        employeeId: id
      }
    });

    if (!salaryRecord) {
      return NextResponse.json(
        { success: false, error: 'Bordro kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // Update salary record
    const updatedSalary = await prisma.salary.update({
      where: { id: salaryId },
      data: {
        status: status.toUpperCase(),
        paymentDate: paymentDate ? new Date(paymentDate) : salaryRecord.paymentDate
      }
    });

    const period = `${updatedSalary.year}-${updatedSalary.month.toString().padStart(2, '0')}`;

    return NextResponse.json({
      success: true,
      data: {
        id: updatedSalary.id,
        period,
        status: updatedSalary.status.toLowerCase(),
        paidAt: updatedSalary.paymentDate?.toISOString() || null,
        updatedAt: updatedSalary.updatedAt.toISOString()
      },
      message: 'Bordro durumu güncellendi'
    });
  } catch (error) {
    console.error('Error updating payroll record:', error);
    return NextResponse.json(
      { success: false, error: 'Bordro durumu güncellenemedi' },
      { status: 500 }
    );
  }
}