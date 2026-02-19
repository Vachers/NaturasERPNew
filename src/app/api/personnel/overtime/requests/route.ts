import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createOvertimeRequestSchema = z.object({
  employeeId: z.string(),
  startDateTime: z.string().transform((str) => new Date(str)),
  endDateTime: z.string().transform((str) => new Date(str)),
  totalHours: z.number().positive(),
  overtimeType: z.enum(['WEEKDAY', 'WEEKEND', 'HOLIDAY', 'NIGHT_SHIFT', 'EMERGENCY']).optional().default('WEEKDAY'),
  reason: z.string().min(1),
  description: z.string().optional(),
  hourlyRate: z.number().optional(),
  multiplier: z.number().optional().default(1.5),
});

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const employeeId = searchParams.get('employeeId');
    const status = searchParams.get('status');

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1
    if (employeeId) { conditions.push(`ot."employeeId" = $${idx}`); values.push(employeeId); idx++ }
    if (status) { conditions.push(`ot.status = $${idx}`); values.push(status); idx++ }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const skip = (page - 1) * limit

    const countResult = await client.query(`SELECT COUNT(*) as count FROM overtime_requests ot ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const query = `
      SELECT ot.*,
        json_build_object('id', e.id, 'firstName', e."firstName", 'lastName', e."lastName", 'fullName', e."fullName") as employee,
        CASE WHEN ot."approvedBy" IS NOT NULL THEN json_build_object('id', a.id, 'firstName', a."firstName", 'lastName', a."lastName", 'fullName', a."fullName") ELSE NULL END as approver
      FROM overtime_requests ot
      LEFT JOIN employees e ON ot."employeeId" = e.id
      LEFT JOIN employees a ON ot."approvedBy" = a.id
      ${whereClause} ORDER BY ot."createdAt" DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(limit, skip)
    const result = await client.query(query, values)

    await client.end()
    return NextResponse.json({
      success: true, data: result.rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      stats: { total, totalHours: result.rows.reduce((s: number, r: any) => s + (r.totalHours || 0), 0) }
    });
  } catch (error) {
    console.error('GET /api/personnel/overtime/requests error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const data = createOvertimeRequestSchema.parse(body);

    const empCheck = await client.query('SELECT id FROM employees WHERE id = $1', [data.employeeId])
    if (empCheck.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }

    let totalPayment: number | null = null;
    if (data.hourlyRate) totalPayment = data.totalHours * data.hourlyRate * (data.multiplier || 1.5);

    const overlap = await client.query(`SELECT id FROM overtime_requests WHERE "employeeId" = $1 AND "startDateTime" <= $2 AND "endDateTime" >= $3 AND status IN ('PENDING','APPROVED')`, [data.employeeId, data.endDateTime, data.startDateTime])
    if (overlap.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Overlapping overtime request' }, { status: 400 }); }

    const today = new Date();
    const yr = today.getFullYear().toString().slice(-2);
    const mo = (today.getMonth() + 1).toString().padStart(2, '0');
    const lastReq = await client.query(`SELECT "requestNumber" FROM overtime_requests WHERE "requestNumber" LIKE $1 ORDER BY "requestNumber" DESC LIMIT 1`, [`OT${yr}${mo}%`])
    let seq = 1;
    if (lastReq.rows.length > 0) seq = parseInt(lastReq.rows[0].requestNumber.slice(-4)) + 1;
    const requestNumber = `OT${yr}${mo}${seq.toString().padStart(4, '0')}`;

    const result = await client.query(`
      INSERT INTO overtime_requests ("requestNumber", "employeeId", "startDateTime", "endDateTime", "totalHours", "overtimeType", reason, description, "hourlyRate", multiplier, "totalPayment", currency, status, "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'TRY','PENDING',NOW(),NOW()) RETURNING *
    `, [requestNumber, data.employeeId, data.startDateTime, data.endDateTime, data.totalHours, data.overtimeType, data.reason, data.description, data.hourlyRate, data.multiplier, totalPayment])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Overtime request created successfully' }, { status: 201 });
  } catch (error) {
    console.error('POST /api/personnel/overtime/requests error:', error);
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Validation error', details: error.issues }, { status: 400 });
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Bulk create
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { requests } = body;
    if (!Array.isArray(requests) || requests.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Requests array is required' }, { status: 400 }); }

    await client.query('BEGIN')
    const created: any[] = []
    for (const req of requests) {
      const data = createOvertimeRequestSchema.parse(req);
      const today = new Date();
      const yr = today.getFullYear().toString().slice(-2);
      const mo = (today.getMonth() + 1).toString().padStart(2, '0');
      const lastReq = await client.query(`SELECT "requestNumber" FROM overtime_requests WHERE "requestNumber" LIKE $1 ORDER BY "requestNumber" DESC LIMIT 1`, [`OT${yr}${mo}%`])
      let seq = 1;
      if (lastReq.rows.length > 0) seq = parseInt(lastReq.rows[0].requestNumber.slice(-4)) + 1;
      const requestNumber = `OT${yr}${mo}${seq.toString().padStart(4, '0')}`;
      let totalPayment: number | null = null;
      if (data.hourlyRate) totalPayment = data.totalHours * data.hourlyRate * (data.multiplier || 1.5);

      const result = await client.query(`
        INSERT INTO overtime_requests ("requestNumber", "employeeId", "startDateTime", "endDateTime", "totalHours", "overtimeType", reason, description, "hourlyRate", multiplier, "totalPayment", currency, status, "createdAt", "updatedAt")
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'TRY','PENDING',NOW(),NOW()) RETURNING *
      `, [requestNumber, data.employeeId, data.startDateTime, data.endDateTime, data.totalHours, data.overtimeType, data.reason, data.description, data.hourlyRate, data.multiplier, totalPayment])
      created.push(result.rows[0])
    }
    await client.query('COMMIT')
    await client.end()
    return NextResponse.json({ success: true, data: created, message: `${created.length} overtime requests created successfully` }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('PUT /api/personnel/overtime/requests error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: (error as Error).message || 'Internal server error' }, { status: 500 });
  }
}
