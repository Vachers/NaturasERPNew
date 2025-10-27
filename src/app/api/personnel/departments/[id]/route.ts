import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel/departments/[id] - Belirli departmanı getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        parentDepartment: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        subDepartments: {
          include: {
            _count: {
              select: {
                subDepartments: true,
                positions: true,
                employees: true
              }
            }
          }
        },
        positions: {
          include: {
            _count: {
              select: {
                employees: true
              }
            }
          }
        },
        employees: {
          select: {
            id: true,
            code: true,
            firstName: true,
            lastName: true,
            fullName: true,
            email: true,
            phone: true,
            isActive: true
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

    if (!department) {
      return NextResponse.json(
        { success: false, error: 'Departman bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: department
    });
  } catch (error) {
    console.error('Department Get Error:', error);
    return NextResponse.json(
      { success: false, error: 'Departman bilgisi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/departments/[id] - Departmanı güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { 
      code,
      name,
      description,
      parentDepartmentId,
      managerId,
      costCenter,
      budget,
      location,
      isActive
    } = body;

    // Departman varlık kontrolü
    const existingDepartment = await prisma.department.findUnique({
      where: { id }
    });
    if (!existingDepartment) {
      return NextResponse.json(
        { success: false, error: 'Departman bulunamadı' },
        { status: 404 }
      );
    }

    // Kod benzersizliği kontrolü (kendi kaydı hariç)
    if (code && code !== existingDepartment.code) {
      const duplicateCode = await prisma.department.findFirst({
        where: { 
          code,
          id: { not: id }
        }
      });
      if (duplicateCode) {
        return NextResponse.json(
          { success: false, error: 'Bu departman kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    // Üst departman varlık kontrolü
    if (parentDepartmentId && parentDepartmentId !== existingDepartment.parentDepartmentId) {
      const parentDepartment = await prisma.department.findUnique({
        where: { id: parentDepartmentId }
      });
      if (!parentDepartment) {
        return NextResponse.json(
          { success: false, error: 'Geçersiz üst departman' },
          { status: 400 }
        );
      }
      
      // Döngüsel bağımlılık kontrolü
      if (parentDepartmentId === id) {
        return NextResponse.json(
          { success: false, error: 'Departman kendi alt departmanı olamaz' },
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
    let level = existingDepartment.level;
    if (parentDepartmentId !== existingDepartment.parentDepartmentId) {
      if (parentDepartmentId) {
        const parent = await prisma.department.findUnique({
          where: { id: parentDepartmentId }
        });
        level = (parent?.level || 0) + 1;
      } else {
        level = 1;
      }
    }

    const department = await prisma.department.update({
      where: { id },
      data: {
        code: code || existingDepartment.code,
        name: name || existingDepartment.name,
        description,
        parentDepartmentId: parentDepartmentId || null,
        managerId: managerId || null,
        costCenter,
        budget: budget ? parseFloat(budget) : null,
        location,
        level,
        isActive: isActive !== undefined ? isActive : existingDepartment.isActive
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
      message: 'Departman başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Department Update Error:', error);
    return NextResponse.json(
      { success: false, error: 'Departman güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/personnel/departments/[id] - Departmanı sil
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Departman varlık kontrolü
    const existingDepartment = await prisma.department.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            subDepartments: true,
            positions: true,
            employees: true
          }
        }
      }
    });

    if (!existingDepartment) {
      return NextResponse.json(
        { success: false, error: 'Departman bulunamadı' },
        { status: 404 }
      );
    }

    // Alt departman kontrolü
    if (existingDepartment._count.subDepartments > 0) {
      return NextResponse.json(
        { success: false, error: 'Alt departmanı bulunan departman silinemez' },
        { status: 400 }
      );
    }

    // Pozisyon kontrolü
    if (existingDepartment._count.positions > 0) {
      return NextResponse.json(
        { success: false, error: 'Pozisyonu bulunan departman silinemez' },
        { status: 400 }
      );
    }

    // Çalışan kontrolü
    if (existingDepartment._count.employees > 0) {
      return NextResponse.json(
        { success: false, error: 'Çalışanı bulunan departman silinemez' },
        { status: 400 }
      );
    }

    await prisma.department.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Departman başarıyla silindi'
    });
  } catch (error) {
    console.error('Department Delete Error:', error);
    return NextResponse.json(
      { success: false, error: 'Departman silinirken hata oluştu' },
      { status: 500 }
    );
  }
}