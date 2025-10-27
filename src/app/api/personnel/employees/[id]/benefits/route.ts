import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Employee Benefits
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;

    const benefits = await prisma.employeeBenefit.findMany({
      where: {
        employeeId: employeeId
      },
      include: {
        benefitType: true
      },
      orderBy: {
        startDate: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      data: benefits
    });

  } catch (error) {
    console.error('Employee benefits fetch error:', error);
    return NextResponse.json({
      success: false,
      message: 'Yan haklar alınamadı'
    }, { status: 500 });
  }
}

// POST - Add Employee Benefit
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const body = await req.json();
    
    const { benefitTypeId, value, startDate, endDate, notes } = body;

    // Validate required fields
    if (!benefitTypeId || !value || !startDate) {
      return NextResponse.json({
        success: false,
        message: 'Gerekli alanlar eksik'
      }, { status: 400 });
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId }
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        message: 'Çalışan bulunamadı'
      }, { status: 404 });
    }

    // Create new benefit
    const newBenefit = await prisma.employeeBenefit.create({
      data: {
        employeeId,
        benefitTypeId,
        amount: parseFloat(value),
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        status: 'ACTIVE',
        notes,
        assignedBy: 'system' // TODO: Get from session
      },
      include: {
        benefitType: true
      }
    });

    return NextResponse.json({
      success: true,
      data: newBenefit,
      message: 'Yan hak başarıyla eklendi'
    });

  } catch (error) {
    console.error('Employee benefit creation error:', error);
    return NextResponse.json({
      success: false,
      message: 'Yan hak eklenemedi'
    }, { status: 500 });
  }
}

// PUT - Update Employee Benefit Status
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const body = await req.json();
    
    const { benefitId, status, endDate } = body;

    if (!benefitId) {
      return NextResponse.json({
        success: false,
        message: 'Yan hak ID gerekli'
      }, { status: 400 });
    }

    // Update benefit status
    const updatedBenefit = await prisma.employeeBenefit.update({
      where: {
        id: benefitId,
        employeeId // Ensure the benefit belongs to this employee
      },
      data: {
        status,
        endDate: endDate ? new Date(endDate) : null
      },
      include: {
        benefitType: true
      }
    });

    return NextResponse.json({
      success: true,
      data: updatedBenefit,
      message: 'Yan hak durumu güncellendi'
    });

  } catch (error) {
    console.error('Employee benefit update error:', error);
    return NextResponse.json({
      success: false,
      message: 'Yan hak güncellenemedi'
    }, { status: 500 });
  }
}

// DELETE - Remove Employee Benefit
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(req.url);
    const benefitId = searchParams.get('benefitId');

    if (!benefitId) {
      return NextResponse.json({
        success: false,
        message: 'Yan hak ID gerekli'
      }, { status: 400 });
    }

    // Delete benefit
    await prisma.employeeBenefit.delete({
      where: {
        id: benefitId,
        employeeId // Ensure the benefit belongs to this employee
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Yan hak başarıyla silindi'
    });

  } catch (error) {
    console.error('Employee benefit deletion error:', error);
    return NextResponse.json({
      success: false,
      message: 'Yan hak silinemedi'
    }, { status: 500 });
  }
}