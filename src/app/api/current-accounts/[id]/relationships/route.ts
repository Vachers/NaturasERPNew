import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createRelationshipSchema = z.object({
  toAccountId: z.string().min(1),
  type: z.enum(['BUSINESS_PARTNER', 'SUPPLIER', 'CUSTOMER', 'COMPETITOR', 'SUBSIDIARY', 'PARENT_COMPANY', 'OTHER']).default('BUSINESS_PARTNER'),
  strength: z.enum(['WEAK', 'MEDIUM', 'STRONG', 'STRATEGIC']).default('MEDIUM'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'TERMINATED', 'PENDING']).default('ACTIVE'),
  description: z.string().optional(),
  establishedDate: z.string().optional(),
  lastInteractionDate: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  createdBy: z.string().default('current-user'),
  createdByName: z.string().default('Current User'),
});

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const status = url.searchParams.get('status');

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    const conds: string[] = ['("fromAccountId"=$1 OR "toAccountId"=$1)']; const p: any[] = [accountId]; let i = 2;
    if (type && type !== 'all') { conds.push('r.type=$' + i); p.push(type); i++; }
    if (status && status !== 'all') { conds.push('r.status=$' + i); p.push(status); i++; }

    const res = await client.query(
      `SELECT r.*,
        json_build_object('id',fa.id,'code',fa.code,'name',fa.name,'type',fa.type,'status',fa.status) as "fromAccount",
        json_build_object('id',ta.id,'code',ta.code,'name',ta.name,'type',ta.type,'status',ta.status) as "toAccount"
      FROM account_relationships r
      LEFT JOIN cariler fa ON r."fromAccountId"=fa.id
      LEFT JOIN cariler ta ON r."toAccountId"=ta.id
      WHERE ${conds.join(' AND ')} ORDER BY r."createdAt" DESC`, p
    );

    const data = res.rows.map((rel: any) => ({
      ...rel, tags: rel.tags ? JSON.parse(rel.tags) : [],
      isSource: rel.fromAccountId === accountId,
      relatedAccount: rel.fromAccountId === accountId ? rel.toAccount : rel.fromAccount,
    }));
    await client.end();
    return NextResponse.json({ success: true, data, count: data.length });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'İlişkiler getirilirken hata oluştu' }, { status: 500 }); }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const body = await request.json();
    const d = createRelationshipSchema.parse(body);

    const [fromRes, toRes] = await Promise.all([
      client.query('SELECT id,name FROM cariler WHERE id=$1', [accountId]),
      client.query('SELECT id,name FROM cariler WHERE id=$1', [d.toAccountId])
    ]);
    if (fromRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Kaynak hesap bulunamadı' }, { status: 404 }); }
    if (toRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Hedef hesap bulunamadı' }, { status: 404 }); }

    const existRes = await client.query(
      'SELECT id FROM account_relationships WHERE ("fromAccountId"=$1 AND "toAccountId"=$2) OR ("fromAccountId"=$2 AND "toAccountId"=$1)',
      [accountId, d.toAccountId]
    );
    if (existRes.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu hesaplar arasında zaten bir ilişki mevcut' }, { status: 400 }); }

    const res = await client.query(
      `INSERT INTO account_relationships (id,"fromAccountId","toAccountId",type,strength,status,description,"establishedDate","lastInteractionDate",notes,tags,"createdBy","createdByName","createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW(),NOW()) RETURNING *`,
      [accountId, d.toAccountId, d.type, d.strength, d.status, d.description||null,
       d.establishedDate ? new Date(d.establishedDate) : null, d.lastInteractionDate ? new Date(d.lastInteractionDate) : null,
       d.notes||null, d.tags ? JSON.stringify(d.tags) : null, d.createdBy, d.createdByName]
    );

    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'SISTEM_EYLEMI','SISTEM','Yeni İlişki Eklendi',$2,$3,'RELATIONSHIP','BASARILI','DUSUK',$4,$5,'User',$6,$7,NOW(),NOW())`,
      [accountId, toRes.rows[0].name + ' ile ' + d.type + ' türünde ilişki kuruldu', res.rows[0].id, d.createdBy, d.createdByName,
       JSON.stringify({ relatedAccountName: toRes.rows[0].name, relationshipType: d.type, relationshipStrength: d.strength }),
       JSON.stringify(['ilişki', 'ekleme'])]
    );

    const toAccRes = await client.query('SELECT id,code,name,type,status FROM cariler WHERE id=$1', [d.toAccountId]);
    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [], isSource: true, relatedAccount: toAccRes.rows[0] }, message: 'İlişki başarıyla eklendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'İlişki eklenirken hata oluştu' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const relationshipId = url.pathname.split('/').pop();
    if (!relationshipId) { await client.end(); return NextResponse.json({ success: false, error: 'İlişki ID gerekli' }, { status: 400 }); }

    const body = await request.json();
    const exRes = await client.query('SELECT id FROM account_relationships WHERE id=$1 AND ("fromAccountId"=$2 OR "toAccountId"=$2)', [relationshipId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'İlişki bulunamadı' }, { status: 404 }); }

    const sets: string[] = ['"updatedAt"=NOW()']; const vals: any[] = []; let idx = 1;
    for (const f of ['type','strength','status','description','notes']) { if (body[f] !== undefined) { sets.push('"' + f + '"=$' + idx); vals.push(body[f]); idx++; } }
    if (body.tags) { sets.push('tags=$' + idx); vals.push(JSON.stringify(body.tags)); idx++; }
    if (body.establishedDate) { sets.push('"establishedDate"=$' + idx); vals.push(new Date(body.establishedDate)); idx++; }
    if (body.lastInteractionDate) { sets.push('"lastInteractionDate"=$' + idx); vals.push(new Date(body.lastInteractionDate)); idx++; }

    vals.push(relationshipId);
    await client.query('UPDATE account_relationships SET ' + sets.join(',') + ' WHERE id=$' + idx, vals);
    const updRes = await client.query(
      `SELECT r.*, json_build_object('id',fa.id,'code',fa.code,'name',fa.name,'type',fa.type,'status',fa.status) as "fromAccount",
        json_build_object('id',ta.id,'code',ta.code,'name',ta.name,'type',ta.type,'status',ta.status) as "toAccount"
      FROM account_relationships r LEFT JOIN cariler fa ON r."fromAccountId"=fa.id LEFT JOIN cariler ta ON r."toAccountId"=ta.id
      WHERE r.id=$1`, [relationshipId]
    );
    const rel = updRes.rows[0];
    await client.end();
    return NextResponse.json({ success: true, data: { ...rel, tags: rel.tags ? JSON.parse(rel.tags) : [], isSource: rel.fromAccountId === accountId, relatedAccount: rel.fromAccountId === accountId ? rel.toAccount : rel.fromAccount }, message: 'İlişki başarıyla güncellendi' });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'İlişki güncellenirken hata oluştu' }, { status: 500 }); }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const relationshipId = url.pathname.split('/').pop();
    if (!relationshipId) { await client.end(); return NextResponse.json({ success: false, error: 'İlişki ID gerekli' }, { status: 400 }); }

    const exRes = await client.query(
      `SELECT r.*, fa.name as "fromName", ta.name as "toName" FROM account_relationships r
       LEFT JOIN cariler fa ON r."fromAccountId"=fa.id LEFT JOIN cariler ta ON r."toAccountId"=ta.id
       WHERE r.id=$1 AND (r."fromAccountId"=$2 OR r."toAccountId"=$2)`, [relationshipId, accountId]
    );
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'İlişki bulunamadı' }, { status: 404 }); }
    const rel = exRes.rows[0];

    await client.query('DELETE FROM account_relationships WHERE id=$1', [relationshipId]);
    const relatedName = rel.fromAccountId === accountId ? rel.toName : rel.fromName;
    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'SISTEM_EYLEMI','SISTEM','İlişki Silindi',$2,$3,'RELATIONSHIP','BASARILI','DUSUK','current-user','Current User','User',$4,$5,NOW(),NOW())`,
      [accountId, relatedName + ' ile olan ilişki silindi', relationshipId,
       JSON.stringify({ relatedAccountName: relatedName, relationshipType: rel.type }),
       JSON.stringify(['ilişki', 'silme'])]
    );
    await client.end();
    return NextResponse.json({ success: true, message: 'İlişki başarıyla silindi' });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'İlişki silinirken hata oluştu' }, { status: 500 }); }
}
