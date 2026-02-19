import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';
import { z } from 'zod';

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  employeeId: z.string().optional(),
  status: z.enum(['PENDING', 'PAID', 'CANCELLED']).optional(),
  month: z.string().optional().transform((val) => val ? Number(val) : undefined),
  year: z.string().optional().transform((val) => val ? Number(val) : undefined),
});

// GET - List Payroll Records
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1
    if (query.employeeId) { conditions.push(`s."employeeId" = $${idx}`); values.push(query.employeeId); idx++ }
    if (query.status) { conditions.push(`s.status = $${idx}`); values.push(query.status); idx++ }
    if (query.month) { conditions.push(`s.month = $${idx}`); values.push(query.month); idx++ }
    if (query.year) { conditions.push(`s.year = $${idx}`); values.push(query.year); idx++ }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const skip = (query.page - 1) * query.limit

    const countResult = await client.query(`SELECT COUNT(*) as count FROM salaries s ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const q = `
      SELECT s.*, json_build_object('id', e.id, 'firstName', e."firstName", 'lastName', e."lastName", 'fullName', e."fullName", 'code', e.code, 'department', json_build_object('id', d.id, 'name', d.name), 'position', json_build_object('id', p.id, 'title', p.title)) as employee
      FROM salaries s LEFT JOIN employees e ON s."employeeId" = e.id LEFT JOIN departments d ON e."departmentId" = d.id LEFT JOIN positions p ON e."positionId" = p.id
      ${whereClause} ORDER BY s.year DESC, s.month DESC, s."createdAt" DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(query.limit, skip)
    const result = await client.query(q, values)

    const stats = {
      total,
      totalGrossSalary: result.rows.reduce((s: number, p: any) => s + parseFloat(p.grossSalary || 0), 0),
      totalNetSalary: result.rows.reduce((s: number, p: any) => s + parseFloat(p.netSalary || 0), 0),
      totalDeductions: result.rows.reduce((s: number, p: any) => s + parseFloat(p.deductions || 0), 0),
      totalBonuses: result.rows.reduce((s: number, p: any) => s + parseFloat(p.bonuses || 0), 0),
    }

    await client.end()
    return NextResponse.json({ success: true, data: result.rows, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) }, stats });
  } catch (error) {
    console.error('GET /api/personnel/payroll error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create or Bulk Generate
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const action = body.action || 'create';

    if (action === 'create') {
      const { employeeId, month, year, grossSalary, netSalary, deductions = 0, bonuses = 0, paymentDate, status = 'PENDING', notes } = body;
      const empCheck = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
      if (empCheck.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 }); }
      const existing = await client.query('SELECT id FROM salaries WHERE "employeeId" = $1 AND month = $2 AND year = $3', [employeeId, month, year])
      if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Payroll record already exists' }, { status: 400 }); }

      const result = await client.query(`INSERT INTO salaries ("employeeId", month, year, "grossSalary", "netSalary", deductions, bonuses, "paymentDate", status, notes, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW()) RETURNING *`, [employeeId, month, year, parseFloat(grossSalary), parseFloat(netSalary), parseFloat(deductions), parseFloat(bonuses), paymentDate ? new Date(paymentDate) : null, status, notes])
      await client.end()
      return NextResponse.json({ success: true, data: result.rows[0], message: 'Payroll record created successfully' }, { status: 201 });

    } else if (action === 'bulk_generate') {
      const { month, year, departmentIds, employeeIds, includeBenefits = true, includeOvertimePayment = true, paymentDate } = body;
      let empFilter = `WHERE e."isActive" = true`
      const empValues: any[] = []
      let eidx = 1
      if (employeeIds && employeeIds.length > 0) { empFilter += ` AND e.id = ANY($${eidx})`; empValues.push(employeeIds); eidx++ }
      else if (departmentIds && departmentIds.length > 0) { empFilter += ` AND e."departmentId" = ANY($${eidx})`; empValues.push(departmentIds); eidx++ }

      const employees = await client.query(`SELECT e.id, e."baseSalary" FROM employees e ${empFilter}`, empValues)
      if (employees.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'No active employees found' }, { status: 404 }); }

      const existingCheck = await client.query(`SELECT "employeeId" FROM salaries WHERE "employeeId" = ANY($1) AND month = $2 AND year = $3`, [employees.rows.map((e: any) => e.id), month, year])
      if (existingCheck.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: `Payroll records already exist for ${existingCheck.rows.length} employees` }, { status: 400 }); }

      await client.query('BEGIN')
      let created = 0
      for (const emp of employees.rows) {
        const baseSalary = parseFloat(emp.baseSalary) || 0;
        const grossSalary = baseSalary;
        const taxAmount = grossSalary * 0.15;
        const ssiAmount = baseSalary * 0.14;
        const totalDeductions = taxAmount + ssiAmount;
        const netSalary = grossSalary - totalDeductions;
        await client.query(`INSERT INTO salaries ("employeeId", month, year, "grossSalary", "netSalary", deductions, bonuses, "paymentDate", status, notes, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,0,$7,'PENDING',$8,NOW(),NOW())`, [emp.id, month, year, grossSalary, netSalary, totalDeductions, paymentDate ? new Date(paymentDate) : null, `Auto-generated payroll for ${month}/${year}`])
        created++
      }
      await client.query('COMMIT')
      await client.end()
      return NextResponse.json({ success: true, data: { created, month, year }, message: `${created} payroll records generated successfully` }, { status: 201 });
    } else {
      await client.end()
      return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('POST /api/personnel/payroll error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update Payroll Records
export async function PUT(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const action = body.action || 'update';

    if (action === 'update') {
      const { id, grossSalary, netSalary, deductions, bonuses, paymentDate, status, notes } = body;
      const result = await client.query(`UPDATE salaries SET "grossSalary" = COALESCE($1, "grossSalary"), "netSalary" = COALESCE($2, "netSalary"), deductions = COALESCE($3, deductions), bonuses = COALESCE($4, bonuses), "paymentDate" = $5, status = COALESCE($6, status), notes = $7, "updatedAt" = NOW() WHERE id = $8 RETURNING *`, [grossSalary, netSalary, deductions, bonuses, paymentDate ? new Date(paymentDate) : null, status, notes, id])
      await client.end()
      return NextResponse.json({ success: true, data: result.rows[0], message: 'Payroll record updated successfully' });
    } else if (action === 'mark_paid') {
      const { ids } = body;
      const result = await client.query(`UPDATE salaries SET status = 'PAID', "paymentDate" = NOW(), "updatedAt" = NOW() WHERE id = ANY($1) RETURNING id`, [ids])
      await client.end()
      return NextResponse.json({ success: true, message: `${result.rowCount} payroll records marked as paid` });
    } else {
      await client.end()
      return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('PUT /api/personnel/payroll error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url);
    const payrollId = searchParams.get('id');
    const payrollIds = searchParams.get('ids');

    if (!payrollId && !payrollIds) { await client.end(); return NextResponse.json({ success: false, error: 'id or ids parameter is required' }, { status: 400 }); }

    if (payrollIds) {
      const idsArray = payrollIds.split(',');
      const paidCheck = await client.query(`SELECT COUNT(*) as c FROM salaries WHERE id = ANY($1) AND status = 'PAID'`, [idsArray])
      if (parseInt(paidCheck.rows[0].c) > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Cannot delete paid payroll records' }, { status: 400 }); }
      const result = await client.query(`DELETE FROM salaries WHERE id = ANY($1) AND status IN ('PENDING','CANCELLED')`, [idsArray])
      await client.end()
      return NextResponse.json({ success: true, message: `${result.rowCount} payroll records deleted successfully` });
    } else {
      const payroll = await client.query('SELECT status FROM salaries WHERE id = $1', [payrollId])
      if (payroll.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Payroll record not found' }, { status: 404 }); }
      if (payroll.rows[0].status === 'PAID') { await client.end(); return NextResponse.json({ success: false, error: 'Cannot delete paid payroll record' }, { status: 400 }); }
      await client.query('DELETE FROM salaries WHERE id = $1', [payrollId])
      await client.end()
      return NextResponse.json({ success: true, message: 'Payroll record deleted successfully' });
    }
  } catch (error) {
    console.error('DELETE /api/personnel/payroll error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
