import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel/attendance - Mesai kayıtlarını getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const employeeId = searchParams.get("employeeId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");

    const where: any = {};
    
    if (employeeId) {
      where.employeeId = employeeId;
    }
    
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const [attendances, totalCount] = await Promise.all([
      prisma.attendance.findMany({
        where,
        include: {
          employee: {
            select: { code: true, fullName: true, departmentId: true }
          }
        },
        orderBy: { date: 'desc' },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.attendance.count({ where })
    ]);

    // Mesai istatistiklerini hesapla
    const stats = await prisma.attendance.aggregate({
      where,
      _avg: {
        overtime: true,
        breakTime: true
      },
      _sum: {
        overtime: true,
        breakTime: true
      }
    });

    return NextResponse.json({
      success: true,
      data: attendances,
      stats: {
        totalRecords: totalCount,
        averageOvertime: stats._avg.overtime || 0,
        totalOvertime: stats._sum.overtime || 0,
        averageBreakTime: stats._avg.breakTime || 0,
        totalBreakTime: stats._sum.breakTime || 0
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Attendance API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Mesai kayıtları alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/attendance - Yeni mesai kaydı oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      employeeId,
      date,
      checkIn,
      checkOut,
      breakTime = 0,
      overtime = 0,
      notes
    } = body;

    // Aynı çalışan ve tarih için kayıt var mı kontrol et
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: new Date(date)
        }
      }
    });

    if (existingAttendance) {
      return NextResponse.json(
        { success: false, error: 'Bu çalışan için bu tarihte zaten mesai kaydı bulunuyor' },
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

    const attendance = await prisma.attendance.create({
      data: {
        employeeId,
        date: new Date(date),
        checkIn: checkIn ? new Date(checkIn) : null,
        checkOut: checkOut ? new Date(checkOut) : null,
        breakTime: parseFloat(breakTime),
        overtime: parseFloat(overtime),
        notes
      },
      include: {
        employee: {
          select: { code: true, fullName: true, departmentId: true }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: attendance,
      message: 'Mesai kaydı başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Attendance Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Mesai kaydı oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}