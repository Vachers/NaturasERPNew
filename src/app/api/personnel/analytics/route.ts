import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30';
    const departmentId = searchParams.get('departmentId');
    const periodDays = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    const deptFilter = departmentId ? `AND e."departmentId" = '${departmentId}'` : ''
    const deptFilterDirect = departmentId ? `AND "departmentId" = '${departmentId}'` : ''

    // 1. Employee Distribution by Department
    const deptData = await client.query(`
      SELECT e."departmentId", d.name as "departmentName", d.budget, COUNT(e.id) as "employeeCount"
      FROM employees e LEFT JOIN departments d ON e."departmentId" = d.id
      WHERE e."isActive" = true ${deptFilter}
      GROUP BY e."departmentId", d.name, d.budget
    `)

    // 2. Position Distribution
    const posData = await client.query(`
      SELECT e."positionId", p.title as "positionTitle", p."minSalary", p."maxSalary", COUNT(e.id) as "employeeCount"
      FROM employees e LEFT JOIN positions p ON e."positionId" = p.id
      WHERE e."isActive" = true ${deptFilter}
      GROUP BY e."positionId", p.title, p."minSalary", p."maxSalary"
    `)

    // 3. Overall Statistics
    const totalEmp = await client.query(`SELECT COUNT(*) as count FROM employees WHERE "isActive" = true ${deptFilterDirect}`)
    const totalDept = await client.query(`SELECT COUNT(*) as count FROM departments WHERE "isActive" = true ${departmentId ? `AND id = '${departmentId}'` : ''}`)
    const totalPos = await client.query(`SELECT COUNT(*) as count FROM positions WHERE "isActive" = true`)

    // 4. Salary Analytics by Department
    const salaryData = await client.query(`
      SELECT e."departmentId", d.name as "departmentName",
        AVG(e."baseSalary") as "averageSalary", MIN(e."baseSalary") as "minSalary",
        MAX(e."baseSalary") as "maxSalary", COUNT(e.id) as "employeeCount"
      FROM employees e LEFT JOIN departments d ON e."departmentId" = d.id
      WHERE e."isActive" = true AND e."baseSalary" IS NOT NULL ${deptFilter}
      GROUP BY e."departmentId", d.name
    `)

    // 5. Hiring Trends (Last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    const hiringData = await client.query(`
      SELECT e."departmentId", d.name as "departmentName", COUNT(e.id) as "newHires"
      FROM employees e LEFT JOIN departments d ON e."departmentId" = d.id
      WHERE e."hireDate" >= $1 AND e."isActive" = true ${deptFilter}
      GROUP BY e."departmentId", d.name
    `, [twelveMonthsAgo])

    // 6. Cost Analysis
    const totalSalaryCost = await client.query(`SELECT SUM("baseSalary") as total FROM employees WHERE "isActive" = true AND "baseSalary" IS NOT NULL ${deptFilterDirect}`)

    await client.end()

    return NextResponse.json({
      period: periodDays,
      departmentFilter: departmentId,
      overview: {
        totalEmployees: parseInt(totalEmp.rows[0].count),
        totalDepartments: parseInt(totalDept.rows[0].count),
        totalPositions: parseInt(totalPos.rows[0].count),
        totalSalaryCost: parseFloat(totalSalaryCost.rows[0].total) || 0
      },
      departments: deptData.rows.map(r => ({ ...r, employeeCount: parseInt(r.employeeCount) })),
      positions: posData.rows.map(r => ({ ...r, employeeCount: parseInt(r.employeeCount) })),
      hiring: hiringData.rows.map(r => ({ ...r, newHires: parseInt(r.newHires) })),
      salary: salaryData.rows.map(r => ({
        ...r, employeeCount: parseInt(r.employeeCount),
        averageSalary: parseFloat(r.averageSalary) || 0,
        minSalary: parseFloat(r.minSalary) || 0,
        maxSalary: parseFloat(r.maxSalary) || 0
      }))
    });
  } catch (error) {
    console.error('Error fetching HR analytics:', error);
    await client.end()
    return NextResponse.json({ error: 'Failed to fetch HR analytics data' }, { status: 500 });
  }
}
