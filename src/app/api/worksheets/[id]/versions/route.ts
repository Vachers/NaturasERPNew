import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/worksheets/[id]/versions - Version listesi
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gereklidir' },
        { status: 400 }
      );
    }

    // Get all versions for worksheet
    const versions = await prisma.worksheetVersion.findMany({
      where: { worksheetId: id },
      orderBy: { createdAt: 'desc' },
      take: 50, // Limit to last 50 versions
      select: {
        id: true,
        version: true,
        description: true,
        createdAt: true,
        createdBy: true,
        createdByName: true,
        size: true,
        changesSummary: true,
        isMajor: true
      }
    });

    // Get current worksheet info
    const worksheet = await prisma.worksheet.findUnique({
      where: { id },
      select: {
        name: true,
        updatedAt: true,
        status: true
      }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        worksheet: {
          id,
          name: worksheet.name,
          lastModified: worksheet.updatedAt,
          status: worksheet.status
        },
        versions: versions,
        totalVersions: versions.length,
        latestVersion: versions[0] || null
      }
    });

  } catch (error) {
    console.error('GET versions error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Version listesi alınırken hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// POST /api/worksheets/[id]/versions - Yeni version oluştur
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const {
      description,
      userId = 'current-user',
      userName = 'Kullanıcı',
      isMajor = false,
      changesSummary
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gereklidir' },
        { status: 400 }
      );
    }

    // Get current worksheet data
    const worksheet = await prisma.worksheet.findUnique({
      where: { id },
      include: {
        sheets: {
          include: {
            cells: {
              orderBy: [{ row: 'asc' }, { column: 'asc' }]
            }
          },
          orderBy: { index: 'asc' }
        }
      }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Get latest version number
    const latestVersion = await prisma.worksheetVersion.findFirst({
      where: { worksheetId: id },
      orderBy: { version: 'desc' },
      select: { version: true }
    });

    const newVersionNumber = (latestVersion?.version || 0) + 1;

    // Calculate data size
    const dataSize = JSON.stringify(worksheet).length;

    // Create new version
    const newVersion = await prisma.worksheetVersion.create({
      data: {
        worksheetId: id,
        version: newVersionNumber,
        description: description || `Version ${newVersionNumber}`,
        data: JSON.stringify({
          worksheet: {
            name: worksheet.name,
            description: worksheet.description,
            status: worksheet.status,
            visibility: worksheet.visibility,
            settings: worksheet.settings
          },
          sheets: worksheet.sheets.map(sheet => ({
            id: sheet.id,
            name: sheet.name,
            index: sheet.index,
            rowCount: sheet.rowCount,
            columnCount: sheet.columnCount,
            isActive: sheet.isActive,
            cells: sheet.cells
          }))
        }),
        size: dataSize,
        createdBy: userId,
        createdByName: userName,
        isMajor,
        changesSummary: changesSummary || `${worksheet.sheets.reduce((total, sheet) => total + sheet.cells.length, 0)} cells`
      }
    });

    // Create audit log
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: id,
        action: 'VERSION_CREATED',
        userId: userId,
        details: JSON.stringify({
          versionId: newVersion.id,
          version: newVersionNumber,
          description: description,
          size: dataSize,
          isMajor
        }),
        timestamp: new Date()
      }
    });

    // Clean up old versions (keep only last 100 versions)
    const allVersions = await prisma.worksheetVersion.findMany({
      where: { worksheetId: id },
      orderBy: { version: 'desc' },
      select: { id: true }
    });

    if (allVersions.length > 100) {
      const versionsToDelete = allVersions.slice(100);
      await prisma.worksheetVersion.deleteMany({
        where: {
          id: { in: versionsToDelete.map(v => v.id) }
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: newVersion.id,
        version: newVersion.version,
        description: newVersion.description,
        createdAt: newVersion.createdAt,
        createdBy: newVersion.createdBy,
        createdByName: newVersion.createdByName,
        size: newVersion.size,
        isMajor: newVersion.isMajor
      },
      message: `Version ${newVersionNumber} başarıyla oluşturuldu`
    }, { status: 201 });

  } catch (error) {
    console.error('POST version error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Version oluşturulurken hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/worksheets/[id]/versions - Version(ları) sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { versionIds } = body;

    if (!id || !versionIds || !Array.isArray(versionIds)) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID ve version IDs gereklidir' },
        { status: 400 }
      );
    }

    // Delete specified versions
    const deleteResult = await prisma.worksheetVersion.deleteMany({
      where: {
        worksheetId: id,
        id: { in: versionIds }
      }
    });

    return NextResponse.json({
      success: true,
      data: { deletedCount: deleteResult.count },
      message: `${deleteResult.count} version başarıyla silindi`
    });

  } catch (error) {
    console.error('DELETE versions error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Versionlar silinirken hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}