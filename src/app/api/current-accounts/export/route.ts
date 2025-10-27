import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import prisma from '@/lib/prisma'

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
  const where: any = {}
  
  if (filters.accountId) {
    where.cariId = filters.accountId
  }
  
  if (filters.type) {
    where.type = filters.type
  }
  
  if (dateRange.from || dateRange.to) {
    where.date = {}
    if (dateRange.from) where.date.gte = new Date(dateRange.from)
    if (dateRange.to) where.date.lte = new Date(dateRange.to)
  }
  
  const movements = await prisma.cari_movements.findMany({
    where,
    include: {
      cariler: {
        select: {
          name: true,
          code: true
        }
      }
    },
    orderBy: { date: 'desc' }
  })
  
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
      'Referans': movement.reference || '-',
      'Belge No': movement.documentNumber || '-',
      'Vade Tarihi': movement.dueDate ? movement.dueDate.toLocaleDateString('tr-TR') : '-',
      'Ödeme Durumu': movement.isPaid ? 'Ödendi' : 'Ödenmedi',
      'Ödeme Yöntemi': translatePaymentMethod(movement.paymentMethod),
      'Kategori': translateCategory(movement.category),
      'Notlar': movement.notes || '-'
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
}

async function exportBalanceReport(filters: any, dateRange: any) {
  const where: any = {}
  
  if (filters.accountType && filters.accountType !== 'all') {
    where.type = filters.accountType
  }
  
  if (filters.status && filters.status !== 'all') {
    where.active = filters.status === 'active'
  }
  
  const accounts = await prisma.cariler.findMany({
    where,
    include: {
      cari_movements: true
    }
  })
  
  // Calculate balances
  const data = await Promise.all(accounts.map(async (account) => {
    const dateFilter: any = {}
    if (dateRange.from || dateRange.to) {
      dateFilter.date = {}
      if (dateRange.from) dateFilter.date.gte = new Date(dateRange.from)
      if (dateRange.to) dateFilter.date.lte = new Date(dateRange.to)
    }
    
    const [debitTotal, creditTotal] = await Promise.all([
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
      })
    ])
    
    const debit = debitTotal._sum.amount || 0
    const credit = creditTotal._sum.amount || 0
    const balance = credit - debit
    
    return {
      'Hesap Kodu': account.code,
      'Hesap Adı': account.name,
      'Hesap Tipi': translateAccountType(account.type),
      'Borç Toplamı': debit,
      'Alacak Toplamı': credit,
      'Bakiye': balance,
      'Bakiye Durumu': balance > 0 ? 'Alacaklı' : balance < 0 ? 'Borçlu' : 'Dengeli',
      'Hareket Sayısı': account.cari_movements.length,
      'Durum': account.isActive ? 'Aktif' : 'Pasif',
      'Telefon': account.phone || '-',
      'E-posta': account.email || '-',
      'Vergi No': account.taxNumber || '-',
      'Adres': account.billingFullAddress || '-'
    }
  }))
  
  return data
}

async function exportAgingReport(filters: any) {
  const where: any = {}
  
  if (filters.accountType && filters.accountType !== 'all') {
    where.type = filters.accountType
  }
  
  const today = new Date()
  const days30 = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  const days60 = new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)
  const days90 = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
  
  const accounts = await prisma.cariler.findMany({
    where,
    include: {
      cari_movements: {
        where: {
          documentType: 'FATURA',
          isPaid: false,
          type: 'BORC'
        }
      }
    }
  })
  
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
    
    account.cari_movements.forEach(movement => {
      const dueDate = movement.dueDate || movement.date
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
  
  return data
}

async function exportStatement(accountId: string, dateRange: any) {
  const account = await prisma.cariler.findUnique({
    where: { id: accountId },
    select: {
      name: true,
      code: true
    }
  })
  
  if (!account) {
    throw new Error('Account not found')
  }
  
  const dateFilter: any = {}
  if (dateRange.from || dateRange.to) {
    dateFilter.date = {}
    if (dateRange.from) dateFilter.date.gte = new Date(dateRange.from)
    if (dateRange.to) dateFilter.date.lte = new Date(dateRange.to)
  }
  
  const movements = await prisma.cari_movements.findMany({
    where: {
      cariId: accountId,
      ...dateFilter
    },
    orderBy: { date: 'asc' }
  })
  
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
      'Belge No': movement.documentNumber || '-',
      'Borç': debit || 0,
      'Alacak': credit || 0,
      'Bakiye': runningBalance,
      'Vade': movement.dueDate ? movement.dueDate.toLocaleDateString('tr-TR') : '-',
      'Ödeme Durumu': movement.isPaid ? 'Ödendi' : 'Ödenmedi',
      'Notlar': movement.notes || '-'
    }
  })
  
  // Add header rows
  data.unshift({
    'Sıra': 0,
    'Tarih': 'EKSTRE RAPORU',
    'Saat': '',
    'Açıklama': `${account.code} - ${account.name}`,
    'Referans': '',
    'Belge No': '',
    'Borç': 0,
    'Alacak': 0,
    'Bakiye': 0,
    'Vade': '',
    'Ödeme Durumu': '',
    'Notlar': ''
  })
  
  // Add summary row
  const totalDebit = movements
    .filter(m => m.type === 'BORC')
    .reduce((sum, m) => sum + m.amount, 0)
  const totalCredit = movements
    .filter(m => m.type === 'ALACAK')
    .reduce((sum, m) => sum + m.amount, 0)
  
  data.push({
    'Sıra': 0,
    'Tarih': 'TOPLAM',
    'Saat': '',
    'Açıklama': '',
    'Referans': '',
    'Belge No': '',
    'Borç': totalDebit,
    'Alacak': totalCredit,
    'Bakiye': runningBalance,
    'Vade': '',
    'Ödeme Durumu': '',
    'Notlar': ''
  })
  
  return data
}

async function exportAccounts(filters: any) {
  const where: any = {}
  
  if (filters.type && filters.type !== 'all') {
    where.type = filters.type
  }
  
  if (filters.active !== undefined) {
    where.active = filters.active
  }
  
  const accounts = await prisma.cariler.findMany({
    where,
    include: {
      _count: {
        select: {
          cari_movements: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })
  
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
    'Bakiye': account.currentBalance,
    'Hareket Sayısı': account._count.cari_movements,
    'Durum': account.isActive ? 'Aktif' : 'Pasif',
    'Oluşturulma': account.createdAt.toLocaleDateString('tr-TR')
  }))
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
