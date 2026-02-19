import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

export async function GET(req: NextRequest) {
  const client = await getDbClient()
  try {
    const sp = req.nextUrl.searchParams;
    const page = parseInt(sp.get("page") || "1");
    const pageSize = parseInt(sp.get("pageSize") || "50");
    const search = sp.get("search") || "";
    const departmentId = sp.get("departmentId") || "";
    const isActive = sp.get("isActive") || "all";
    const sortBy = sp.get("sortBy") || "title";
    const sortOrder = (sp.get("sortOrder") || "asc").toUpperCase();

    const conditions: string[] = []; const values: any[] = []; let pi = 1;
    if (search) { conditions.push(`(p.title ILIKE $${pi} OR p.code ILIKE $${pi} OR p.description ILIKE $${pi})`); values.push(`%${search}%`); pi++ }
    if (departmentId) { conditions.push(`p."departmentId" = $${pi}`); values.push(departmentId); pi++ }
    if (isActive !== "all") { conditions.push(`p."isActive" = $${pi}`); values.push(isActive === "true"); pi++ }
    const wc = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await client.query(`SELECT COUNT(*) as count FROM positions p ${wc}`, values)
    const totalCount = parseInt(countResult.rows[0].count)

    const posQuery = `
      SELECT p.*, json_build_object('id', d.id, 'name', d.name, 'code', d.code) as department,
        (SELECT COUNT(*) FROM employees WHERE "positionId" = p.id) as "employeeCount"
      FROM positions p LEFT JOIN departments d ON p."departmentId" = d.id
      ${wc} ORDER BY p."${sortBy}" ${sortOrder} LIMIT $${pi} OFFSET $${pi + 1}
    `
    values.push(pageSize, (page - 1) * pageSize)
    const posResult = await client.query(posQuery, values)
    const positions = posResult.rows.map(p => ({ ...p, _count: { employees: parseInt(p.employeeCount || 0) } }))

    await client.end()
    return NextResponse.json({ success: true, data: positions, pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) } });
  } catch (error) {
    console.error('Position API Error:', error); await client.end()
    return NextResponse.json({ success: false, error: 'Pozisyon listesi alınırken hata oluştu' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await req.json();
    const { code, title, description, departmentId, jobGrade, jobFamily, minSalary, maxSalary, currency, requiredExperience, requiredEducation, requiredSkills } = body;

    if (!title || !code || !departmentId) { await client.end(); return NextResponse.json({ success: false, error: 'Pozisyon başlığı, kodu ve departman zorunludur' }, { status: 400 }); }

    const existing = await client.query('SELECT id FROM positions WHERE code = $1', [code])
    if (existing.rows.length > 0) { await client.end(); return NextResponse.json({ success: false, error: 'Bu pozisyon kodu zaten kullanılıyor' }, { status: 400 }); }

    const deptCheck = await client.query('SELECT id FROM departments WHERE id = $1', [departmentId])
    if (deptCheck.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Geçersiz departman' }, { status: 400 }); }

    const insertQuery = `
      INSERT INTO positions (code, title, description, "departmentId", "jobGrade", "jobFamily", "minSalary", "maxSalary", currency, "requiredExperience", "requiredEducation", "requiredSkills", "isActive", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true,NOW(),NOW()) RETURNING *
    `
    const result = await client.query(insertQuery, [
      code, title, description, departmentId, jobGrade, jobFamily,
      minSalary ? parseFloat(minSalary) : null, maxSalary ? parseFloat(maxSalary) : null,
      currency || "TRY", requiredExperience ? parseInt(requiredExperience) : null,
      requiredEducation, requiredSkills ? JSON.stringify(requiredSkills) : null
    ])
    const position = result.rows[0]
    position._count = { employees: 0 }

    await client.end()
    return NextResponse.json({ success: true, data: position, message: 'Pozisyon başarıyla oluşturuldu' }, { status: 201 });
  } catch (error) {
    console.error('Position Create Error:', error); await client.end()
    return NextResponse.json({ success: false, error: 'Pozisyon oluşturulurken hata oluştu' }, { status: 500 });
  }
}
