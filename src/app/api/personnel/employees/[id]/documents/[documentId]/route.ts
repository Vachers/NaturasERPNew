import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { readFile, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const prisma = new PrismaClient();

// DELETE - Delete employee document
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; documentId: string }> }
) {
  try {
    const { id: employeeId, documentId } = await params;

    // Verify employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, message: 'Çalışan bulunamadı' },
        { status: 404 }
      );
    }

    // Find the document
    const document = await prisma.employeeDocument.findFirst({
      where: {
        id: documentId,
        employeeId,
      },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, message: 'Belge bulunamadı' },
        { status: 404 }
      );
    }

    // Delete physical file if exists
    const filePath = join(process.cwd(), document.filePath);
    if (existsSync(filePath)) {
      try {
        await unlink(filePath);
      } catch (error) {
        console.error('Error deleting physical file:', error);
        // Continue with database deletion even if physical file deletion fails
      }
    }

    // Delete from database
    await prisma.employeeDocument.delete({
      where: { id: documentId },
    });

    return NextResponse.json({
      success: true,
      message: 'Belge başarıyla silindi',
    });

  } catch (error) {
    console.error('Error deleting document:', error);
    return NextResponse.json(
      { success: false, message: 'Belge silinirken hata oluştu' },
      { status: 500 }
    );
  }
}