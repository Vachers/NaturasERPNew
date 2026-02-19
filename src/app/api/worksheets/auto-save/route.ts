import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

// POST /api/worksheets/auto-save
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { worksheetId, changes, timestamp, userId = 'current-user' } = body;
    if (!worksheetId || !changes || !Array.isArray(changes)) { await client.end(); return NextResponse.json({ success: false, error: 'worksheetId ve changes gereklidir' }, { status: 400 }); }

    const ws = await client.query('SELECT id FROM worksheets WHERE id = $1', [worksheetId])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }

    const result = await client.query('UPDATE worksheets SET "updatedAt" = $1 WHERE id = $2 RETURNING "updatedAt"', [new Date(timestamp), worksheetId])

    await client.query(`INSERT INTO worksheet_audit_logs ("worksheetId", action, entity, "entityId", "userId", "userName", "newValues", "createdAt") VALUES ($1,'UPDATE_WORKSHEET','WORKSHEET',$1,$2,'Auto-save System',$3,NOW())`, [worksheetId, userId, JSON.stringify({ changeCount: changes.length, changes: changes.slice(0, 10), timestamp })])

    await client.end()
    return NextResponse.json({ success: true, data: { worksheetId, timestamp, changeCount: changes.length, lastModified: result.rows[0].updatedAt }, message: 'Auto-save başarılı' });
  } catch (error) {
    console.error('Auto-save error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Auto-save sırasında hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// GET /api/worksheets/auto-save/status
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = request.nextUrl.searchParams;
    const worksheetId = searchParams.get('worksheetId');
    if (!worksheetId) { await client.end(); return NextResponse.json({ success: false, error: 'worksheetId gereklidir' }, { status: 400 }); }

    const ws = await client.query('SELECT id, "updatedAt", "lastAccessedAt", status FROM worksheets WHERE id = $1', [worksheetId])
    if (ws.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet bulunamadı' }, { status: 404 }); }

    const activity = await client.query(`SELECT "createdAt", "userId", "newValues" FROM worksheet_audit_logs WHERE "worksheetId" = $1 AND action = 'UPDATE_WORKSHEET' AND "createdAt" >= NOW() - INTERVAL '24 hours' ORDER BY "createdAt" DESC LIMIT 10`, [worksheetId])

    await client.end()
    return NextResponse.json({ success: true, data: { worksheet: ws.rows[0], autoSaveActivity: activity.rows, stats: { totalAutoSaves: activity.rows.length, lastAutoSave: activity.rows[0]?.createdAt || null } } });
  } catch (error) {
    console.error('Auto-save status error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Auto-save durumu alınırken hata oluştu' }, { status: 500 });
  }
}
