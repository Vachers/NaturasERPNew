import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createCommunicationSchema = z.object({
  type: z.enum(['TELEFON_GORUSMESI', 'EMAIL', 'TOPLANTI', 'VIDEO_GORUSME', 'SMS', 'WHATSAPP', 'MEKTUP', 'FAKS', 'ZIYARET', 'OTHER']).default('TELEFON_GORUSMESI'),
  direction: z.enum(['GELEN', 'GIDEN', 'IKI_YONLU']).default('GIDEN'),
  subject: z.string().optional(),
  content: z.string().min(1, 'İçerik zorunludur'),
  participantName: z.string().optional(),
  participantEmail: z.string().email().optional().or(z.literal('')),
  participantPhone: z.string().optional(),
  duration: z.number().optional(),
  scheduledAt: z.string().optional(),
  completedAt: z.string().optional(),
  status: z.enum(['PLANLANDI', 'TAMAMLANDI', 'IPTAL_EDILDI', 'KACIRILDI', 'ERTELENDI']).default('TAMAMLANDI'),
  priority: z.enum(['DUSUK', 'NORMAL', 'YUKSEK', 'ACIL']).default('NORMAL'),
  tags: z.array(z.string()).optional(),
  followUpRequired: z.boolean().default(false),
  followUpDate: z.string().optional(),
  followUpCompleted: z.boolean().default(false),
  reminderSet: z.boolean().default(false),
  reminderDate: z.string().optional(),
  location: z.string().optional(),
  meetingLink: z.string().optional(),
  outcome: z.string().optional(),
  nextAction: z.string().optional(),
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
    const search = url.searchParams.get('search');

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    const conds: string[] = ['"accountId"=$1']; const p: any[] = [accountId]; let i = 2;
    if (type && type !== 'all') { conds.push('type=$' + i); p.push(type); i++; }
    if (status && status !== 'all') { conds.push('status=$' + i); p.push(status); i++; }
    if (search) { conds.push('(subject ILIKE $' + i + ' OR content ILIKE $' + i + ' OR "participantName" ILIKE $' + i + ')'); p.push('%'+search+'%'); i++; }

    const res = await client.query('SELECT * FROM account_communications WHERE ' + conds.join(' AND ') + ' ORDER BY "createdAt" DESC', p);
    const data = res.rows.map((c: any) => ({ ...c, tags: c.tags ? JSON.parse(c.tags) : [] }));
    await client.end();
    return NextResponse.json({ success: true, data, count: data.length });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'İletişim kayıtları getirilirken hata oluştu' }, { status: 500 }); }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const body = await request.json();
    const d = createCommunicationSchema.parse(body);

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    const res = await client.query(
      `INSERT INTO account_communications (id, "accountId", type, direction, subject, content, "participantName", "participantEmail", "participantPhone", duration, "scheduledAt", "completedAt", status, priority, tags, "followUpRequired", "followUpDate", "followUpCompleted", "reminderSet", "reminderDate", location, "meetingLink", outcome, "nextAction", "createdBy", "createdByName", "createdAt", "updatedAt")
       VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,NOW(),NOW()) RETURNING *`,
      [accountId, d.type, d.direction, d.subject||null, d.content, d.participantName||null, d.participantEmail||null, d.participantPhone||null, d.duration||null,
       d.scheduledAt ? new Date(d.scheduledAt) : null, d.completedAt ? new Date(d.completedAt) : (d.status === 'TAMAMLANDI' ? new Date() : null),
       d.status, d.priority, d.tags ? JSON.stringify(d.tags) : null, d.followUpRequired,
       d.followUpDate ? new Date(d.followUpDate) : null, d.followUpCompleted, d.reminderSet,
       d.reminderDate ? new Date(d.reminderDate) : null, d.location||null, d.meetingLink||null, d.outcome||null, d.nextAction||null, d.createdBy, d.createdByName]
    );

    // Activity log
    await client.query(
      `INSERT INTO account_activities (id, "accountId", type, category, title, description, "referenceId", "referenceType", status, priority, "userId", "userName", "userRole", metadata, tags, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW(),NOW())`,
      [accountId, d.direction === 'GELEN' ? 'ILETISIM_ALINDI' : 'ILETISIM_GONDERILDI', 'ILETISIM',
       d.direction === 'GELEN' ? 'İletişim Alındı' : 'İletişim Gönderildi', d.subject || d.type + ' türünde iletişim',
       res.rows[0].id, 'COMMUNICATION', 'BASARILI', 'DUSUK', d.createdBy, d.createdByName, 'User',
       JSON.stringify({ type: d.type, direction: d.direction, participantName: d.participantName }),
       JSON.stringify(['iletişim', d.type.toLowerCase()])]
    );

    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [] }, message: 'İletişim kaydı başarıyla eklendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'İletişim kaydı eklenirken hata oluştu' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const communicationId = url.pathname.split('/').pop();
    if (!communicationId) { await client.end(); return NextResponse.json({ success: false, error: 'İletişim kaydı ID gerekli' }, { status: 400 }); }

    const body = await request.json();
    const exRes = await client.query('SELECT id FROM account_communications WHERE id=$1 AND "accountId"=$2', [communicationId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'İletişim kaydı bulunamadı' }, { status: 404 }); }

    // Build dynamic update
    const sets: string[] = ['"updatedAt"=NOW()']; const vals: any[] = []; let idx = 1;
    const fields = ['type','direction','subject','content','participantName','participantEmail','participantPhone','duration','status','priority','location','meetingLink','outcome','nextAction','followUpRequired','followUpCompleted','reminderSet'];
    for (const f of fields) { if (body[f] !== undefined) { sets.push('"' + f + '"=$' + idx); vals.push(body[f]); idx++; } }
    if (body.tags) { sets.push('tags=$' + idx); vals.push(JSON.stringify(body.tags)); idx++; }
    if (body.scheduledAt) { sets.push('"scheduledAt"=$' + idx); vals.push(new Date(body.scheduledAt)); idx++; }
    if (body.completedAt) { sets.push('"completedAt"=$' + idx); vals.push(new Date(body.completedAt)); idx++; }
    if (body.followUpDate) { sets.push('"followUpDate"=$' + idx); vals.push(new Date(body.followUpDate)); idx++; }
    if (body.reminderDate) { sets.push('"reminderDate"=$' + idx); vals.push(new Date(body.reminderDate)); idx++; }

    vals.push(communicationId);
    const res = await client.query('UPDATE account_communications SET ' + sets.join(',') + ' WHERE id=$' + idx + ' RETURNING *', vals);
    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [] }, message: 'İletişim kaydı başarıyla güncellendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'İletişim kaydı güncellenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const communicationId = url.pathname.split('/').pop();
    if (!communicationId) { await client.end(); return NextResponse.json({ success: false, error: 'İletişim kaydı ID gerekli' }, { status: 400 }); }

    const exRes = await client.query('SELECT id FROM account_communications WHERE id=$1 AND "accountId"=$2', [communicationId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'İletişim kaydı bulunamadı' }, { status: 404 }); }

    await client.query('DELETE FROM account_communications WHERE id=$1', [communicationId]);
    await client.end();
    return NextResponse.json({ success: true, message: 'İletişim kaydı başarıyla silindi' });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'İletişim kaydı silinirken hata oluştu' }, { status: 500 }); }
}
