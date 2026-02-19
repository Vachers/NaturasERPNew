import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;

    const empQuery = `
      SELECT 
        e.*,
        (SELECT COUNT(*) FROM attendances WHERE "employeeId" = e.id) as "attendanceCount",
        (SELECT COUNT(*) FROM salaries WHERE "employeeId" = e.id) as "salaryCount"
      FROM employees e WHERE e.id = $1
    `
    const empResult = await client.query(empQuery, [id])

    if (empResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }

    const employee = empResult.rows[0]

    // Recent attendances
    const attResult = await client.query(
      'SELECT * FROM attendances WHERE "employeeId" = $1 ORDER BY date DESC LIMIT 10', [id]
    )
    // Recent salaries
    const salResult = await client.query(
      'SELECT * FROM salaries WHERE "employeeId" = $1 ORDER BY year DESC, month DESC LIMIT 12', [id]
    )

    employee.attendances = attResult.rows
    employee.salaries = salResult.rows
    employee._count = { attendances: parseInt(employee.attendanceCount || 0), salaries: parseInt(employee.salaryCount || 0) }

    await client.end()
    return NextResponse.json({ success: true, data: employee });
  } catch (error) {
    console.error('Personnel Get By ID Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan bilgisi alınırken hata oluştu' }, { status: 500 });
  }
}

// PUT /api/personnel/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await client.query('SELECT * FROM employees WHERE id = $1', [id])
    if (existing.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }
    const emp = existing.rows[0]

    if (body.code && body.code !== emp.code) {
      const dup = await client.query('SELECT id FROM employees WHERE code = $1', [body.code])
      if (dup.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu çalışan kodu zaten kullanılıyor' }, { status: 400 }); }
    }
    if (body.email && body.email !== emp.email) {
      const dup = await client.query('SELECT id FROM employees WHERE email = $1 AND id != $2', [body.email, id])
      if (dup.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu email adresi zaten kullanılıyor' }, { status: 400 }); }
    }

    const fields: string[] = []
    const vals: any[] = []
    let pi = 1

    const map: Record<string, any> = {
      code: body.code, firstName: body.firstName, lastName: body.lastName,
      email: body.email, phone: body.phone, mobile: body.mobile,
      positionId: body.positionId, departmentId: body.departmentId,
      homeAddress: body.homeAddress, notes: body.notes, isActive: body.isActive
    }

    if (body.firstName && body.lastName) { map.fullName = `${body.firstName} ${body.lastName}` }
    if (body.baseSalary !== undefined) { map.baseSalary = body.baseSalary ? parseFloat(body.baseSalary) : null }
    if (body.hireDate) { map.hireDate = new Date(body.hireDate) }
    if (body.endDate !== undefined) { map.endDate = body.endDate ? new Date(body.endDate) : null }

    Object.entries(map).forEach(([key, value]) => {
      if (value !== undefined) { fields.push(`"${key}" = $${pi}`); vals.push(value); pi++ }
    })

    fields.push(`"updatedAt" = NOW()`)
    vals.push(id)

    const updateQuery = `UPDATE employees SET ${fields.join(', ')} WHERE id = $${pi} RETURNING *`
    const result = await client.query(updateQuery, vals)
    const updated = result.rows[0]
    updated._count = { attendances: 0, salaries: 0 }

    await client.end()
    return NextResponse.json({ success: true, data: updated, message: 'Çalışan başarıyla güncellendi' });
  } catch (error) {
    console.error('Personnel Update Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan güncellenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE /api/personnel/[id] - Soft delete
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const existing = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (existing.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }

    await client.query('UPDATE employees SET "isActive" = false, "endDate" = NOW(), "updatedAt" = NOW() WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Çalışan başarıyla pasif edildi' });
  } catch (error) {
    console.error('Personnel Delete Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan silinirken hata oluştu' }, { status: 500 });
  }
}
