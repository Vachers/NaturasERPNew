import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/benefit-types - Get all benefit types
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const category = url.searchParams.get('category');
    const isActive = url.searchParams.get('isActive');

    const where: any = {};
    
    if (category) {
      where.category = category.toUpperCase();
    }
    
    if (isActive !== null) {
      where.isActive = isActive === 'true';
    }

    const skip = (page - 1) * limit;

    const [benefitTypes, total] = await Promise.all([
      prisma.benefitType.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              employeeBenefits: true
            }
          }
        }
      }),
      prisma.benefitType.count({ where })
    ]);

    // Transform data for frontend
    const transformedBenefitTypes = benefitTypes.map(benefitType => ({
      id: benefitType.id,
      code: benefitType.code,
      name: benefitType.name,
      description: benefitType.description,
      category: benefitType.category.toLowerCase(),
      isMonetary: benefitType.isMonetary,
      taxable: benefitType.taxable,
      currency: benefitType.currency,
      minimumTenure: benefitType.minimumTenure,
      eligiblePositions: benefitType.eligiblePositions ? JSON.parse(benefitType.eligiblePositions) : [],
      eligibleDepartments: benefitType.eligibleDepartments ? JSON.parse(benefitType.eligibleDepartments) : [],
      isActive: benefitType.isActive,
      assignedEmployees: benefitType._count.employeeBenefits,
      createdAt: benefitType.createdAt.toISOString(),
      updatedAt: benefitType.updatedAt.toISOString()
    }));

    // Calculate statistics
    const stats = {
      totalTypes: total,
      byCategory: benefitTypes.reduce((acc: any, bt) => {
        const category = bt.category.toLowerCase();
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {}),
      monetaryTypes: benefitTypes.filter(bt => bt.isMonetary).length,
      activeTypes: benefitTypes.filter(bt => bt.isActive).length
    };

    return NextResponse.json({
      success: true,
      data: transformedBenefitTypes,
      stats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching benefit types:', error);
    return NextResponse.json(
      { success: false, error: 'Yan hak türleri alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/benefit-types - Create new benefit type
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      code,
      name,
      description,
      category,
      isMonetary = false,
      taxable = false,
      currency = "TRY",
      minimumTenure,
      eligiblePositions = [],
      eligibleDepartments = []
    } = body;

    // Validate required fields
    if (!code || !name || !category) {
      return NextResponse.json(
        { success: false, error: 'Kod, ad ve kategori gerekli' },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existingBenefitType = await prisma.benefitType.findUnique({
      where: { code }
    });

    if (existingBenefitType) {
      return NextResponse.json(
        { success: false, error: 'Bu kod zaten kullanılıyor' },
        { status: 409 }
      );
    }

    // Create benefit type
    const benefitType = await prisma.benefitType.create({
      data: {
        code,
        name,
        description,
        category: category.toUpperCase(),
        isMonetary: Boolean(isMonetary),
        taxable: Boolean(taxable),
        currency: isMonetary ? currency : null,
        minimumTenure: minimumTenure ? parseInt(minimumTenure) : null,
        eligiblePositions: eligiblePositions.length > 0 ? JSON.stringify(eligiblePositions) : null,
        eligibleDepartments: eligibleDepartments.length > 0 ? JSON.stringify(eligibleDepartments) : null
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: benefitType.id,
        code: benefitType.code,
        name: benefitType.name,
        category: benefitType.category.toLowerCase(),
        isMonetary: benefitType.isMonetary,
        createdAt: benefitType.createdAt.toISOString()
      },
      message: 'Yan hak türü başarıyla oluşturuldu'
    });
  } catch (error) {
    console.error('Error creating benefit type:', error);
    return NextResponse.json(
      { success: false, error: 'Yan hak türü oluşturulamadı' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/benefit-types - Update benefit type
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { id, name, description, isActive, minimumTenure, eligiblePositions, eligibleDepartments } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Yan hak türü ID gerekli' },
        { status: 400 }
      );
    }

    // Check if benefit type exists
    const existingBenefitType = await prisma.benefitType.findUnique({
      where: { id }
    });

    if (!existingBenefitType) {
      return NextResponse.json(
        { success: false, error: 'Yan hak türü bulunamadı' },
        { status: 404 }
      );
    }

    // Update benefit type
    const updatedBenefitType = await prisma.benefitType.update({
      where: { id },
      data: {
        name: name || existingBenefitType.name,
        description: description !== undefined ? description : existingBenefitType.description,
        isActive: isActive !== undefined ? Boolean(isActive) : existingBenefitType.isActive,
        minimumTenure: minimumTenure !== undefined ? (minimumTenure ? parseInt(minimumTenure) : null) : existingBenefitType.minimumTenure,
        eligiblePositions: eligiblePositions !== undefined ? (eligiblePositions?.length > 0 ? JSON.stringify(eligiblePositions) : null) : existingBenefitType.eligiblePositions,
        eligibleDepartments: eligibleDepartments !== undefined ? (eligibleDepartments?.length > 0 ? JSON.stringify(eligibleDepartments) : null) : existingBenefitType.eligibleDepartments
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedBenefitType.id,
        name: updatedBenefitType.name,
        isActive: updatedBenefitType.isActive,
        updatedAt: updatedBenefitType.updatedAt.toISOString()
      },
      message: 'Yan hak türü güncellendi'
    });
  } catch (error) {
    console.error('Error updating benefit type:', error);
    return NextResponse.json(
      { success: false, error: 'Yan hak türü güncellenemedi' },
      { status: 500 }
    );
  }
}