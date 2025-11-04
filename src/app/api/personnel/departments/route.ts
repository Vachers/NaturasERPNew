import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/departments - Tüm departmanları getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const parentId = searchParams.get("parentId") || "";
    const isActive = searchParams.get("isActive") || "all";
    const includeHierarchy = searchParams.get("includeHierarchy") === "true";
    const sortBy = searchParams.get("sortBy") || "name";
    const sortOrder = searchParams.get("sortOrder") as "asc" | "desc" || "asc";

    // Build where conditions
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { costCenter: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (parentId) {
      where.parentDepartmentId = parentId === "null" ? null : parentId;
    }
    
    if (isActive !== "all") {
      where.isActive = isActive === "true";
    }

    const include: any = {
      parentDepartment: {
        select: {
          id: true,
          name: true,
          code: true
        }
      },
      _count: {
        select: {
          subDepartments: true,
          positions: true,
          employees: true
        }
      }
    };

    if (includeHierarchy) {
      include.subDepartments = {
        include: {
          _count: {
            select: {
              subDepartments: true,
              positions: true,
              employees: true
            }
          }
        }
      };
    }

    const [departments, totalCount] = await Promise.all([
      prisma.department.findMany({
        where,
        include,
        orderBy: { [sortBy]: sortOrder },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.department.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: departments,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Department API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Departman listesi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/departments - Yeni departman oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      code,
      name,
      description,
      parentDepartmentId,
      managerId,
      costCenter,
      budget,
      location
    } = body;

    // Zorunlu alan kontrolü
    if (!name || !code) {
      return NextResponse.json(
        { success: false, error: 'Departman adı ve kodu zorunludur' },
        { status: 400 }
      );
    }

    // Kod benzersizliği kontrolü
    const existingDepartment = await prisma.department.findUnique({
      where: { code }
    });
    if (existingDepartment) {
      return NextResponse.json(
        { success: false, error: 'Bu departman kodu zaten kullanılıyor' },
        { status: 400 }
      );
    }

    // Üst departman varlık kontrolü
    if (parentDepartmentId) {
      const parentDepartment = await prisma.department.findUnique({
        where: { id: parentDepartmentId }
      });
      if (!parentDepartment) {
        return NextResponse.json(
          { success: false, error: 'Geçersiz üst departman' },
          { status: 400 }
        );
      }
    }

    // Manager varlık kontrolü
    if (managerId) {
      const manager = await prisma.employee.findUnique({
        where: { id: managerId }
      });
      if (!manager) {
        return NextResponse.json(
          { success: false, error: 'Geçersiz departman müdürü' },
          { status: 400 }
        );
      }
    }

    // Hierarchical level hesaplama
    let level = 1;
    if (parentDepartmentId) {
      const parent = await prisma.department.findUnique({
        where: { id: parentDepartmentId }
      });
      level = (parent?.level || 0) + 1;
    }

    const department = await prisma.department.create({
      data: {
        code,
        name,
        description,
        parentDepartmentId: parentDepartmentId || null,
        managerId: managerId || null,
        costCenter,
        budget: budget ? parseFloat(budget) : null,
        location,
        level,
        isActive: true
      },
      include: {
        parentDepartment: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        _count: {
          select: {
            subDepartments: true,
            positions: true,
            employees: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: department,
      message: 'Departman başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Department Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Departman oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}