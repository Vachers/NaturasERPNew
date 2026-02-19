import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/employees/[id]
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const empResult = await client.query(`
      SELECT e.*,
        json_build_object('id', d.id, 'name', d.name, 'code', d.code) as department,
        json_build_object('id', p.id, 'title', p.title) as position
      FROM employees e
      LEFT JOIN departments d ON e."departmentId" = d.id
      LEFT JOIN positions p ON e."positionId" = p.id
      WHERE e.id = $1
    `, [id])

    if (empResult.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }

    const employee = empResult.rows[0]

    const [skillsRes, docsRes, contactsRes] = await Promise.all([
      client.query(`SELECT id, "skillName", "skillCategory", "proficiencyLevel", "yearsOfExperience", "certificationDate", "expiryDate" FROM employee_skills WHERE "employeeId" = $1`, [id]),
      client.query(`SELECT id, "documentType", title, "fileName", "uploadedAt", "expiryDate", "isConfidential" FROM employee_documents WHERE "employeeId" = $1`, [id]),
      client.query(`SELECT id, "firstName", "lastName", relationship, phone, mobile, priority FROM employee_emergency_contacts WHERE "employeeId" = $1`, [id])
    ])

    employee.skills = skillsRes.rows
    employee.documents = docsRes.rows
    employee.emergencyContacts = contactsRes.rows

    await client.end()
    return NextResponse.json({ success: true, data: employee });
  } catch (error) {
    console.error('Error fetching employee:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan bilgisi alınamadı' }, { status: 500 });
  }
}

// PUT /api/personnel/employees/[id]
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { code, firstName, lastName, email, phone, mobile, departmentId, positionId, employeeNumber, hireDate, endDate, employmentType, workLocation, contractType, baseSalary, currency, nationalId, maritalStatus, dateOfBirth, gender, nationality, bloodType, homeAddress, homeCity, homePostalCode, bankAccountNumber, bankName, iban, notes, isActive } = body;

    const existing = await client.query('SELECT * FROM employees WHERE id = $1', [id])
    if (existing.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }
    const ex = existing.rows[0]

    if (nationalId && nationalId !== ex.nationalId) {
      const dup = await client.query('SELECT id FROM employees WHERE "nationalId" = $1 AND id != $2', [nationalId, id])
      if (dup.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu T.C. kimlik numarası zaten kullanımda' }, { status: 409 }); }
    }
    if (employeeNumber && employeeNumber !== ex.employeeNumber) {
      const dup = await client.query('SELECT id FROM employees WHERE "employeeNumber" = $1 AND id != $2', [employeeNumber, id])
      if (dup.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu personel numarası zaten kullanımda' }, { status: 409 }); }
    }

    const fullName = firstName && lastName ? `${firstName} ${lastName}` : ex.fullName

    const result = await client.query(`
      UPDATE employees SET
        code = COALESCE($1, code), "firstName" = COALESCE($2, "firstName"), "lastName" = COALESCE($3, "lastName"),
        "fullName" = $4, email = COALESCE($5, email), phone = $6, mobile = $7,
        "departmentId" = $8, "positionId" = $9, "employeeNumber" = $10,
        "hireDate" = COALESCE($11, "hireDate"), "endDate" = $12,
        "employmentType" = COALESCE($13, "employmentType"), "workLocation" = COALESCE($14, "workLocation"),
        "contractType" = COALESCE($15, "contractType"), "baseSalary" = $16, currency = COALESCE($17, currency),
        "nationalId" = $18, "maritalStatus" = COALESCE($19, "maritalStatus"),
        "dateOfBirth" = $20, gender = $21, nationality = $22, "bloodType" = $23,
        "homeAddress" = $24, "homeCity" = $25, "homePostalCode" = $26,
        "bankAccountNumber" = $27, "bankName" = $28, iban = $29,
        notes = $30, "isActive" = COALESCE($31, "isActive"), "updatedBy" = 'system', "updatedAt" = NOW()
      WHERE id = $32 RETURNING *
    `, [
      code || null, firstName || null, lastName || null, fullName,
      email || null, phone !== undefined ? phone : ex.phone, mobile !== undefined ? mobile : ex.mobile,
      departmentId !== undefined ? departmentId : ex.departmentId, positionId !== undefined ? positionId : ex.positionId,
      employeeNumber !== undefined ? employeeNumber : ex.employeeNumber,
      hireDate ? new Date(hireDate) : null, endDate !== undefined ? (endDate ? new Date(endDate) : null) : ex.endDate,
      employmentType || null, workLocation || null, contractType || null,
      baseSalary !== undefined ? (baseSalary ? parseFloat(baseSalary) : null) : ex.baseSalary,
      currency || null, nationalId !== undefined ? nationalId : ex.nationalId,
      maritalStatus || null, dateOfBirth !== undefined ? (dateOfBirth ? new Date(dateOfBirth) : null) : ex.dateOfBirth,
      gender || ex.gender, nationality !== undefined ? nationality : ex.nationality, bloodType || ex.bloodType,
      homeAddress !== undefined ? homeAddress : ex.homeAddress, homeCity !== undefined ? homeCity : ex.homeCity,
      homePostalCode !== undefined ? homePostalCode : ex.homePostalCode,
      bankAccountNumber !== undefined ? bankAccountNumber : ex.bankAccountNumber,
      bankName !== undefined ? bankName : ex.bankName, iban !== undefined ? iban : ex.iban,
      notes !== undefined ? notes : ex.notes, isActive !== undefined ? isActive : null, id
    ])

    const emp = result.rows[0]
    if (emp.departmentId) {
      const d = await client.query('SELECT id, name, code FROM departments WHERE id = $1', [emp.departmentId])
      emp.department = d.rows[0] || null
    }
    if (emp.positionId) {
      const p = await client.query('SELECT id, title FROM positions WHERE id = $1', [emp.positionId])
      emp.position = p.rows[0] || null
    }

    await client.end()
    return NextResponse.json({ success: true, data: emp, message: 'Çalışan başarıyla güncellendi' });
  } catch (error) {
    console.error('Error updating employee:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan güncellenemedi' }, { status: 500 });
  }
}

// DELETE /api/personnel/employees/[id] - Soft delete
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const existing = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (existing.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }

    const result = await client.query(`UPDATE employees SET "isActive" = false, "endDate" = NOW(), "updatedBy" = 'system', "updatedAt" = NOW() WHERE id = $1 RETURNING *`, [id])
    await client.end()
    return NextResponse.json({ success: true, data: result.rows[0], message: 'Çalışan pasif duruma getirildi' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan silinemedi' }, { status: 500 });
  }
}
