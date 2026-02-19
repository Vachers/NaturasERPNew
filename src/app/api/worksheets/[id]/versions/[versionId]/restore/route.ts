import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

// POST /api/worksheets/[id]/versions/[versionId]/restore - Version geri yükle
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  const client = await getDbClient();
  try {
    const { id, versionId } = await params;
    const body = await request.json();
    const { userId = 'current-user', userName = 'Kullanıcı' } = body;

    if (!id || !versionId) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Worksheet ID ve Version ID gereklidir' },
        { status: 400 }
      );
    }

    // Get the version to restore
    const versionRes = await client.query(
      'SELECT * FROM "WorksheetVersion" WHERE id = $1 AND "worksheetId" = $2 LIMIT 1',
      [versionId, id]
    );

    if (versionRes.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Version bulunamadı' },
        { status: 404 }
      );
    }

    const version = versionRes.rows[0];
    const versionData = JSON.parse(version.sheetData || '{}');

    if (!versionData.worksheet || !versionData.sheets) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Version data bozuk' },
        { status: 400 }
      );
    }

    // Get current worksheet with sheets and cells for backup
    const wsRes = await client.query('SELECT * FROM "Worksheet" WHERE id = $1', [id]);
    if (wsRes.rows.length === 0) {
      await client.end();
      return NextResponse.json(
        { success: false, error: 'Mevcut worksheet bulunamadı' },
        { status: 404 }
      );
    }
    const currentWorksheet = wsRes.rows[0];

    const sheetsRes = await client.query(
      'SELECT * FROM "WorksheetSheet" WHERE "worksheetId" = $1 ORDER BY index ASC',
      [id]
    );
    const currentSheets = sheetsRes.rows;

    // Get cells for each sheet
    for (const sheet of currentSheets) {
      const cellsRes = await client.query(
        'SELECT * FROM "WorksheetCell" WHERE "sheetId" = $1',
        [sheet.id]
      );
      sheet.cells = cellsRes.rows;
    }

    // Get latest version number
    const latestVRes = await client.query(
      'SELECT "versionNumber" FROM "WorksheetVersion" WHERE "worksheetId" = $1 ORDER BY "versionNumber" DESC LIMIT 1',
      [id]
    );
    const backupVersionNumber = (latestVRes.rows[0]?.versionNumber || 0) + 1;

    // Create backup version
    await client.query(
      `INSERT INTO "WorksheetVersion" (id, "worksheetId", "versionNumber", "changeDescription", "sheetData", "fileSize", "changedBy", "changedByName", "versionType", "createdAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        id,
        backupVersionNumber,
        `Auto-backup before restore to v${version.versionNumber}`,
        JSON.stringify({
          worksheet: {
            name: currentWorksheet.name,
            description: currentWorksheet.description,
            status: currentWorksheet.status,
            visibility: currentWorksheet.visibility
          },
          sheets: currentSheets.map((sheet: any) => ({
            id: sheet.id,
            name: sheet.name,
            index: sheet.index,
            rowCount: sheet.rowCount,
            columnCount: sheet.columnCount,
            isActive: sheet.isActive,
            cells: sheet.cells
          }))
        }),
        JSON.stringify(currentWorksheet).length,
        userId,
        userName,
        'BACKUP'
      ]
    );

    // Start transaction for restore
    await client.query('BEGIN');

    // 1. Update worksheet basic info
    await client.query(
      `UPDATE "Worksheet" SET name = $1, description = $2, status = $3, visibility = $4, "updatedAt" = NOW() WHERE id = $5`,
      [versionData.worksheet.name, versionData.worksheet.description, versionData.worksheet.status, versionData.worksheet.visibility, id]
    );

    // 2. Delete current cells (via sheets)
    const sheetIds = currentSheets.map((s: any) => s.id);
    if (sheetIds.length > 0) {
      await client.query(
        `DELETE FROM "WorksheetCell" WHERE "sheetId" = ANY($1::text[])`,
        [sheetIds]
      );
    }

    // 3. Delete current sheets
    await client.query('DELETE FROM "WorksheetSheet" WHERE "worksheetId" = $1', [id]);

    // 4. Recreate sheets from version
    const newSheets: any[] = [];
    for (const sheetData of versionData.sheets) {
      const newSheetRes = await client.query(
        `INSERT INTO "WorksheetSheet" (id, "worksheetId", name, index, "rowCount", "columnCount", "isActive", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW(), NOW()) RETURNING *`,
        [id, sheetData.name, sheetData.index, sheetData.rowCount, sheetData.columnCount, sheetData.isActive]
      );
      const newSheet = newSheetRes.rows[0];

      // 5. Recreate cells for this sheet
      if (sheetData.cells && sheetData.cells.length > 0) {
        for (const cell of sheetData.cells) {
          await client.query(
            `INSERT INTO "WorksheetCell" (id, "sheetId", row, "column", address, "rawValue", "displayValue", "dataType", "hasFormula", formula, "lastModifiedBy", "lastModifiedAt")
             VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())`,
            [newSheet.id, cell.row, cell.column, cell.address, cell.rawValue, cell.displayValue, cell.dataType || 'TEXT', cell.hasFormula || false, cell.formula, userId]
          );
        }
      }

      newSheets.push(newSheet);
    }

    await client.query('COMMIT');

    // Create audit log for restore
    await client.query(
      `INSERT INTO "WorksheetAudit" (id, "worksheetId", action, entity, "entityId", "userId", "userName", "changeSet", "createdAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, NOW())`,
      [
        id,
        'RESTORE_VERSION',
        'VERSION',
        versionId,
        userId,
        userName,
        JSON.stringify({
          restoredVersionId: versionId,
          restoredVersionNumber: version.versionNumber,
          backupVersionNumber: backupVersionNumber,
          restoredAt: new Date().toISOString()
        })
      ]
    );

    await client.end();
    return NextResponse.json({
      success: true,
      data: {
        worksheetId: id,
        restoredVersion: version.versionNumber,
        restoredVersionId: versionId,
        backupVersionNumber: backupVersionNumber,
        restoredAt: new Date().toISOString(),
        sheetsRestored: newSheets.length,
        cellsRestored: versionData.sheets.reduce((total: number, sheet: any) =>
          total + (sheet.cells?.length || 0), 0)
      },
      message: `Version ${version.versionNumber} başarıyla geri yüklendi`
    });

  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) {}
    await client.end();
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
