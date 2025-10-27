import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel/salary - Maaş kayıtlarını getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const employeeId = searchParams.get("employeeId");
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");

    const where: any = {};
    
    if (employeeId) {
      where.employeeId = employeeId;
    }
    
    if (year) {
      where.year = parseInt(year);
    }
    
    if (month) {
      where.month = parseInt(month);
    }
    
    if (status) {
      where.status = status;
    }

    const [salaries, totalCount] = await Promise.all([
      prisma.salary.findMany({
        where,
        include: {
          employee: {
            select: { code: true, fullName: true, departmentId: true, positionId: true }
          }
        },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.salary.count({ where })
    ]);

    // Maaş istatistiklerini hesapla
    const stats = await prisma.salary.aggregate({
      where,
      _avg: {
        grossSalary: true,
        netSalary: true,
        deductions: true,
        bonuses: true
      },
      _sum: {
        grossSalary: true,
        netSalary: true,
        deductions: true,
        bonuses: true
      }
    });

    return NextResponse.json({
      success: true,
      data: salaries,
      stats: {
        totalRecords: totalCount,
        averageGrossSalary: stats._avg.grossSalary || 0,
        totalGrossSalary: stats._sum.grossSalary || 0,
        averageNetSalary: stats._avg.netSalary || 0,
        totalNetSalary: stats._sum.netSalary || 0,
        totalDeductions: stats._sum.deductions || 0,
        totalBonuses: stats._sum.bonuses || 0
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Salary API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Maaş kayıtları alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/salary - Yeni maaş kaydı oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      employeeId,
      month,
      year,
      grossSalary,
      netSalary,
      deductions = 0,
      bonuses = 0,
      paymentDate,
      status = 'PENDING',
      notes
    } = body;

    // Aynı çalışan, ay ve yıl için kayıt var mı kontrol et
    const existingSalary = await prisma.salary.findUnique({
      where: {
        employeeId_month_year: {
          employeeId,
          month: parseInt(month),
          year: parseInt(year)
        }
      }
    });

    if (existingSalary) {
      return NextResponse.json(
        { success: false, error: 'Bu çalışan için bu ay/yıl kombinasyonunda zaten maaş kaydı bulunuyor' },
        { status: 400 }
      );
    }

    // Çalışan var mı kontrol et
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    const salary = await prisma.salary.create({
      data: {
        employeeId,
        month: parseInt(month),
        year: parseInt(year),
        grossSalary: parseFloat(grossSalary),
        netSalary: parseFloat(netSalary),
        deductions: deductions ? parseFloat(deductions) : null,
        bonuses: bonuses ? parseFloat(bonuses) : null,
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        status: status as any,
        notes
      },
      include: {
        employee: {
          select: { code: true, fullName: true, departmentId: true, positionId: true }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: salary,
      message: 'Maaş kaydı başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Salary Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Maaş kaydı oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}