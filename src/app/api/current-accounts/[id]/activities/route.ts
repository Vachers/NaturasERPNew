import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createActivitySchema = z.object({
  type: z.enum(['HAREKET_OLUSTURULDU','HAREKET_GUNCELLENDI','HAREKET_SILINDI','ODEME_ALINDI','ODEME_YAPILDI','BELGE_YUKLENDI','BELGE_INDIRILDI','BELGE_SILINDI','ILETISIM_GONDERILDI','ILETISIM_ALINDI','KISI_EKLENDI','KISI_GUNCELLENDI','KISI_SILINDI','HESAP_OLUSTURULDU','HESAP_GUNCELLENDI','HESAP_PASIF_EDILDI','HESAP_AKTIF_EDILDI','KREDI_LIMITI_DEGISTI','UYARI_TETIKLENDI','NOT_EKLENDI','SISTEM_EYLEMI']).default('SISTEM_EYLEMI'),
  category: z.enum(['MALI', 'BELGE', 'ILETISIM', 'SISTEM', 'KULLANICI_EYLEMI', 'GUVENLIK']).default('KULLANICI_EYLEMI'),
  title: z.string().min(1),
  description: z.string().optional(),
  amount: z.number().optional(),
  currency: z.string().default('TRY'),
  referenceId: z.string().optional(),
  referenceType: z.string().optional(),
  documentNumber: z.string().optional(),
  status: z.enum(['BASARILI', 'BEKLEMEDE', 'BASARISIZ', 'IPTAL_EDILDI']).default('BASARILI'),
  priority: z.enum(['DUSUK', 'ORTA', 'YUKSEK', 'KRITIK']).default('ORTA'),
  userId: z.string().default('current-user'),
  userName: z.string().default('Current User'),
  userRole: z.string().default('User'),
  completedAt: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
  tags: z.array(z.string()).optional(),
  relatedActivities: z.array(z.string()).optional(),
  parentActivityId: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  deviceInfo: z.string().optional(),
});

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const category = url.searchParams.get('category');
    const status = url.searchParams.get('status');
    const dateRange = url.searchParams.get('dateRange');
    const search = url.searchParams.get('search');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '50');

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 });
    }

    const conds: string[] = ['"accountId"=$1'];
    const p: any[] = [accountId];
    let paramIndex = 2;

    if (type && type !== 'ALL') {
      conds.push('type=$' + paramIndex);
      p.push(type);
      paramIndex++;
    }
    if (category && category !== 'ALL') {
      conds.push('category=$' + paramIndex);
      p.push(category);
      paramIndex++;
    }
    if (status && status !== 'ALL') {
      conds.push('status=$' + paramIndex);
      p.push(status);
      paramIndex++;
    }

    if (dateRange && dateRange !== 'all') {
      let startDate: Date;
      const now = new Date();
      switch (dateRange) {
        case 'today': startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()); break;
        case 'week': startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break;
        case 'month': startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break;
        default: startDate = new Date(0);
      }
      conds.push('"createdAt">=$' + paramIndex);
      p.push(startDate);
      paramIndex++;
    }

    if (search) {
      const searchParam = '$' + paramIndex;
      conds.push('(title ILIKE ' + searchParam + ' OR description ILIKE ' + searchParam + ' OR "userName" ILIKE ' + searchParam + ' OR "documentNumber" ILIKE ' + searchParam + ')');
      p.push('%' + search + '%');
      paramIndex++;
    }

    const wh = conds.join(' AND ');
    const skip = (page - 1) * limit;

    const dataQuery = 'SELECT * FROM account_activities WHERE ' + wh + ' ORDER BY "createdAt" DESC LIMIT $' + paramIndex + ' OFFSET $' + (paramIndex + 1);
    const countQuery = 'SELECT COUNT(*) FROM account_activities WHERE ' + wh;

    const [dataRes, countRes] = await Promise.all([
      client.query(dataQuery, [...p, limit, skip]),
      client.query(countQuery, p)
    ]);

    const totalCount = parseInt(countRes.rows[0].count);
    const data = dataRes.rows.map((a: any) => ({
      ...a,
      metadata: typeof a.metadata === 'string' ? JSON.parse(a.metadata) : a.metadata,
      tags: typeof a.tags === 'string' ? JSON.parse(a.tags) : (a.tags || []),
      relatedActivities: typeof a.relatedActivities === 'string' ? JSON.parse(a.relatedActivities) : (a.relatedActivities || []),
    }));

    await client.end();
    return NextResponse.json({
      success: true, data,
      pagination: { page, limit, total: totalCount, totalPages: Math.ceil(totalCount / limit), hasNext: page * limit < totalCount, hasPrev: page > 1 },
      count: data.length
    });
  } catch (error) {
    await client.end();
    console.error('Activities GET error:', error);
    return NextResponse.json({ success: false, error: 'Aktiviteler getirilirken hata oluştu' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const body = await request.json();
    const d = createActivitySchema.parse(body);

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 });
    }

    const insertQuery = 'INSERT INTO account_activities (id,"accountId",type,category,title,description,amount,currency,"referenceId","referenceType","documentNumber",status,priority,"userId","userName","userRole","completedAt",metadata,tags,"relatedActivities","parentActivityId","ipAddress","userAgent","deviceInfo","createdAt","updatedAt") VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,NOW(),NOW()) RETURNING *';

    const res = await client.query(insertQuery, [
      accountId, d.type, d.category, d.title, d.description || null, d.amount || null, d.currency,
      d.referenceId || null, d.referenceType || null, d.documentNumber || null, d.status, d.priority,
      d.userId, d.userName, d.userRole, d.completedAt ? new Date(d.completedAt) : null,
      d.metadata ? JSON.stringify(d.metadata) : null, d.tags ? JSON.stringify(d.tags) : null,
      d.relatedActivities ? JSON.stringify(d.relatedActivities) : null, d.parentActivityId || null,
      d.ipAddress || null, d.userAgent || null, d.deviceInfo || null
    ]);

    await client.end();
    const row = res.rows[0];
    return NextResponse.json({
      success: true,
      data: {
        ...row,
        metadata: typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata,
        tags: typeof row.tags === 'string' ? JSON.parse(row.tags) : (row.tags || []),
        relatedActivities: typeof row.relatedActivities === 'string' ? JSON.parse(row.relatedActivities) : (row.relatedActivities || []),
      },
      message: 'Aktivite kaydı başarıyla eklendi'
    });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: 'Geçersiz veri formatı', details: error.issues }, { status: 400 });
    }
    console.error('Activities POST error:', error);
    return NextResponse.json({ success: false, error: 'Aktivite kaydı eklenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;
    const url = new URL(request.url);
    const activityId = url.pathname.split('/').pop();
    if (!activityId) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Aktivite ID gerekli' }, { status: 400 });
    }

    const exRes = await client.query('SELECT id FROM account_activities WHERE id=$1 AND "accountId"=$2', [activityId, accountId]);
    if (exRes.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Aktivite kaydı bulunamadı' }, { status: 404 });
    }

    await client.query('DELETE FROM account_activities WHERE id=$1', [activityId]);
    await client.end();
    return NextResponse.json({ success: true, message: 'Aktivite kaydı başarıyla silindi' });
  } catch (error) {
    await client.end();
    console.error('Activities DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Aktivite kaydı silinirken hata oluştu' }, { status: 500 });
  }
}

// PATCH - stats
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient();
  try {
    const { id: accountId } = await params;

    const accRes = await client.query('SELECT id FROM cariler WHERE id=$1', [accountId]);
    if (accRes.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Cari hesap bulunamadı' }, { status: 404 });
    }

    const statsQuery = "SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status='BASARILI') as success, COUNT(*) FILTER (WHERE status='BEKLEMEDE') as pending, COUNT(*) FILTER (WHERE status='BASARISIZ') as failed, COUNT(*) FILTER (WHERE category='MALI') as financial, COUNT(*) FILTER (WHERE \"createdAt\" >= NOW() - INTERVAL '7 days') as this_week FROM account_activities WHERE \"accountId\"=$1";

    const res = await client.query(statsQuery, [accountId]);
    const s = res.rows[0];
    await client.end();
    return NextResponse.json({
      success: true,
      data: {
        total: parseInt(s.total), success: parseInt(s.success), pending: parseInt(s.pending),
        failed: parseInt(s.failed), financial: parseInt(s.financial), thisWeek: parseInt(s.this_week)
      }
    });
  } catch (error) {
    await client.end();
    console.error('Activities PATCH error:', error);
    return NextResponse.json({ success: false, error: 'Aktivite istatistikleri getirilirken hata oluştu' }, { status: 500 });
  }
}
