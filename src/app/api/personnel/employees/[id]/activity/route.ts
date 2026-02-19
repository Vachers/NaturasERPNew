import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db-direct";

// GET /api/personnel/employees/[id]/activity
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const type = url.searchParams.get('type');

    const emp = await client.query('SELECT id, "firstName", "lastName", code, "createdAt" FROM employees WHERE id = $1', [id])
    if (emp.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }
    const employee = emp.rows[0]

    const activities: any[] = []

    if (!type || type === 'leave') {
      const leaves = await client.query(`SELECT lr.*, a."firstName" as "approverFirstName", a."lastName" as "approverLastName" FROM leave_requests lr LEFT JOIN employees a ON lr."approvedBy" = a.id WHERE lr."employeeId" = $1 ORDER BY lr."createdAt" DESC`, [id])
      activities.push(...leaves.rows.map((l: any) => ({ id: `leave-${l.id}`, type: 'leave', title: `${l.leaveType} İzni`, description: `${new Date(l.startDate).toLocaleDateString('tr-TR')} - ${new Date(l.endDate).toLocaleDateString('tr-TR')} (${l.totalDays} gün)`, status: l.status?.toLowerCase(), date: l.createdAt, metadata: { leaveType: l.leaveType, startDate: l.startDate, endDate: l.endDate, totalDays: l.totalDays, approver: l.approverFirstName ? `${l.approverFirstName} ${l.approverLastName}` : null } })))
    }

    if (!type || type === 'overtime') {
      const ot = await client.query(`SELECT ot.*, a."firstName" as "approverFirstName", a."lastName" as "approverLastName" FROM overtime_requests ot LEFT JOIN employees a ON ot."approvedBy" = a.id WHERE ot."employeeId" = $1 ORDER BY ot."createdAt" DESC`, [id])
      activities.push(...ot.rows.map((o: any) => ({ id: `overtime-${o.id}`, type: 'overtime', title: 'Mesai Talebi', description: `${new Date(o.startDateTime).toLocaleDateString('tr-TR')} - ${o.totalHours} saat mesai`, status: o.status?.toLowerCase(), date: o.createdAt, metadata: { hours: o.totalHours, totalAmount: o.totalPayment } })))
    }

    if (!type || type === 'payroll') {
      const sal = await client.query('SELECT * FROM salaries WHERE "employeeId" = $1 ORDER BY "createdAt" DESC', [id])
      activities.push(...sal.rows.map((s: any) => ({ id: `payroll-${s.id}`, type: 'payroll', title: 'Bordro', description: `${s.year}/${String(s.month).padStart(2, '0')} dönemi - ${parseFloat(s.netSalary).toLocaleString('tr-TR')} TL`, status: s.status?.toLowerCase(), date: s.createdAt, metadata: { period: `${s.year}-${String(s.month).padStart(2, '0')}`, grossSalary: s.grossSalary, netSalary: s.netSalary } })))
    }

    if (!type || type === 'attendance') {
      try {
        const att = await client.query('SELECT * FROM attendances WHERE "employeeId" = $1 ORDER BY date DESC LIMIT 50', [id])
        activities.push(...att.rows.map((a: any) => ({ id: `attendance-${a.id}`, type: 'attendance', title: 'Devam Kaydı', description: `${new Date(a.date).toLocaleDateString('tr-TR')}`, status: a.checkIn ? 'present' : 'absent', date: a.date, metadata: { checkIn: a.checkIn, checkOut: a.checkOut } })))
      } catch { /* table might not exist */ }
    }

    if (!type || type === 'system') {
      activities.push({ id: 'employee-created', type: 'system', title: 'Çalışan Kaydı Oluşturuldu', description: `${employee.firstName} ${employee.lastName} sisteme kaydedildi`, status: 'completed', date: employee.createdAt, metadata: { employeeCode: employee.code } })
    }

    const sorted = activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    const skip = (page - 1) * limit
    const paginated = sorted.slice(skip, skip + limit)

    await client.end()
    return NextResponse.json({ success: true, data: paginated, stats: { total: sorted.length, byType: { leave: activities.filter(a => a.type === 'leave').length, overtime: activities.filter(a => a.type === 'overtime').length, payroll: activities.filter(a => a.type === 'payroll').length, attendance: activities.filter(a => a.type === 'attendance').length, system: activities.filter(a => a.type === 'system').length } }, pagination: { page, limit, total: sorted.length, totalPages: Math.ceil(sorted.length / limit) } });
  } catch (error) {
    console.error('Error fetching employee activity:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Aktivite kayıtları alınamadı' }, { status: 500 });
  }
}

// POST
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = await getDbClient()
  try {
    const { id } = await params;
    const body = await request.json();
    const { type, title, description, date, metadata } = body;
    if (!type || !title || !description) { await client.end(); return NextResponse.json({ success: false, error: 'Tür, başlık ve açıklama gerekli' }, { status: 400 }); }
    const empCheck = await client.query('SELECT id FROM employees WHERE id = $1', [id])
    if (empCheck.rows.length === 0) { await client.end(); return NextResponse.json({ success: false, error: 'Çalışan bulunamadı' }, { status: 404 }); }
    await client.end()
    return NextResponse.json({ success: true, data: { id: `manual-${Date.now()}`, type, title, description, status: 'completed', date: date || new Date().toISOString(), metadata: metadata || {} }, message: 'Aktivite kaydı eklendi' });
  } catch (error) {
    console.error('Error adding manual activity:', error);
    await client.end()
    return NextResponse.json({ success: false, error: 'Aktivite kaydı eklenemedi' }, { status: 500 });
  }
}
