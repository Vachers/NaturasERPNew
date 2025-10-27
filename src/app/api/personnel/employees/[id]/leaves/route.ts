import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/employees/[id]/leaves - Get employee leave records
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
      where.status = status;
    }
    
    if (type) {
      where.leaveType = type;
    }

    const skip = (page - 1) * limit;

    const [leaves, total] = await Promise.all([
      prisma.leaveRequest.findMany({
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
      prisma.leaveRequest.count({ where })
    ]);

    // Transform data for frontend
    const transformedLeaves = leaves.map(leave => ({
      id: leave.id,
      type: leave.leaveType,
      startDate: leave.startDate.toISOString(),
      endDate: leave.endDate.toISOString(),
      totalDays: leave.totalDays,
      status: leave.status.toLowerCase(),
      reason: leave.reason,
      description: leave.description,
      approvedBy: leave.approver ?
        `${leave.approver.firstName} ${leave.approver.lastName}` : null,
      approvedAt: leave.approvedAt?.toISOString() || null,
      createdAt: leave.createdAt.toISOString(),
      updatedAt: leave.updatedAt.toISOString()
    }));

    return NextResponse.json({
      success: true,
      data: transformedLeaves,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching employee leaves:', error);
    return NextResponse.json(
      { success: false, error: 'İzin kayıtları alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/employees/[id]/leaves - Create new leave request
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const {
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
      description
    } = body;

    // Validate required fields
    if (!leaveType || !startDate || !endDate || !totalDays) {
      return NextResponse.json(
        { success: false, error: 'Gerekli alanlar eksik' },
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

    // Generate unique request number
    const requestNumber = `LEV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create leave request
    const leave = await prisma.leaveRequest.create({
      data: {
        requestNumber,
        employeeId: id,
        leaveType: leaveType.toUpperCase(),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalDays: parseInt(totalDays),
        reason,
        description,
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

    return NextResponse.json({
      success: true,
      data: {
        id: leave.id,
        type: leave.leaveType,
        startDate: leave.startDate.toISOString(),
        endDate: leave.endDate.toISOString(),
        totalDays: leave.totalDays,
        status: leave.status.toLowerCase(),
        reason: leave.reason,
        description: leave.description,
        createdAt: leave.createdAt.toISOString()
      },
      message: 'İzin talebi başarıyla oluşturuldu'
    });
  } catch (error) {
    console.error('Error creating leave request:', error);
    return NextResponse.json(
      { success: false, error: 'İzin talebi oluşturulamadı' },
      { status: 500 }
    );
  }
}