import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

// GET /api/worksheets/[id]
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const ws = await client.query('SELECT * FROM worksheets WHERE id = $1', [id])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }

    const worksheet = ws.rows[0]
    const sheets = await client.query('SELECT * FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC', [id])
    const collaborators = await client.query(`SELECT * FROM worksheet_collaborators WHERE "worksheetId" = $1 AND status = 'ACTIVE' ORDER BY "createdAt" ASC`, [id])
    const versions = await client.query('SELECT * FROM worksheet_versions WHERE "worksheetId" = $1 ORDER BY "versionNumber" DESC LIMIT 10', [id])

    // Get cells for each sheet
    for (const sheet of sheets.rows) {
      const cells = await client.query('SELECT * FROM worksheet_cells WHERE "sheetId" = $1 ORDER BY row ASC, "column" ASC', [sheet.id])
      sheet.cells = cells.rows
    }

    worksheet.sheets = sheets.rows
    worksheet.collaborators = collaborators.rows
    worksheet.versions = versions.rows
    worksheet._count = { sheets: sheets.rows.length, collaborators: collaborators.rows.length, versions: versions.rows.length }

    await client.end()
    return NextResponse.json({ success: true, data: worksheet });
  } catch (error) {
    console.error('GET /api/worksheets/[id] error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Worksheet alınırken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// PUT /api/worksheets/[id]
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, status, visibility, tags, category, isPublic, allowComments, allowExport, gridData } = body;

    const existing = await client.query('SELECT * FROM worksheets WHERE id = $1', [id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }
    const ex = existing.rows[0]

    const result = await client.query(`
      UPDATE worksheets SET
        name = COALESCE($1, name), description = $2, status = COALESCE($3, status),
        visibility = COALESCE($4, visibility), tags = $5, category = COALESCE($6, category),
        "isPublic" = COALESCE($7, "isPublic"), "allowComments" = COALESCE($8, "allowComments"),
        "allowExport" = COALESCE($9, "allowExport"), "lastSavedAt" = NOW(), "updatedAt" = NOW()
      WHERE id = $10 RETURNING *
    `, [name?.trim(), description !== undefined ? description?.trim() || null : ex.description, status, visibility, tags ? JSON.stringify(tags) : ex.tags, category, isPublic, allowComments, allowExport, id])

    if (gridData && Array.isArray(gridData)) {
      const firstSheet = await client.query('SELECT id FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC LIMIT 1', [id])
      if (firstSheet.rows.length > 0) {
        const sheetId = firstSheet.rows[0].id
        await client.query('DELETE FROM worksheet_cells WHERE "sheetId" = $1', [sheetId])
        for (let row = 0; row < gridData.length; row++) {
          const rowData = gridData[row];
          if (Array.isArray(rowData)) {
            for (let col = 0; col < rowData.length; col++) {
              const cellData = rowData[col];
              if (cellData && (cellData.value || cellData.formula)) {
                const colLabel = String.fromCharCode(65 + col);
                await client.query(`INSERT INTO worksheet_cells ("sheetId", row, "column", address, "rawValue", "displayValue", "dataType", "hasFormula", formula, "lastModifiedBy", "lastModifiedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'system',NOW())`, [sheetId, row, col, `${colLabel}${row + 1}`, cellData.value || '', cellData.value || cellData.formula || '', cellData.formula ? 'FORMULA' : 'TEXT', !!cellData.formula, cellData.formula || null])
              }
            }
          }
        }
      }
    }

    const sheets = await client.query('SELECT * FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC', [id])
    result.rows[0].sheets = sheets.rows

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Worksheet başarıyla güncellendi' });
  } catch (error) {
    console.error('PUT /api/worksheets/[id] error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Worksheet güncellenirken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// DELETE /api/worksheets/[id]
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const ws = await client.query('SELECT id FROM worksheets WHERE id = $1', [id])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }

    await client.query('DELETE FROM worksheets WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Worksheet başarıyla silindi' });
  } catch (error) {
    console.error('DELETE /api/worksheets/[id] error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Worksheet silinirken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}
