import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// HR Analytics Dashboard API
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const departmentId = searchParams.get('departmentId');
    
    const periodDays = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Base filters
    const departmentFilter = departmentId ? { departmentId } : {};

    // 1. Employee Distribution by Department
    const employeesByDepartment = await prisma.employee.groupBy({
      by: ['departmentId'],
      where: {
        isActive: true,
        ...departmentFilter
      },
      _count: {
        id: true
      }
    });

    // Get department names
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      select: { id: true, name: true, budget: true }
    });

    const departmentData = employeesByDepartment.map(item => {
      const dept = departments.find(d => d.id === item.departmentId);
      return {
        departmentId: item.departmentId,
        departmentName: dept?.name || 'Unassigned',
        budget: dept?.budget || 0,
        employeeCount: item._count.id
      };
    });

    // 2. Position Distribution
    const positionDistribution = await prisma.employee.groupBy({
      by: ['positionId'],
      where: {
        isActive: true,
        ...departmentFilter
      },
      _count: {
        id: true
      }
    });

    const positions = await prisma.position.findMany({
      where: { isActive: true },
      select: { id: true, title: true, minSalary: true, maxSalary: true }
    });

    const positionData = positionDistribution.map(item => {
      const pos = positions.find(p => p.id === item.positionId);
      return {
        positionId: item.positionId,
        positionTitle: pos?.title || 'Unassigned',
        salaryRangeMin: pos?.minSalary || 0,
        salaryRangeMax: pos?.maxSalary || 0,
        employeeCount: item._count.id
      };
    });

    // 3. Overtime Analytics
    const overtimeStats = await prisma.overtimeRequest.groupBy({
      by: ['status', 'overtimeType'],
      where: {
        createdAt: {
          gte: startDate
        },
        employee: departmentFilter.departmentId ? {
          departmentId: departmentFilter.departmentId
        } : undefined
      },
      _count: {
        id: true
      },
      _sum: {
        totalHours: true,
        totalPayment: true
      }
    });

    // Group by department for overtime
    const overtimeByDepartment = await prisma.overtimeRequest.groupBy({
      by: ['employeeId'],
      where: {
        createdAt: {
          gte: startDate
        },
        status: 'APPROVED'
      },
      _sum: {
        totalHours: true,
        totalPayment: true
      }
    });

    // Get employee-department mapping for overtime analysis
    const employeesWithDept = await prisma.employee.findMany({
      where: {
        id: {
          in: overtimeByDepartment.map(o => o.employeeId).filter(Boolean) as string[]
        }
      },
      select: {
        id: true,
        departmentId: true,
        department: {
          select: { name: true }
        }
      }
    });

    const overtimeDeptData = departments.map(dept => {
      const deptEmployees = employeesWithDept.filter(e => e.departmentId === dept.id);
      const deptOvertimeData = overtimeByDepartment.filter(o => 
        deptEmployees.some(e => e.id === o.employeeId)
      );
      
      return {
        departmentId: dept.id,
        departmentName: dept.name,
        totalHours: deptOvertimeData.reduce((sum, o) => sum + (o._sum?.totalHours || 0), 0),
        totalPayment: deptOvertimeData.reduce((sum, o) => sum + (o._sum?.totalPayment || 0), 0),
        requestCount: deptOvertimeData.length
      };
    });

    // 4. Employee Benefits Analysis
    const benefitsAnalysis = await prisma.employeeBenefit.groupBy({
      by: ['benefitTypeId'],
      where: {
        status: "ACTIVE",
        employee: departmentFilter.departmentId ? {
          departmentId: departmentFilter.departmentId
        } : undefined
      },
      _count: {
        id: true
      },
      _sum: {
        amount: true
      }
    });

    const benefitTypes = await prisma.benefitType.findMany({
      where: { isActive: true },
      select: { id: true, name: true }
    });

    const benefitsData = benefitsAnalysis.map(item => {
      const benefit = benefitTypes.find(b => b.id === item.benefitTypeId);
      return {
        benefitTypeId: item.benefitTypeId,
        benefitName: benefit?.name || 'Unknown',
        employeeCount: item._count?.id || 0,
        totalCost: item._sum?.amount || 0
      };
    });

    // 5. Performance and Skill Analytics
    const skillsAnalysis = await prisma.employeeSkill.groupBy({
      by: ['skillName', 'proficiencyLevel'],
      where: {
        employee: {
          isActive: true,
          ...departmentFilter
        }
      },
      _count: {
        id: true
      }
    });

    // 6. Hiring Trends (Last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const hiringTrends = await prisma.employee.groupBy({
      by: ['departmentId'],
      where: {
        hireDate: {
          gte: twelveMonthsAgo
        },
        isActive: true,
        ...departmentFilter
      },
      _count: {
        id: true
      }
    });

    const hiringTrendsData = hiringTrends.map(item => {
      const dept = departments.find(d => d.id === item.departmentId);
      return {
        departmentId: item.departmentId,
        departmentName: dept?.name || 'Unassigned',
        newHires: item._count.id
      };
    });

    // 7. Salary Analytics by Department
    const salaryAnalytics = await prisma.employee.groupBy({
      by: ['departmentId'],
      where: {
        isActive: true,
        baseSalary: {
          not: null
        },
        ...departmentFilter
      },
      _avg: {
        baseSalary: true
      },
      _min: {
        baseSalary: true
      },
      _max: {
        baseSalary: true
      },
      _count: {
        id: true
      }
    });

    const salaryData = salaryAnalytics.map(item => {
      const dept = departments.find(d => d.id === item.departmentId);
      return {
        departmentId: item.departmentId,
        departmentName: dept?.name || 'Unassigned',
        averageSalary: item._avg?.baseSalary || 0,
        minSalary: item._min?.baseSalary || 0,
        maxSalary: item._max?.baseSalary || 0,
        employeeCount: item._count.id
      };
    });

    // 8. Overall Statistics
    const totalEmployees = await prisma.employee.count({
      where: {
        isActive: true,
        ...departmentFilter
      }
    });

    const totalDepartments = await prisma.department.count({
      where: {
        isActive: true,
        ...(departmentFilter.departmentId ? { id: departmentFilter.departmentId } : {})
      }
    });

    const totalPositions = await prisma.position.count({
      where: { isActive: true }
    });

    const totalOvertimeRequests = await prisma.overtimeRequest.count({
      where: {
        createdAt: {
          gte: startDate
        },
        employee: departmentFilter.departmentId ? {
          departmentId: departmentFilter.departmentId
        } : undefined
      }
    });

    const approvedOvertimeHours = await prisma.overtimeRequest.aggregate({
      where: {
        status: 'APPROVED',
        createdAt: {
          gte: startDate
        },
        employee: departmentFilter.departmentId ? {
          departmentId: departmentFilter.departmentId
        } : undefined
      },
      _sum: {
        totalHours: true,
        totalPayment: true
      }
    });

    // 9. Cost Analysis
    const totalSalaryCost = await prisma.employee.aggregate({
      where: {
        isActive: true,
        baseSalary: {
          not: null
        },
        ...departmentFilter
      },
      _sum: {
        baseSalary: true
      }
    });

    const totalBenefitsCost = await prisma.employeeBenefit.aggregate({
      where: {
        status: "ACTIVE",
        employee: departmentFilter.departmentId ? {
          departmentId: departmentFilter.departmentId
        } : undefined
      },
      _sum: {
        amount: true
      }
    });

    return NextResponse.json({
      period: periodDays,
      departmentFilter: departmentId,
      overview: {
        totalEmployees,
        totalDepartments,
        totalPositions,
        totalOvertimeRequests,
        approvedOvertimeHours: approvedOvertimeHours._sum?.totalHours || 0,
        totalOvertimePayment: approvedOvertimeHours._sum?.totalPayment || 0,
        totalSalaryCost: totalSalaryCost._sum?.baseSalary || 0,
        totalBenefitsCost: totalBenefitsCost._sum?.amount || 0
      },
      departments: departmentData,
      positions: positionData,
      overtime: {
        byStatus: overtimeStats,
        byDepartment: overtimeDeptData
      },
      benefits: benefitsData,
      skills: skillsAnalysis,
      hiring: hiringTrendsData,
      salary: salaryData,
      costs: {
        salaryBudget: totalSalaryCost._sum?.baseSalary || 0,
        benefitsCost: totalBenefitsCost._sum?.amount || 0,
        overtimeCost: approvedOvertimeHours._sum?.totalPayment || 0,
        totalHRCost: (totalSalaryCost._sum?.baseSalary || 0) + (totalBenefitsCost._sum?.amount || 0) + (approvedOvertimeHours._sum?.totalPayment || 0)
      }
    });

  } catch (error) {
    console.error('Error fetching HR analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch HR analytics data' },
      { status: 500 }
    );
  }
}