import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createContactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  title: z.string().optional(),
  department: z.string().optional(),
  role: z.enum(['ANA_KISI', 'MUHASEBE', 'SATIN_ALMA', 'SATIS', 'TEKNIK', 'YONETIM', 'INSAN_KAYNAKLARI', 'OTHER']).default('OTHER'),
  isPrimary: z.boolean().default(false),
  isActive: z.boolean().default(true),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  extension: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('Türkiye'),
  birthday: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  preferredContactMethod: z.enum(['EMAIL', 'TELEFON', 'CEP_TELEFONU', 'POSTA', 'WHATSAPP']).default('EMAIL'),
  allowMarketing: z.boolean().default(false),
  language: z.string().default('tr'),
  createdBy: z.string().default('current-user'),
  createdByName: z.string().default('Current User'),
});

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    const res = await client.query('SELECT * FROM account_contacts WHERE "accountId"=$1 ORDER BY "isPrimary" DESC, "createdAt" DESC', [accountId]);
    const data = res.rows.map((c: any) => ({ ...c, tags: c.tags ? JSON.parse(c.tags) : [], birthday: c.birthday?.toISOString() }));
    await client.end();
    return NextResponse.json({ success: true, data, count: data.length });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Kişiler getirilirken hata oluştu' }, { status: 500 }); }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const body = await request.json();
    const d = createContactSchema.parse(body);

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    if (d.isPrimary) {
      await client.query('UPDATE account_contacts SET "isPrimary"=false WHERE "accountId"=$1 AND "isPrimary"=true', [accountId]);
    }

    const res = await client.query(
      `INSERT INTO account_contacts (id,"accountId","firstName","lastName",title,department,role,"isPrimary","isActive",email,phone,mobile,extension,address,city,country,birthday,notes,tags,"preferredContactMethod","allowMarketing",language,"createdBy","createdByName","contactCount","createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,0,NOW(),NOW()) RETURNING *`,
      [accountId, d.firstName, d.lastName, d.title||null, d.department||null, d.role, d.isPrimary, d.isActive,
       d.email||null, d.phone||null, d.mobile||null, d.extension||null, d.address||null, d.city||null, d.country,
       d.birthday ? new Date(d.birthday) : null, d.notes||null, d.tags ? JSON.stringify(d.tags) : null,
       d.preferredContactMethod, d.allowMarketing, d.language, d.createdBy, d.createdByName]
    );

    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'KISI_EKLENDI','KULLANICI_EYLEMI','Yeni Kişi Eklendi',$2,$3,'CONTACT','BASARILI','DUSUK',$4,$5,'User',$6,$7,NOW(),NOW())`,
      [accountId, d.firstName + ' ' + d.lastName + ' kişi listesine eklendi', res.rows[0].id, d.createdBy, d.createdByName,
       JSON.stringify({ contactName: d.firstName + ' ' + d.lastName, contactTitle: d.title, contactRole: d.role }),
       JSON.stringify(['kişi', 'ekleme'])]
    );

    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [] }, message: 'Kişi başarıyla eklendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Kişi eklenirken hata oluştu' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const contactId = url.pathname.split('/').pop();
    if (!contactId) { await client.end(); return NextResponse.json({ success: false, error: 'Kişi ID gerekli' }, { status: 400 }); }

    const body = await request.json();
    const exRes = await client.query('SELECT * FROM account_contacts WHERE id=$1 AND "accountId"=$2', [contactId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Kişi bulunamadı' }, { status: 404 }); }

    if (body.isPrimary && !exRes.rows[0].isPrimary) {
      await client.query('UPDATE account_contacts SET "isPrimary"=false WHERE "accountId"=$1 AND "isPrimary"=true AND id!=$2', [accountId, contactId]);
    }

    const sets: string[] = ['"updatedAt"=NOW()']; const vals: any[] = []; let idx = 1;
    for (const f of ['firstName','lastName','title','department','role','isPrimary','isActive','email','phone','mobile','extension','address','city','country','notes','preferredContactMethod','allowMarketing','language']) {
      if (body[f] !== undefined) { sets.push('"' + f + '"=$' + idx); vals.push(body[f]); idx++; }
    }
    if (body.tags) { sets.push('tags=$' + idx); vals.push(JSON.stringify(body.tags)); idx++; }
    if (body.birthday) { sets.push('birthday=$' + idx); vals.push(new Date(body.birthday)); idx++; }

    vals.push(contactId);
    const res = await client.query('UPDATE account_contacts SET ' + sets.join(',') + ' WHERE id=$' + idx + ' RETURNING *', vals);
    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [] }, message: 'Kişi başarıyla güncellendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Kişi güncellenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const contactId = url.pathname.split('/').pop();
    if (!contactId) { await client.end(); return NextResponse.json({ success: false, error: 'Kişi ID gerekli' }, { status: 400 }); }

    const exRes = await client.query('SELECT * FROM account_contacts WHERE id=$1 AND "accountId"=$2', [contactId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Kişi bulunamadı' }, { status: 404 }); }
    const contact = exRes.rows[0];

    if (contact.isPrimary) {
      const cntRes = await client.query('SELECT COUNT(*) FROM account_contacts WHERE "accountId"=$1', [accountId]);
      if (parseInt(cntRes.rows[0].count) === 1) { await client.end(); return NextResponse.json({ success: false, error: 'Son kişi silinemez' }, { status: 400 }); }
    }

    await client.query('DELETE FROM account_contacts WHERE id=$1', [contactId]);
    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'KISI_SILINDI','KULLANICI_EYLEMI','Kişi Silindi',$2,$3,'CONTACT','BASARILI','DUSUK','current-user','Current User','User',$4,$5,NOW(),NOW())`,
      [accountId, contact.firstName + ' ' + contact.lastName + ' kişi listesinden silindi', contactId,
       JSON.stringify({ contactName: contact.firstName + ' ' + contact.lastName, contactTitle: contact.title, contactRole: contact.role }),
       JSON.stringify(['kişi', 'silme'])]
    );
    await client.end();
    return NextResponse.json({ success: true, message: 'Kişi başarıyla silindi' });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Kişi silinirken hata oluştu' }, { status: 500 }); }
}
