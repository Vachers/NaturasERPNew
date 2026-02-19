import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import { getDbClient } from '@/lib/db-direct'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, filters = {}, columns = [], dateRange = {} } = body
    
    let data: any[] = []
    let fileName = 'rapor'
    
    switch (type) {
      case 'movements':
        data = await exportMovements(filters, columns, dateRange)
        fileName = 'cari_hareketler'
        break
        
      case 'balance':
        data = await exportBalanceReport(filters, dateRange)
        fileName = 'bakiye_raporu'
        break
        
      case 'aging':
        data = await exportAgingReport(filters)
        fileName = 'yaslandirma_raporu'
        break
        
      case 'statement':
        if (!filters.accountId) {
          return NextResponse.json(
            { success: false, error: 'Account ID is required' },
            { status: 400 }
          )
        }
        data = await exportStatement(filters.accountId, dateRange)
        fileName = 'ekstre'
        break
        
      case 'accounts':
        data = await exportAccounts(filters)
        fileName = 'cari_hesaplar'
        break
        
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid export type' },
          { status: 400 }
        )
    }
    
    // Create workbook
    const wb = XLSX.utils.book_new()
    
    // Convert data to worksheet
    const ws = XLSX.utils.json_to_sheet(data)
    
    // Auto-size columns
    const maxWidth = 50
    const colWidths: any = {}
    
    data.forEach(row => {
      Object.keys(row).forEach(key => {
        const value = String(row[key] || '')
        const width = Math.min(value.length + 2, maxWidth)
        colWidths[key] = Math.max(colWidths[key] || 10, width)
      })
    })
    
    ws['!cols'] = Object.keys(colWidths).map(key => ({ wch: colWidths[key] }))
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Rapor')
    
    // Generate buffer
    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' })
    
    // Return the file as a response
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}_${new Date().toISOString().split('T')[0]}.xlsx"`
      }
    })
  } catch (error) {
    console.error('Error exporting to Excel:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to export to Excel' },
      { status: 500 }
    )
  }
}

async function exportMovements(filters: any, columns: string[], dateRange: any) {
  const client = await getDbClient()
  
  try {
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (filters.accountId) {
      conditions.push(`cm."cariId" = $${paramIndex}`)
      values.push(filters.accountId)
      paramIndex++
    }
    
    if (filters.type) {
      conditions.push(`cm.type = $${paramIndex}`)
      values.push(filters.type)
      paramIndex++
    }
    
    if (dateRange.from) {
      conditions.push(`cm.date >= $${paramIndex}`)
      values.push(new Date(dateRange.from))
      paramIndex++
    }
    
    if (dateRange.to) {
      conditions.push(`cm.date <= $${paramIndex}`)
      values.push(new Date(dateRange.to))
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    const movementsQuery = `
      SELECT 
        cm.*,
        json_build_object('name', c.name, 'code', c.code) as cariler
      FROM cari_movements cm
      LEFT JOIN cariler c ON cm."cariId" = c.id
      ${whereClause}
      ORDER BY cm.date DESC
    `
    
    const result = await client.query(movementsQuery, values)
    await client.end()
    
    const movements = result.rows
    
    // Format data for Excel
    return movements.map((movement, index) => {
      const row: any = {
        'Sıra': index + 1,
        'Tarih': movement.date.toLocaleDateString('tr-TR'),
        'Saat': movement.date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        'Cari Kodu': movement.cariler.code,
        'Cari Adı': movement.cariler.name,
        'Hareket Tipi': movement.type === 'BORC' ? 'Borç' : 'Alacak',
        'Açıklama': movement.description,
        'Tutar': movement.amount,
        'Referans': movement.reference || '-'
      }
      
      // Filter columns if specified
      if (columns.length > 0) {
        const filteredRow: any = {}
        columns.forEach(col => {
          if (row[col]) filteredRow[col] = row[col]
        })
        return filteredRow
      }
      
      return row
    })
  } catch (error) {
    await client.end()
    throw error
  }
}

async function exportBalanceReport(filters: any, dateRange: any) {
  const client = await getDbClient()
  
  try {
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (filters.accountType && filters.accountType !== 'all') {
      conditions.push(`c.type = $${paramIndex}`)
      values.push(filters.accountType)
      paramIndex++
    }
    
    if (filters.status && filters.status !== 'all') {
      conditions.push(`c."isActive" = $${paramIndex}`)
      values.push(filters.status === 'active')
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    const accountsQuery = `
      SELECT c.*
      FROM cariler c
      ${whereClause}
    `
    
    const accountsResult = await client.query(accountsQuery, values)
    const accounts = accountsResult.rows
    
    // Calculate balances for each account
    const data = await Promise.all(accounts.map(async (account) => {
      const dateConditions: string[] = [`"cariId" = $1`]
      const dateValues: any[] = [account.id]
      let dateParamIndex = 2
      
      if (dateRange.from) {
        dateConditions.push(`date >= $${dateParamIndex}`)
        dateValues.push(new Date(dateRange.from))
        dateParamIndex++
      }
      if (dateRange.to) {
        dateConditions.push(`date <= $${dateParamIndex}`)
        dateValues.push(new Date(dateRange.to))
        dateParamIndex++
      }
      
      const dateWhere = `WHERE ${dateConditions.join(' AND ')}`
      
      const debitQuery = `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM cari_movements
        ${dateWhere} AND type = 'BORC'
      `
      const debitResult = await client.query(debitQuery, dateValues)
      
      const creditQuery = `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM cari_movements
        ${dateWhere} AND type = 'ALACAK'
      `
      const creditResult = await client.query(creditQuery, dateValues)
      
      const movementCountQuery = `
        SELECT COUNT(*) as count
        FROM cari_movements
        WHERE "cariId" = $1
      `
      const movementCountResult = await client.query(movementCountQuery, [account.id])
      
      const debit = parseFloat(debitResult.rows[0].total)
      const credit = parseFloat(creditResult.rows[0].total)
      const balance = credit - debit
      
      return {
        'Hesap Kodu': account.code,
        'Hesap Adı': account.name,
        'Hesap Tipi': translateAccountType(account.type),
        'Borç Toplamı': debit,
        'Alacak Toplamı': credit,
        'Bakiye': balance,
        'Bakiye Durumu': balance > 0 ? 'Alacaklı' : balance < 0 ? 'Borçlu' : 'Dengeli',
        'Hareket Sayısı': parseInt(movementCountResult.rows[0].count),
        'Durum': account.isActive ? 'Aktif' : 'Pasif',
        'Telefon': account.phone || '-',
        'E-posta': account.email || '-',
        'Vergi No': account.taxNumber || '-',
        'Adres': account.billingFullAddress || '-'
      }
    }))
    
    await client.end()
    return data
  } catch (error) {
    await client.end()
    throw error
  }
}

async function exportAgingReport(filters: any) {
  const client = await getDbClient()
  
  try {
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (filters.accountType && filters.accountType !== 'all') {
      conditions.push(`c.type = $${paramIndex}`)
      values.push(filters.accountType)
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    const today = new Date()
    const days30 = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    const days60 = new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)
    const days90 = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
    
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
    
    const data = accounts.map(account => {
      const aging = {
        'Hesap Kodu': account.code,
        'Hesap Adı': account.name,
        'Vadesi Gelmemiş': 0,
        '1-30 Gün': 0,
        '31-60 Gün': 0,
        '61-90 Gün': 0,
        '90+ Gün': 0,
        'Toplam': 0
      }
      
      if (account.movements) {
        account.movements.forEach((movement: any) => {
          const dueDate = new Date(movement.date)
          const amount = movement.amount
          
          if (dueDate >= today) {
            aging['Vadesi Gelmemiş'] += amount
          } else if (dueDate >= days30) {
            aging['1-30 Gün'] += amount
          } else if (dueDate >= days60) {
            aging['31-60 Gün'] += amount
          } else if (dueDate >= days90) {
            aging['61-90 Gün'] += amount
          } else {
            aging['90+ Gün'] += amount
          }
          
          aging['Toplam'] += amount
        })
      }
      
      return aging
    }).filter(a => a['Toplam'] > 0)
    
    // Add summary row
    if (data.length > 0) {
      const summary = data.reduce((acc, row) => {
        acc['Vadesi Gelmemiş'] += row['Vadesi Gelmemiş']
        acc['1-30 Gün'] += row['1-30 Gün']
        acc['31-60 Gün'] += row['31-60 Gün']
        acc['61-90 Gün'] += row['61-90 Gün']
        acc['90+ Gün'] += row['90+ Gün']
        acc['Toplam'] += row['Toplam']
        return acc
      }, {
        'Hesap Kodu': 'TOPLAM',
        'Hesap Adı': '',
        'Vadesi Gelmemiş': 0,
        '1-30 Gün': 0,
        '31-60 Gün': 0,
        '61-90 Gün': 0,
        '90+ Gün': 0,
        'Toplam': 0
      })
      
      data.push(summary)
    }
    
    await client.end()
    return data
  } catch (error) {
    await client.end()
    throw error
  }
}

async function exportStatement(accountId: string, dateRange: any) {
  const client = await getDbClient()
  
  try {
    const accountQuery = `
      SELECT name, code FROM cariler WHERE id = $1
    `
    const accountResult = await client.query(accountQuery, [accountId])
    
    if (accountResult.rows.length === 0) {
      await client.end()
      throw new Error('Account not found')
    }
    
    const account = accountResult.rows[0]
    
    const conditions: string[] = [`"cariId" = $1`]
    const values: any[] = [accountId]
    let paramIndex = 2
    
    if (dateRange.from) {
      conditions.push(`date >= $${paramIndex}`)
      values.push(new Date(dateRange.from))
      paramIndex++
    }
    if (dateRange.to) {
      conditions.push(`date <= $${paramIndex}`)
      values.push(new Date(dateRange.to))
      paramIndex++
    }
    
    const whereClause = `WHERE ${conditions.join(' AND ')}`
    
    const movementsQuery = `
      SELECT * FROM cari_movements
      ${whereClause}
      ORDER BY date ASC
    `
    const movementsResult = await client.query(movementsQuery, values)
    const movements = movementsResult.rows
    
    let runningBalance = 0
    const data = movements.map((movement, index) => {
      const debit = movement.type === 'BORC' ? movement.amount : 0
      const credit = movement.type === 'ALACAK' ? movement.amount : 0
      runningBalance += credit - debit
      
      return {
        'Sıra': index + 1,
        'Tarih': movement.date.toLocaleDateString('tr-TR'),
        'Saat': movement.date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        'Açıklama': movement.description,
        'Referans': movement.reference || '-',
        'Borç': debit || 0,
        'Alacak': credit || 0,
        'Bakiye': runningBalance
      }
    })
    
    // Add header rows
    data.unshift({
      'Sıra': 0,
      'Tarih': 'EKSTRE RAPORU',
      'Saat': '',
      'Açıklama': `${account.code} - ${account.name}`,
      'Referans': '',
      'Borç': 0,
      'Alacak': 0,
      'Bakiye': 0
    })
    
    // Add summary row
    const totalDebit = movements
      .filter(m => m.type === 'BORC')
      .reduce((sum, m) => sum + parseFloat(m.amount), 0)
    const totalCredit = movements
      .filter(m => m.type === 'ALACAK')
      .reduce((sum, m) => sum + parseFloat(m.amount), 0)
    
    data.push({
      'Sıra': 0,
      'Tarih': 'TOPLAM',
      'Saat': '',
      'Açıklama': '',
      'Referans': '',
      'Borç': totalDebit,
      'Alacak': totalCredit,
      'Bakiye': runningBalance
    })
    
    await client.end()
    return data
  } catch (error) {
    await client.end()
    throw error
  }
}

async function exportAccounts(filters: any) {
  const client = await getDbClient()
  
  try {
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (filters.type && filters.type !== 'all') {
      conditions.push(`c.type = $${paramIndex}`)
      values.push(filters.type)
      paramIndex++
    }
    
    if (filters.active !== undefined) {
      conditions.push(`c."isActive" = $${paramIndex}`)
      values.push(filters.active)
      paramIndex++
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    
    const accountsQuery = `
      SELECT 
        c.*,
        (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = c.id) as "movementCount"
      FROM cariler c
      ${whereClause}
      ORDER BY c."createdAt" DESC
    `
    
    const accountsResult = await client.query(accountsQuery, values)
    const accounts = accountsResult.rows
    
    await client.end()
    
    return accounts.map((account, index) => ({
      'Sıra': index + 1,
      'Hesap Kodu': account.code,
      'Hesap Adı': account.name,
      'Hesap Tipi': translateAccountType(account.type),
      'Vergi No': account.taxNumber || '-',
      'Telefon': account.phone || '-',
      'E-posta': account.email || '-',
      'Adres': account.billingFullAddress || '-',
      'İlçe': account.billingDistrict || '-',
      'Şehir': account.billingCity || '-',
      'Ülke': account.billingCountry || 'Türkiye',
      'Bakiye': account.currentDebt || 0,
      'Hareket Sayısı': parseInt(account.movementCount),
      'Durum': account.isActive ? 'Aktif' : 'Pasif',
      'Oluşturulma': account.createdAt.toLocaleDateString('tr-TR')
    }))
  } catch (error) {
    await client.end()
    throw error
  }
}

// Helper functions
function translatePaymentMethod(method?: string | null): string {
  const translations: Record<string, string> = {
    'cash': 'Nakit',
    'bank_transfer': 'Banka Havalesi',
    'credit_card': 'Kredi Kartı',
    'check': 'Çek',
    'promissory_note': 'Senet',
    'other': 'Diğer'
  }
  return method ? (translations[method] || method) : '-'
}

function translateCategory(category?: string | null): string {
  const translations: Record<string, string> = {
    'sales': 'Satış',
    'purchase': 'Alım',
    'payment': 'Ödeme',
    'collection': 'Tahsilat',
    'expense': 'Gider',
    'income': 'Gelir',
    'advance': 'Avans',
    'other': 'Diğer'
  }
  return category ? (translations[category] || category) : '-'
}

function translateAccountType(type?: string | null): string {
  const translations: Record<string, string> = {
    'customer': 'Müşteri',
    'supplier': 'Tedarikçi',
    'both': 'Müşteri/Tedarikçi',
    'other': 'Diğer'
  }
  return type ? (translations[type] || type) : '-'
}
