import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/salary
export async function GET(req: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = req.nextUrl.searchParams;
    const employeeId = searchParams.get("employeeId");
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1

    if (employeeId) { conditions.push(`s."employeeId" = $${idx}`); values.push(employeeId); idx++ }
    if (year) { conditions.push(`s.year = $${idx}`); values.push(parseInt(year)); idx++ }
    if (month) { conditions.push(`s.month = $${idx}`); values.push(parseInt(month)); idx++ }
    if (status) { conditions.push(`s.status = $${idx}`); values.push(status); idx++ }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await client.query(`SELECT COUNT(*) as count FROM salaries s ${whereClause}`, values)
    const totalCount = parseInt(countResult.rows[0].count)

    const statsResult = await client.query(`
      SELECT AVG("grossSalary") as avg_gross, AVG("netSalary") as avg_net,
        SUM("grossSalary") as sum_gross, SUM("netSalary") as sum_net,
        SUM(deductions) as sum_ded, SUM(bonuses) as sum_bon
      FROM salaries s ${whereClause}
    `, values)
    const st = statsResult.rows[0]

    const query = `
      SELECT s.*, json_build_object('code', e.code, 'fullName', e."fullName", 'departmentId', e."departmentId", 'positionId', e."positionId") as employee
      FROM salaries s LEFT JOIN employees e ON s."employeeId" = e.id
      ${whereClause} ORDER BY s.year DESC, s.month DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(pageSize, (page - 1) * pageSize)
    const result = await client.query(query, values)

    await client.end()
    return NextResponse.json({
      success: true, data: result.rows,
      stats: { totalRecords: totalCount, averageGrossSalary: parseFloat(st.avg_gross) || 0, totalGrossSalary: parseFloat(st.sum_gross) || 0, averageNetSalary: parseFloat(st.avg_net) || 0, totalNetSalary: parseFloat(st.sum_net) || 0, totalDeductions: parseFloat(st.sum_ded) || 0, totalBonuses: parseFloat(st.sum_bon) || 0 },
      pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) }
    });
  } catch (error) {
    console.error('Salary API Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Maaş kayıtları alınırken hata oluştu' }, { status: 500 });
  }
}

// POST /api/personnel/salary
export async function POST(req: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await req.json();
    const { employeeId, month, year, grossSalary, netSalary, deductions = 0, bonuses = 0, paymentDate, status = 'PENDING', notes } = body;

    const existing = await client.query('SELECT id FROM salaries WHERE "employeeId" = $1 AND month = $2 AND year = $3', [employeeId, parseInt(month), parseInt(year)])
    if (existing.rows.length > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Bu çalışan için bu ay/yıl kombinasyonunda zaten maaş kaydı bulunuyor' }, { status: 400 });
    }

    const empCheck = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (empCheck.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }

    const result = await client.query(`
      INSERT INTO salaries ("employeeId", month, year, "grossSalary", "netSalary", deductions, bonuses, "paymentDate", status, notes, "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW()) RETURNING *
    `, [employeeId, parseInt(month), parseInt(year), parseFloat(grossSalary), parseFloat(netSalary), deductions ? parseFloat(deductions) : null, bonuses ? parseFloat(bonuses) : null, paymentDate ? new Date(paymentDate) : null, status, notes])

    const sal = result.rows[0]
    const empResult = await client.query('SELECT code, "fullName", "departmentId", "positionId" FROM employees WHERE id = $1', [employeeId])
    sal.employee = empResult.rows[0]

    await client.end()
    return NextResponse.json({ success: true, data: sal, message: 'Maaş kaydı başarıyla oluşturuldu' }, { status: 201 });
  } catch (error) {
    console.error('Salary Create Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Maaş kaydı oluşturulurken hata oluştu' }, { status: 500 });
  }
}
