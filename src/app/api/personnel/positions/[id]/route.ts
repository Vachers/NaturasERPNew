import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/personnel/positions/[id] - Belirli pozisyonu getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const position = await prisma.position.findUnique({
      where: { id },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true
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
            employees: true
          }
        }
      }
    });

    if (!position) {
      return NextResponse.json(
        { success: false, error: 'Pozisyon bulunamadı' },
        { status: 404 }
      );
    }

    // Parse JSON fields
    const positionData = {
      ...position,
      requiredSkills: position.requiredSkills ? JSON.parse(position.requiredSkills) : []
    };

    return NextResponse.json({
      success: true,
      data: positionData
    });
  } catch (error) {
    console.error('Position Get Error:', error);
    return NextResponse.json(
      { success: false, error: 'Pozisyon bilgisi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/positions/[id] - Pozisyonu güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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
      requiredSkills,
      isActive
    } = body;

    // Pozisyon varlık kontrolü
    const existingPosition = await prisma.position.findUnique({
      where: { id }
    });
    if (!existingPosition) {
      return NextResponse.json(
        { success: false, error: 'Pozisyon bulunamadı' },
        { status: 404 }
      );
    }

    // Kod benzersizliği kontrolü (kendi kaydı hariç)
    if (code && code !== existingPosition.code) {
      const duplicateCode = await prisma.position.findFirst({
        where: { 
          code,
          id: { not: id }
        }
      });
      if (duplicateCode) {
        return NextResponse.json(
          { success: false, error: 'Bu pozisyon kodu zaten kullanılıyor' },
          { status: 400 }
        );
      }
    }

    // Departman varlık kontrolü
    if (departmentId && departmentId !== existingPosition.departmentId) {
      const department = await prisma.department.findUnique({
        where: { id: departmentId }
      });
      if (!department) {
        return NextResponse.json(
          { success: false, error: 'Geçersiz departman' },
          { status: 400 }
        );
      }
    }

    const position = await prisma.position.update({
      where: { id },
      data: {
        code: code || existingPosition.code,
        title: title || existingPosition.title,
        description,
        departmentId: departmentId || existingPosition.departmentId,
        jobGrade,
        jobFamily,
        minSalary: minSalary ? parseFloat(minSalary) : null,
        maxSalary: maxSalary ? parseFloat(maxSalary) : null,
        currency: currency || existingPosition.currency,
        requiredExperience: requiredExperience ? parseInt(requiredExperience) : null,
        requiredEducation,
        requiredSkills: requiredSkills ? JSON.stringify(requiredSkills) : existingPosition.requiredSkills,
        isActive: isActive !== undefined ? isActive : existingPosition.isActive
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
      message: 'Pozisyon başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Position Update Error:', error);
    return NextResponse.json(
      { success: false, error: 'Pozisyon güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/personnel/positions/[id] - Pozisyonu sil
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Pozisyon varlık kontrolü
    const existingPosition = await prisma.position.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            employees: true
          }
        }
      }
    });

    if (!existingPosition) {
      return NextResponse.json(
        { success: false, error: 'Pozisyon bulunamadı' },
        { status: 404 }
      );
    }

    // Çalışan kontrolü
    if (existingPosition._count.employees > 0) {
      return NextResponse.json(
        { success: false, error: 'Çalışanı bulunan pozisyon silinemez' },
        { status: 400 }
      );
    }

    await prisma.position.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Pozisyon başarıyla silindi'
    });
  } catch (error) {
    console.error('Position Delete Error:', error);
    return NextResponse.json(
      { success: false, error: 'Pozisyon silinirken hata oluştu' },
      { status: 500 }
    );
  }
}