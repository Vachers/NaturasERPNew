import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/departments/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;

    const deptQuery = `
      SELECT 
        d.*,
        json_build_object('id', pd.id, 'name', pd.name, 'code', pd.code) as "parentDepartment",
        (SELECT COUNT(*) FROM departments WHERE "parentDepartmentId" = d.id) as "subDepartmentCount",
        (SELECT COUNT(*) FROM positions WHERE "departmentId" = d.id) as "positionCount",
        (SELECT COUNT(*) FROM employees WHERE "departmentId" = d.id) as "employeeCount"
      FROM departments d
      LEFT JOIN departments pd ON d."parentDepartmentId" = pd.id
      WHERE d.id = $1
    `
    const result = await client.query(deptQuery, [id])

    if (result.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Departman bulunamadı' }, { status: 404 });
    }

    const dept = result.rows[0]

    // Sub departments
    const subResult = await client.query(`
      SELECT d.*, (SELECT COUNT(*) FROM employees WHERE "departmentId" = d.id) as "employeeCount"
      FROM departments d WHERE d."parentDepartmentId" = $1
    `, [id])

    // Positions
    const posResult = await client.query(`
      SELECT p.*, (SELECT COUNT(*) FROM employees WHERE "positionId" = p.id) as "employeeCount"
      FROM positions p WHERE p."departmentId" = $1
    `, [id])

    // Employees
    const empResult = await client.query(`
      SELECT id, code, "firstName", "lastName", "fullName", email, phone, "isActive"
      FROM employees WHERE "departmentId" = $1
    `, [id])

    dept.parentDepartment = dept.parentDepartmentId ? dept.parentDepartment : null
    dept.subDepartments = subResult.rows.map(s => ({ ...s, _count: { employees: parseInt(s.employeeCount || 0) } }))
    dept.positions = posResult.rows.map(p => ({ ...p, _count: { employees: parseInt(p.employeeCount || 0) } }))
    dept.employees = empResult.rows
    dept._count = { subDepartments: parseInt(dept.subDepartmentCount || 0), positions: parseInt(dept.positionCount || 0), employees: parseInt(dept.employeeCount || 0) }

    await client.end()
    return NextResponse.json({ success: true, data: dept });
  } catch (error) {
    console.error('Department Get Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Departman bilgisi alınırken hata oluştu' }, { status: 500 });
  }
}

// PUT /api/personnel/departments/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await client.query('SELECT * FROM departments WHERE id = $1', [id])
    if (existing.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Departman bulunamadı' }, { status: 404 }); }
    const dept = existing.rows[0]

    if (body.code && body.code !== dept.code) {
      const dup = await client.query('SELECT id FROM departments WHERE code = $1 AND id != $2', [body.code, id])
      if (dup.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu departman kodu zaten kullanılıyor' }, { status: 400 }); }
    }

    if (body.parentDepartmentId === id) { await client.end(); return NextResponse.json({ success: false, error: 'Departman kendi alt departmanı olamaz' }, { status: 400 }); }

    let level = dept.level
    if (body.parentDepartmentId !== undefined && body.parentDepartmentId !== dept.parentDepartmentId) {
      if (body.parentDepartmentId) {
        const parent = await client.query('SELECT level FROM departments WHERE id = $1', [body.parentDepartmentId])
        level = (parent.rows[0]?.level || 0) + 1
      } else { level = 1 }
    }

    const fields: string[] = []
    const vals: any[] = []
    let pi = 1
    const map: Record<string, any> = {
      code: body.code, name: body.name, description: body.description,
      parentDepartmentId: body.parentDepartmentId || null, managerId: body.managerId || null,
      costCenter: body.costCenter, location: body.location, isActive: body.isActive
    }
    if (body.budget !== undefined) map.budget = body.budget ? parseFloat(body.budget) : null
    map.level = level

    Object.entries(map).forEach(([key, value]) => {
      if (value !== undefined) { fields.push(`"${key}" = $${pi}`); vals.push(value); pi++ }
    })
    fields.push(`"updatedAt" = NOW()`)
    vals.push(id)

    const updateQuery = `UPDATE departments SET ${fields.join(', ')} WHERE id = $${pi} RETURNING *`
    const result = await client.query(updateQuery, vals)
    const updated = result.rows[0]
    updated._count = { subDepartments: 0, positions: 0, employees: 0 }

    await client.end()
    return NextResponse.json({ success: true, data: updated, message: 'Departman başarıyla güncellendi' });
  } catch (error) {
    console.error('Department Update Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Departman güncellenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE /api/personnel/departments/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;

    const countsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM departments WHERE "parentDepartmentId" = $1) as "subCount",
        (SELECT COUNT(*) FROM positions WHERE "departmentId" = $1) as "posCount",
        (SELECT COUNT(*) FROM employees WHERE "departmentId" = $1) as "empCount"
    `
    const counts = await client.query(countsQuery, [id])
    const c = counts.rows[0]

    if (!c) { await client.end(); return NextResponse.json({ success: false, error: 'Departman bulunamadı' }, { status: 404 }); }
    if (parseInt(c.subCount) > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Alt departmanı bulunan departman silinemez' }, { status: 400 }); }
    if (parseInt(c.posCount) > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Pozisyonu bulunan departman silinemez' }, { status: 400 }); }
    if (parseInt(c.empCount) > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışanı bulunan departman silinemez' }, { status: 400 }); }

    await client.query('DELETE FROM departments WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Departman başarıyla silindi' });
  } catch (error) {
    console.error('Department Delete Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Departman silinirken hata oluştu' }, { status: 500 });
  }
}
