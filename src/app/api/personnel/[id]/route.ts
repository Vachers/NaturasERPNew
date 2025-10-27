import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel/[id] - Tek çalışanı getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        attendances: {
          take: 10,
          orderBy: { date: 'desc' }
        },
        salaries: {
          take: 12,
          orderBy: { year: 'desc', month: 'desc' }
        },
        _count: {
          select: {
            attendances: true,
            salaries: true
          }
        }
      }
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Personnel Get By ID Error:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan bilgisi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/[id] - Çalışan güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      code,
      firstName,
      lastName,
      email,
      phone,
      mobile,
      positionId,
      departmentId,
      baseSalary,
      hireDate,
      endDate,
      isActive,
      homeAddress,
      notes
    } = body;

    // Mevcut çalışanı kontrol et
    const existingEmployee = await prisma.employee.findUnique({
      where: { id }
    });

    if (!existingEmployee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Kod değiştirilmişse, benzersizliği kontrol et
    if (code && code !== existingEmployee.code) {
      const codeExists = await prisma.employee.findUnique({
        where: { code }
      });
      if (codeExists) {
        return NextResponse.json(
          { success: false, error: 'Bu çalışan kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    // Email değiştirilmişse, benzersizliği kontrol et
    if (email && email !== existingEmployee.email) {
      const emailExists = await prisma.employee.findFirst({
        where: { email }
      });
      if (emailExists) {
        return NextResponse.json(
          { success: false, error: 'Bu email adresi zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        code: code || existingEmployee.code,
        firstName: firstName || existingEmployee.firstName,
        lastName: lastName || existingEmployee.lastName,
        fullName: (firstName && lastName) ? `${firstName} ${lastName}` : existingEmployee.fullName,
        email: email !== undefined ? email : existingEmployee.email,
        phone: phone !== undefined ? phone : existingEmployee.phone,
        mobile: mobile !== undefined ? mobile : existingEmployee.mobile,
        positionId: positionId !== undefined ? positionId : existingEmployee.positionId,
        departmentId: departmentId !== undefined ? departmentId : existingEmployee.departmentId,
        baseSalary: baseSalary !== undefined ? (baseSalary ? parseFloat(baseSalary) : null) : existingEmployee.baseSalary,
        hireDate: hireDate ? new Date(hireDate) : existingEmployee.hireDate,
        endDate: endDate ? new Date(endDate) : (endDate === null ? null : existingEmployee.endDate),
        isActive: isActive !== undefined ? isActive : existingEmployee.isActive,
        homeAddress: homeAddress !== undefined ? homeAddress : existingEmployee.homeAddress,
        notes: notes !== undefined ? notes : existingEmployee.notes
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
      data: updatedEmployee,
      message: 'Çalışan başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Personnel Update Error:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/personnel/[id] - Çalışan sil (soft delete)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Mevcut çalışanı kontrol et
    const existingEmployee = await prisma.employee.findUnique({
      where: { id }
    });

    if (!existingEmployee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Soft delete - isActive'i false yap ve endDate ekle
    await prisma.employee.update({
      where: { id },
      data: {
        isActive: false,
        endDate: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Çalışan başarıyla pasif edildi'
    });
  } catch (error) {
    console.error('Personnel Delete Error:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan silinirken hata oluştu' },
      { status: 500 }
    );
  }
}