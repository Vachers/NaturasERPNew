import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/worksheets/[id]/versions/[versionId]/restore - Version geri yükle
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  try {
    const { id, versionId } = await params;
    const body = await request.json();
    const { userId = 'current-user', userName = 'Kullanıcı' } = body;

    if (!id || !versionId) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID ve Version ID gereklidir' },
        { status: 400 }
      );
    }

    // Get the version to restore
    const version = await prisma.worksheetVersion.findFirst({
      where: {
        id: versionId,
        worksheetId: id
      }
    });

    if (!version) {
      return NextResponse.json(
        { success: false, error: 'Version bulunamadı' },
        { status: 404 }
      );
    }

    // Parse version data
    const versionData = JSON.parse(version.sheetData || '{}');
    
    if (!versionData.worksheet || !versionData.sheets) {
      return NextResponse.json(
        { success: false, error: 'Version data bozuk' },
        { status: 400 }
      );
    }

    // Create backup of current state before restore
    const currentWorksheet = await prisma.worksheet.findUnique({
      where: { id },
      include: {
        sheets: {
          include: { cells: true },
          orderBy: { index: 'asc' }
        }
      }
    });

    if (!currentWorksheet) {
      return NextResponse.json(
        { success: false, error: 'Mevcut worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Create backup version
    const latestVersionNumber = await prisma.worksheetVersion.findFirst({
      where: { worksheetId: id },
      orderBy: { versionNumber: 'desc' },
      select: { versionNumber: true }
    });

    const backupVersionNumber = (latestVersionNumber?.versionNumber || 0) + 1;

    await prisma.worksheetVersion.create({
      data: {
        worksheetId: id,
        versionNumber: backupVersionNumber,
        changeDescription: `Auto-backup before restore to v${version.versionNumber}`,
        sheetData: JSON.stringify({
          worksheet: {
            name: currentWorksheet.name,
            description: currentWorksheet.description,
            status: currentWorksheet.status,
            visibility: currentWorksheet.visibility
          },
          sheets: currentWorksheet.sheets.map(sheet => ({
            id: sheet.id,
            name: sheet.name,
            index: sheet.index,
            rowCount: sheet.rowCount,
            columnCount: sheet.columnCount,
            isActive: sheet.isActive,
            cells: sheet.cells
          }))
        }),
        fileSize: JSON.stringify(currentWorksheet).length,
        changedBy: userId,
        changedByName: userName,
        versionType: 'BACKUP'
      }
    });

    // Start transaction for restore
    const result = await prisma.$transaction(async (tx) => {
      // 1. Update worksheet basic info
      const updatedWorksheet = await tx.worksheet.update({
        where: { id },
        data: {
          name: versionData.worksheet.name,
          description: versionData.worksheet.description,
          status: versionData.worksheet.status,
          visibility: versionData.worksheet.visibility,
          updatedAt: new Date()
        }
      });

      // 2. Delete current sheets and cells
      await tx.worksheetCell.deleteMany({
        where: {
          sheet: {
            worksheetId: id
          }
        }
      });

      await tx.worksheetSheet.deleteMany({
        where: { worksheetId: id }
      });

      // 3. Recreate sheets from version
      const newSheets: any[] = [];
      for (const sheetData of versionData.sheets) {
        const newSheet = await tx.worksheetSheet.create({
          data: {
            worksheetId: id,
            name: sheetData.name,
            index: sheetData.index,
            rowCount: sheetData.rowCount,
            columnCount: sheetData.columnCount,
            isActive: sheetData.isActive
          }
        });

        // 4. Recreate cells for this sheet
        if (sheetData.cells && sheetData.cells.length > 0) {
          const cellsData = sheetData.cells.map((cell: any) => ({
            sheetId: newSheet.id,
            row: cell.row,
            column: cell.column,
            address: cell.address,
            rawValue: cell.rawValue,
            displayValue: cell.displayValue,
            dataType: cell.dataType || 'TEXT',
            hasFormula: cell.hasFormula || false,
            formula: cell.formula,
            lastModifiedBy: userId,
            lastModifiedAt: new Date()
          }));

          // Batch insert cells
          if (cellsData.length > 0) {
            await tx.worksheetCell.createMany({
              data: cellsData
            });
          }
        }

        newSheets.push(newSheet);
      }

      return { worksheet: updatedWorksheet, sheets: newSheets };
    });

    // Create audit log for restore
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: id,
        action: 'RESTORE_VERSION',
        entity: 'VERSION',
        entityId: versionId,
        userId: userId,
        userName: userName,
        changeSet: JSON.stringify({
          restoredVersionId: versionId,
          restoredVersionNumber: version.versionNumber,
          backupVersionNumber: backupVersionNumber,
          restoredAt: new Date().toISOString()
        })
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        worksheetId: id,
        restoredVersion: version.versionNumber,
        restoredVersionId: versionId,
        backupVersionNumber: backupVersionNumber,
        restoredAt: new Date().toISOString(),
        sheetsRestored: result.sheets.length,
        cellsRestored: versionData.sheets.reduce((total: number, sheet: any) =>
          total + (sheet.cells?.length || 0), 0)
      },
      message: `Version ${version.versionNumber} başarıyla geri yüklendi`
    });

  } catch (error) {
    console.error('Version restore error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Version geri yüklenirken hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}