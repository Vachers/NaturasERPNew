import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const approveOvertimeSchema = z.object({ requestIds: z.array(z.string()).min(1), approvedBy: z.string(), notes: z.string().optional() });
const rejectOvertimeSchema = z.object({ requestIds: z.array(z.string()).min(1), approvedBy: z.string(), rejectionReason: z.string().min(1) });

// GET - List Pending Overtime Approvals
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || 'PENDING';
    const skip = (page - 1) * limit

    const countResult = await client.query(`SELECT COUNT(*) as count FROM overtime_requests WHERE status = $1`, [status])
    const total = parseInt(countResult.rows[0].count)

    const result = await client.query(`
      SELECT ot.*,
        json_build_object('id', e.id, 'firstName', e."firstName", 'lastName', e."lastName", 'fullName', e."fullName", 'department', json_build_object('id', d.id, 'name', d.name)) as employee,
        CASE WHEN ot."approvedBy" IS NOT NULL THEN json_build_object('id', a.id, 'firstName', a."firstName", 'lastName', a."lastName", 'fullName', a."fullName") ELSE NULL END as approver
      FROM overtime_requests ot
      LEFT JOIN employees e ON ot."employeeId" = e.id
      LEFT JOIN departments d ON e."departmentId" = d.id
      LEFT JOIN employees a ON ot."approvedBy" = a.id
      WHERE ot.status = $1 ORDER BY ot."createdAt" DESC LIMIT $2 OFFSET $3
    `, [status, limit, skip])

    await client.end()
    return NextResponse.json({
      success: true, data: result.rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      stats: { total, totalHours: result.rows.reduce((s: number, r: any) => s + (r.totalHours || 0), 0), totalPayment: result.rows.reduce((s: number, r: any) => s + (r.totalPayment || 0), 0) }
    });
  } catch (error) {
    console.error('GET /api/personnel/overtime/approvals error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Approve or Reject
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const action = body.action;

    if (action === 'approve') {
      const data = approveOvertimeSchema.parse(body);
      await client.query('BEGIN')
      const updated: any[] = []
      for (const reqId of data.requestIds) {
        const req = await client.query(`SELECT ot.*, e."baseSalary", e."departmentId", e."positionId" FROM overtime_requests ot LEFT JOIN employees e ON ot."employeeId" = e.id WHERE ot.id = $1 AND ot.status = 'PENDING'`, [reqId])
        if (req.rows.length === 0) continue;
        const r = req.rows[0]
        const multiplier = 1.5;
        const hourlyRate = r.hourlyRate || (r.baseSalary > 0 ? r.baseSalary / 160 : 50);
        const totalPayment = r.totalHours * hourlyRate * multiplier;
        const result = await client.query(`UPDATE overtime_requests SET status = 'APPROVED', "approvedBy" = $1, "approvedAt" = NOW(), multiplier = $2, "hourlyRate" = $3, "totalPayment" = $4, "updatedAt" = NOW() WHERE id = $5 RETURNING *`, [data.approvedBy, multiplier, hourlyRate, totalPayment, reqId])
        updated.push(result.rows[0])
      }
      await client.query('COMMIT')
      await client.end()
      return NextResponse.json({ success: true, data: updated, message: `${updated.length} overtime requests approved successfully` });
    } else if (action === 'reject') {
      const data = rejectOvertimeSchema.parse(body);
      await client.query('BEGIN')
      const updated: any[] = []
      for (const reqId of data.requestIds) {
        const result = await client.query(`UPDATE overtime_requests SET status = 'REJECTED', "approvedBy" = $1, "approvedAt" = NOW(), "rejectionReason" = $2, "updatedAt" = NOW() WHERE id = $3 AND status = 'PENDING' RETURNING *`, [data.approvedBy, data.rejectionReason, reqId])
        if (result.rows.length > 0) updated.push(result.rows[0])
      }
      await client.query('COMMIT')
      await client.end()
      return NextResponse.json({ success: true, data: updated, message: `${updated.length} overtime requests rejected successfully` });
    } else {
      await client.end()
      return NextResponse.json({ success: false, error: 'Invalid action. Use "approve" or "reject"' }, { status: 400 });
    }
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('POST /api/personnel/overtime/approvals error:', error);
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Validation error', details: error.issues }, { status: 400 });
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update approval
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { approverId, requestId } = body;
    const result = await client.query(`UPDATE overtime_requests SET "approvedBy" = COALESCE($1, "approvedBy"), "updatedAt" = NOW() WHERE id = $2 RETURNING *`, [approverId, requestId])
    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Overtime approval updated successfully' });
  } catch (error) {
    console.error('PUT /api/personnel/overtime/approvals error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
