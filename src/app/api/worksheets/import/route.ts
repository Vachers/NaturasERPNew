import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { ExcelProcessor, ExcelImportResult } from '@/lib/worksheet/excel-processor';

// POST /api/worksheets/import
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string || 'current-user';
    const userName = formData.get('userName') as string || 'Kullanıcı';

    if (!file) { await client.end(); return NextResponse.json({ success: false, error: 'Dosya seçilmelidir' }, { status: 400 }); }

    const validation = ExcelProcessor.validateExcelFile(file);
    if (!validation.valid) { await client.end(); return NextResponse.json({ success: false, error: 'Dosya geçersiz', details: validation.errors }, { status: 400 }); }

    const importResult: ExcelImportResult = await ExcelProcessor.importExcelFile(file);
    if (importResult.errors.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Import sırasında hatalar oluştu', details: importResult.errors }, { status: 400 }); }

    await client.query('BEGIN')
    const wsResult = await client.query(`INSERT INTO worksheets (name, description, status, visibility, "createdBy", "createdByName", "isPublic", "allowComments", "allowExport", "createdAt", "updatedAt") VALUES ($1,$2,'DRAFT','PRIVATE',$3,$4,false,true,true,NOW(),NOW()) RETURNING *`, [importResult.worksheetData.name, importResult.worksheetData.description, userId, userName])
    const worksheet = wsResult.rows[0]

    for (const sheet of importResult.worksheetData.sheets) {
      const sheetResult = await client.query(`INSERT INTO worksheet_sheets ("worksheetId", name, index, "rowCount", "columnCount", "isActive", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,NOW(),NOW()) RETURNING id`, [worksheet.id, sheet.name, sheet.index, sheet.rowCount, sheet.columnCount, sheet.isActive || false])
      const sheetId = sheetResult.rows[0].id
      for (const cell of sheet.cells) {
        await client.query(`INSERT INTO worksheet_cells ("sheetId", row, "column", address, "rawValue", "displayValue", "dataType", "hasFormula", formula, "lastModifiedBy", "lastModifiedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())`, [sheetId, cell.row, cell.column, cell.address, String(cell.rawValue || ''), cell.displayValue, cell.dataType, cell.hasFormula, cell.formula, userId])
      }
    }

    await client.query(`INSERT INTO worksheet_audit_logs ("worksheetId", action, entity, "entityId", "userId", "userName", "changeSet", "affectedCellCount", "createdAt") VALUES ($1,'IMPORT_WORKSHEET','WORKSHEET',$1,$2,$3,$4,$5,NOW())`, [worksheet.id, userId, userName, JSON.stringify({ originalFileName: file.name, fileSize: file.size, totalSheets: importResult.stats.totalSheets, totalCells: importResult.stats.totalCells }), importResult.stats.totalCells])

    await client.query('COMMIT')
    await client.end()
    return NextResponse.json({ success: true, data: { worksheet: { id: worksheet.id, name: worksheet.name }, importStats: importResult.stats, warnings: importResult.warnings }, message: `Excel dosyası başarıyla import edildi.` }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('Excel import error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Import işlemi sırasında hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// GET /api/worksheets/import/sample
export async function GET() {
  try {
    const sampleBlob = ExcelProcessor.createSampleExcel();
    const buffer = await sampleBlob.arrayBuffer();
    return new NextResponse(buffer, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="ornek-excel.xlsx"', 'Content-Length': buffer.byteLength.toString() } });
  } catch (error) {
    console.error('Sample Excel creation error:', error);
    return NextResponse.json({ success: false, error: 'Örnek dosya oluşturulamadı' }, { status: 500 });
  }
}
