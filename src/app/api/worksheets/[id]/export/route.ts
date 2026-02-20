import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { ExcelProcessor, ExcelExportOptions } from '@/lib/worksheet/excel-processor';

// GET /api/worksheets/[id]/export
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const format = (searchParams.get('format') || 'xlsx') as 'xlsx' | 'csv' | 'json';
    const includeFormulas = searchParams.get('includeFormulas') !== 'false';
    const includeFormats = searchParams.get('includeFormats') !== 'false';
    const sheetNames = searchParams.get('sheetNames')?.split(',');
    const compression = searchParams.get('compression') !== 'false';

    const ws = await client.query('SELECT * FROM worksheets WHERE id = $1', [id])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }
    const worksheet = ws.rows[0]

    const sheets = await client.query('SELECT * FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC', [id])
    const exportSheets: any[] = []
    for (const sheet of sheets.rows) {
      const cells = await client.query('SELECT * FROM worksheet_cells WHERE "sheetId" = $1 ORDER BY row ASC, "column" ASC', [sheet.id])
      exportSheets.push({ name: sheet.name, index: sheet.index, rowCount: sheet.rowCount, columnCount: sheet.columnCount, isActive: sheet.isActive, cells: cells.rows.map((c: any) => ({ address: c.address, row: c.row, column: c.column, rawValue: c.rawValue, displayValue: c.displayValue, dataType: c.dataType, hasFormula: c.hasFormula, formula: c.formula })) })
    }

    const exportData = { name: worksheet.name, description: worksheet.description, sheets: exportSheets }
    const exportOptions: ExcelExportOptions = { format, includeFormulas, includeFormats, sheetNames, compression }
    const blob = await ExcelProcessor.exportToExcel(exportData, exportOptions);
    const buffer = await blob.arrayBuffer();

    await client.query(`INSERT INTO worksheet_audit_logs ("worksheetId", action, entity, "entityId", "userId", "userName", "changeSet", "createdAt") VALUES ($1,'EXPORT_WORKSHEET','WORKSHEET',$1,'current-user','Current User',$2,NOW())`, [id, JSON.stringify({ exportFormat: format, fileSize: buffer.byteLength })])

    let contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    let ext = 'xlsx';
    if (format === 'csv') { contentType = 'text/csv'; ext = 'csv'; }
    else if (format === 'json') { contentType = 'application/json'; ext = 'json'; }

    await client.end()
    return new NextResponse(buffer, { headers: { 'Content-Type': contentType, 'Content-Disposition': `attachment; filename="${worksheet.name}.${ext}"`, 'Content-Length': buffer.byteLength.toString(), 'Cache-Control': 'no-cache, no-store, must-revalidate' } });
  } catch (error) {
    console.error('Worksheet export error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Export işlemi sırasında hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// POST /api/worksheets/[id]/export - Advanced export
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { format = 'xlsx', includeFormulas = true, includeFormats = true, sheetNames, dateFormat, compression = true, userId = 'current-user' } = body;

    const ws = await client.query('SELECT * FROM worksheets WHERE id = $1', [id])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }
    const worksheet = ws.rows[0]

    const sheets = await client.query('SELECT * FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC', [id])
    const exportSheets: any[] = []
    for (const sheet of sheets.rows) {
      const cells = await client.query('SELECT * FROM worksheet_cells WHERE "sheetId" = $1 ORDER BY row ASC, "column" ASC', [sheet.id])
      exportSheets.push({ name: sheet.name, index: sheet.index, rowCount: sheet.rowCount, columnCount: sheet.columnCount, isActive: sheet.isActive, cells: cells.rows.map((c: any) => ({ address: c.address, row: c.row, column: c.column, rawValue: c.rawValue, displayValue: c.displayValue, dataType: c.dataType, hasFormula: c.hasFormula, formula: c.formula })) })
    }

    const exportData = { name: worksheet.name, description: worksheet.description, sheets: exportSheets }
    const exportOptions: ExcelExportOptions = { format, includeFormulas, includeFormats, sheetNames, dateFormat, compression }
    const blob = await ExcelProcessor.exportToExcel(exportData, exportOptions);
    const buffer = await blob.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString('base64');

    await client.end()
    return NextResponse.json({ success: true, data: { fileName: `${worksheet.name}.${format}`, fileSize: buffer.byteLength, format, base64Data, exportStats: { sheetsExported: exportSheets.length, cellsExported: exportSheets.reduce((t, s) => t + s.cells.length, 0), fileSize: buffer.byteLength } }, message: `Worksheet başarıyla ${format.toUpperCase()} formatında export edildi` });
  } catch (error) {
    console.error('Advanced worksheet export error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Advanced export işlemi sırasında hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}
