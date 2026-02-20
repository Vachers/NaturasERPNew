import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/departments
export async function GET(req: NextRequest) {
  const client = await getDbClient();
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const search = searchParams.get("search") || "";
    const isActive = searchParams.get("isActive") || "all";

    const conditions: string[] = [];
    const values: any[] = [];
    let pi = 1;

    if (search) {
      conditions.push('(d.name ILIKE $' + pi + ' OR d.code ILIKE $' + pi + ' OR d.description ILIKE $' + pi + ')');
      values.push('%' + search + '%'); pi++;
    }
    if (isActive !== "all") {
      conditions.push('d."isActive" = $' + pi); values.push(isActive === "true"); pi++;
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countRes = await client.query('SELECT COUNT(*) as count FROM departments d ' + where, values);
    const totalCount = parseInt(countRes.rows[0].count);

    const limitParam = '$' + pi;
    const offsetParam = '$' + (pi + 1);
    values.push(pageSize, (page - 1) * pageSize);

    const query = 'SELECT d.*, ' +
      '(SELECT COUNT(*) FROM departments WHERE "parentDepartmentId" = d.id) as "subDepartmentCount", ' +
      '(SELECT COUNT(*) FROM positions WHERE "departmentId" = d.id) as "positionCount", ' +
      '(SELECT COUNT(*) FROM employees WHERE "departmentId" = d.id) as "employeeCount" ' +
      'FROM departments d ' + where + ' ORDER BY d.name ASC ' +
      'LIMIT ' + limitParam + ' OFFSET ' + offsetParam;

    const result = await client.query(query, values);

    const departments = result.rows.map(d => ({
      ...d,
      _count: { subDepartments: parseInt(d.subDepartmentCount || 0), positions: parseInt(d.positionCount || 0), employees: parseInt(d.employeeCount || 0) }
    }));

    await client.end();
    return NextResponse.json({ success: true, data: departments, pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) } });
  } catch (error) {
    console.error('Department API Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: 'Departman listesi alinamadi' }, { status: 500 });
  }
}

// POST /api/personnel/departments
export async function POST(req: NextRequest) {
  const client = await getDbClient();
  try {
    const body = await req.json();
    const { code, name, description, parentDepartmentId, managerId, costCenter, budget, location } = body;

    if (!name || !code) { await client.end(); return NextResponse.json({ success: false, error: 'Departman adi ve kodu zorunludur' }, { status: 400 }); }

    const existing = await client.query('SELECT id FROM departments WHERE code = $1', [code]);
    if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu departman kodu zaten kullaniliyor' }, { status: 400 }); }

    let level = 1;
    if (parentDepartmentId) {
      const parent = await client.query('SELECT level FROM departments WHERE id = $1', [parentDepartmentId]);
      level = (parent.rows[0]?.level || 0) + 1;
    }

    const insertQuery = 'INSERT INTO departments (code, name, description, "parentDepartmentId", "managerId", "costCenter", budget, location, level, "isActive", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,NOW(),NOW()) RETURNING *';
    const result = await client.query(insertQuery, [code, name, description, parentDepartmentId || null, managerId || null, costCenter, budget ? parseFloat(budget) : null, location, level]);

    const dept = result.rows[0];
    dept._count = { subDepartments: 0, positions: 0, employees: 0 };
    await client.end();
    return NextResponse.json({ success: true, data: dept, message: 'Departman basariyla olusturuldu' }, { status: 201 });
  } catch (error) {
    console.error('Department Create Error:', error);
    await client.end();
    return NextResponse.json({ success: false, error: 'Departman olusturulurken hata olustu' }, { status: 500 });
  }
}
