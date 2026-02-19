import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/positions/[id] - Belirli pozisyonu getir
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params;

    const posResult = await client.query(`
      SELECT p.*,
        json_build_object('id', d.id, 'name', d.name, 'code', d.code) as department
      FROM positions p
      LEFT JOIN departments d ON p."departmentId" = d.id
      WHERE p.id = $1
    `, [id])

    if (posResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Pozisyon bulunamadı' }, { status: 404 });
    }

    const position = posResult.rows[0]

    // Get employees for this position
    const empResult = await client.query(`
      SELECT id, code, "firstName", "lastName", "fullName", email, phone, "isActive"
      FROM employees WHERE "positionId" = $1
    `, [id])

    const empCount = empResult.rows.length

    const positionData = {
      ...position,
      requiredSkills: position.requiredSkills ? JSON.parse(position.requiredSkills) : [],
      employees: empResult.rows,
      _count: { employees: empCount }
    }

    await client.end()
    return NextResponse.json({ success: true, data: positionData });
  } catch (error) {
    console.error('Position Get Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Pozisyon bilgisi alınırken hata oluştu' }, { status: 500 });
  }
}

// PUT /api/personnel/positions/[id] - Pozisyonu güncelle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await req.json();
    const { code, title, description, departmentId, jobGrade, jobFamily, minSalary, maxSalary, currency, requiredExperience, requiredEducation, requiredSkills, isActive } = body;

    const existing = await client.query('SELECT * FROM positions WHERE id = $1', [id])
    if (existing.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Pozisyon bulunamadı' }, { status: 404 });
    }
    const ex = existing.rows[0]

    if (code && code !== ex.code) {
      const dup = await client.query('SELECT id FROM positions WHERE code = $1 AND id != $2', [code, id])
      if (dup.rows.length > 0) {
        await client.end()
        return NextResponse.json({ success: false, error: 'Bu pozisyon kodu zaten kullanılıyor' }, { status: 400 });
      }
    }

    if (departmentId && departmentId !== ex.departmentId) {
      const dept = await client.query('SELECT id FROM departments WHERE id = $1', [departmentId])
      if (dept.rows.length === 0) {
        await client.end()
        return NextResponse.json({ success: false, error: 'Geçersiz departman' }, { status: 400 });
      }
    }

    const result = await client.query(`
      UPDATE positions SET
        code = $1, title = $2, description = $3, "departmentId" = $4,
        "jobGrade" = $5, "jobFamily" = $6, "minSalary" = $7, "maxSalary" = $8,
        currency = $9, "requiredExperience" = $10, "requiredEducation" = $11,
        "requiredSkills" = $12, "isActive" = $13, "updatedAt" = NOW()
      WHERE id = $14
      RETURNING *
    `, [
      code || ex.code, title || ex.title, description, departmentId || ex.departmentId,
      jobGrade, jobFamily, minSalary ? parseFloat(minSalary) : null, maxSalary ? parseFloat(maxSalary) : null,
      currency || ex.currency, requiredExperience ? parseInt(requiredExperience) : null, requiredEducation,
      requiredSkills ? JSON.stringify(requiredSkills) : ex.requiredSkills,
      isActive !== undefined ? isActive : ex.isActive, id
    ])

    const pos = result.rows[0]
    const deptResult = await client.query('SELECT id, name, code FROM departments WHERE id = $1', [pos.departmentId])
    pos.department = deptResult.rows[0] || null
    const empCount = await client.query('SELECT COUNT(*) as count FROM employees WHERE "positionId" = $1', [id])
    pos._count = { employees: parseInt(empCount.rows[0].count) }

    await client.end()
    return NextResponse.json({ success: true, data: pos, message: 'Pozisyon başarıyla güncellendi' });
  } catch (error) {
    console.error('Position Update Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Pozisyon güncellenirken hata oluştu' }, { status: 500 });
  }
}

// DELETE /api/personnel/positions/[id] - Pozisyonu sil
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await getDbClient()
  try {
    const { id } = await params;

    const existing = await client.query('SELECT id FROM positions WHERE id = $1', [id])
    if (existing.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Pozisyon bulunamadı' }, { status: 404 });
    }

    const empCount = await client.query('SELECT COUNT(*) as count FROM employees WHERE "positionId" = $1', [id])
    if (parseInt(empCount.rows[0].count) > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışanı bulunan pozisyon silinemez' }, { status: 400 });
    }

    await client.query('DELETE FROM positions WHERE id = $1', [id])
    await client.end()
    return NextResponse.json({ success: true, message: 'Pozisyon başarıyla silindi' });
  } catch (error) {
    console.error('Position Delete Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Pozisyon silinirken hata oluştu' }, { status: 500 });
  }
}
