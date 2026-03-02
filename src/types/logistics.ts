/**
 * Logistics Module Types - Nakliye Operasyonları Modülü Tip Tanımlamaları
 * ParetoERP - Nakliye Takip Sistemi
 */

// =====================================================
// ENUM TYPES
// =====================================================

export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'

export type Currency = 'TRY' | 'USD' | 'EUR'

export type PaymentMethod = 
  | 'BANK_TRANSFER' // Havale
  | 'CHECK' // Çek
  | 'CASH' // Nakit
  | 'CREDIT_CARD' // Kredi Kartı
  | 'PROMISSORY_NOTE' // Senet

// =====================================================
// NAKLIYE FIRMALARI
// =====================================================

export interface LogisticsCompany {
  id: string
  name: string
  code: string
  contactPerson: string | null
  phone: string | null
  email: string | null
  address: string | null
  taxNumber: string | null
  taxOffice: string | null
  paymentTerms: number // Ödeme vadesi (gün)
  rating: number // 0-5 yıldız
  notes: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface CreateLogisticsCompanyInput {
  name: string
  code: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  taxNumber?: string
  taxOffice?: string
  paymentTerms?: number
  rating?: number
  notes?: string
  isActive?: boolean
}

export interface UpdateLogisticsCompanyInput extends Partial<CreateLogisticsCompanyInput> {
  id: string
}

export interface LogisticsCompanyStats {
  totalShipments: number
  totalAmount: number
  averageAmount: number
  pendingPayments: number
  paidPayments: number
  overduePayments: number
}

// =====================================================
// NAKLIYE FATURALARI
// =====================================================

export interface LogisticsInvoice {
  id: string
  shipmentId: string
  logisticsCompanyId: string
  
  // Fatura Bilgileri
  invoiceNumber: string
  invoiceDate: Date
  amount: number
  currency: Currency
  taxAmount: number
  totalAmount: number
  
  // Ödeme Bilgileri
  paymentStatus: PaymentStatus
  dueDate: Date
  paidAmount: number
  paidDate: Date | null
  paymentMethod: PaymentMethod | null
  
  // Lojistik Detaylar
  truckPlate: string | null
  trailerPlate: string | null
  driverName: string | null
  driverPhone: string | null
  
  // Mesafe ve Süre
  distance: number | null // km
  duration: number | null // saat
  
  notes: string | null
  attachments: string[] | null
  
  createdAt: Date
  updatedAt: Date
  
  // Relations
  shipment?: any
  logisticsCompany?: LogisticsCompany
  paymentSchedules?: PaymentSchedule[]
}

export interface CreateLogisticsInvoiceInput {
  shipmentId: string
  logisticsCompanyId: string
  
  invoiceNumber: string
  invoiceDate: string | Date
  amount: number
  currency?: Currency
  taxAmount?: number
  
  dueDate: string | Date
  paymentMethod?: PaymentMethod
  
  truckPlate?: string
  trailerPlate?: string
  driverName?: string
  driverPhone?: string
  
  distance?: number
  duration?: number
  
  notes?: string
  attachments?: string[]
}

export interface UpdateLogisticsInvoiceInput extends Partial<CreateLogisticsInvoiceInput> {
  id: string
  paymentStatus?: PaymentStatus
  paidAmount?: number
  paidDate?: string | Date
}

// =====================================================
// ÖDEME PLANI
// =====================================================

export interface PaymentSchedule {
  id: string
  invoiceId: string
  
  installmentNumber: number
  amount: number
  dueDate: Date
  status: PaymentStatus
  
  paidAmount: number
  paidDate: Date | null
  paymentMethod: PaymentMethod | null
  
  notes: string | null
  createdAt: Date
  updatedAt: Date
  
  // Relations
  invoice?: LogisticsInvoice
}

export interface CreatePaymentScheduleInput {
  invoiceId: string
  installmentNumber: number
  amount: number
  dueDate: string | Date
  notes?: string
}

export interface UpdatePaymentScheduleInput {
  id: string
  status?: PaymentStatus
  paidAmount?: number
  paidDate?: string | Date
  paymentMethod?: PaymentMethod
  notes?: string
}

// =====================================================
// DASHBOARD & STATISTICS
// =====================================================

export interface LogisticsDashboardStats {
  // Ödeme Durumu
  pendingPayments: {
    count: number
    totalAmount: number
  }
  thisMonthPayments: {
    count: number
    totalAmount: number
  }
  overduePayments: {
    count: number
    totalAmount: number
  }
  
  // Firma İstatistikleri
  topCompany: {
    name: string
    shipmentCount: number
    totalAmount: number
  } | null
  
  // Aylık Trend
  monthlyTrend: Array<{
    month: string
    totalAmount: number
    invoiceCount: number
  }>
  
  // Yaklaşan Ödemeler
  upcomingPayments: Array<{
    id: string
    invoiceNumber: string
    companyName: string
    amount: number
    dueDate: Date
    daysUntilDue: number
  }>
}

export interface LogisticsFilters {
  search?: string
  companyId?: string
  paymentStatus?: PaymentStatus
  month?: number
  year?: number
  dateFrom?: string | Date
  dateTo?: string | Date
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// =====================================================
// REPORTS
// =====================================================

export interface MonthlyLogisticsReport {
  month: string
  year: number
  totalInvoices: number
  totalAmount: number
  paidAmount: number
  pendingAmount: number
  overdueAmount: number
  companies: Array<{
    companyId: string
    companyName: string
    invoiceCount: number
    totalAmount: number
  }>
}

export interface CompanyPerformanceReport {
  companyId: string
  companyName: string
  totalShipments: number
  totalAmount: number
  averageAmount: number
  onTimePaymentRate: number
  averagePaymentDelay: number // gün
  rating: number
}
