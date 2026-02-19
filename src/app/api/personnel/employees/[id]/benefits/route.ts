import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const category = url.searchParams.get('category');

    const emp = await client.query('SELECT id, "firstName", "lastName", code, "hireDate" FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }
    const employee = emp.rows[0]

    let conditions = [`eb."employeeId" = $1`]
    const values: any[] = [id]
    let idx = 2
    if (status) { conditions.push(`eb.status = $${idx}`); values.push(status.toUpperCase()); idx++ }

    const result = await client.query(`
      SELECT eb.*, json_build_object('id', bt.id, 'code', bt.code, 'name', bt.name, 'description', bt.description, 'category', bt.category, 'isMonetary', bt."isMonetary", 'taxable', bt.taxable, 'currency', bt.currency) as "benefitType"
      FROM employee_benefits eb LEFT JOIN benefit_types bt ON eb."benefitTypeId" = bt.id
      WHERE ${conditions.join(' AND ')} ORDER BY eb."assignedAt" DESC
    `, values)

    let benefits = result.rows
    if (category) benefits = benefits.filter((b: any) => b.benefitType?.category === category.toUpperCase())

    const activeCount = benefits.filter((b: any) => b.status === 'ACTIVE').length
    const totalMonthlyValue = benefits.filter((b: any) => b.status === 'ACTIVE' && b.benefitType?.isMonetary).reduce((s: number, b: any) => s + parseFloat(b.amount || 0), 0)

    await client.end()
    return NextResponse.json({ success: true, data: benefits, stats: { totalBenefits: benefits.length, activeBenefits: activeCount, totalMonthlyValue, employeeHireDate: employee.hireDate, employeeTenureMonths: Math.floor((Date.now() - new Date(employee.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 30)) } });
  } catch (error) {
    console.error('Error fetching employee benefits:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Personel yan hakları alınamadı' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { benefitTypeId, startDate, endDate, amount, currency, notes, assignedBy } = body;
    if (!benefitTypeId || !startDate || !assignedBy) { await client.end(); return NextResponse.json({ success: false, error: 'Yan hak türü, başlangıç tarihi ve atayan kişi gerekli' }, { status: 400 }); }

    const empCheck = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (empCheck.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }
    const btCheck = await client.query('SELECT id, currency FROM benefit_types WHERE id = $1', [benefitTypeId])
    if (btCheck.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Yan hak türü bulunamadı' }, { status: 404 }); }

    const existing = await client.query(`SELECT id FROM employee_benefits WHERE "employeeId" = $1 AND "benefitTypeId" = $2 AND status = 'ACTIVE' AND "startDate" <= $3 AND ("endDate" IS NULL OR "endDate" >= $3)`, [id, benefitTypeId, new Date(startDate)])
    if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu yan hak türü için aktif bir atama zaten mevcut' }, { status: 409 }); }

    const result = await client.query(`INSERT INTO employee_benefits ("employeeId", "benefitTypeId", "startDate", "endDate", amount, currency, status, notes, "assignedBy", "assignedAt", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,'ACTIVE',$7,$8,NOW(),NOW(),NOW()) RETURNING *`, [id, benefitTypeId, new Date(startDate), endDate ? new Date(endDate) : null, amount ? parseFloat(amount) : null, currency || btCheck.rows[0].currency, notes, assignedBy])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Yan hak başarıyla atandı' });
  } catch (error) {
    console.error('Error assigning employee benefit:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Yan hak atanamadı' }, { status: 500 });
  }
}

// PUT
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { benefitId, status, endDate, amount, notes } = body;
    if (!benefitId || !status) { await client.end(); return NextResponse.json({ success: false, error: 'Yan hak ID ve durum gerekli' }, { status: 400 }); }

    const existing = await client.query('SELECT * FROM employee_benefits WHERE id = $1 AND "employeeId" = $2', [benefitId, id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Yan hak kaydı bulunamadı' }, { status: 404 }); }
    const ex = existing.rows[0]

    const result = await client.query(`UPDATE employee_benefits SET status = $1, "endDate" = $2, amount = $3, notes = $4, "updatedAt" = NOW() WHERE id = $5 RETURNING *`, [status.toUpperCase(), endDate ? new Date(endDate) : ex.endDate, amount !== undefined ? parseFloat(amount) : ex.amount, notes !== undefined ? notes : ex.notes, benefitId])

    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Yan hak durumu güncellendi' });
  } catch (error) {
    console.error('Error updating employee benefit:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Yan hak durumu güncellenemedi' }, { status: 500 });
  }
}
