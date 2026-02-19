import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/attendance
export async function GET(req: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = req.nextUrl.searchParams;
    const employeeId = searchParams.get("employeeId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");

    const conditions: string[] = []
    const values: any[] = []
    let idx = 1

    if (employeeId) { conditions.push(`a."employeeId" = $${idx}`); values.push(employeeId); idx++ }
    if (startDate && endDate) {
      conditions.push(`a.date >= $${idx}`); values.push(new Date(startDate)); idx++
      conditions.push(`a.date <= $${idx}`); values.push(new Date(endDate)); idx++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await client.query(`SELECT COUNT(*) as count FROM attendances a ${whereClause}`, values)
    const totalCount = parseInt(countResult.rows[0].count)

    const statsResult = await client.query(`SELECT AVG(overtime) as avg_overtime, SUM(overtime) as sum_overtime, AVG("breakTime") as avg_break, SUM("breakTime") as sum_break FROM attendances a ${whereClause}`, values)
    const stats = statsResult.rows[0]

    const query = `
      SELECT a.*, json_build_object('code', e.code, 'fullName', e."fullName", 'departmentId', e."departmentId") as employee
      FROM attendances a LEFT JOIN employees e ON a."employeeId" = e.id
      ${whereClause} ORDER BY a.date DESC LIMIT $${idx} OFFSET $${idx + 1}
    `
    values.push(pageSize, (page - 1) * pageSize)
    const result = await client.query(query, values)

    await client.end()
    return NextResponse.json({
      success: true, data: result.rows,
      stats: { totalRecords: totalCount, averageOvertime: parseFloat(stats.avg_overtime) || 0, totalOvertime: parseFloat(stats.sum_overtime) || 0, averageBreakTime: parseFloat(stats.avg_break) || 0, totalBreakTime: parseFloat(stats.sum_break) || 0 },
      pagination: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) }
    });
  } catch (error) {
    console.error('Attendance API Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Mesai kayıtları alınırken hata oluştu' }, { status: 500 });
  }
}

// POST /api/personnel/attendance
export async function POST(req: NextRequest) {
  const client = await getDbClient()
  try {
    const body = await req.json();
    const { employeeId, date, checkIn, checkOut, breakTime = 0, overtime = 0, notes } = body;

    const existing = await client.query('SELECT id FROM attendances WHERE "employeeId" = $1 AND date = $2', [employeeId, new Date(date)])
    if (existing.rows.length > 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Bu çalışan için bu tarihte zaten mesai kaydı bulunuyor' }, { status: 400 });
    }

    const empCheck = await client.query('SELECT id FROM employees WHERE id = $1', [employeeId])
    if (empCheck.rows.length === 0) {
      await client.end()
      return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 });
    }

    const result = await client.query(`
      INSERT INTO attendances ("employeeId", date, "checkIn", "checkOut", "breakTime", overtime, notes, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) RETURNING *
    `, [employeeId, new Date(date), checkIn ? new Date(checkIn) : null, checkOut ? new Date(checkOut) : null, parseFloat(breakTime), parseFloat(overtime), notes])

    const att = result.rows[0]
    const empResult = await client.query('SELECT code, "fullName", "departmentId" FROM employees WHERE id = $1', [employeeId])
    att.employee = empResult.rows[0]

    await client.end()
    return NextResponse.json({ success: true, data: att, message: 'Mesai kaydı başarıyla oluşturuldu' }, { status: 201 });
  } catch (error) {
    console.error('Attendance Create Error:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Mesai kaydı oluşturulurken hata oluştu' }, { status: 500 });
  }
}
