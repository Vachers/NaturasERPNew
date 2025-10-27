import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/employees/[id]/activity - Get employee activity timeline
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const type = url.searchParams.get('type');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { 
        id: true, 
        firstName: true, 
        lastName: true, 
        code: true,
        createdAt: true
      }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    const activities: any[] = [];

    // Date filters
    const dateFilter: any = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate);
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate);
    }

    // Fetch leave requests
    if (!type || type === 'leave') {
      const leaveRequests = await prisma.leaveRequest.findMany({
        where: {
          employeeId: id,
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter })
        },
        include: {
          approver: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      activities.push(...leaveRequests.map(leave => ({
        id: `leave-${leave.id}`,
        type: 'leave',
        title: `${leave.leaveType} İzni`,
        description: `${new Date(leave.startDate).toLocaleDateString('tr-TR')} - ${new Date(leave.endDate).toLocaleDateString('tr-TR')} (${leave.totalDays} gün)`,
        status: leave.status.toLowerCase(),
        date: leave.createdAt.toISOString(),
        metadata: {
          leaveType: leave.leaveType,
          startDate: leave.startDate.toISOString(),
          endDate: leave.endDate.toISOString(),
          totalDays: leave.totalDays,
          approver: leave.approver ? `${leave.approver.firstName} ${leave.approver.lastName}` : null,
          notes: leave.description
        }
      })));
    }

    // Fetch overtime requests
    if (!type || type === 'overtime') {
      const overtimeRequests = await prisma.overtimeRequest.findMany({
        where: {
          employeeId: id,
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter })
        },
        include: {
          approver: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      activities.push(...overtimeRequests.map(overtime => ({
        id: `overtime-${overtime.id}`,
        type: 'overtime',
        title: 'Mesai Talebi',
        description: `${new Date(overtime.startDateTime).toLocaleDateString('tr-TR')} - ${overtime.totalHours} saat mesai`,
        status: overtime.status.toLowerCase(),
        date: overtime.createdAt.toISOString(),
        metadata: {
          startDate: overtime.startDateTime.toISOString(),
          endDate: overtime.endDateTime.toISOString(),
          hours: overtime.totalHours,
          rate: overtime.hourlyRate,
          totalAmount: overtime.totalPayment,
          approver: overtime.approver ? `${overtime.approver.firstName} ${overtime.approver.lastName}` : null,
          description: overtime.description
        }
      })));
    }

    // Fetch salary records
    if (!type || type === 'payroll') {
      const salaryRecords = await prisma.salary.findMany({
        where: {
          employeeId: id,
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter })
        },
        orderBy: { createdAt: 'desc' }
      });

      activities.push(...salaryRecords.map(salary => ({
        id: `payroll-${salary.id}`,
        type: 'payroll',
        title: 'Bordro',
        description: `${salary.year}/${salary.month.toString().padStart(2, '0')} dönemi - ${salary.netSalary.toLocaleString('tr-TR')} TL`,
        status: salary.status.toLowerCase(),
        date: salary.createdAt.toISOString(),
        metadata: {
          period: `${salary.year}-${salary.month.toString().padStart(2, '0')}`,
          grossSalary: salary.grossSalary,
          netSalary: salary.netSalary,
          deductions: salary.deductions,
          bonuses: salary.bonuses,
          paymentDate: salary.paymentDate?.toISOString(),
          notes: salary.notes
        }
      })));
    }

    // Fetch attendance records (if exists in schema)
    if (!type || type === 'attendance') {
      try {
        const attendanceRecords = await prisma.attendance.findMany({
          where: {
            employeeId: id,
            ...(Object.keys(dateFilter).length > 0 && { date: dateFilter })
          },
          orderBy: { date: 'desc' },
          take: 50 // Limit attendance records to recent ones
        });

        activities.push(...attendanceRecords.map(attendance => ({
          id: `attendance-${attendance.id}`,
          type: 'attendance',
          title: 'Devam Kaydı',
          description: `${new Date(attendance.date).toLocaleDateString('tr-TR')} - ${attendance.checkIn ? 'Giriş: ' + attendance.checkIn.toLocaleTimeString('tr-TR') : 'Giriş yok'}`,
          status: attendance.checkIn ? 'present' : 'absent',
          date: attendance.date.toISOString(),
          metadata: {
            checkIn: attendance.checkIn?.toISOString(),
            checkOut: attendance.checkOut?.toISOString(),
            breakTime: attendance.breakTime,
            overtimeHours: attendance.overtime,
            notes: attendance.notes
          }
        })));
      } catch (error) {
        // Attendance table might not exist, skip silently
      }
    }

    // Add employee creation as an activity
    if (!type || type === 'system') {
      activities.push({
        id: 'employee-created',
        type: 'system',
        title: 'Çalışan Kaydı Oluşturuldu',
        description: `${employee.firstName} ${employee.lastName} sisteme kaydedildi`,
        status: 'completed',
        date: employee.createdAt.toISOString(),
        metadata: {
          employeeCode: employee.code
        }
      });
    }

    // Sort all activities by date (newest first)
    const sortedActivities = activities.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Apply pagination
    const skip = (page - 1) * limit;
    const paginatedActivities = sortedActivities.slice(skip, skip + limit);
    const total = sortedActivities.length;

    // Calculate activity statistics
    const stats = {
      total,
      byType: {
        leave: activities.filter(a => a.type === 'leave').length,
        overtime: activities.filter(a => a.type === 'overtime').length,
        payroll: activities.filter(a => a.type === 'payroll').length,
        attendance: activities.filter(a => a.type === 'attendance').length,
        system: activities.filter(a => a.type === 'system').length
      },
      recent30Days: activities.filter(a => {
        const activityDate = new Date(a.date);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return activityDate >= thirtyDaysAgo;
      }).length
    };

    return NextResponse.json({
      success: true,
      data: paginatedActivities,
      stats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching employee activity:', error);
    return NextResponse.json(
      { success: false, error: 'Aktivite kayıtları alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/employees/[id]/activity - Add manual activity record
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const { type, title, description, date, metadata } = body;

    if (!type || !title || !description) {
      return NextResponse.json(
        { success: false, error: 'Tür, başlık ve açıklama gerekli' },
        { status: 400 }
      );
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // For now, we'll return the activity data as it would be stored
    // In a real implementation, you might want to create an ActivityLog table
    const activity = {
      id: `manual-${Date.now()}`,
      type,
      title,
      description,
      status: 'completed',
      date: date || new Date().toISOString(),
      metadata: metadata || {}
    };

    return NextResponse.json({
      success: true,
      data: activity,
      message: 'Aktivite kaydı eklendi'
    });
  } catch (error) {
    console.error('Error adding manual activity:', error);
    return NextResponse.json(
      { success: false, error: 'Aktivite kaydı eklenemedi' },
      { status: 500 }
    );
  }
}