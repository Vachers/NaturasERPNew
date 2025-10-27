import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/employees/[id]/benefits - Get employee benefits
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const category = url.searchParams.get('category');

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { 
        id: true, 
        firstName: true, 
        lastName: true, 
        code: true,
        hireDate: true
      }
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

    // Get employee benefits with benefit type details
    const employeeBenefits = await prisma.employeeBenefit.findMany({
      where,
      include: {
        benefitType: {
          select: {
            id: true,
            code: true,
            name: true,
            description: true,
            category: true,
            isMonetary: true,
            taxable: true,
            currency: true
          }
        }
      },
      orderBy: { assignedAt: 'desc' }
    });

    // Filter by category if specified
    let filteredBenefits = employeeBenefits;
    if (category) {
      filteredBenefits = employeeBenefits.filter(
        benefit => benefit.benefitType.category === category.toUpperCase()
      );
    }

    // Transform data for frontend
    const transformedBenefits = filteredBenefits.map(benefit => ({
      id: benefit.id,
      benefitType: {
        id: benefit.benefitType.id,
        code: benefit.benefitType.code,
        name: benefit.benefitType.name,
        description: benefit.benefitType.description,
        category: benefit.benefitType.category.toLowerCase(),
        isMonetary: benefit.benefitType.isMonetary,
        taxable: benefit.benefitType.taxable,
        currency: benefit.benefitType.currency
      },
      startDate: benefit.startDate.toISOString(),
      endDate: benefit.endDate?.toISOString() || null,
      amount: benefit.amount,
      currency: benefit.currency,
      status: benefit.status.toLowerCase(),
      notes: benefit.notes,
      assignedBy: benefit.assignedBy,
      assignedAt: benefit.assignedAt.toISOString(),
      updatedAt: benefit.updatedAt.toISOString()
    }));

    // Calculate statistics
    const activeCount = filteredBenefits.filter(b => b.status === 'ACTIVE').length;
    const totalMonthlyValue = filteredBenefits
      .filter(b => b.status === 'ACTIVE' && b.benefitType.isMonetary)
      .reduce((sum, b) => sum + (b.amount || 0), 0);

    const categoryCounts = filteredBenefits.reduce((acc: any, benefit) => {
      const category = benefit.benefitType.category.toLowerCase();
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    return NextResponse.json({
      success: true,
      data: transformedBenefits,
      stats: {
        totalBenefits: filteredBenefits.length,
        activeBenefits: activeCount,
        totalMonthlyValue,
        categoryCounts,
        employeeHireDate: employee.hireDate.toISOString(),
        employeeTenureMonths: Math.floor(
          (Date.now() - employee.hireDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
        )
      }
    });
  } catch (error) {
    console.error('Error fetching employee benefits:', error);
    return NextResponse.json(
      { success: false, error: 'Personel yan hakları alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/employees/[id]/benefits - Assign new benefit to employee
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const {
      benefitTypeId,
      startDate,
      endDate,
      amount,
      currency,
      notes,
      assignedBy
    } = body;

    // Validate required fields
    if (!benefitTypeId || !startDate || !assignedBy) {
      return NextResponse.json(
        { success: false, error: 'Yan hak türü, başlangıç tarihi ve atayan kişi gerekli' },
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

    // Check if benefit type exists
    const benefitType = await prisma.benefitType.findUnique({
      where: { id: benefitTypeId },
      select: {
        id: true,
        name: true,
        isMonetary: true,
        currency: true,
        minimumTenure: true
      }
    });

    if (!benefitType) {
      return NextResponse.json(
        { success: false, error: 'Yan hak türü bulunamadı' },
        { status: 404 }
      );
    }

    // Check for existing active benefit of same type
    const existingBenefit = await prisma.employeeBenefit.findFirst({
      where: {
        employeeId: id,
        benefitTypeId,
        status: 'ACTIVE',
        startDate: { lte: new Date(startDate) },
        OR: [
          { endDate: null },
          { endDate: { gte: new Date(startDate) } }
        ]
      }
    });

    if (existingBenefit) {
      return NextResponse.json(
        { success: false, error: 'Bu yan hak türü için aktif bir atama zaten mevcut' },
        { status: 409 }
      );
    }

    // Create benefit assignment
    const employeeBenefit = await prisma.employeeBenefit.create({
      data: {
        employeeId: id,
        benefitTypeId,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        amount: amount ? parseFloat(amount) : null,
        currency: currency || benefitType.currency,
        status: 'ACTIVE',
        notes,
        assignedBy
      },
      include: {
        benefitType: {
          select: {
            id: true,
            code: true,
            name: true,
            category: true,
            isMonetary: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: employeeBenefit.id,
        benefitType: {
          id: employeeBenefit.benefitType.id,
          name: employeeBenefit.benefitType.name,
          category: employeeBenefit.benefitType.category.toLowerCase()
        },
        startDate: employeeBenefit.startDate.toISOString(),
        endDate: employeeBenefit.endDate?.toISOString() || null,
        amount: employeeBenefit.amount,
        currency: employeeBenefit.currency,
        status: employeeBenefit.status.toLowerCase(),
        assignedAt: employeeBenefit.assignedAt.toISOString()
      },
      message: 'Yan hak başarıyla atandı'
    });
  } catch (error) {
    console.error('Error assigning employee benefit:', error);
    return NextResponse.json(
      { success: false, error: 'Yan hak atanamadı' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/employees/[id]/benefits - Update benefit status or details
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const { benefitId, status, endDate, amount, notes } = body;

    if (!benefitId || !status) {
      return NextResponse.json(
        { success: false, error: 'Yan hak ID ve durum gerekli' },
        { status: 400 }
      );
    }

    // Check if benefit belongs to employee
    const existingBenefit = await prisma.employeeBenefit.findFirst({
      where: {
        id: benefitId,
        employeeId: id
      }
    });

    if (!existingBenefit) {
      return NextResponse.json(
        { success: false, error: 'Yan hak kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // Update benefit
    const updatedBenefit = await prisma.employeeBenefit.update({
      where: { id: benefitId },
      data: {
        status: status.toUpperCase(),
        endDate: endDate ? new Date(endDate) : existingBenefit.endDate,
        amount: amount !== undefined ? parseFloat(amount) : existingBenefit.amount,
        notes: notes !== undefined ? notes : existingBenefit.notes
      },
      include: {
        benefitType: {
          select: {
            name: true,
            category: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedBenefit.id,
        status: updatedBenefit.status.toLowerCase(),
        endDate: updatedBenefit.endDate?.toISOString() || null,
        amount: updatedBenefit.amount,
        updatedAt: updatedBenefit.updatedAt.toISOString()
      },
      message: 'Yan hak durumu güncellendi'
    });
  } catch (error) {
    console.error('Error updating employee benefit:', error);
    return NextResponse.json(
      { success: false, error: 'Yan hak durumu güncellenemedi' },
      { status: 500 }
    );
  }
}