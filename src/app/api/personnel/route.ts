import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel - Tüm çalışanları getir
export async function GET(req: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const department = searchParams.get("department") || "all";
    const isActive = searchParams.get("isActive") || "all";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = (searchParams.get("sortOrder") || "desc").toUpperCase();

    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(`(
        e."fullName" ILIKE $${paramIndex} OR
        e."firstName" ILIKE $${paramIndex} OR
        e."lastName" ILIKE $${paramIndex} OR
        e.code ILIKE $${paramIndex} OR
        e.email ILIKE $${paramIndex} OR
        e.phone ILIKE $${paramIndex}
      )`)
      values.push(`%${search}%`)
      paramIndex++
    }

    if (department !== "all") {
      conditions.push(`e."departmentId" = $${paramIndex}`)
      values.push(department)
      paramIndex++
    }

    if (isActive !== "all") {
      conditions.push(`e."isActive" = $${paramIndex}`)
      values.push(isActive === "true")
      paramIndex++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countQuery = `SELECT COUNT(*) as count FROM employees e ${whereClause}`
    const countResult = await client.query(countQuery, values)
    const totalCount = parseInt(countResult.rows[0].count)

    const employeesQuery = `
      SELECT 
        e.*,
        (SELECT COUNT(*) FROM attendances WHERE "employeeId" = e.id) as "attendanceCount",
        (SELECT COUNT(*) FROM salaries WHERE "employeeId" = e.id) as "salaryCount"
      FROM employees e
      ${whereClause}
      ORDER BY e."${sortBy}" ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `
    values.push(pageSize, (page - 1) * pageSize)

    const employeesResult = await client.query(employeesQuery, values)
    const employees = employeesResult.rows.map(emp => ({
      ...emp,
      _count: {
        attendances: parseInt(emp.attendanceCount || 0),
        salaries: parseInt(emp.salaryCount || 0)
      }
    }))

    await client.end()

    return NextResponse.json({
      success: true,
      data: employees,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize)
      }
    });
  } catch (error) {
    console.error('Personnel API Error:', error);
    await client.end()
    return NextResponse.json(
      { success: false, error: 'Çalışan listesi alınırken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/personnel - Yeni çalışan oluştur
export async function POST(req: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await req.json();
    const { code, firstName, lastName, email, phone, mobile, positionId, departmentId, baseSalary, hireDate, homeAddress, notes } = body;

    const empCode = code || `EMP-${Date.now()}`

    // Kod benzersizliği kontrolü
    const existingCode = await client.query('SELECT id FROM employees WHERE code = $1', [empCode])
    if (existingCode.rows.length > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Bu çalışan kodu zaten kullanılıyor' }, { status: 400 });
    }

    // Email benzersizliği kontrolü
    if (email) {
      const existingEmail = await client.query('SELECT id FROM employees WHERE email = $1', [email])
      if (existingEmail.rows.length > 0) {
        await client.end()
        return NextResponse.json({ success: false, error: 'Bu email adresi zaten kullanılıyor' }, { status: 400 });
      }
    }

    const insertQuery = `
      INSERT INTO employees (
        code, "firstName", "lastName", "fullName", email, phone, mobile,
        "positionId", "departmentId", "baseSalary", "hireDate", "homeAddress", notes, "isActive",
        "createdAt", "updatedAt"
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true,NOW(),NOW())
      RETURNING *
    `
    const result = await client.query(insertQuery, [
      empCode, firstName, lastName, `${firstName} ${lastName}`, email, phone, mobile,
      positionId, departmentId, baseSalary ? parseFloat(baseSalary) : null,
      new Date(hireDate), homeAddress, notes
    ])

    const employee = result.rows[0]
    employee._count = { attendances: 0, salaries: 0 }

    await client.end()

    return NextResponse.json({ success: true, data: employee, message: 'Çalışan başarıyla oluşturuldu' }, { status: 201 });
  } catch (error) {
    console.error('Personnel Create Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Çalışan oluşturulurken hata oluştu' }, { status: 500 });
  }
}
