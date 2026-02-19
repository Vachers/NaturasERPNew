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

    const conditions = [`ot."employeeId" = $1`]; const values: any[] = [id]; let idx = 2
    if (status) { conditions.push(`ot.status = $${idx}`); values.push(status.toUpperCase()); idx++ }
    if (type) { conditions.push(`ot."overtimeType" = $${idx}`); values.push(type.toUpperCase()); idx++ }
    const whereClause = `WHERE ${conditions.join(' AND ')}`
    const skip = (page - 1) * limit

    const countResult = await client.query(`SELECT COUNT(*) as count FROM overtime_requests ot ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const query = `
      SELECT ot.*, json_build_object('id', e.id, 'firstName', e."firstName", 'lastName', e."lastName", 'code', e.code) as employee,
        CASE WHEN ot."approvedBy" IS NOT NULL THEN json_build_object('id', a.id, 'firstName', a."firstName", 'lastName', a."lastName") ELSE NULL END as approver
      FROM overtime_requests ot LEFT JOIN employees e ON ot."employeeId" = e.id LEFT JOIN employees a ON ot."approvedBy" = a.id
      ${whereClause} ORDER BY ot."createdAt" DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(limit, skip)
    const result = await client.query(query, values)

    await client.end()
    return NextResponse.json({ success: true, data: result.rows, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Error fetching employee overtime records:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Mesai kayıtları alınamadı' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { startDateTime, endDateTime, totalHours, overtimeType, reason, description, hourlyRate, multiplier = 1.5 } = body;
    if (!startDateTime || !endDateTime || !totalHours || !reason) { await client.end(); return NextResponse.json({ success: false, error: 'Gerekli alanlar eksik' }, { status: 400 }); }

    const emp = await client.query('SELECT id, "baseSalary" FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }

    const calcRate = hourlyRate || (emp.rows[0].baseSalary ? parseFloat(emp.rows[0].baseSalary) / 22 / 8 : 0);
    const totalPayment = calcRate * parseFloat(totalHours) * parseFloat(multiplier);
    const requestNumber = `OVT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    const result = await client.query(`INSERT INTO overtime_requests ("requestNumber", "employeeId", "startDateTime", "endDateTime", "totalHours", "overtimeType", reason, description, "hourlyRate", multiplier, "totalPayment", status, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'PENDING',NOW(),NOW()) RETURNING *`, [requestNumber, id, new Date(startDateTime), new Date(endDateTime), parseFloat(totalHours), overtimeType?.toUpperCase() || 'WEEKDAY', reason, description, calcRate, parseFloat(multiplier), totalPayment])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Mesai talebi başarıyla oluşturuldu' });
  } catch (error) {
    console.error('Error creating overtime request:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Mesai talebi oluşturulamadı' }, { status: 500 });
  }
}
