import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const updateLeaveRequestSchema = z.object({
  leaveType: z.enum(['ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL', 'BEREAVEMENT', 'EMERGENCY', 'UNPAID', 'SABBATICAL']).optional(),
  startDate: z.string().transform((str) => new Date(str)).optional(),
  endDate: z.string().transform((str) => new Date(str)).optional(),
  totalDays: z.number().positive().optional(),
  reason: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
  approvedBy: z.string().optional(),
  rejectionReason: z.string().optional(),
});

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const result = await client.query(`
      SELECT lr.*,
        json_build_object('id', e.id, 'firstName', e."firstName", 'lastName', e."lastName", 'fullName', e."fullName") as employee,
        CASE WHEN lr."approvedBy" IS NOT NULL THEN json_build_object('id', a.id, 'firstName', a."firstName", 'lastName', a."lastName", 'fullName', a."fullName") ELSE NULL END as approver
      FROM leave_requests lr
      LEFT JOIN employees e ON lr."employeeId" = e.id
      LEFT JOIN employees a ON lr."approvedBy" = a.id
      WHERE lr.id = $1
    `, [id])

    if (result.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Leave request not found' }, { status: 404 }); }
    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('GET /api/personnel/leaves/[id] error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const data = updateLeaveRequestSchema.parse(body);

    const existing = await client.query('SELECT * FROM leave_requests WHERE id = $1', [id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Leave request not found' }, { status: 404 }); }
    const ex = existing.rows[0]

    if (data.startDate || data.endDate) {
      const sd = data.startDate || ex.startDate;
      const ed = data.endDate || ex.endDate;
      const overlap = await client.query(`SELECT id FROM leave_requests WHERE id != $1 AND "employeeId" = $2 AND "startDate" <= $3 AND "endDate" >= $4 AND status IN ('PENDING','APPROVED')`, [id, ex.employeeId, ed, sd])
      if (overlap.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Overlapping leave request' }, { status: 400 }); }
    }

    const result = await client.query(`
      UPDATE leave_requests SET
        "leaveType" = COALESCE($1, "leaveType"), "startDate" = COALESCE($2, "startDate"), "endDate" = COALESCE($3, "endDate"),
        "totalDays" = COALESCE($4, "totalDays"), reason = COALESCE($5, reason), description = $6,
        status = COALESCE($7, status), "approvedBy" = $8, "rejectionReason" = $9,
        "approvedAt" = $10, "updatedAt" = NOW()
      WHERE id = $11 RETURNING *
    `, [data.leaveType, data.startDate, data.endDate, data.totalDays, data.reason, data.description !== undefined ? data.description : ex.description, data.status, data.approvedBy || ex.approvedBy, data.rejectionReason || ex.rejectionReason, data.status === 'APPROVED' ? new Date() : (data.status === 'PENDING' ? null : ex.approvedAt), id])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Leave request updated successfully' });
  } catch (error) {
    console.error('PUT /api/personnel/leaves/[id] error:', error);
    await client.end()
    if (error instanceof z.ZodError) return NextResponse.json({ success: false, error: 'Validation error', details: error.issues }, { status: 400 });
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const existing = await client.query('SELECT status FROM leave_requests WHERE id = $1', [id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Leave request not found' }, { status: 404 }); }
    if (existing.rows[0].status !== 'PENDING') { await client.end(); return NextResponse.json({ success: false, error: 'Only pending leave requests can be deleted' }, { status: 400 }); }

    await client.query('DELETE FROM leave_requests WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Leave request deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/personnel/leaves/[id] error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
