import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/personnel/employees/[id] - Get employee by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const employee = await prisma.employee.findUnique({
      where: { id },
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
        },
        skills: {
          select: {
            id: true,
            skillName: true,
            skillCategory: true,
            proficiencyLevel: true,
            yearsOfExperience: true,
            certificationDate: true,
            expiryDate: true
          }
        },
        documents: {
          select: {
            id: true,
            documentType: true,
            title: true,
            fileName: true,
            uploadedAt: true,
            expiryDate: true,
            isConfidential: true
          }
        },
        emergencyContacts: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            relationship: true,
            phone: true,
            mobile: true,
            priority: true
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
    console.error('Error fetching employee:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan bilgisi alınamadı' },
      { status: 500 }
    );
  }
}

// PUT /api/personnel/employees/[id] - Update employee
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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
      endDate,
      employmentType,
      workLocation,
      contractType,
      baseSalary,
      currency = 'TRY',
      nationalId,
      maritalStatus,
      dateOfBirth,
      gender,
      nationality,
      bloodType,
      homeAddress,
      homeCity,
      homePostalCode,
      bankAccountNumber,
      bankName,
      iban,
      notes,
      isActive
    } = body;

    // Check if employee exists
    const existingEmployee = await prisma.employee.findUnique({
      where: { id }
    });

    if (!existingEmployee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Check for unique constraints (excluding current employee)
    if (nationalId && nationalId !== existingEmployee.nationalId) {
      const duplicateNationalId = await prisma.employee.findFirst({
        where: {
          nationalId,
          id: { not: id }
        }
      });

      if (duplicateNationalId) {
        return NextResponse.json(
          { success: false, error: 'Bu T.C. kimlik numarası zaten kullanımda' },
          { status: 409 }
        );
      }
    }

    if (employeeNumber && employeeNumber !== existingEmployee.employeeNumber) {
      const duplicateEmployeeNumber = await prisma.employee.findFirst({
        where: {
          employeeNumber,
          id: { not: id }
        }
      });

      if (duplicateEmployeeNumber) {
        return NextResponse.json(
          { success: false, error: 'Bu personel numarası zaten kullanımda' },
          { status: 409 }
        );
      }
    }

    // Create fullName if firstName or lastName changed
    const fullName = firstName && lastName ? `${firstName} ${lastName}` : existingEmployee.fullName;

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        ...(code && { code }),
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(fullName && { fullName }),
        ...(email && { email }),
        ...(phone !== undefined && { phone }),
        ...(mobile !== undefined && { mobile }),
        ...(departmentId !== undefined && { departmentId }),
        ...(positionId !== undefined && { positionId }),
        ...(employeeNumber !== undefined && { employeeNumber }),
        ...(hireDate && { hireDate: new Date(hireDate) }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
        ...(employmentType && { employmentType: employmentType as any }),
        ...(workLocation && { workLocation: workLocation as any }),
        ...(contractType && { contractType: contractType as any }),
        ...(baseSalary !== undefined && { baseSalary: baseSalary ? parseFloat(baseSalary) : null }),
        ...(currency && { currency }),
        ...(nationalId !== undefined && { nationalId }),
        ...(maritalStatus && { maritalStatus: maritalStatus as any }),
        ...(dateOfBirth !== undefined && { dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null }),
        ...(gender && { gender: gender as any }),
        ...(nationality !== undefined && { nationality }),
        ...(bloodType && { bloodType: bloodType as any }),
        ...(homeAddress !== undefined && { homeAddress }),
        ...(homeCity !== undefined && { homeCity }),
        ...(homePostalCode !== undefined && { homePostalCode }),
        ...(bankAccountNumber !== undefined && { bankAccountNumber }),
        ...(bankName !== undefined && { bankName }),
        ...(iban !== undefined && { iban }),
        ...(notes !== undefined && { notes }),
        ...(isActive !== undefined && { isActive }),
        updatedBy: 'system' // TODO: Get from session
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
      data: updatedEmployee,
      message: 'Çalışan başarıyla güncellendi'
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan güncellenemedi' },
      { status: 500 }
    );
  }
}

// DELETE /api/personnel/employees/[id] - Soft delete employee (set isActive = false)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingEmployee = await prisma.employee.findUnique({
      where: { id }
    });

    if (!existingEmployee) {
      return NextResponse.json(
        { success: false, error: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Soft delete - set isActive to false and endDate to current date
    const deletedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        isActive: false,
        endDate: new Date(),
        updatedBy: 'system' // TODO: Get from session
      }
    });

    return NextResponse.json({
      success: true,
      data: deletedEmployee,
      message: 'Çalışan pasif duruma getirildi'
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    return NextResponse.json(
      { success: false, error: 'Çalışan silinemedi' },
      { status: 500 }
    );
  }
}