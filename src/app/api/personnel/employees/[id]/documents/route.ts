import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import { join, extname } from 'path';
import { existsSync } from 'fs';

const prisma = new PrismaClient();

// GET - Fetch employee documents
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;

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

    // Fetch employee documents
    const documents = await prisma.employeeDocument.findMany({
      where: { employeeId },
      orderBy: { uploadedAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: documents,
    });

  } catch (error) {
    console.error('Error fetching employee documents:', error);
    return NextResponse.json(
      { success: false, message: 'Belgeler getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST - Upload new document
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;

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

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const documentType = formData.get('documentType') as string;
    const isConfidential = formData.get('isConfidential') === 'true';
    const expiryDate = formData.get('expiryDate') as string | null;
    const notes = formData.get('notes') as string | null;

    if (!file || !title || !documentType) {
      return NextResponse.json(
        { success: false, message: 'Gerekli alanlar eksik' },
        { status: 400 }
      );
    }

    // File size limit (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, message: 'Dosya boyutu 10MB\'dan büyük olamaz' },
        { status: 400 }
      );
    }

    // Allowed file types
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'text/plain'
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Desteklenmeyen dosya türü' },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'uploads', 'documents', employeeId);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const fileExt = extname(file.name);
    const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = join(uploadDir, fileName);
    const relativePath = join('uploads', 'documents', employeeId, fileName);

    // Save file
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    // Save document record to database
    const document = await prisma.employeeDocument.create({
      data: {
        employeeId,
        documentType: documentType as any,
        title,
        fileName: fileName,
        originalFileName: file.name,
        filePath: relativePath,
        fileSize: file.size,
        mimeType: file.type,
        isConfidential,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        notes,
        uploadedBy: 'SYSTEM', // Could be session user ID in the future
        downloadCount: 0,
      },
    });

    return NextResponse.json({
      success: true,
      data: document,
      message: 'Belge başarıyla yüklendi',
    });

  } catch (error) {
    console.error('Error uploading document:', error);
    return NextResponse.json(
      { success: false, message: 'Belge yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}