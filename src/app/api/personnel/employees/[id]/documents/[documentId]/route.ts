import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unlink } from 'fs/promises';
import { join } from 'path';

// DELETE - Delete Employee Document
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; documentId: string } }
) {
  try {
    const employeeId = params.id;
    const documentId = params.documentId;

    // Get document info first
    const document = await prisma.employeeDocument.findFirst({
      where: {
        id: documentId,
        employeeId // Ensure the document belongs to this employee
      }
    });

    if (!document) {
      return NextResponse.json({
        success: false,
        message: 'Belge bulunamadı'
      }, { status: 404 });
    }

    // Delete file from disk
    try {
      const fullPath = join(process.cwd(), 'uploads', document.filePath);
      await unlink(fullPath);
    } catch (fileError) {
      console.error('File deletion error:', fileError);
      // Continue with database deletion even if file deletion fails
    }

    // Delete from database
    await prisma.employeeDocument.delete({
      where: { id: documentId }
    });

    return NextResponse.json({
      success: true,
      message: 'Belge başarıyla silindi'
    });

  } catch (error) {
    console.error('Document deletion error:', error);
    return NextResponse.json({
      success: false,
      message: 'Belge silinirken hata oluştu'
    }, { status: 500 });
  }
}

// PUT - Update Employee Document
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; documentId: string } }
) {
  try {
    const employeeId = params.id;
    const documentId = params.documentId;
    const body = await req.json();

    const { title, documentType, isConfidential, expiryDate, notes } = body;

    // Check if document exists and belongs to this employee
    const existingDocument = await prisma.employeeDocument.findFirst({
      where: {
        id: documentId,
        employeeId
      }
    });

    if (!existingDocument) {
      return NextResponse.json({
        success: false,
        message: 'Belge bulunamadı'
      }, { status: 404 });
    }

    // Update document
    const updatedDocument = await prisma.employeeDocument.update({
      where: { id: documentId },
      data: {
        title: title || existingDocument.title,
        documentType: documentType || existingDocument.documentType,
        isConfidential: isConfidential !== undefined ? isConfidential : existingDocument.isConfidential,
        expiryDate: expiryDate ? new Date(expiryDate) : existingDocument.expiryDate,
        notes: notes !== undefined ? notes : existingDocument.notes
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Belge bilgileri güncellendi',
      data: updatedDocument
    });

  } catch (error) {
    console.error('Document update error:', error);
    return NextResponse.json({
      success: false,
      message: 'Belge güncellenirken hata oluştu'
    }, { status: 500 });
  }
}