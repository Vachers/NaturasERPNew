import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const prisma = new PrismaClient();

// GET - Download employee document
export async function GET(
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

    // Check if physical file exists
    const filePath = join(process.cwd(), document.filePath);
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { success: false, message: 'Dosya bulunamadı' },
        { status: 404 }
      );
    }

    // Read file
    const fileBuffer = await readFile(filePath);

    // Update download count and last downloaded timestamp
    await prisma.employeeDocument.update({
      where: { id: documentId },
      data: {
        downloadCount: (document.downloadCount || 0) + 1,
        lastDownloaded: new Date(),
      },
    });

    // Return file with appropriate headers
    const response = new NextResponse(fileBuffer);
    response.headers.set('Content-Type', document.mimeType || 'application/octet-stream');
    response.headers.set('Content-Disposition', `attachment; filename="${document.originalFileName}"`);
    response.headers.set('Content-Length', document.fileSize.toString());

    return response;

  } catch (error) {
    console.error('Error downloading document:', error);
    return NextResponse.json(
      { success: false, message: 'Dosya indirilemedi' },
      { status: 500 }
    );
  }
}