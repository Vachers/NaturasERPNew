import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/employees/[id]/overtime - Get employee overtime records
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');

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

    const where: any = { employeeId: id };
    
    if (status) {
      where.status = status.toUpperCase();
    }
    
    if (type) {
      where.overtimeType = type.toUpperCase();
    }

    const skip = (page - 1) * limit;

    const [overtimeRequests, total] = await Promise.all([
      prisma.overtimeRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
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
          },
          approver: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      }),
      prisma.overtimeRequest.count({ where })
    ]);

    // Transform data for frontend
    const transformedRecords = overtimeRequests.map(overtime => {
      const startTime = new Date(overtime.startDateTime);
      const endTime = new Date(overtime.endDateTime);
      
      return {
        id: overtime.id,
        date: overtime.startDateTime.toISOString().split('T')[0],
        startTime: startTime.toLocaleTimeString('tr-TR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        endTime: endTime.toLocaleTimeString('tr-TR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        totalHours: overtime.totalHours,
        rate: overtime.multiplier,
        totalAmount: overtime.totalPayment || 0,
        status: overtime.status.toLowerCase(),
        description: overtime.description,
        reason: overtime.reason,
        approvedBy: overtime.approver ? 
          `${overtime.approver.firstName} ${overtime.approver.lastName}` : null,
        approvedAt: overtime.approvedAt?.toISOString() || null,
        createdAt: overtime.createdAt.toISOString(),
        updatedAt: overtime.updatedAt.toISOString()
      };
    });

    return NextResponse.json({
      success: true,
      data: transformedRecords,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching employee overtime records:', error);
    return NextResponse.json(
      { success: false, error: 'Mesai kayıtları alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/employees/[id]/overtime - Create new overtime request
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const {
      startDateTime,
      endDateTime,
      totalHours,
      overtimeType,
      reason,
      description,
      hourlyRate,
      multiplier = 1.5
    } = body;

    // Validate required fields
    if (!startDateTime || !endDateTime || !totalHours || !reason) {
      return NextResponse.json(
        { success: false, error: 'Gerekli alanlar eksik' },
        { status: 400 }
      );
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { id: true, baseSalary: true }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Calculate payment if hourly rate is not provided
    const calculatedHourlyRate = hourlyRate || (employee.baseSalary ? employee.baseSalary / 22 / 8 : 0);
    const totalPayment = calculatedHourlyRate * parseFloat(totalHours) * parseFloat(multiplier);

    // Generate unique request number
    const requestNumber = `OVT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create overtime request
    const overtimeRequest = await prisma.overtimeRequest.create({
      data: {
        requestNumber,
        employeeId: id,
        startDateTime: new Date(startDateTime),
        endDateTime: new Date(endDateTime),
        totalHours: parseFloat(totalHours),
        overtimeType: overtimeType?.toUpperCase() || 'WEEKDAY',
        reason,
        description,
        hourlyRate: calculatedHourlyRate,
        multiplier: parseFloat(multiplier),
        totalPayment,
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

    const startTime = new Date(overtimeRequest.startDateTime);
    const endTime = new Date(overtimeRequest.endDateTime);

    return NextResponse.json({
      success: true,
      data: {
        id: overtimeRequest.id,
        requestNumber: overtimeRequest.requestNumber,
        date: overtimeRequest.startDateTime.toISOString().split('T')[0],
        startTime: startTime.toLocaleTimeString('tr-TR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        endTime: endTime.toLocaleTimeString('tr-TR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        totalHours: overtimeRequest.totalHours,
        rate: overtimeRequest.multiplier,
        totalAmount: overtimeRequest.totalPayment,
        status: overtimeRequest.status.toLowerCase(),
        reason: overtimeRequest.reason,
        description: overtimeRequest.description,
        createdAt: overtimeRequest.createdAt.toISOString()
      },
      message: 'Mesai talebi başarıyla oluşturuldu'
    });
  } catch (error) {
    console.error('Error creating overtime request:', error);
    return NextResponse.json(
      { success: false, error: 'Mesai talebi oluşturulamadı' },
      { status: 500 }
    );
  }
}