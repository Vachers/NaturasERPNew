import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const department = searchParams.get("department") || "all";
    const isActive = searchParams.get("isActive") || "all";

    const conditions: string[] = [];
    const values: any[] = [];
    let pi = 1;

    if (search) {
      conditions.push('(e."fullName" ILIKE $' + pi + ' OR e."firstName" ILIKE $' + pi + ' OR e."lastName" ILIKE $' + pi + ' OR e.code ILIKE $' + pi + ' OR e.email ILIKE $' + pi + ')');
      values.push('%' + search + '%'); pi++;
    }
    if (department !== "all") {
      conditions.push('e."departmentId" = $' + pi); values.push(department); pi++;
    }
    if (isActive !== "all") {
      conditions.push('e."isActive" = $' + pi); values.push(isActive === "true"); pi++;
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countRes = await client.query('SELECT COUNT(*) as count FROM employees e ' + where, values);
    const totalCount = parseInt(countRes.rows[0].count);

    const limitParam = '$' + pi;
    const offsetParam = '$' + (pi + 1);
    values.push(pageSize, (page - 1) * pageSize);

    const query = 'SELECT e.*, ' +
      '(SELECT COUNT(*) FROM attendances WHERE "employeeId" = e.id) as "attendanceCount", ' +
      '(SELECT COUNT(*) FROM salaries WHERE "employeeId" = e.id) as "salaryCount" ' +
      'FROM employees e ' + where + ' ORDER BY e."createdAt" DESC ' +
      'LIMIT ' + limitParam + ' OFFSET ' + offsetParam;

    const result = await client.query(query, values);

    const employees = result.rows.map(emp => ({
      ...emp,
      _count: { attendances: parseInt(emp.attendanceCount || 0), salaries: parseInt(emp.salaryCount || 0) }
    }));

    await client.end();
    return NextResponse.json({
      success: true, data: employees,
      pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) }
    });
  } catch (error) {
    console.error('Personnel API Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: 'Calisan listesi alinamadi' }, { status: 500 });
  }
}

// POST /api/personnel
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  try {
    const body = await req.json();
    const { code, firstName, lastName, email, phone, mobile, positionId, departmentId, baseSalary, hireDate, homeAddress, notes } = body;
    const empCode = code || ('EMP-' + Date.now());

    const existingCode = await client.query('SELECT id FROM employees WHERE code = $1', [empCode]);
    if (existingCode.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu calisan kodu zaten kullaniliyor' }, { status: 400 }); }

    if (email) {
      const existingEmail = await client.query('SELECT id FROM employees WHERE email = $1', [email]);
      if (existingEmail.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu email adresi zaten kullaniliyor' }, { status: 400 }); }
    }

    const insertQuery = 'INSERT INTO employees (code, "firstName", "lastName", "fullName", email, phone, mobile, "positionId", "departmentId", "baseSalary", "hireDate", "homeAddress", notes, "isActive", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true,NOW(),NOW()) RETURNING *';
    const fullName = (firstName || '') + ' ' + (lastName || '');
    const result = await client.query(insertQuery, [empCode, firstName, lastName, fullName, email, phone, mobile, positionId, departmentId, baseSalary ? parseFloat(baseSalary) : null, hireDate ? new Date(hireDate) : null, homeAddress, notes]);

    const employee = result.rows[0];
    employee._count = { attendances: 0, salaries: 0 };
    await client.end();
    return NextResponse.json({ success: true, data: employee, message: 'Calisan basariyla olusturuldu' }, { status: 201 });
  } catch (error) {
    console.error('Personnel Create Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: 'Calisan olusturulurken hata olustu' }, { status: 500 });
  }
}
