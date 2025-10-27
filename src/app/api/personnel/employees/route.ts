import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Helper function to generate employee code
async function generateEmployeeCode(): Promise<string> {
  const lastEmployee = await prisma.employee.findFirst({
    orderBy: { code: 'desc' }
  });
  
  if (!lastEmployee) {
    return 'EMP001';
  }
  
  const lastNumber = parseInt(lastEmployee.code.replace('EMP', ''));
  const newNumber = lastNumber + 1;
  return `EMP${newNumber.toString().padStart(3, '0')}`;
}

// GET /api/personnel/employees - List all employees
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';
    const departmentId = searchParams.get('departmentId');
    const isActive = searchParams.get('isActive');

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (departmentId) {
      where.departmentId = departmentId;
    }
    
    if (isActive !== null && isActive !== undefined && isActive !== '') {
      where.isActive = isActive === 'true';
    }

    const employees = await prisma.employee.findMany({
      where,
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        position: {
          select: {
            id: true,
            title: true,
            department: {
              select: {
                name: true
              }
            }
          }
        }
      },
      orderBy: [
        { isActive: 'desc' },
        { createdAt: 'desc' }
      ],
      skip: (page - 1) * limit,
      take: limit
    });

    const totalCount = await prisma.employee.count({ where });

    return NextResponse.json({
      success: true,
      data: employees,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan listesi alınamadı' },
      { status: 500 }
    );
  }
}

// POST /api/personnel/employees - Create new employee
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      code,
      firstName,
      lastName,
      email,
      phone,
      mobile,
      departmentId,
      positionId,
      employeeNumber,
      hireDate,
      employmentType = 'FULL_TIME',
      workLocation = 'OFFICE',
      contractType = 'PERMANENT',
      baseSalary,
      currency = 'TRY',
      nationalId,
      maritalStatus = 'SINGLE',
      notes
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !email || !hireDate) {
      return NextResponse.json(
        { success: false, error: 'Ad, soyad, e-posta ve işe başlama tarihi zorunludur' },
        { status: 400 }
      );
    }

    // Generate code if not provided
    const finalCode = code || await generateEmployeeCode();

    // Check for unique constraints
    const existingEmployee = await prisma.employee.findFirst({
      where: {
        OR: [
          { code: finalCode },
          { email: email },
          ...(nationalId ? [{ nationalId: nationalId }] : []),
          ...(employeeNumber ? [{ employeeNumber: employeeNumber }] : [])
        ]
      }
    });

    if (existingEmployee) {
      let errorMessage = 'Bu ';
      if (existingEmployee.code === finalCode) errorMessage += 'kod ';
      if (existingEmployee.email === email) errorMessage += 'e-posta ';
      if (existingEmployee.nationalId === nationalId) errorMessage += 'T.C. kimlik no ';
      if (existingEmployee.employeeNumber === employeeNumber) errorMessage += 'personel no ';
      errorMessage += 'zaten kullanımda';
      
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 409 }
      );
    }

    // Create fullName
    const fullName = `${firstName} ${lastName}`;

    const employee = await prisma.employee.create({
      data: {
        code: finalCode,
        firstName,
        lastName,
        fullName,
        email,
        phone,
        mobile,
        departmentId,
        positionId,
        employeeNumber,
        hireDate: new Date(hireDate),
        employmentType: employmentType as any,
        workLocation: workLocation as any,
        contractType: contractType as any,
        baseSalary: baseSalary ? parseFloat(baseSalary) : null,
        currency,
        nationalId,
        maritalStatus: maritalStatus as any,
        careerLevel: 'JUNIOR' as any,
        notes,
        createdBy: 'system' // TODO: Get from session
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        position: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: employee,
      message: 'Çalışan başarıyla oluşturuldu'
    });
  } catch (error) {
    console.error('Error creating employee:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan oluşturulamadı' },
      { status: 500 }
    );
  }
}