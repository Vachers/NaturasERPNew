import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const createLeaveRequestSchema = z.object({
  employeeId: z.string(),
  leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL', 'BEREAVEMENT', 'EMERGENCY', 'UNPAID', 'SABBATICAL']),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  totalDays: z.number().positive(),
  reason: z.string().min(1),
  description: z.string().optional(),
  attachments: z.array(z.string()).optional().default([]),
  emergencyContact: z.string().optional(),
});

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  employeeId: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
  leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL', 'BEREAVEMENT', 'EMERGENCY', 'UNPAID', 'SABBATICAL']).optional(),
  department: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const client = await getDbClient();
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const skip = (query.page - 1) * query.limit;
    const conditions: string[] = ['1=1'];
    const params: any[] = [];
    let idx = 1;
    if (query.employeeId) { conditions.push('lr."employeeId" = $' + idx); params.push(query.employeeId); idx++; }
    if (query.status) { conditions.push('lr.status = $' + idx); params.push(query.status); idx++; }
    if (query.leaveType) { conditions.push('lr."leaveType" = $' + idx); params.push(query.leaveType); idx++; }
    if (query.dateFrom) { conditions.push('lr."startDate" >= $' + idx); params.push(new Date(query.dateFrom)); idx++; }
    if (query.dateTo) { conditions.push('lr."startDate" <= $' + idx); params.push(new Date(query.dateTo)); idx++; }
    if (query.department) { conditions.push('d.name ILIKE $' + idx); params.push('%' + query.department + '%'); idx++; }
    const wh = conditions.join(' AND ');
    const [dataRes, countRes] = await Promise.all([
      client.query(
        'SELECT lr.*, json_build_object(\'id\', e.id, \'firstName\', e."firstName", \'lastName\', e."lastName", \'fullName\', e."fullName", \'department\', CASE WHEN d.id IS NOT NULL THEN json_build_object(\'id\', d.id, \'name\', d.name) ELSE NULL END, \'position\', CASE WHEN p.id IS NOT NULL THEN json_build_object(\'id\', p.id, \'name\', p.name) ELSE NULL END) as employee, CASE WHEN a.id IS NOT NULL THEN json_build_object(\'id\', a.id, \'firstName\', a."firstName", \'lastName\', a."lastName", \'fullName\', a."fullName") ELSE NULL END as approver FROM "LeaveRequest" lr LEFT JOIN "Employee" e ON lr."employeeId" = e.id LEFT JOIN "Department" d ON e."departmentId" = d.id LEFT JOIN "Position" p ON e."positionId" = p.id LEFT JOIN "Employee" a ON lr."approverId" = a.id WHERE ' + wh + ' ORDER BY lr."createdAt" DESC LIMIT $' + idx + ' OFFSET $' + (idx + 1),
        [...params, query.limit, skip]
      ),
      client.query('SELECT COUNT(*) FROM "LeaveRequest" lr LEFT JOIN "Employee" e ON lr."employeeId" = e.id LEFT JOIN "Department" d ON e."departmentId" = d.id WHERE ' + wh, params)
    ]);
    const total = parseInt(countRes.rows[0].count);
    const requests = dataRes.rows;
    const statsRes = await client.query('SELECT COUNT(*) FILTER (WHERE status = \'PENDING\') as pending, COUNT(*) FILTER (WHERE status = \'APPROVED\') as approved, COUNT(*) FILTER (WHERE status = \'REJECTED\') as rejected, COUNT(*) FILTER (WHERE status = \'CANCELLED\') as cancelled FROM "LeaveRequest" lr LEFT JOIN "Employee" e ON lr."employeeId" = e.id LEFT JOIN "Department" d ON e."departmentId" = d.id WHERE ' + wh, params);
    const st = statsRes.rows[0];
    await client.end();
    return NextResponse.json({ success: true, data: requests, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) }, stats: { total, pending: parseInt(st.pending) || 0, approved: parseInt(st.approved) || 0, rejected: parseInt(st.rejected) || 0, cancelled: parseInt(st.cancelled) || 0, totalDays: requests.reduce((sum: number, req: any) => sum + (req.totalDays || 0), 0) } });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Validation error', details: error.issues }, { status: 400 });
    console.error('GET /api/personnel/leaves error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const client = await getDbClient();
  try {
    const body = await request.json();
    const data = createLeaveRequestSchema.parse(body);
    const empRes = await client.query('SELECT e.*, json_build_object(\'id\', d.id, \'name\', d.name) as department, json_build_object(\'id\', p.id, \'name\', p.name) as position FROM "Employee" e LEFT JOIN "Department" d ON e."departmentId" = d.id LEFT JOIN "Position" p ON e."positionId" = p.id WHERE e.id = $1', [data.employeeId]);
    if (empRes.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }
    const overlapRes = await client.query('SELECT id FROM "LeaveRequest" WHERE "employeeId" = $1 AND "startDate" <= $2 AND "endDate" >= $3 AND status IN (\'PENDING\',\'APPROVED\') LIMIT 1', [data.employeeId, data.endDate, data.startDate]);
    if (overlapRes.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee has an overlapping leave request' }, { status: 400 }); }
    const requestNumber = await generateLeaveRequestNumber(client);
    const res = await client.query('INSERT INTO "LeaveRequest" (id, "employeeId", "leaveType", "startDate", "endDate", "totalDays", reason, description, attachments, "emergencyContact", "requestNumber", status, "createdAt", "updatedAt") VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \'PENDING\', NOW(), NOW()) RETURNING *', [data.employeeId, data.leaveType, data.startDate, data.endDate, data.totalDays, data.reason, data.description || null, JSON.stringify(data.attachments), data.emergencyContact || null, requestNumber]);
    await client.end();
    return NextResponse.json({ success: true, data: { ...res.rows[0], employee: empRes.rows[0] }, message: 'Leave request created successfully' }, { status: 201 });
  } catch (error) {
    await client.end();
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Validation error', details: error.issues }, { status: 400 });
    console.error('POST /api/personnel/leaves error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

async function generateLeaveRequestNumber(client: any): Promise<string> {
  const today = new Date();
  const year = today.getFullYear().toString().slice(-2);
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const prefix = 'LV' + year + month;
  const lastRes = await client.query('SELECT "requestNumber" FROM "LeaveRequest" WHERE "requestNumber" LIKE $1 ORDER BY "requestNumber" DESC LIMIT 1', [prefix + '%']);
  let sequence = 1;
  if (lastRes.rows.length > 0) { const lastSeq = parseInt(lastRes.rows[0].requestNumber.slice(-4)); sequence = lastSeq + 1; }
  return prefix + sequence.toString().padStart(4, '0');
}