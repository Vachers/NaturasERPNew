import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '12');
    const year = url.searchParams.get('year');
    const status = url.searchParams.get('status');

    const emp = await client.query('SELECT id, "firstName", "lastName", "baseSalary" FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }
    const employee = emp.rows[0]

    const conditions = [`s."employeeId" = $1`]; const values: any[] = [id]; let idx = 2
    if (year) { conditions.push(`s.year = $${idx}`); values.push(parseInt(year)); idx++ }
    if (status) { conditions.push(`s.status = $${idx}`); values.push(status.toUpperCase()); idx++ }
    const whereClause = `WHERE ${conditions.join(' AND ')}`
    const skip = (page - 1) * limit

    const countResult = await client.query(`SELECT COUNT(*) as count FROM salaries s ${whereClause}`, values)
    const total = parseInt(countResult.rows[0].count)

    const query = `SELECT s.* FROM salaries s ${whereClause} ORDER BY s.year DESC, s.month DESC LIMIT $${idx} OFFSET $${idx + 1}`
    values.push(limit, skip)
    const result = await client.query(query, values)

    const totalGross = result.rows.reduce((s: number, r: any) => s + parseFloat(r.grossSalary || 0), 0)
    const totalNet = result.rows.reduce((s: number, r: any) => s + parseFloat(r.netSalary || 0), 0)

    await client.end()
    return NextResponse.json({ success: true, data: result.rows, summary: { totalRecords: total, totalGrossAmount: totalGross, totalNetAmount: totalNet, averageNetSalary: result.rows.length > 0 ? totalNet / result.rows.length : 0 }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Error fetching employee payroll records:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Bordro kayıtları alınamadı' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { month, year, grossSalary, netSalary, deductions = 0, bonuses = 0, paymentDate, notes } = body;
    if (!month || !year || !grossSalary || !netSalary) { await client.end(); return NextResponse.json({ success: false, error: 'Gerekli alanlar eksik' }, { status: 400 }); }

    const emp = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }

    const existing = await client.query('SELECT id FROM salaries WHERE "employeeId" = $1 AND month = $2 AND year = $3', [id, parseInt(month), parseInt(year)])
    if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu ay için bordro kaydı zaten mevcut' }, { status: 409 }); }

    const result = await client.query(`INSERT INTO salaries ("employeeId", month, year, "grossSalary", "netSalary", deductions, bonuses, "paymentDate", notes, status, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'PENDING',NOW(),NOW()) RETURNING *`, [id, parseInt(month), parseInt(year), parseFloat(grossSalary), parseFloat(netSalary), parseFloat(deductions), parseFloat(bonuses), paymentDate ? new Date(paymentDate) : null, notes])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Bordro kaydı başarıyla oluşturuldu' });
  } catch (error) {
    console.error('Error creating payroll record:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Bordro kaydı oluşturulamadı' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { salaryId, status, paymentDate } = body;
    if (!salaryId || !status) { await client.end(); return NextResponse.json({ success: false, error: 'Salary ID ve status gerekli' }, { status: 400 }); }

    const existing = await client.query('SELECT * FROM salaries WHERE id = $1 AND "employeeId" = $2', [salaryId, id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bordro kaydı bulunamadı' }, { status: 404 }); }

    const result = await client.query(`UPDATE salaries SET status = $1, "paymentDate" = $2, "updatedAt" = NOW() WHERE id = $3 RETURNING *`, [status.toUpperCase(), paymentDate ? new Date(paymentDate) : existing.rows[0].paymentDate, salaryId])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Bordro durumu güncellendi' });
  } catch (error) {
    console.error('Error updating payroll record:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Bordro durumu güncellenemedi' }, { status: 500 });
  }
}
