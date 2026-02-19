import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createDocumentSchema = z.object({
  fileName: z.string().min(1),
  originalFileName: z.string().min(1),
  fileSize: z.number().min(1),
  fileType: z.string().min(1),
  filePath: z.string().min(1),
  category: z.enum(['SOZLESME', 'FATURA', 'MAKBUZ', 'KIMLIK', 'VERGI_BELGESI', 'YAZISMA', 'RAPOR', 'SUNUM', 'GORSEL', 'OTHER']).default('OTHER'),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPublic: z.boolean().default(false),
  uploadedBy: z.string().default('current-user'),
  uploadedByName: z.string().default('Current User'),
  version: z.number().default(1),
  checksum: z.string().optional(),
});

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search');

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    const conds: string[] = ['"accountId"=$1']; const p: any[] = [accountId]; let i = 2;
    if (category && category !== 'ALL') { conds.push('category=$' + i); p.push(category); i++; }
    if (search) { conds.push('("originalFileName" ILIKE $' + i + ' OR description ILIKE $' + i + ')'); p.push('%'+search+'%'); i++; }

    const res = await client.query('SELECT * FROM account_documents WHERE ' + conds.join(' AND ') + ' ORDER BY "uploadedAt" DESC', p);
    const data = res.rows.map((d: any) => ({ ...d, tags: d.tags ? JSON.parse(d.tags) : [] }));
    await client.end();
    return NextResponse.json({ success: true, data, count: data.length });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Belgeler getirilirken hata oluştu' }, { status: 500 }); }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const body = await request.json();
    const d = createDocumentSchema.parse(body);

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 }); }

    const res = await client.query(
      `INSERT INTO account_documents (id,"accountId","fileName","originalFileName","fileSize","fileType","filePath",category,description,tags,"isPublic","uploadedBy","uploadedByName","downloadCount",version,checksum,"uploadedAt","createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,0,$13,$14,NOW(),NOW(),NOW()) RETURNING *`,
      [accountId, d.fileName, d.originalFileName, d.fileSize, d.fileType, d.filePath, d.category, d.description||null,
       d.tags ? JSON.stringify(d.tags) : null, d.isPublic, d.uploadedBy, d.uploadedByName, d.version, d.checksum||null]
    );

    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'BELGE_YUKLENDI','BELGE','Belge Yüklendi',$2,$3,'DOCUMENT','BASARILI','DUSUK',$4,$5,'User',$6,$7,NOW(),NOW())`,
      [accountId, d.originalFileName + ' belgesi yüklendi', res.rows[0].id, d.uploadedBy, d.uploadedByName,
       JSON.stringify({ fileName: d.originalFileName, fileSize: d.fileSize, documentType: d.category }),
       JSON.stringify(['belge', 'yükleme'])]
    );

    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [] }, message: 'Belge başarıyla yüklendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Belge yüklenirken hata oluştu' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const documentId = url.pathname.split('/').pop();
    if (!documentId) { await client.end(); return NextResponse.json({ success: false, error: 'Belge ID gerekli' }, { status: 400 }); }

    const body = await request.json();
    const exRes = await client.query('SELECT id FROM account_documents WHERE id=$1 AND "accountId"=$2', [documentId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Belge bulunamadı' }, { status: 404 }); }

    const sets: string[] = ['"updatedAt"=NOW()']; const vals: any[] = []; let idx = 1;
    for (const f of ['fileName','originalFileName','fileSize','fileType','filePath','category','description','isPublic','version','checksum']) {
      if (body[f] !== undefined) { sets.push('"' + f + '"=$' + idx); vals.push(body[f]); idx++; }
    }
    if (body.tags) { sets.push('tags=$' + idx); vals.push(JSON.stringify(body.tags)); idx++; }

    vals.push(documentId);
    const res = await client.query('UPDATE account_documents SET ' + sets.join(',') + ' WHERE id=$' + idx + ' RETURNING *', vals);
    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], tags: res.rows[0].tags ? JSON.parse(res.rows[0].tags) : [] }, message: 'Belge başarıyla güncellendi' });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Belge güncellenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const documentId = url.pathname.split('/').pop();
    if (!documentId) { await client.end(); return NextResponse.json({ success: false, error: 'Belge ID gerekli' }, { status: 400 }); }

    const exRes = await client.query('SELECT * FROM account_documents WHERE id=$1 AND "accountId"=$2', [documentId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Belge bulunamadı' }, { status: 404 }); }
    const doc = exRes.rows[0];

    await client.query('DELETE FROM account_documents WHERE id=$1', [documentId]);
    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'BELGE_SILINDI','BELGE','Belge Silindi',$2,$3,'DOCUMENT','BASARILI','DUSUK','current-user','Current User','User',$4,$5,NOW(),NOW())`,
      [accountId, doc.originalFileName + ' belgesi silindi', documentId,
       JSON.stringify({ fileName: doc.originalFileName, fileSize: doc.fileSize, documentType: doc.category }),
       JSON.stringify(['belge', 'silme'])]
    );
    await client.end();
    return NextResponse.json({ success: true, message: 'Belge başarıyla silindi' });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'Belge silinirken hata oluştu' }, { status: 500 }); }
}

// PATCH - download count
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const path = url.pathname;
    const documentId = path.split('/')[5];
    if (!documentId || !path.endsWith('/download')) { await client.end(); return NextResponse.json({ success: false, error: 'Geçersiz istek' }, { status: 400 }); }

    const exRes = await client.query('SELECT * FROM account_documents WHERE id=$1 AND "accountId"=$2', [documentId, accountId]);
    if (exRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Belge bulunamadı' }, { status: 404 }); }
    const doc = exRes.rows[0];

    await client.query('UPDATE account_documents SET "downloadCount"="downloadCount"+1 WHERE id=$1', [documentId]);
    await client.query(
      `INSERT INTO account_activities (id,"accountId",type,category,title,description,"referenceId","referenceType",status,priority,"userId","userName","userRole",metadata,tags,"createdAt","updatedAt")
       VALUES (gen_random_uuid(),$1,'BELGE_INDIRILDI','BELGE','Belge İndirildi',$2,$3,'DOCUMENT','BASARILI','DUSUK','current-user','Current User','User',$4,$5,NOW(),NOW())`,
      [accountId, doc.originalFileName + ' belgesi indirildi', documentId,
       JSON.stringify({ fileName: doc.originalFileName, downloadCount: (doc.downloadCount || 0) + 1 }),
       JSON.stringify(['belge', 'indirme'])]
    );
    await client.end();
    return NextResponse.json({ success: true, message: 'İndirme sayısı güncellendi' });
  } catch (error) { await client.end(); console.error('Error:', error); return NextResponse.json({ success: false, error: 'İndirme sayısı güncellenirken hata oluştu' }, { status: 500 }); }
}
