import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { readFile } from 'fs/promises';
import { join } from 'path';

// GET - Download Employee Document
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string; documentId: string } }
) {
  try {
    const employeeId = params.id;
    const documentId = params.documentId;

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

    // Read file from disk
    try {
      const fullPath = join(process.cwd(), 'uploads', document.filePath);
      const fileBuffer = await readFile(fullPath);

      // Update download count
      await prisma.employeeDocument.update({
        where: { id: documentId },
        data: {
          downloadCount: { increment: 1 },
          lastDownloaded: new Date()
        }
      });

      // Return file with proper headers
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': document.mimeType || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${document.originalFileName}"`,
          'Content-Length': document.fileSize.toString(),
        }
      });

    } catch (fileError) {
      console.error('File read error:', fileError);
      return NextResponse.json({
        success: false,
        message: 'Dosya okunamadı'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Document download error:', error);
    return NextResponse.json({
      success: false,
      message: 'Belge indirilemedi'
    }, { status: 500 });
  }
}