import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'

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
  const client = await getDbClient()
  
  try {
    // Build WHERE clause for accounts
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (baseWhere.type) {
      conditions.push(`c.type = $${paramIndex}`)
      values.push(baseWhere.type)
      paramIndex++
    }
    
    if (baseWhere.isActive !== undefined) {
      conditions.push(`c."isActive" = $${paramIndex}`)
      values.push(baseWhere.isActive)
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    // Get all accounts with movement counts
    const accountsQuery = `
      SELECT 
        c.*,
        (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = c.id) as "movementCount"
      FROM cariler c
      ${whereClause}
    `
    
    const accountsResult = await client.query(accountsQuery, values)
    const accounts = accountsResult.rows
    
    // Calculate totals for each account
    const accountsWithTotals = await Promise.all(accounts.map(async (account) => {
      const dateConditions: string[] = [`"cariId" = $1`]
      const dateValues: any[] = [account.id]
      let dateParamIndex = 2
      
      if (startDate) {
        dateConditions.push(`date >= $${dateParamIndex}`)
        dateValues.push(new Date(startDate))
        dateParamIndex++
      }
      if (endDate) {
        dateConditions.push(`date <= $${dateParamIndex}`)
        dateValues.push(new Date(endDate))
        dateParamIndex++
      }
      
      const dateWhere = `WHERE ${dateConditions.join(' AND ')}`
      
      // Get debit total
      const debitQuery = `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM cari_movements
        ${dateWhere} AND type = 'BORC'
      `
      const debitResult = await client.query(debitQuery, dateValues)
      
      // Get credit total
      const creditQuery = `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM cari_movements
        ${dateWhere} AND type = 'ALACAK'
      `
      const creditResult = await client.query(creditQuery, dateValues)
      
      // Get last movement
      const lastMovementQuery = `
        SELECT date FROM cari_movements
        WHERE "cariId" = $1
        ORDER BY date DESC
        LIMIT 1
      `
      const lastMovementResult = await client.query(lastMovementQuery, [account.id])
      
      const debitTotal = parseFloat(debitResult.rows[0].total)
      const creditTotal = parseFloat(creditResult.rows[0].total)
      
      return {
        id: account.id,
        accountCode: account.code,
        accountName: account.name,
        accountType: account.type,
        debitTotal,
        creditTotal,
        balance: creditTotal - debitTotal,
        movementCount: parseInt(account.movementCount),
        lastActivity: lastMovementResult.rows[0]?.date || null,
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
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      reportType: 'balance',
      data: accountsWithTotals,
      summary
    })
  } catch (error) {
    await client.end()
    throw error
  }
}

async function getAgingReport(baseWhere: any) {
  const client = await getDbClient()
  
  try {
    const today = new Date()
    const days30 = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    const days60 = new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)
    const days90 = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
    
    // Build WHERE clause
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (baseWhere.type) {
      conditions.push(`c.type = $${paramIndex}`)
      values.push(baseWhere.type)
      paramIndex++
    }
    
    if (baseWhere.isActive !== undefined) {
      conditions.push(`c."isActive" = $${paramIndex}`)
      values.push(baseWhere.isActive)
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    // Get accounts with debit movements
    const accountsQuery = `
      SELECT 
        c.id,
        c.code,
        c.name,
        (
          SELECT json_agg(json_build_object('date', cm.date, 'amount', cm.amount))
          FROM cari_movements cm
          WHERE cm."cariId" = c.id AND cm.type = 'BORC'
        ) as movements
      FROM cariler c
      ${whereClause}
    `
    
    const accountsResult = await client.query(accountsQuery, values)
    const accounts = accountsResult.rows
    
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
      
      if (account.movements) {
        account.movements.forEach((movement: any) => {
          const moveDate = new Date(movement.date)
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
      }
      
      return aging
    }).filter(a => a.total > 0)
    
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
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      reportType: 'aging',
      data: agingWithPercentages,
      summary
    })
  } catch (error) {
    await client.end()
    throw error
  }
}

async function getStatementReport(accountId: string, startDate?: string | null, endDate?: string | null) {
  const client = await getDbClient()
  
  try {
    // Get account details
    const accountQuery = `
      SELECT id, name, code, type, "currentDebt" as "currentBalance"
      FROM cariler
      WHERE id = $1
    `
    const accountResult = await client.query(accountQuery, [accountId])
    
    if (accountResult.rows.length === 0) {
      await client.end()
      return NextResponse.json(
        { success: false, error: 'Account not found' },
        { status: 404 }
      )
    }
    
    const account = accountResult.rows[0]
    
    // Build date filter
    const conditions: string[] = [`"cariId" = $1`]
    const values: any[] = [accountId]
    let paramIndex = 2
    
    if (startDate) {
      conditions.push(`date >= $${paramIndex}`)
      values.push(new Date(startDate))
      paramIndex++
    }
    if (endDate) {
      conditions.push(`date <= $${paramIndex}`)
      values.push(new Date(endDate))
      paramIndex++
    }
    
    const whereClause = `WHERE ${conditions.join(' AND ')}`
    
    // Get movements
    const movementsQuery = `
      SELECT * FROM cari_movements
      ${whereClause}
      ORDER BY date ASC
    `
    const movementsResult = await client.query(movementsQuery, values)
    const movements = movementsResult.rows
    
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
    
    await client.end()
    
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
  } catch (error) {
    await client.end()
    throw error
  }
}

async function getSummaryReport(baseWhere: any, startDate?: string | null, endDate?: string | null) {
  const client = await getDbClient()
  
  try {
    // Build WHERE clauses
    const accountConditions: string[] = []
    const accountValues: any[] = []
    let accountParamIndex = 1
    
    if (baseWhere.type) {
      accountConditions.push(`type = $${accountParamIndex}`)
      accountValues.push(baseWhere.type)
      accountParamIndex++
    }
    if (baseWhere.isActive !== undefined) {
      accountConditions.push(`"isActive" = $${accountParamIndex}`)
      accountValues.push(baseWhere.isActive)
      accountParamIndex++
    }
    
    const accountWhere = accountConditions.length > 0 ? `WHERE ${accountConditions.join(' AND ')}` : ''
    
    // Date filter for movements
    const dateConditions: string[] = []
    const dateValues: any[] = []
    let dateParamIndex = 1
    
    if (startDate) {
      dateConditions.push(`date >= $${dateParamIndex}`)
      dateValues.push(new Date(startDate))
      dateParamIndex++
    }
    if (endDate) {
      dateConditions.push(`date <= $${dateParamIndex}`)
      dateValues.push(new Date(endDate))
      dateParamIndex++
    }
    
    const dateWhere = dateConditions.length > 0 ? `WHERE ${dateConditions.join(' AND ')}` : ''
    
    // Get account statistics
    const accountStatsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active,
        COUNT(CASE WHEN type = 'MUSTERI' THEN 1 END) as customers,
        COUNT(CASE WHEN type = 'TEDARIKCI' THEN 1 END) as suppliers
      FROM cariler
      ${accountWhere}
    `
    const accountStatsResult = await client.query(accountStatsQuery, accountValues)
    const accountStats = accountStatsResult.rows[0]
    
    // Get movement statistics
    const movementStatsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN type = 'BORC' THEN 1 END) as "debitCount",
        COUNT(CASE WHEN type = 'ALACAK' THEN 1 END) as "creditCount",
        COALESCE(SUM(CASE WHEN type = 'BORC' THEN amount ELSE 0 END), 0) as "debitAmount",
        COALESCE(SUM(CASE WHEN type = 'ALACAK' THEN amount ELSE 0 END), 0) as "creditAmount"
      FROM cari_movements
      ${dateWhere}
    `
    const movementStatsResult = await client.query(movementStatsQuery, dateValues)
    const movementStats = movementStatsResult.rows[0]
    
    // Get top accounts by balance
    const topAccountsQuery = `
      SELECT id, name, code, "currentDebt" as "currentBalance", type
      FROM cariler
      ${accountWhere}
      ORDER BY "currentDebt" DESC
      LIMIT 10
    `
    const topAccountsResult = await client.query(topAccountsQuery, accountValues)
    
    // Get recent movements
    const recentMovementsQuery = `
      SELECT 
        cm.*,
        json_build_object('name', c.name, 'code', c.code) as cariler
      FROM cari_movements cm
      LEFT JOIN cariler c ON cm."cariId" = c.id
      ${dateWhere}
      ORDER BY cm.date DESC
      LIMIT 10
    `
    const recentMovementsResult = await client.query(recentMovementsQuery, dateValues)
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      reportType: 'summary',
      statistics: {
        accounts: {
          total: parseInt(accountStats.total),
          active: parseInt(accountStats.active),
          inactive: parseInt(accountStats.total) - parseInt(accountStats.active),
          customers: parseInt(accountStats.customers),
          suppliers: parseInt(accountStats.suppliers)
        },
        movements: {
          total: parseInt(movementStats.total),
          debitCount: parseInt(movementStats.debitCount),
          creditCount: parseInt(movementStats.creditCount),
          debitAmount: parseFloat(movementStats.debitAmount),
          creditAmount: parseFloat(movementStats.creditAmount),
          netAmount: parseFloat(movementStats.creditAmount) - parseFloat(movementStats.debitAmount)
        }
      },
      topAccounts: topAccountsResult.rows,
      recentMovements: recentMovementsResult.rows
    })
  } catch (error) {
    await client.end()
    throw error
  }
}

async function getDetailedReport(baseWhere: any, startDate?: string | null, endDate?: string | null) {
  const client = await getDbClient()
  
  try {
    // Build WHERE clauses
    const accountConditions: string[] = []
    const accountValues: any[] = []
    let accountParamIndex = 1
    
    if (baseWhere.type) {
      accountConditions.push(`c.type = $${accountParamIndex}`)
      accountValues.push(baseWhere.type)
      accountParamIndex++
    }
    if (baseWhere.isActive !== undefined) {
      accountConditions.push(`c."isActive" = $${accountParamIndex}`)
      accountValues.push(baseWhere.isActive)
      accountParamIndex++
    }
    
    const accountWhere = accountConditions.length > 0 ? `WHERE ${accountConditions.join(' AND ')}` : ''
    
    // Get all accounts
    const accountsQuery = `
      SELECT id, name, code, type
      FROM cariler
      ${accountWhere}
    `
    const accountsResult = await client.query(accountsQuery, accountValues)
    const accounts = accountsResult.rows
    
    // Get movements for each account
    const detailedData = await Promise.all(accounts.map(async (account) => {
      const dateConditions: string[] = [`"cariId" = $1`]
      const dateValues: any[] = [account.id]
      let dateParamIndex = 2
      
      if (startDate) {
        dateConditions.push(`date >= $${dateParamIndex}`)
        dateValues.push(new Date(startDate))
        dateParamIndex++
      }
      if (endDate) {
        dateConditions.push(`date <= $${dateParamIndex}`)
        dateValues.push(new Date(endDate))
        dateParamIndex++
      }
      
      const dateWhere = `WHERE ${dateConditions.join(' AND ')}`
      
      const movementsQuery = `
        SELECT id, date, type, amount, description, reference
        FROM cari_movements
        ${dateWhere}
        ORDER BY date DESC
      `
      const movementsResult = await client.query(movementsQuery, dateValues)
      const movements = movementsResult.rows
      
      const debitTotal = movements
        .filter(m => m.type === 'BORC')
        .reduce((sum, m) => sum + parseFloat(m.amount), 0)
      const creditTotal = movements
        .filter(m => m.type === 'ALACAK')
        .reduce((sum, m) => sum + parseFloat(m.amount), 0)
      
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
          amount: parseFloat(m.amount),
          description: m.description,
          reference: m.reference
        }))
      }
    }))
    
    await client.end()
    
    return NextResponse.json({
      success: true,
      reportType: 'detailed',
      data: detailedData
    })
  } catch (error) {
    await client.end()
    throw error
  }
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
  const client = await getDbClient()
  
  try {
    // Build account WHERE clause
    const accountConditions: string[] = []
    const accountValues: any[] = []
    let accountParamIndex = 1
    
    if (baseWhere.type) {
      accountConditions.push(`type = $${accountParamIndex}`)
      accountValues.push(baseWhere.type)
      accountParamIndex++
    }
    if (baseWhere.isActive !== undefined) {
      accountConditions.push(`"isActive" = $${accountParamIndex}`)
      accountValues.push(baseWhere.isActive)
      accountParamIndex++
    }
    
    accountConditions.push(`"createdAt" >= $${accountParamIndex}`)
    accountValues.push(startDate)
    accountParamIndex++
    accountConditions.push(`"createdAt" <= $${accountParamIndex}`)
    accountValues.push(endDate)
    accountParamIndex++
    
    const accountWhere = `WHERE ${accountConditions.join(' AND ')}`
    
    // Get movement stats
    const movementStatsQuery = `
      SELECT 
        COUNT(*) as count,
        COALESCE(SUM(CASE WHEN type = 'BORC' THEN amount ELSE 0 END), 0) as "debitTotal",
        COALESCE(SUM(CASE WHEN type = 'ALACAK' THEN amount ELSE 0 END), 0) as "creditTotal"
      FROM cari_movements
      WHERE date >= $1 AND date <= $2
    `
    const movementStatsResult = await client.query(movementStatsQuery, [startDate, endDate])
    const movementStats = movementStatsResult.rows[0]
    
    // Get new accounts count
    const newAccountsQuery = `
      SELECT COUNT(*) as count
      FROM cariler
      ${accountWhere}
    `
    const newAccountsResult = await client.query(newAccountsQuery, accountValues)
    
    await client.end()
    
    return {
      movementCount: parseInt(movementStats.count),
      debitTotal: parseFloat(movementStats.debitTotal),
      creditTotal: parseFloat(movementStats.creditTotal),
      newAccounts: parseInt(newAccountsResult.rows[0].count)
    }
  } catch (error) {
    await client.end()
    throw error
  }
}

async function getCashFlowReport(startDate?: string | null, endDate?: string | null) {
  const client = await getDbClient()
  
  try {
    // Build date filter
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (startDate) {
      conditions.push(`cm.date >= $${paramIndex}`)
      values.push(new Date(startDate))
      paramIndex++
    }
    if (endDate) {
      conditions.push(`cm.date <= $${paramIndex}`)
      values.push(new Date(endDate))
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    // Get all movements with account info
    const movementsQuery = `
      SELECT 
        cm.*,
        json_build_object('name', c.name, 'code', c.code, 'type', c.type) as cariler
      FROM cari_movements cm
      LEFT JOIN cariler c ON cm."cariId" = c.id
      ${whereClause}
      ORDER BY cm.date ASC
    `
    
    const movementsResult = await client.query(movementsQuery, values)
    const movements = movementsResult.rows
    
    // Group by date and calculate daily totals
    const dailyFlow: Record<string, { inflow: number; outflow: number; net: number; movements: any[] }> = {}
    
    movements.forEach(movement => {
      const dateKey = movement.date.toISOString().split('T')[0]
      if (!dailyFlow[dateKey]) {
        dailyFlow[dateKey] = { inflow: 0, outflow: 0, net: 0, movements: [] }
      }
      
      if (movement.type === 'ALACAK') {
        dailyFlow[dateKey].inflow += parseFloat(movement.amount)
      } else {
        dailyFlow[dateKey].outflow += parseFloat(movement.amount)
      }
      
      dailyFlow[dateKey].net = dailyFlow[dateKey].inflow - dailyFlow[dateKey].outflow
      dailyFlow[dateKey].movements.push({
        id: movement.id,
        time: movement.date.toISOString().split('T')[1],
        type: movement.type,
        amount: parseFloat(movement.amount),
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
    
    await client.end()
    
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
  } catch (error) {
    await client.end()
    throw error
  }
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
