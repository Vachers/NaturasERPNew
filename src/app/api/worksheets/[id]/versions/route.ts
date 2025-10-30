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
        versionNumber: true,
        changeDescription: true,
        createdAt: true,
        changedBy: true,
        changedByName: true,
        fileSize: true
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
      orderBy: { versionNumber: 'desc' },
      select: { versionNumber: true }
    });

    const newVersionNumber = (latestVersion?.versionNumber || 0) + 1;

    // Calculate data size
    const dataSize = JSON.stringify(worksheet).length;

    // Create new version
    const newVersion = await prisma.worksheetVersion.create({
      data: {
        worksheetId: id,
        versionNumber: newVersionNumber,
        changeDescription: description || `Version ${newVersionNumber}`,
        sheetData: JSON.stringify({
          worksheet: {
            name: worksheet.name,
            description: worksheet.description,
            status: worksheet.status,
            visibility: worksheet.visibility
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
        fileSize: dataSize,
        changedBy: userId,
        changedByName: userName
      }
    });

    // Create audit log
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: id,
        action: 'CREATE_VERSION',
        entity: 'VERSION',
        entityId: newVersion.id,
        userId: userId,
        userName: userName,
        newValues: JSON.stringify({
          versionId: newVersion.id,
          versionNumber: newVersionNumber,
          description: description,
          size: dataSize
        })
      }
    });

    // Clean up old versions (keep only last 100 versions)
    const allVersions = await prisma.worksheetVersion.findMany({
      where: { worksheetId: id },
      orderBy: { versionNumber: 'desc' },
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
        versionNumber: newVersion.versionNumber,
        description: newVersion.changeDescription,
        createdAt: newVersion.createdAt,
        createdBy: newVersion.changedBy,
        createdByName: newVersion.changedByName,
        size: newVersion.fileSize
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