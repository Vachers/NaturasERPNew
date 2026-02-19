import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

// GET /api/worksheets
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || null;
    const visibility = searchParams.get('visibility') || null;
    const userId = searchParams.get('userId') || '';
    const skip = (page - 1) * limit;

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1

    if (search) { conditions.push(`(w.name ILIKE $${idx} OR w.description ILIKE $${idx} OR w.tags ILIKE $${idx})`); values.push(`%${search}%`); idx++ }
    if (status) { conditions.push(`w.status = $${idx}`); values.push(status); idx++ }
    if (visibility) { conditions.push(`w.visibility = $${idx}`); values.push(visibility); idx++ }
    if (userId) { conditions.push(`(w."createdBy" = $${idx} OR w."isPublic" = true)`); values.push(userId); idx++ }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await client.query(`SELECT COUNT(*) as count FROM worksheets w ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const query = `
      SELECT w.*,
        (SELECT COUNT(*) FROM worksheet_sheets WHERE "worksheetId" = w.id) as "sheetsCount",
        (SELECT COUNT(*) FROM worksheet_collaborators WHERE "worksheetId" = w.id) as "collaboratorsCount",
        (SELECT COUNT(*) FROM worksheet_versions WHERE "worksheetId" = w.id) as "versionsCount"
      FROM worksheets w ${whereClause}
      ORDER BY w."updatedAt" DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(limit, skip)
    const result = await client.query(query, values)

    const worksheets = result.rows.map((w: any) => ({
      ...w,
      _count: { sheets: parseInt(w.sheetsCount), collaborators: parseInt(w.collaboratorsCount), versions: parseInt(w.versionsCount) }
    }))

    const totalPages = Math.ceil(total / limit)
    await client.end()
    return NextResponse.json({ success: true, data: worksheets, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } });
  } catch (error) {
    console.error('GET /api/worksheets error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Worksheet\'ler alınırken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// POST /api/worksheets
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { name, description, status = 'DRAFT', visibility = 'PRIVATE', tags, category, createdBy = 'system', createdByName = 'System User', isPublic = false, allowComments = true, allowExport = true, isTemplate = false, templateCategory, sheets } = body;

    if (!name?.trim()) { await client.end(); return NextResponse.json({ success: false, error: 'Worksheet adı gereklidir' }, { status: 400 }); }

    await client.query('BEGIN')
    const wsResult = await client.query(`
      INSERT INTO worksheets (name, description, status, visibility, tags, category, "createdBy", "createdByName", "isPublic", "allowComments", "allowExport", "isTemplate", "templateCategory", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW(),NOW()) RETURNING *
    `, [name.trim(), description?.trim() || null, status, visibility, tags ? JSON.stringify(tags) : null, category, createdBy, createdByName, isPublic, allowComments, allowExport, isTemplate, templateCategory])

    const worksheet = wsResult.rows[0]
    const sheetsToCreate = sheets || [{ name: 'Sheet1', index: 0, rowCount: 1000, columnCount: 26 }]
    for (const sheet of sheetsToCreate) {
      await client.query(`INSERT INTO worksheet_sheets ("worksheetId", name, index, "rowCount", "columnCount", "isActive", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,NOW(),NOW())`, [worksheet.id, sheet.name || 'Sheet1', sheet.index ?? 0, sheet.rowCount || 1000, sheet.columnCount || 26, sheet.isActive !== false])
    }
    await client.query('COMMIT')

    const sheetsResult = await client.query('SELECT * FROM worksheet_sheets WHERE "worksheetId" = $1 ORDER BY index ASC', [worksheet.id])
    worksheet.sheets = sheetsResult.rows

    await client.end()
    return NextResponse.json({ success: true, data: worksheet, message: 'Worksheet başarıyla oluşturuldu' }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('POST /api/worksheets error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Worksheet oluşturulurken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}

// DELETE /api/worksheets
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { ids } = body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Silinecek worksheet ID\'leri gereklidir' }, { status: 400 }); }

    const result = await client.query('DELETE FROM worksheets WHERE id = ANY($1)', [ids])
    await client.end()
    return NextResponse.json({ success: true, data: { deletedCount: result.rowCount }, message: `${result.rowCount} worksheet başarıyla silindi` });
  } catch (error) {
    console.error('DELETE /api/worksheets error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Worksheet\'ler silinirken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' }, { status: 500 });
  }
}
