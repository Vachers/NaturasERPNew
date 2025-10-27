import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const reportType = searchParams.get('type') || 'balance'
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const accountType = searchParams.get('accountType')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    
    // Build base where clause
    const baseWhere: any = {}
    
    if (accountType && accountType !== 'all') {
      baseWhere.type = accountType
    }
    
    if (status && status !== 'all') {
      baseWhere.isActive = status === 'active'
    }
    
    if (search) {
      baseWhere.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    switch (reportType) {
      case 'balance':
        return await getBalanceReport(baseWhere, startDate, endDate)
        
      case 'aging':
        return await getAgingReport(baseWhere)
        
      case 'statement':
        const accountId = searchParams.get('accountId')
        if (!accountId) {
          return NextResponse.json(
            { success: false, error: 'Account ID is required for statement report' },
            { status: 400 }
          )
        }
        return await getStatementReport(accountId, startDate, endDate)
        
      case 'summary':
        return await getSummaryReport(baseWhere, startDate, endDate)
        
      case 'detailed':
        return await getDetailedReport(baseWhere, startDate, endDate)
        
      case 'comparison':
        return await getComparisonReport(baseWhere, startDate, endDate)
        
      case 'cashflow':
        return await getCashFlowReport(startDate, endDate)
        
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid report type' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate report' },
      { status: 500 }
    )
  }
}

async function getBalanceReport(baseWhere: any, startDate?: string | null, endDate?: string | null) {
  // Get all current accounts with their movements count
  const accounts = await prisma.cariler.findMany({
    where: baseWhere,
    include: {
      _count: {
        select: {
          cari_movements: true
        }
      }
    }
  })
  
  // Calculate totals for each account
  const accountsWithTotals = await Promise.all(accounts.map(async (account) => {
    const dateFilter: any = {}
    if (startDate || endDate) {
      dateFilter.date = {}
      if (startDate) dateFilter.date.gte = new Date(startDate)
      if (endDate) dateFilter.date.lte = new Date(endDate)
    }
    
    const [debitTotal, creditTotal, lastMovement] = await Promise.all([
      prisma.cari_movements.aggregate({
        where: {
          cariId: account.id,
          type: 'BORC',
          ...dateFilter
        },
        _sum: { amount: true }
      }),
      prisma.cari_movements.aggregate({
        where: {
          cariId: account.id,
          type: 'ALACAK',
          ...dateFilter
        },
        _sum: { amount: true }
      }),
      prisma.cari_movements.findFirst({
        where: { cariId: account.id },
        orderBy: { date: 'desc' },
        select: { date: true }
      })
    ])
    
    return {
      id: account.id,
      accountCode: account.code,
      accountName: account.name,
      accountType: account.type,
      debitTotal: debitTotal._sum.amount || 0,
      creditTotal: creditTotal._sum.amount || 0,
      balance: (creditTotal._sum.amount || 0) - (debitTotal._sum.amount || 0),
      movementCount: account._count.cari_movements,
      lastActivity: lastMovement?.date || null,
      status: account.isActive ? 'active' : 'inactive'
    }
  }))
  
  // Calculate summary statistics
  const summary = accountsWithTotals.reduce((acc, account) => {
    acc.totalDebit += account.debitTotal
    acc.totalCredit += account.creditTotal
    acc.netBalance += account.balance
    acc.totalAccounts++
    if (account.status === 'active') acc.activeAccounts++
    return acc
  }, {
    totalDebit: 0,
    totalCredit: 0,
    netBalance: 0,
    totalAccounts: 0,
    activeAccounts: 0
  })
  
  return NextResponse.json({
    success: true,
    reportType: 'balance',
    data: accountsWithTotals,
    summary
  })
}

async function getAgingReport(baseWhere: any) {
  const today = new Date()
  const days30 = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  const days60 = new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)
  const days90 = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
  
  // Get accounts with movements (simplified aging calculation)
  const accounts = await prisma.cariler.findMany({
    where: baseWhere,
    include: {
      cari_movements: {
        where: {
          type: 'BORC' // Focusing on debit movements for aging
        }
      }
    }
  })
  
  // Calculate aging for each account
  const agingData = accounts.map(account => {
    const aging = {
      id: account.id,
      accountCode: account.code,
      accountName: account.name,
      current: 0,
      days30: 0,
      days60: 0,
      days90: 0,
      over90: 0,
      total: 0
    }
    
    account.cari_movements.forEach(movement => {
      const moveDate = movement.date
      const amount = movement.amount
      
      if (moveDate >= today) {
        aging.current += amount
      } else if (moveDate >= days30) {
        aging.days30 += amount
      } else if (moveDate >= days60) {
        aging.days60 += amount
      } else if (moveDate >= days90) {
        aging.days90 += amount
      } else {
        aging.over90 += amount
      }
      
      aging.total += amount
    })
    
    return aging
  }).filter(a => a.total > 0) // Only include accounts with outstanding amounts
  
  // Calculate percentages
  const grandTotal = agingData.reduce((sum, a) => sum + a.total, 0)
  const agingWithPercentages = agingData.map(a => ({
    ...a,
    percentage: grandTotal > 0 ? Math.round((a.total / grandTotal) * 100) : 0
  }))
  
  // Calculate summary
  const summary = agingWithPercentages.reduce((acc, account) => {
    acc.current += account.current
    acc.days30 += account.days30
    acc.days60 += account.days60
    acc.days90 += account.days90
    acc.over90 += account.over90
    acc.total += account.total
    return acc
  }, {
    current: 0,
    days30: 0,
    days60: 0,
    days90: 0,
    over90: 0,
    total: 0
  })
  
  return NextResponse.json({
    success: true,
    reportType: 'aging',
    data: agingWithPercentages,
    summary
  })
}

async function getStatementReport(accountId: string, startDate?: string | null, endDate?: string | null) {
  // Get account details
  const account = await prisma.cariler.findUnique({
    where: { id: accountId },
    select: {
      id: true,
      name: true,
      code: true,
      type: true,
      currentBalance: true
    }
  })
  
  if (!account) {
    return NextResponse.json(
      { success: false, error: 'Account not found' },
      { status: 404 }
    )
  }
  
  // Build date filter
  const dateFilter: any = {}
  if (startDate || endDate) {
    dateFilter.date = {}
    if (startDate) dateFilter.date.gte = new Date(startDate)
    if (endDate) dateFilter.date.lte = new Date(endDate)
  }
  
  // Get movements
  const movements = await prisma.cari_movements.findMany({
    where: {
      cariId: accountId,
      ...dateFilter
    },
    orderBy: { date: 'asc' }
  })
  
  // Calculate running balance
  let runningBalance = 0
  const movementsWithBalance = movements.map(movement => {
    runningBalance += movement.type === 'ALACAK' ? movement.amount : -movement.amount
    return {
      ...movement,
      runningBalance
    }
  })
  
  // Calculate period totals
  const periodTotals = movements.reduce((acc, movement) => {
    if (movement.type === 'BORC') {
      acc.totalDebit += movement.amount
      acc.debitCount++
    } else {
      acc.totalCredit += movement.amount
      acc.creditCount++
    }
    return acc
  }, {
    totalDebit: 0,
    totalCredit: 0,
    debitCount: 0,
    creditCount: 0
  })
  
  return NextResponse.json({
    success: true,
    reportType: 'statement',
    account: account,
    movements: movementsWithBalance,
    periodTotals: {
      ...periodTotals,
      netChange: periodTotals.totalCredit - periodTotals.totalDebit,
      closingBalance: runningBalance
    }
  })
}

async function getSummaryReport(baseWhere: any, startDate?: string | null, endDate?: string | null) {
  const dateFilter: any = {}
  if (startDate || endDate) {
    dateFilter.date = {}
    if (startDate) dateFilter.date.gte = new Date(startDate)
    if (endDate) dateFilter.date.lte = new Date(endDate)
  }
  
  // Get various statistics
  const [
    totalAccounts,
    activeAccounts,
    customerCount,
    supplierCount,
    totalMovements,
    debitMovements,
    creditMovements
  ] = await Promise.all([
    prisma.cariler.count({ where: baseWhere }),
    prisma.cariler.count({ where: { ...baseWhere, isActive: true } }),
    prisma.cariler.count({ where: { ...baseWhere, type: 'MUSTERI' } }),
    prisma.cariler.count({ where: { ...baseWhere, type: 'TEDARIKCI' } }),
    prisma.cari_movements.count({ where: dateFilter }),
    prisma.cari_movements.aggregate({
      where: { type: 'BORC', ...dateFilter },
      _sum: { amount: true },
      _count: { id: true }
    }),
    prisma.cari_movements.aggregate({
      where: { type: 'ALACAK', ...dateFilter },
      _sum: { amount: true },
      _count: { id: true }
    })
  ])
  
  // Get top accounts by current balance
  const topAccounts = await prisma.cariler.findMany({
    where: baseWhere,
    orderBy: { currentBalance: 'desc' },
    take: 10,
    select: {
      id: true,
      name: true,
      code: true,
      currentBalance: true,
      type: true
    }
  })
  
  // Get recent movements
  const recentMovements = await prisma.cari_movements.findMany({
    where: dateFilter,
    orderBy: { date: 'desc' },
    take: 10,
    include: {
      cariler: {
        select: {
          name: true,
          code: true
        }
      }
    }
  })
  
  return NextResponse.json({
    success: true,
    reportType: 'summary',
    statistics: {
      accounts: {
        total: totalAccounts,
        active: activeAccounts,
        inactive: totalAccounts - activeAccounts,
        customers: customerCount,
        suppliers: supplierCount
      },
      movements: {
        total: totalMovements,
        debitCount: debitMovements._count.id,
        creditCount: creditMovements._count.id,
        debitAmount: debitMovements._sum.amount || 0,
        creditAmount: creditMovements._sum.amount || 0,
        netAmount: (creditMovements._sum.amount || 0) - (debitMovements._sum.amount || 0)
      }
    },
    topAccounts,
    recentMovements
  })
}

async function getDetailedReport(baseWhere: any, startDate?: string | null, endDate?: string | null) {
  const dateFilter: any = {}
  if (startDate || endDate) {
    dateFilter.date = {}
    if (startDate) dateFilter.date.gte = new Date(startDate)
    if (endDate) dateFilter.date.lte = new Date(endDate)
  }
  
  // Get all accounts with their movements
  const accounts = await prisma.cariler.findMany({
    where: baseWhere,
    include: {
      cari_movements: {
        where: dateFilter,
        orderBy: { date: 'desc' }
      }
    }
  })
  
  // Transform data
  const detailedData = accounts.map(account => {
    const movements = account.cari_movements
    const debitTotal = movements
      .filter(m => m.type === 'BORC')
      .reduce((sum, m) => sum + m.amount, 0)
    const creditTotal = movements
      .filter(m => m.type === 'ALACAK')
      .reduce((sum, m) => sum + m.amount, 0)
    
    return {
      account: {
        id: account.id,
        name: account.name,
        code: account.code,
        type: account.type
      },
      summary: {
        movementCount: movements.length,
        debitTotal,
        creditTotal,
        balance: creditTotal - debitTotal
      },
      movements: movements.map(m => ({
        id: m.id,
        date: m.date,
        type: m.type,
        amount: m.amount,
        description: m.description,
        reference: m.reference
      }))
    }
  })
  
  return NextResponse.json({
    success: true,
    reportType: 'detailed',
    data: detailedData
  })
}

async function getComparisonReport(baseWhere: any, startDate?: string | null, endDate?: string | null) {
  const currentPeriodStart = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), 0, 1)
  const currentPeriodEnd = endDate ? new Date(endDate) : new Date()
  
  // Calculate previous period
  const periodLength = currentPeriodEnd.getTime() - currentPeriodStart.getTime()
  const previousPeriodEnd = new Date(currentPeriodStart.getTime() - 1)
  const previousPeriodStart = new Date(previousPeriodEnd.getTime() - periodLength)
  
  // Get data for both periods
  const [currentData, previousData] = await Promise.all([
    getPeriodStats(baseWhere, currentPeriodStart, currentPeriodEnd),
    getPeriodStats(baseWhere, previousPeriodStart, previousPeriodEnd)
  ])
  
  // Calculate changes
  const comparison = {
    movements: {
      current: currentData.movementCount,
      previous: previousData.movementCount,
      change: currentData.movementCount - previousData.movementCount,
      changePercent: previousData.movementCount > 0 
        ? ((currentData.movementCount - previousData.movementCount) / previousData.movementCount) * 100 
        : 0
    },
    debitTotal: {
      current: currentData.debitTotal,
      previous: previousData.debitTotal,
      change: currentData.debitTotal - previousData.debitTotal,
      changePercent: previousData.debitTotal > 0 
        ? ((currentData.debitTotal - previousData.debitTotal) / previousData.debitTotal) * 100 
        : 0
    },
    creditTotal: {
      current: currentData.creditTotal,
      previous: previousData.creditTotal,
      change: currentData.creditTotal - previousData.creditTotal,
      changePercent: previousData.creditTotal > 0 
        ? ((currentData.creditTotal - previousData.creditTotal) / previousData.creditTotal) * 100 
        : 0
    },
    netBalance: {
      current: currentData.creditTotal - currentData.debitTotal,
      previous: previousData.creditTotal - previousData.debitTotal,
      change: (currentData.creditTotal - currentData.debitTotal) - (previousData.creditTotal - previousData.debitTotal),
      changePercent: (previousData.creditTotal - previousData.debitTotal) !== 0 
        ? (((currentData.creditTotal - currentData.debitTotal) - (previousData.creditTotal - previousData.debitTotal)) / Math.abs(previousData.creditTotal - previousData.debitTotal)) * 100 
        : 0
    },
    newAccounts: {
      current: currentData.newAccounts,
      previous: previousData.newAccounts
    }
  }
  
  return NextResponse.json({
    success: true,
    reportType: 'comparison',
    currentPeriod: {
      start: currentPeriodStart,
      end: currentPeriodEnd
    },
    previousPeriod: {
      start: previousPeriodStart,
      end: previousPeriodEnd
    },
    comparison
  })
}

async function getPeriodStats(baseWhere: any, startDate: Date, endDate: Date) {
  const [movements, newAccounts] = await Promise.all([
    prisma.cari_movements.aggregate({
      where: {
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _count: { id: true },
      _sum: { amount: true }
    }),
    prisma.cariler.count({
      where: {
        ...baseWhere,
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      }
    })
  ])
  
  const [debitStats, creditStats] = await Promise.all([
    prisma.cari_movements.aggregate({
      where: {
        type: 'BORC',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: { amount: true }
    }),
    prisma.cari_movements.aggregate({
      where: {
        type: 'ALACAK',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: { amount: true }
    })
  ])
  
  return {
    movementCount: movements._count.id,
    debitTotal: debitStats._sum.amount || 0,
    creditTotal: creditStats._sum.amount || 0,
    newAccounts
  }
}

async function getCashFlowReport(startDate?: string | null, endDate?: string | null) {
  const dateFilter: any = {}
  if (startDate || endDate) {
    dateFilter.date = {}
    if (startDate) dateFilter.date.gte = new Date(startDate)
    if (endDate) dateFilter.date.lte = new Date(endDate)
  }
  
  // Get all cash movements (simplified - all movements for now)
  const movements = await prisma.cari_movements.findMany({
    where: dateFilter,
    include: {
      cariler: {
        select: {
          name: true,
          code: true,
          type: true
        }
      }
    },
    orderBy: { date: 'asc' }
  })
  
  // Group by date and calculate daily totals
  const dailyFlow: Record<string, { inflow: number; outflow: number; net: number; movements: any[] }> = {}
  
  movements.forEach(movement => {
    const dateKey = movement.date.toISOString().split('T')[0]
    if (!dailyFlow[dateKey]) {
      dailyFlow[dateKey] = { inflow: 0, outflow: 0, net: 0, movements: [] }
    }
    
    if (movement.type === 'ALACAK') {
      dailyFlow[dateKey].inflow += movement.amount
    } else {
      dailyFlow[dateKey].outflow += movement.amount
    }
    
    dailyFlow[dateKey].net = dailyFlow[dateKey].inflow - dailyFlow[dateKey].outflow
    dailyFlow[dateKey].movements.push({
      id: movement.id,
      time: movement.date.toISOString().split('T')[1],
      type: movement.type,
      amount: movement.amount,
      description: movement.description,
      accountName: movement.cariler.name
    })
  })
  
  // Convert to array and sort
  const flowData = Object.entries(dailyFlow)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date))
  
  // Calculate cumulative balance
  let cumulativeBalance = 0
  const flowWithBalance = flowData.map(day => {
    cumulativeBalance += day.net
    return {
      ...day,
      cumulativeBalance
    }
  })
  
  // Calculate summary
  const summary = flowData.reduce((acc, day) => {
    acc.totalInflow += day.inflow
    acc.totalOutflow += day.outflow
    return acc
  }, {
    totalInflow: 0,
    totalOutflow: 0
  })
  
  return NextResponse.json({
    success: true,
    reportType: 'cashflow',
    data: flowWithBalance,
    summary: {
      ...summary,
      netFlow: summary.totalInflow - summary.totalOutflow,
      averageDailyInflow: flowData.length > 0 ? summary.totalInflow / flowData.length : 0,
      averageDailyOutflow: flowData.length > 0 ? summary.totalOutflow / flowData.length : 0
    }
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { template, filters, dateRange } = body

    // Map template names to report types
    const templateMapping: Record<string, string> = {
      'balance-sheet': 'balance',
      'aging-analysis': 'aging', 
      'customer-statement': 'statement',
      'summary-report': 'summary'
    }

    const reportType = templateMapping[template] || template

    // Build query parameters
    const searchParams = new URLSearchParams()
    searchParams.set('type', reportType)
    
    if (dateRange?.from) {
      searchParams.set('startDate', dateRange.from.toISOString ? dateRange.from.toISOString() : dateRange.from)
    }
    if (dateRange?.to) {
      searchParams.set('endDate', dateRange.to.toISOString ? dateRange.to.toISOString() : dateRange.to)
    }
    if (filters?.accountType && filters.accountType !== 'ALL') {
      searchParams.set('accountType', filters.accountType.toLowerCase())
    }
    if (filters?.status && filters.status !== 'ALL') {
      searchParams.set('status', filters.status.toLowerCase())
    }
    if (filters?.accountId) {
      searchParams.set('accountId', filters.accountId)
    }

    // Create a new request with the search params
    const getRequest = new NextRequest(
      `${request.url}?${searchParams.toString()}`,
      { method: 'GET' }
    )

    // Call the GET handler
    const response = await GET(getRequest)
    const data = await response.json()

    if (!data.success) {
      return response
    }

    // Generate CSV content based on report type
    let csvContent = ''
    let filename = `${template}-${Date.now()}.csv`

    switch (reportType) {
      case 'balance':
        const headers = ['Cari Kodu', 'Cari Adı', 'Hesap Türü', 'Borç Tutarı', 'Alacak Tutarı', 'Bakiye', 'Son Aktivite']
        const rows = data.data.map((acc: any) => [
          acc.accountCode,
          acc.accountName,
          acc.accountType,
          acc.debitTotal.toFixed(2),
          acc.creditTotal.toFixed(2),
          acc.balance.toFixed(2),
          acc.lastActivity ? new Date(acc.lastActivity).toLocaleDateString('tr-TR') : 'Yok'
        ])
        csvContent = [headers.join(','), ...rows.map((row: any[]) => row.join(','))].join('\n')
        break

      case 'aging':
        csvContent = 'Cari Kodu,Cari Adı,Vadesi Gelmemiş,0-30 Gün,31-60 Gün,61-90 Gün,90+ Gün,Toplam\n'
        data.data.forEach((acc: any) => {
          csvContent += `${acc.accountCode},${acc.accountName},${acc.current},${acc.days30},${acc.days60},${acc.days90},${acc.over90},${acc.total}\n`
        })
        break

      case 'statement':
        csvContent = 'Tarih,Tip,Tutar,Açıklama,Referans,Bakiye\n'
        data.movements.forEach((movement: any) => {
          csvContent += `${new Date(movement.date).toLocaleDateString('tr-TR')},${movement.type},${movement.amount},${movement.description || ''},${movement.reference || ''},${movement.runningBalance}\n`
        })
        break

      case 'summary':
        csvContent = 'İstatistik,Değer\n'
        csvContent += `Toplam Hesap,${data.statistics.accounts.total}\n`
        csvContent += `Aktif Hesap,${data.statistics.accounts.active}\n`
        csvContent += `Müşteri Sayısı,${data.statistics.accounts.customers}\n`
        csvContent += `Tedarikçi Sayısı,${data.statistics.accounts.suppliers}\n`
        csvContent += `Toplam Hareket,${data.statistics.movements.total}\n`
        csvContent += `Toplam Borç,${data.statistics.movements.debitAmount}\n`
        csvContent += `Toplam Alacak,${data.statistics.movements.creditAmount}\n`
        break

      default:
        csvContent = 'Rapor türü,Tarih\n' + reportType + ',' + new Date().toLocaleDateString('tr-TR')
    }

    // Return CSV as downloadable response
    const response2 = new NextResponse(csvContent)
    response2.headers.set('Content-Type', 'text/csv; charset=utf-8')
    response2.headers.set('Content-Disposition', `attachment; filename="${filename}"`)
    return response2

  } catch (error) {
    console.error('Error generating report via POST:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate report' },
      { status: 500 }
    )
  }
}
