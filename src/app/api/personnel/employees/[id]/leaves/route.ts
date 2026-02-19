import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }

    const conditions = [`lr."employeeId" = $1`]; const values: any[] = [id]; let idx = 2
    if (status) { conditions.push(`lr.status = $${idx}`); values.push(status); idx++ }
    if (type) { conditions.push(`lr."leaveType" = $${idx}`); values.push(type); idx++ }
    const whereClause = `WHERE ${conditions.join(' AND ')}`
    const skip = (page - 1) * limit

    const countResult = await client.query(`SELECT COUNT(*) as count FROM leave_requests lr ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const query = `
      SELECT lr.*, json_build_object('id', e.id, 'firstName', e."firstName", 'lastName', e."lastName", 'code', e.code) as employee,
        CASE WHEN lr."approvedBy" IS NOT NULL THEN json_build_object('id', a.id, 'firstName', a."firstName", 'lastName', a."lastName") ELSE NULL END as approver
      FROM leave_requests lr LEFT JOIN employees e ON lr."employeeId" = e.id LEFT JOIN employees a ON lr."approvedBy" = a.id
      ${whereClause} ORDER BY lr."createdAt" DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(limit, skip)
    const result = await client.query(query, values)

    await client.end()
    return NextResponse.json({ success: true, data: result.rows, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Error fetching employee leaves:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'İzin kayıtları alınamadı' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { leaveType, startDate, endDate, totalDays, reason, description } = body;
    if (!leaveType || !startDate || !endDate || !totalDays) { await client.end(); return NextResponse.json({ success: false, error: 'Gerekli alanlar eksik' }, { status: 400 }); }

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }

    const requestNumber = `LEV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
    const result = await client.query(`INSERT INTO leave_requests ("requestNumber", "employeeId", "leaveType", "startDate", "endDate", "totalDays", reason, description, status, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'PENDING',NOW(),NOW()) RETURNING *`, [requestNumber, id, leaveType.toUpperCase(), new Date(startDate), new Date(endDate), parseInt(totalDays), reason, description])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'İzin talebi başarıyla oluşturuldu' });
  } catch (error) {
    console.error('Error creating leave request:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'İzin talebi oluşturulamadı' }, { status: 500 });
  }
}
