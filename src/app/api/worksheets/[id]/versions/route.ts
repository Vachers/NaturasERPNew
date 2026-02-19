import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

// GET /api/worksheets/[id]/versions
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const versions = await client.query(`SELECT id, "versionNumber", "changeDescription", "createdAt", "changedBy", "changedByName", "fileSize" FROM worksheet_versions WHERE "worksheetId" = $1 ORDER BY "createdAt" DESC LIMIT 50`, [id])
    const ws = await client.query('SELECT name, "updatedAt", status FROM worksheets WHERE id = $1', [id])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }

    await client.end()
    return NextResponse.json({ success: true, data: { worksheet: { id, name: ws.rows[0].name, lastModified: ws.rows[0].updatedAt, status: ws.rows[0].status }, versions: versions.rows, totalVersions: versions.rows.length, latestVersion: versions.rows[0] || null } });
  } catch (error) {
    console.error('GET versions error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Version listesi alınırken hata oluştu' }, { status: 500 });
  }
}

// POST /api/worksheets/[id]/versions
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { description, userId = 'current-user', userName = 'Kullanıcı' } = body;

    const ws = await client.query('SELECT * FROM worksheets WHERE id = $1', [id])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }

    const sheets = await client.query('SELECT * FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC', [id])
    for (const sheet of sheets.rows) {
      const cells = await client.query('SELECT * FROM worksheet_cells WHERE "sheetId" = $1', [sheet.id])
      sheet.cells = cells.rows
    }

    const latestVer = await client.query('SELECT "versionNumber" FROM worksheet_versions WHERE "worksheetId" = $1 ORDER BY "versionNumber" DESC LIMIT 1', [id])
    const newVersionNumber = (latestVer.rows[0]?.versionNumber || 0) + 1
    const sheetData = JSON.stringify({ worksheet: ws.rows[0], sheets: sheets.rows })
    const dataSize = sheetData.length

    const result = await client.query(`INSERT INTO worksheet_versions ("worksheetId", "versionNumber", "changeDescription", "sheetData", "fileSize", "changedBy", "changedByName", "createdAt") VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING *`, [id, newVersionNumber, description || `Version ${newVersionNumber}`, sheetData, dataSize, userId, userName])

    await client.query(`INSERT INTO worksheet_audit_logs ("worksheetId", action, entity, "entityId", "userId", "userName", "newValues", "createdAt") VALUES ($1,'CREATE_VERSION','VERSION',$2,$3,$4,$5,NOW())`, [id, result.rows[0].id, userId, userName, JSON.stringify({ versionNumber: newVersionNumber, description, size: dataSize })])

    // Cleanup old versions (keep last 100)
    const allVersions = await client.query('SELECT id FROM worksheet_versions WHERE "worksheetId" = $1 ORDER BY "versionNumber" DESC', [id])
    if (allVersions.rows.length > 100) {
      const toDelete = allVersions.rows.slice(100).map((v: any) => v.id)
      await client.query('DELETE FROM worksheet_versions WHERE id = ANY($1)', [toDelete])
    }

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: `Version ${newVersionNumber} başarıyla oluşturuldu` }, { status: 201 });
  } catch (error) {
    console.error('POST version error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Version oluşturulurken hata oluştu' }, { status: 500 });
  }
}

// DELETE /api/worksheets/[id]/versions
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { versionIds } = body;
    if (!versionIds || !Array.isArray(versionIds)) { await client.end(); return NextResponse.json({ success: false, error: 'Version IDs gereklidir' }, { status: 400 }); }

    const result = await client.query('DELETE FROM worksheet_versions WHERE "worksheetId" = $1 AND id = ANY($2)', [id, versionIds])
    await client.end()
    return NextResponse.json({ success: true, data: { deletedCount: result.rowCount }, message: `${result.rowCount} version başarıyla silindi` });
  } catch (error) {
    console.error('DELETE versions error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Versionlar silinirken hata oluştu' }, { status: 500 });
  }
}
