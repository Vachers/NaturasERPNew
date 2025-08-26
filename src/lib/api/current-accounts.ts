// API utilities for current accounts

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

export interface MovementFilters {
  accountId?: string
  type?: string
  startDate?: string
  endDate?: string
  isPaid?: boolean
  search?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface ReportFilters {
  type?: string
  accountType?: string
  status?: string
  search?: string
  startDate?: string
  endDate?: string
  accountId?: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  statistics?: any
  summary?: any
}

// Movement APIs
export async function fetchMovements(filters: MovementFilters = {}): Promise<ApiResponse<Movement[]>> {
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

export async function createMovement(data: Partial<Movement>): Promise<ApiResponse<Movement>> {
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

export async function updateMovement(id: string, data: Partial<Movement>): Promise<ApiResponse<Movement>> {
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

export async function deleteMovement(id: string): Promise<ApiResponse<void>> {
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

// Report APIs
export async function fetchReport(filters: ReportFilters = {}): Promise<ApiResponse<any>> {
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
export async function exportToExcel(type: string, filters: any = {}, columns: string[] = [], dateRange: any = {}) {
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
    const fileName = fileNameMatch ? fileNameMatch[1] : `export_${Date.now()}.xlsx`
    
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

// Current Account APIs
export async function fetchAccounts(filters: any = {}): Promise<ApiResponse<any[]>> {
  try {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value))
      }
    })
    
    const response = await fetch(`/api/current-accounts?${params}`)
    return await response.json()
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return { success: false, error: 'Failed to fetch accounts' }
  }
}

export async function fetchAccountById(id: string): Promise<ApiResponse<any>> {
  try {
    const response = await fetch(`/api/current-accounts/${id}`)
    return await response.json()
  } catch (error) {
    console.error('Error fetching account:', error)
    return { success: false, error: 'Failed to fetch account' }
  }
}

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
