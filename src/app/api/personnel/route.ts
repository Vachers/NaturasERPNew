import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel - Tüm çalışanları getir
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const department = searchParams.get("department") || "all";
    const isActive = searchParams.get("isActive") || "all";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") as "asc" | "desc" || "desc";

    // Build where conditions
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { position: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (department !== "all") {
      where.department = department;
    }
    
    if (isActive !== "all") {
      where.isActive = isActive === "true";
    }

    const [employees, totalCount] = await Promise.all([
      prisma.employee.findMany({
        where,
        include: {
          _count: {
            select: {
              attendances: true,
              salaries: true
            }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      prisma.employee.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: employees,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Personnel API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan listesi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/personnel - Yeni çalışan oluştur
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      code,
      name,
      email,
      phone,
      position,
      department,
      salary,
      hireDate,
      address,
      notes
    } = body;

    // Kod benzersizliği kontrolü
    if (code) {
      const existingEmployee = await prisma.employee.findUnique({
        where: { code }
      });
      if (existingEmployee) {
        return NextResponse.json(
          { success: false, error: 'Bu çalışan kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    // Email benzersizliği kontrolü
    if (email) {
      const existingEmail = await prisma.employee.findFirst({
        where: { email }
      });
      if (existingEmail) {
        return NextResponse.json(
          { success: false, error: 'Bu email adresi zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const employee = await prisma.employee.create({
      data: {
        code: code || `EMP-${Date.now()}`,
        name,
        email,
        phone,
        position,
        department,
        salary: salary ? parseFloat(salary) : null,
        hireDate: new Date(hireDate),
        address,
        notes,
        isActive: true
      },
      include: {
        _count: {
          select: {
            attendances: true,
            salaries: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: employee,
      message: 'Çalışan başarıyla oluşturuldu'
    }, { status: 201 });
  } catch (error) {
    console.error('Personnel Create Error:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}