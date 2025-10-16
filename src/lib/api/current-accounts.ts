// API utilities for current accounts
// Updated to use comprehensive interfaces

import {
  CurrentAccount,
  CurrentAccountMovement,
  CurrentAccountFilters,
  MovementFilters,
  ApiResponse,
  CurrentAccountType,
  MovementType,
  PaymentMethod,
  DocumentType,
  RiskLevel
} from '@/types/current-accounts';

// Legacy interfaces for backward compatibility (deprecated)
export interface Movement {
  id: string
  date: string
  type: "BORC" | "ALACAK"
  cariId: string
  amount: number
  description: string
  reference?: string
  documentType?: string
  documentNumber?: string
  dueDate?: string
  isPaid?: boolean
  paymentMethod?: string
  category?: string
  notes?: string
  balance?: number
  cari?: {
    id: string
    name: string
    code: string
    type: string
  }
}

export interface AccountBalance {
  id: string
  accountCode: string
  accountName: string
  accountType: string
  debitTotal: number
  creditTotal: number
  balance: number
  movementCount: number
  lastActivity: string | null
  status: string
}

// Legacy filters (deprecated - use CurrentAccountFilters and MovementFilters from types)
export interface ReportFilters {
  type?: string
  accountType?: string
  status?: string
  search?: string
  startDate?: string
  endDate?: string
  accountId?: string
}

// Enhanced Movement APIs using new interfaces
export async function fetchCurrentAccountMovements(filters: MovementFilters = {}): Promise<ApiResponse<CurrentAccountMovement[]>> {
  try {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value))
      }
    })
    
    const response = await fetch(`/api/current-accounts/movements?${params}`)
    return await response.json()
  } catch (error) {
    console.error('Error fetching movements:', error)
    return { success: false, error: 'Failed to fetch movements' }
  }
}

export async function createCurrentAccountMovement(data: Partial<CurrentAccountMovement>): Promise<ApiResponse<CurrentAccountMovement>> {
  try {
    const response = await fetch('/api/current-accounts/movements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return await response.json()
  } catch (error) {
    console.error('Error creating movement:', error)
    return { success: false, error: 'Failed to create movement' }
  }
}

export async function updateCurrentAccountMovement(id: string, data: Partial<CurrentAccountMovement>): Promise<ApiResponse<CurrentAccountMovement>> {
  try {
    const response = await fetch('/api/current-accounts/movements', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
    return await response.json()
  } catch (error) {
    console.error('Error updating movement:', error)
    return { success: false, error: 'Failed to update movement' }
  }
}

export async function deleteCurrentAccountMovement(id: string): Promise<ApiResponse<void>> {
  try {
    const response = await fetch(`/api/current-accounts/movements?id=${id}`, {
      method: 'DELETE'
    })
    return await response.json()
  } catch (error) {
    console.error('Error deleting movement:', error)
    return { success: false, error: 'Failed to delete movement' }
  }
}

// Enhanced Current Account APIs
export async function fetchCurrentAccounts(filters: CurrentAccountFilters = {}): Promise<ApiResponse<CurrentAccount[]>> {
  try {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(item => params.append(key, String(item)))
        } else {
          params.append(key, String(value))
        }
      }
    })
    
    const response = await fetch(`/api/current-accounts?${params}`)
    return await response.json()
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return { success: false, error: 'Failed to fetch accounts' }
  }
}

export async function fetchCurrentAccountById(id: string): Promise<ApiResponse<CurrentAccount>> {
  try {
    const response = await fetch(`/api/current-accounts/${id}`)
    return await response.json()
  } catch (error) {
    console.error('Error fetching account:', error)
    return { success: false, error: 'Failed to fetch account' }
  }
}

export async function createCurrentAccount(data: Partial<CurrentAccount>): Promise<ApiResponse<CurrentAccount>> {
  try {
    const response = await fetch('/api/current-accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return await response.json()
  } catch (error) {
    console.error('Error creating account:', error)
    return { success: false, error: 'Failed to create account' }
  }
}

export async function updateCurrentAccount(id: string, data: Partial<CurrentAccount>): Promise<ApiResponse<CurrentAccount>> {
  try {
    const response = await fetch(`/api/current-accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return await response.json()
  } catch (error) {
    console.error('Error updating account:', error)
    return { success: false, error: 'Failed to update account' }
  }
}

export async function deleteCurrentAccount(id: string): Promise<ApiResponse<void>> {
  try {
    const response = await fetch(`/api/current-accounts/${id}`, {
      method: 'DELETE'
    })
    return await response.json()
  } catch (error) {
    console.error('Error deleting account:', error)
    return { success: false, error: 'Failed to delete account' }
  }
}

// Report APIs
export async function fetchCurrentAccountReports(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
  try {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value))
      }
    })
    
    const response = await fetch(`/api/current-accounts/reports?${params}`)
    return await response.json()
  } catch (error) {
    console.error('Error fetching report:', error)
    return { success: false, error: 'Failed to fetch report' }
  }
}

// Export APIs
export async function exportCurrentAccountsToExcel(type: string, filters: any = {}, columns: string[] = [], dateRange: any = {}) {
  try {
    const response = await fetch('/api/current-accounts/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, filters, columns, dateRange })
    })
    
    if (!response.ok) {
      throw new Error('Export failed')
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    
    // Extract filename from Content-Disposition header
    const contentDisposition = response.headers.get('Content-Disposition')
    const fileNameMatch = contentDisposition?.match(/filename="(.+)"/)
    const fileName = fileNameMatch ? fileNameMatch[1] : `cari_export_${Date.now()}.xlsx`
    
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
    
    return { success: true }
  } catch (error) {
    console.error('Error exporting to Excel:', error)
    return { success: false, error: 'Failed to export to Excel' }
  }
}

// Backward compatibility - Legacy API functions (deprecated)
export const fetchMovements = fetchCurrentAccountMovements;
export const createMovement = createCurrentAccountMovement;
export const updateMovement = updateCurrentAccountMovement;
export const deleteMovement = deleteCurrentAccountMovement;
export const fetchAccounts = fetchCurrentAccounts;
export const fetchAccountById = fetchCurrentAccountById;
export const fetchReport = fetchCurrentAccountReports;
export const exportToExcel = exportCurrentAccountsToExcel;

// Helper functions
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d)
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

export function getMovementTypeColor(type: "BORC" | "ALACAK"): string {
  return type === "BORC" ? "text-red-600" : "text-green-600"
}

export function getMovementTypeBadgeClass(type: "BORC" | "ALACAK"): string {
  return type === "BORC" 
    ? "bg-red-100 text-red-700 border-red-200" 
    : "bg-green-100 text-green-700 border-green-200"
}

export function getBalanceColor(balance: number): string {
  if (balance > 0) return "text-green-600"
  if (balance < 0) return "text-red-600"
  return "text-gray-600"
}

export function translatePaymentMethod(method?: string | null): string {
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

export function translateCategory(category?: string | null): string {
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

export function translateAccountType(type?: string | null): string {
  const translations: Record<string, string> = {
    'customer': 'Müşteri',
    'supplier': 'Tedarikçi',
    'both': 'Müşteri/Tedarikçi',
    'other': 'Diğer'
  }
  return type ? (translations[type] || type) : '-'
}
