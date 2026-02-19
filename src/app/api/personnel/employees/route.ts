import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/employees - List all employees
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';
    const departmentId = searchParams.get('departmentId');
    const isActive = searchParams.get('isActive');

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1

    if (search) {
      conditions.push(`(e."firstName" ILIKE $${idx} OR e."lastName" ILIKE $${idx} OR e."fullName" ILIKE $${idx} OR e.code ILIKE $${idx} OR e.email ILIKE $${idx})`)
      values.push(`%${search}%`)
      idx++
    }
    if (departmentId) {
      conditions.push(`e."departmentId" = $${idx}`)
      values.push(departmentId)
      idx++
    }
    if (isActive !== null && isActive !== undefined && isActive !== '') {
      conditions.push(`e."isActive" = $${idx}`)
      values.push(isActive === 'true')
      idx++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await client.query(`SELECT COUNT(*) as count FROM employees e ${whereClause}`, values)
    const totalCount = parseInt(countResult.rows[0].count)

    const query = `
      SELECT e.*,
        json_build_object('id', d.id, 'name', d.name, 'code', d.code) as department,
        json_build_object('id', p.id, 'title', p.title) as position
      FROM employees e
      LEFT JOIN departments d ON e."departmentId" = d.id
      LEFT JOIN positions p ON e."positionId" = p.id
      ${whereClause}
      ORDER BY e."isActive" DESC, e."createdAt" DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(limit, (page - 1) * limit)

    const result = await client.query(query, values)

    await client.end()
    return NextResponse.json({
      success: true,
      data: result.rows,
      pagination: { page, limit, total: totalCount, pages: Math.ceil(totalCount / limit) }
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan listesi alınamadı' }, { status: 500 });
  }
}

// POST /api/personnel/employees - Create new employee
export async function POST(request: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await request.json();
    const { code, firstName, lastName, email, phone, mobile, departmentId, positionId, employeeNumber, hireDate, employmentType = 'FULL_TIME', workLocation = 'OFFICE', contractType = 'PERMANENT', baseSalary, currency = 'TRY', nationalId, maritalStatus = 'SINGLE', notes } = body;

    if (!firstName || !lastName || !email || !hireDate) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Ad, soyad, e-posta ve işe başlama tarihi zorunludur' }, { status: 400 });
    }

    // Generate code if not provided
    let finalCode = code
    if (!finalCode) {
      const lastEmp = await client.query(`SELECT code FROM employees WHERE code LIKE 'EMP%' ORDER BY code DESC LIMIT 1`)
      if (lastEmp.rows.length === 0) {
        finalCode = 'EMP001'
      } else {
        const lastNum = parseInt(lastEmp.rows[0].code.replace('EMP', ''))
        finalCode = `EMP${(lastNum + 1).toString().padStart(3, '0')}`
      }
    }

    // Check unique constraints
    const orConditions = [`code = $1`, `email = $2`]
    const orValues: any[] = [finalCode, email]
    let oidx = 3
    if (nationalId) { orConditions.push(`"nationalId" = $${oidx}`); orValues.push(nationalId); oidx++ }
    if (employeeNumber) { orConditions.push(`"employeeNumber" = $${oidx}`); orValues.push(employeeNumber); oidx++ }

    const existCheck = await client.query(`SELECT code, email, "nationalId", "employeeNumber" FROM employees WHERE ${orConditions.join(' OR ')} LIMIT 1`, orValues)
    if (existCheck.rows.length > 0) {
      const ex = existCheck.rows[0]
      let errorMessage = 'Bu '
      if (ex.code === finalCode) errorMessage += 'kod '
      if (ex.email === email) errorMessage += 'e-posta '
      if (ex.nationalId === nationalId) errorMessage += 'T.C. kimlik no '
      if (ex.employeeNumber === employeeNumber) errorMessage += 'personel no '
      errorMessage += 'zaten kullanımda'
      await client.end()
      return NextResponse.json({ success: false, error: errorMessage }, { status: 409 });
    }

    const fullName = `${firstName} ${lastName}`
    const result = await client.query(`
      INSERT INTO employees (code, "firstName", "lastName", "fullName", email, phone, mobile, "departmentId", "positionId", "employeeNumber", "hireDate", "employmentType", "workLocation", "contractType", "baseSalary", currency, "nationalId", "maritalStatus", "careerLevel", notes, "createdBy", "isActive", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,'JUNIOR',$19,'system',true,NOW(),NOW())
      RETURNING *
    `, [finalCode, firstName, lastName, fullName, email, phone, mobile, departmentId, positionId, employeeNumber, new Date(hireDate), employmentType, workLocation, contractType, baseSalary ? parseFloat(baseSalary) : null, currency, nationalId, maritalStatus, notes])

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
    return NextResponse.json({ success: true, data: emp, message: 'Çalışan başarıyla oluşturuldu' });
  } catch (error) {
    console.error('Error creating employee:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan oluşturulamadı' }, { status: 500 });
  }
}
