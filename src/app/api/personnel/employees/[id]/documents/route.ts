import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile, unlink, mkdir } from 'fs/promises';
import { join } from 'path';

// GET - Employee Documents
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;

    const documents = await prisma.employeeDocument.findMany({
      where: {
        employeeId: employeeId
      },
      orderBy: {
        uploadedAt: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      data: documents
    });

  } catch (error) {
    console.error('Employee documents fetch error:', error);
    return NextResponse.json({
      success: false,
      message: 'Belgeler alınamadı'
    }, { status: 500 });
  }
}

// POST - Upload Employee Document
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const formData = await req.formData();
    
    const file = formData.get('file') as File;
    const documentType = formData.get('documentType') as string;
    const title = formData.get('title') as string;
    const issueDate = formData.get('issueDate') as string;
    const expiryDate = formData.get('expiryDate') as string;
    const isConfidential = formData.get('isConfidential') === 'true';
    const documentNumber = formData.get('documentNumber') as string;
    const issuingAuthority = formData.get('issuingAuthority') as string;

    // Validate required fields
    if (!file || !documentType || !title) {
      return NextResponse.json({
        success: false,
        message: 'Gerekli alanlar eksik'
      }, { status: 400 });
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId }
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        message: 'Çalışan bulunamadı'
      }, { status: 404 });
    }

    // Create upload directory
    const uploadDir = join(process.cwd(), 'uploads', 'employees', employeeId, 'documents');
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name}`;
    const filePath = join(uploadDir, fileName);
    const relativePath = join('employees', employeeId, 'documents', fileName);

    // Save file to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Save document info to database
    const newDocument = await prisma.employeeDocument.create({
      data: {
        employeeId,
        documentType: documentType as any,
        title,
        fileName,
        originalFileName: file.name,
        filePath: relativePath,
        fileSize: file.size,
        mimeType: file.type,
        documentNumber,
        issueDate: issueDate ? new Date(issueDate) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        issuingAuthority,
        isConfidential,
        uploadedBy: 'system', // TODO: Get from session
        uploadedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      data: newDocument,
      message: 'Belge başarıyla yüklendi'
    });

  } catch (error) {
    console.error('Document upload error:', error);
    return NextResponse.json({
      success: false,
      message: 'Belge yüklenemedi'
    }, { status: 500 });
  }
}

// DELETE - Delete Employee Document
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get('documentId');

    if (!documentId) {
      return NextResponse.json({
        success: false,
        message: 'Belge ID gerekli'
      }, { status: 400 });
    }

    // Get document info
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
      message: 'Belge silinemedi'
    }, { status: 500 });
  }
}