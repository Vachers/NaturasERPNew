import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel/positions - Tüm pozisyonları getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const departmentId = searchParams.get("departmentId") || "";
    const isActive = searchParams.get("isActive") || "all";
    const sortBy = searchParams.get("sortBy") || "title";
    const sortOrder = searchParams.get("sortOrder") as "asc" | "desc" || "asc";

    // Build where conditions
    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { jobGrade: { contains: search, mode: 'insensitive' } },
        { jobFamily: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (departmentId) {
      where.departmentId = departmentId;
    }
    
    if (isActive !== "all") {
      where.isActive = isActive === "true";
    }

    const [positions, totalCount] = await Promise.all([
      prisma.position.findMany({
        where,
        include: {
          department: {
            select: {
              id: true,
              name: true,
              code: true
            }
          },
          _count: {
            select: {
              employees: true
            }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.position.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: positions,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Position API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Pozisyon listesi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/positions - Yeni pozisyon oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      code,
      title,
      description,
      departmentId,
      jobGrade,
      jobFamily,
      minSalary,
      maxSalary,
      currency,
      requiredExperience,
      requiredEducation,
      requiredSkills
    } = body;

    // Zorunlu alan kontrolü
    if (!title || !code || !departmentId) {
      return NextResponse.json(
        { success: false, error: 'Pozisyon başlığı, kodu ve departman zorunludur' },
        { status: 400 }
      );
    }

    // Kod benzersizliği kontrolü
    const existingPosition = await prisma.position.findUnique({
      where: { code }
    });
    if (existingPosition) {
      return NextResponse.json(
        { success: false, error: 'Bu pozisyon kodu zaten kullanılıyor' },
        { status: 400 }
      );
    }

    // Departman varlık kontrolü
    const department = await prisma.department.findUnique({
      where: { id: departmentId }
    });
    if (!department) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz departman' },
        { status: 400 }
      );
    }

    const position = await prisma.position.create({
      data: {
        code,
        title,
        description,
        departmentId,
        jobGrade,
        jobFamily,
        minSalary: minSalary ? parseFloat(minSalary) : null,
        maxSalary: maxSalary ? parseFloat(maxSalary) : null,
        currency: currency || "TRY",
        requiredExperience: requiredExperience ? parseInt(requiredExperience) : null,
        requiredEducation,
        requiredSkills: requiredSkills ? JSON.stringify(requiredSkills) : null,
        isActive: true
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        _count: {
          select: {
            employees: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: position,
      message: 'Pozisyon başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Position Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Pozisyon oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}