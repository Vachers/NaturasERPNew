/**
 * Current Accounts Utility Functions
 * Comprehensive utilities for calculations, operations, and business logic
 */

import {
  CurrentAccount,
  CurrentAccountMovement,
  CurrentAccountType,
  CurrentAccountCategory,
  MovementType,
  RiskLevel,
  AgingAnalysis,
  RiskAnalysis,
  AccountStatistics,
  MovementStatistics,
  CurrentAccountFilters,
  MovementFilters,
  PaginationParams,
  SortingParams
} from '@/types/current-accounts';

// =====================================================
// BALANCE CALCULATION UTILITIES
// =====================================================

/**
 * Calculate current balance for a current account
 */
export function calculateCurrentBalance(movements: CurrentAccountMovement[]): number {
  return movements.reduce((balance, movement) => {
    return movement.type === MovementType.CREDIT 
      ? balance + movement.amount 
      : balance - movement.amount;
  }, 0);
}

/**
 * Calculate running balance for movements
 */
export function calculateRunningBalances(movements: CurrentAccountMovement[]): CurrentAccountMovement[] {
  // Sort movements by date first
  const sortedMovements = [...movements].sort((a, b) => {
    const dateA = typeof a.date === 'string' ? new Date(a.date) : a.date;
    const dateB = typeof b.date === 'string' ? new Date(b.date) : b.date;
    return dateA.getTime() - dateB.getTime();
  });
  
  let runningBalance = 0;
  return sortedMovements.map(movement => {
    runningBalance += movement.type === MovementType.CREDIT 
      ? movement.amount 
      : -movement.amount;
    
    return {
      ...movement,
      runningBalance
    };
  });
}

/**
 * Calculate total debit and credit amounts
 */
export function calculateTotalAmounts(movements: CurrentAccountMovement[]) {
  const totalDebit = movements
    .filter(m => m.type === MovementType.DEBIT)
    .reduce((sum, m) => sum + m.amount, 0);
    
  const totalCredit = movements
    .filter(m => m.type === MovementType.CREDIT)
    .reduce((sum, m) => sum + m.amount, 0);
    
  return {
    totalDebit,
    totalCredit,
    netBalance: totalCredit - totalDebit
  };
}

/**
 * Calculate overdue amount for an account
 */
export function calculateOverdueAmount(movements: CurrentAccountMovement[]): number {
  const now = new Date();
  return movements
    .filter(movement => 
      !movement.isPaid && 
      movement.dueDate && 
      movement.dueDate < now
    )
    .reduce((total, movement) => total + (movement.remainingAmount || movement.amount), 0);
}

// =====================================================
// AGING ANALYSIS UTILITIES
// =====================================================

/**
 * Calculate aging analysis for movements
 */
export function calculateAgingAnalysis(movements: CurrentAccountMovement[], baseDate: Date = new Date()): AgingAnalysis {
  const unpaidMovements = movements.filter(m => !m.isPaid && m.dueDate);
  
  const aging: AgingAnalysis = {
    current: 0,
    days30: 0,
    days60: 0,
    days90: 0,
    days120: 0,
    over120: 0,
    total: 0
  };
  
  unpaidMovements.forEach(movement => {
    const amount = movement.remainingAmount || movement.amount;
    const daysDiff = Math.floor((baseDate.getTime() - movement.dueDate!.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 0) {
      aging.current += amount;
    } else if (daysDiff <= 30) {
      aging.days30 += amount;
    } else if (daysDiff <= 60) {
      aging.days60 += amount;
    } else if (daysDiff <= 90) {
      aging.days90 += amount;
    } else if (daysDiff <= 120) {
      aging.days120 += amount;
    } else {
      aging.over120 += amount;
    }
    
    aging.total += amount;
  });
  
  return aging;
}

/**
 * Calculate aging in days for a movement
 */
export function calculateAgingDays(dueDate: Date, currentDate: Date = new Date()): number {
  if (!dueDate) return 0;
  const diffTime = currentDate.getTime() - dueDate.getTime();
  return Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
}

// =====================================================
// RISK ANALYSIS UTILITIES
// =====================================================

/**
 * Calculate risk score for a current account
 */
export function calculateRiskScore(account: CurrentAccount, movements: CurrentAccountMovement[]): number {
  let score = 0;
  const factors: Array<{
    type: string;
    description: string;
    impact: number;
    weight: number;
  }> = [];
  
  // Balance ratio factor (40% weight)
  const creditLimit = account.creditLimit || 0;
  const balanceRatio = creditLimit > 0 ? Math.abs(account.currentBalance) / creditLimit : 0;
  const balanceScore = Math.min(balanceRatio * 40, 40);
  score += balanceScore;
  factors.push({
    type: 'BALANCE_RATIO',
    description: 'Kredi limit kullanım oranı',
    impact: balanceScore,
    weight: 0.4
  });
  
  // Overdue payments factor (30% weight)
  const overdueAmount = calculateOverdueAmount(movements);
  const overdueRatio = account.currentBalance !== 0 ? overdueAmount / Math.abs(account.currentBalance) : 0;
  const overdueScore = Math.min(overdueRatio * 30, 30);
  score += overdueScore;
  factors.push({
    type: 'OVERDUE_RATIO',
    description: 'Vadesi geçen ödeme oranı',
    impact: overdueScore,
    weight: 0.3
  });
  
  // Payment history factor (20% weight)
  const recentMovements = movements.filter(m => {
    const threeeMonthsAgo = new Date();
    threeeMonthsAgo.setMonth(threeeMonthsAgo.getMonth() - 3);
    return m.date >= threeeMonthsAgo;
  });
  
  const latePayments = recentMovements.filter(m => 
    m.dueDate && m.paidDate && m.paidDate > m.dueDate
  ).length;
  
  const paymentHistoryScore = recentMovements.length > 0 ? 
    (latePayments / recentMovements.length) * 20 : 0;
  score += paymentHistoryScore;
  factors.push({
    type: 'PAYMENT_HISTORY',
    description: 'Geç ödeme geçmişi',
    impact: paymentHistoryScore,
    weight: 0.2
  });
  
  // Activity factor (10% weight)
  const lastMovementDate = account.lastMovementDate;
  const daysSinceLastMovement = lastMovementDate ?
    Math.floor((new Date().getTime() - (typeof lastMovementDate === 'string' ? new Date(lastMovementDate).getTime() : lastMovementDate.getTime())) / (1000 * 60 * 60 * 24)) : 365;
  const activityScore = daysSinceLastMovement > 90 ? 10 : 0;
  score += activityScore;
  factors.push({
    type: 'ACTIVITY',
    description: 'Hesap aktivite durumu',
    impact: activityScore,
    weight: 0.1
  });
  
  return Math.min(Math.round(score), 100);
}

/**
 * Determine risk level based on risk score
 */
export function determineRiskLevel(riskScore: number): RiskLevel {
  if (riskScore >= 80) return RiskLevel.CRITICAL;
  if (riskScore >= 60) return RiskLevel.HIGH;
  if (riskScore >= 40) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
}

/**
 * Generate risk analysis for an account
 */
export function generateRiskAnalysis(
  account: CurrentAccount, 
  movements: CurrentAccountMovement[]
): RiskAnalysis {
  const riskScore = calculateRiskScore(account, movements);
  const riskLevel = determineRiskLevel(riskScore);
  
  const recommendations: string[] = [];
  
  // Add recommendations based on risk factors
  if (riskLevel === RiskLevel.CRITICAL) {
    recommendations.push('Acil durum: Kredi limitini aşmış, derhal iletişime geçin');
    recommendations.push('Ödeme planı oluşturun');
    recommendations.push('Yasal süreç başlatmayı değerlendirin');
  } else if (riskLevel === RiskLevel.HIGH) {
    recommendations.push('Yakın takip gerekli');
    recommendations.push('Ödeme vadelerini kısaltın');
    recommendations.push('Ek garanti talep edin');
  } else if (riskLevel === RiskLevel.MEDIUM) {
    recommendations.push('Düzenli kontrol yapın');
    recommendations.push('Erken ödeme indirimi sunun');
  } else {
    recommendations.push('Güvenilir müşteri');
    recommendations.push('Kredi limiti artışı değerlendirilebilir');
  }
  
  return {
    accountId: account.id,
    accountName: account.name,
    riskScore,
    riskLevel,
    riskFactors: [
      {
        type: 'BALANCE_UTILIZATION',
        description: 'Kredi limit kullanım oranı',
        impact: riskScore * 0.4,
        weight: 0.4
      },
      {
        type: 'OVERDUE_PAYMENTS',
        description: 'Vadesi geçen ödemeler',
        impact: riskScore * 0.3,
        weight: 0.3
      },
      {
        type: 'PAYMENT_HISTORY',
        description: 'Ödeme geçmişi',
        impact: riskScore * 0.2,
        weight: 0.2
      },
      {
        type: 'ACCOUNT_ACTIVITY',
        description: 'Hesap aktivitesi',
        impact: riskScore * 0.1,
        weight: 0.1
      }
    ],
    recommendations,
    lastUpdated: new Date()
  };
}

// =====================================================
// STATISTICAL CALCULATION UTILITIES
// =====================================================

/**
 * Calculate account statistics
 */
export function calculateAccountStatistics(accounts: CurrentAccount[]): AccountStatistics {
  const activeAccounts = accounts.filter(a => a.isActive);
  const totalBalance = accounts.reduce((sum, a) => sum + a.currentBalance, 0);
  const debitBalances = accounts.filter(a => a.currentBalance < 0);
  const creditBalances = accounts.filter(a => a.currentBalance > 0);
  
  return {
    totalAccounts: accounts.length,
    activeAccounts: activeAccounts.length,
    inactiveAccounts: accounts.length - activeAccounts.length,
    customerCount: accounts.filter(a => a.type === CurrentAccountType.CUSTOMER).length,
    supplierCount: accounts.filter(a => a.type === CurrentAccountType.SUPPLIER).length,
    totalBalance,
    totalDebitBalance: debitBalances.reduce((sum, a) => sum + Math.abs(a.currentBalance), 0),
    totalCreditBalance: creditBalances.reduce((sum, a) => sum + a.currentBalance, 0),
    averageBalance: accounts.length > 0 ? totalBalance / accounts.length : 0,
    riskyAccountCount: accounts.filter(a => a.riskLevel === RiskLevel.HIGH || a.riskLevel === RiskLevel.CRITICAL).length,
    overdueAccountCount: accounts.filter(a => (a.overdueAmount || 0) > 0).length
  };
}

/**
 * Calculate movement statistics
 */
export function calculateMovementStatistics(movements: CurrentAccountMovement[]): MovementStatistics {
  const debitMovements = movements.filter(m => m.type === MovementType.DEBIT);
  const creditMovements = movements.filter(m => m.type === MovementType.CREDIT);
  const paidMovements = movements.filter(m => m.isPaid);
  const unpaidMovements = movements.filter(m => !m.isPaid);
  const overdueMovements = movements.filter(m => m.isOverdue);
  
  const totalDebitAmount = debitMovements.reduce((sum, m) => sum + m.amount, 0);
  const totalCreditAmount = creditMovements.reduce((sum, m) => sum + m.amount, 0);
  const overdueAmount = overdueMovements.reduce((sum, m) => sum + (m.remainingAmount || m.amount), 0);
  
  return {
    totalMovements: movements.length,
    totalDebitAmount,
    totalCreditAmount,
    netBalance: totalCreditAmount - totalDebitAmount,
    averageMovementAmount: movements.length > 0 ? (totalDebitAmount + totalCreditAmount) / movements.length : 0,
    paidMovements: paidMovements.length,
    unpaidMovements: unpaidMovements.length,
    overdueMovements: overdueMovements.length,
    overdueAmount
  };
}

// =====================================================
// FILTERING AND SORTING UTILITIES
// =====================================================

/**
 * Filter current accounts based on criteria
 */
export function filterCurrentAccounts(
  accounts: CurrentAccount[], 
  filters: CurrentAccountFilters
): CurrentAccount[] {
  return accounts.filter(account => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        account.name.toLowerCase().includes(searchLower) ||
        account.code.toLowerCase().includes(searchLower) ||
        account.taxNumber?.toLowerCase().includes(searchLower) ||
        account.email?.toLowerCase().includes(searchLower) ||
        account.phone?.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) return false;
    }
    
    // Type filter
    if (filters.type && filters.type !== 'ALL' && account.type !== filters.type) {
      return false;
    }
    
    // Category filter
    if (filters.category && filters.category !== 'ALL' && account.category !== filters.category) {
      return false;
    }
    
    // Status filter
    if (filters.status && filters.status !== 'ALL' && account.status !== filters.status) {
      return false;
    }
    
    // Risk level filter
    if (filters.riskLevel && filters.riskLevel !== 'ALL' && account.riskLevel !== filters.riskLevel) {
      return false;
    }
    
    // Balance range filter
    if (filters.balanceMin !== undefined && account.currentBalance < filters.balanceMin) {
      return false;
    }
    
    if (filters.balanceMax !== undefined && account.currentBalance > filters.balanceMax) {
      return false;
    }
    
    // Date range filters
    if (filters.createdDateFrom) {
      const createdAt = typeof account.createdAt === 'string' ? new Date(account.createdAt) : account.createdAt;
      if (createdAt < filters.createdDateFrom) {
        return false;
      }
    }
    
    if (filters.createdDateTo) {
      const createdAt = typeof account.createdAt === 'string' ? new Date(account.createdAt) : account.createdAt;
      if (createdAt > filters.createdDateTo) {
        return false;
      }
    }
    
    // Overdue payments filter
    if (filters.hasOverduePayments !== undefined) {
      const hasOverdue = (account.overdueAmount || 0) > 0;
      if (filters.hasOverduePayments !== hasOverdue) {
        return false;
      }
    }
    
    // Tags filter
    if (filters.tags && filters.tags.length > 0) {
      const hasTag = filters.tags.some(tag => account.tags?.includes(tag));
      if (!hasTag) return false;
    }
    
    return true;
  });
}

/**
 * Filter movements based on criteria
 */
export function filterMovements(
  movements: CurrentAccountMovement[], 
  filters: MovementFilters
): CurrentAccountMovement[] {
  return movements.filter(movement => {
    // Account ID filter
    if (filters.currentAccountId && movement.currentAccountId !== filters.currentAccountId) {
      return false;
    }
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        movement.description.toLowerCase().includes(searchLower) ||
        movement.reference?.toLowerCase().includes(searchLower) ||
        movement.documentNumber?.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) return false;
    }
    
    // Type filter
    if (filters.type && filters.type !== 'ALL' && movement.type !== filters.type) {
      return false;
    }
    
    // Document type filter
    if (filters.documentType && filters.documentType !== 'ALL' && movement.documentType !== filters.documentType) {
      return false;
    }
    
    // Payment method filter
    if (filters.paymentMethod && filters.paymentMethod !== 'ALL' && movement.paymentMethod !== filters.paymentMethod) {
      return false;
    }
    
    // Payment status filter
    if (filters.isPaid !== undefined && movement.isPaid !== filters.isPaid) {
      return false;
    }
    
    // Overdue filter
    if (filters.isOverdue !== undefined && movement.isOverdue !== filters.isOverdue) {
      return false;
    }
    
    // Date range filters
    if (filters.dateFrom && movement.date < filters.dateFrom) {
      return false;
    }
    
    if (filters.dateTo && movement.date > filters.dateTo) {
      return false;
    }
    
    // Due date range filters
    if (filters.dueDateFrom && movement.dueDate && movement.dueDate < filters.dueDateFrom) {
      return false;
    }
    
    if (filters.dueDateTo && movement.dueDate && movement.dueDate > filters.dueDateTo) {
      return false;
    }
    
    // Amount range filter
    if (filters.amountMin !== undefined && movement.amount < filters.amountMin) {
      return false;
    }
    
    if (filters.amountMax !== undefined && movement.amount > filters.amountMax) {
      return false;
    }
    
    return true;
  });
}

/**
 * Sort accounts based on criteria
 */
export function sortCurrentAccounts(
  accounts: CurrentAccount[], 
  sorting: SortingParams
): CurrentAccount[] {
  return [...accounts].sort((a, b) => {
    let aValue: any = a[sorting.sortBy as keyof CurrentAccount];
    let bValue: any = b[sorting.sortBy as keyof CurrentAccount];
    
    // Handle nested properties
    if (sorting.sortBy.includes('.')) {
      const keys = sorting.sortBy.split('.');
      aValue = keys.reduce((obj, key) => obj?.[key], a);
      bValue = keys.reduce((obj, key) => obj?.[key], b);
    }
    
    // Handle null/undefined values
    if (aValue == null && bValue == null) return 0;
    if (aValue == null) return sorting.sortOrder === 'asc' ? -1 : 1;
    if (bValue == null) return sorting.sortOrder === 'asc' ? 1 : -1;
    
    // Compare values
    let comparison = 0;
    if (aValue < bValue) comparison = -1;
    if (aValue > bValue) comparison = 1;
    
    return sorting.sortOrder === 'desc' ? -comparison : comparison;
  });
}

/**
 * Paginate results
 */
export function paginateResults<T>(
  items: T[], 
  pagination: PaginationParams
): { items: T[]; pagination: PaginationParams } {
  const startIndex = (pagination.page - 1) * pagination.pageSize;
  const endIndex = startIndex + pagination.pageSize;
  const paginatedItems = items.slice(startIndex, endIndex);
  
  return {
    items: paginatedItems,
    pagination: {
      ...pagination,
      totalCount: items.length,
      totalPages: Math.ceil(items.length / pagination.pageSize)
    }
  };
}

// =====================================================
// FORMATTING UTILITIES
// =====================================================

/**
 * Format currency in Turkish Lira
 */
export function formatCurrency(amount: number, showSymbol = true): string {
  const formatter = new Intl.NumberFormat('tr-TR', {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  return formatter.format(amount);
}

/**
 * Format date in Turkish locale
 */
export function formatDate(date: Date | string, includeTime = false): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  };
  
  if (includeTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  
  return new Intl.DateTimeFormat('tr-TR', options).format(d);
}

/**
 * Format account type for display
 */
export function formatAccountType(type: CurrentAccountType): string {
  const typeMap: Record<CurrentAccountType, string> = {
    [CurrentAccountType.CUSTOMER]: 'Müşteri',
    [CurrentAccountType.SUPPLIER]: 'Tedarikçi',
    [CurrentAccountType.BOTH]: 'Müşteri/Tedarikçi',
    [CurrentAccountType.EMPLOYEE]: 'Personel',
    [CurrentAccountType.BANK]: 'Banka',
    [CurrentAccountType.OTHER]: 'Diğer'
  };
  
  return typeMap[type] || type;
}

/**
 * Format movement type for display
 */
export function formatMovementType(type: MovementType): string {
  return type === MovementType.DEBIT ? 'Borç' : 'Alacak';
}

/**
 * Get risk level color
 */
export function getRiskLevelColor(riskLevel: RiskLevel): string {
  const colorMap: Record<RiskLevel, string> = {
    [RiskLevel.LOW]: 'text-green-600',
    [RiskLevel.MEDIUM]: 'text-yellow-600',
    [RiskLevel.HIGH]: 'text-orange-600',
    [RiskLevel.CRITICAL]: 'text-red-600'
  };
  
  return colorMap[riskLevel];
}

/**
 * Get balance color based on positive/negative
 */
export function getBalanceColor(balance: number): string {
  if (balance > 0) return 'text-green-600';
  if (balance < 0) return 'text-red-600';
  return 'text-gray-600';
}

// =====================================================
// VALIDATION UTILITIES
// =====================================================

/**
 * Validate Turkish tax number
 */
export function validateTurkishTaxNumber(taxNumber: string): boolean {
  if (!taxNumber || taxNumber.length !== 10) return false;
  
  const digits = taxNumber.split('').map(Number);
  let sum = 0;
  
  for (let i = 0; i < 9; i++) {
    sum += digits[i] * (10 - i);
  }
  
  const remainder = sum % 11;
  const lastDigit = remainder < 2 ? remainder : 11 - remainder;
  
  return lastDigit === digits[9];
}

/**
 * Validate email address
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate Turkish phone number
 */
export function validateTurkishPhone(phone: string): boolean {
  const phoneRegex = /^(\+90|0)?[1-9]\d{9}$/;
  const cleanPhone = phone.replace(/[\s()-]/g, '');
  return phoneRegex.test(cleanPhone);
}

// =====================================================
// SEARCH UTILITIES
// =====================================================

/**
 * Advanced search in accounts
 */
export function searchAccounts(
  accounts: CurrentAccount[], 
  searchTerm: string
): CurrentAccount[] {
  if (!searchTerm.trim()) return accounts;
  
  const searchLower = searchTerm.toLowerCase();
  const searchWords = searchLower.split(' ').filter(word => word.length > 0);
  
  return accounts.filter(account => {
    const searchableFields = [
      account.name,
      account.code,
      account.email,
      account.phone,
      account.taxNumber,
      account.billingCity,
      account.contactPerson
    ].filter(Boolean).join(' ').toLowerCase();
    
    return searchWords.every(word => searchableFields.includes(word));
  });
}

// =====================================================
// EXPORT UTILITIES
// =====================================================

/**
 * Convert accounts to CSV format
 */
export function accountsToCSV(accounts: CurrentAccount[]): string {
  const headers = [
    'Kod', 'Ad', 'Tür', 'Vergi No', 'Telefon', 'E-posta', 
    'Bakiye', 'Risk Seviyesi', 'Durum', 'Oluşturma Tarihi'
  ];
  
  const rows = accounts.map(account => [
    account.code,
    account.name,
    formatAccountType(account.type),
    account.taxNumber || '',
    account.phone || '',
    account.email || '',
    formatCurrency(account.currentBalance, false),
    account.riskLevel,
    account.isActive ? 'Aktif' : 'Pasif',
    formatDate(account.createdAt)
  ]);
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
    
  return csvContent;
}

/**
 * Convert movements to CSV format
 */
export function movementsToCSV(movements: CurrentAccountMovement[]): string {
  const headers = [
    'Tarih', 'Açıklama', 'Tür', 'Tutar', 'Belge No', 
    'Vade Tarihi', 'Ödendi Mi', 'Ödeme Yöntemi', 'Notlar'
  ];
  
  const rows = movements.map(movement => [
    formatDate(movement.date),
    movement.description,
    formatMovementType(movement.type),
    formatCurrency(movement.amount, false),
    movement.documentNumber || '',
    movement.dueDate ? formatDate(movement.dueDate) : '',
    movement.isPaid ? 'Evet' : 'Hayır',
    movement.paymentMethod || '',
    movement.notes || ''
  ]);
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
    
  return csvContent;
}

// =====================================================
// BUSINESS LOGIC UTILITIES
// =====================================================

/**
 * Check if account can be extended credit
 */
export function canExtendCredit(account: CurrentAccount): { can: boolean; reason?: string } {
  if (!account.isActive) {
    return { can: false, reason: 'Hesap aktif değil' };
  }
  
  if (account.riskLevel === RiskLevel.CRITICAL) {
    return { can: false, reason: 'Kritik risk seviyesinde' };
  }
  
  if (account.overdueAmount && account.overdueAmount > 0) {
    return { can: false, reason: 'Vadesi geçmiş ödemeler var' };
  }
  
  const creditLimit = account.creditLimit || 0;
  if (Math.abs(account.currentBalance) >= creditLimit * 0.9) {
    return { can: false, reason: 'Kredi limiti %90 dolmuş' };
  }
  
  return { can: true };
}

/**
 * Calculate recommended credit limit
 */
export function calculateRecommendedCreditLimit(
  account: CurrentAccount, 
  movements: CurrentAccountMovement[]
): number {
  const recentMovements = movements.filter(m => {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return m.date >= sixMonthsAgo;
  });
  
  const averageMonthlyVolume = recentMovements.length > 0 ? 
    recentMovements.reduce((sum, m) => sum + m.amount, 0) / 6 : 0;
    
  const riskMultiplier = account.riskLevel === RiskLevel.LOW ? 2.5 :
                        account.riskLevel === RiskLevel.MEDIUM ? 2.0 :
                        account.riskLevel === RiskLevel.HIGH ? 1.5 : 1.0;
                        
  return Math.round(averageMonthlyVolume * riskMultiplier);
}

const currentAccountsUtils = {
  // Balance calculations
  calculateCurrentBalance,
  calculateRunningBalances,
  calculateTotalAmounts,
  calculateOverdueAmount,
  
  // Aging analysis
  calculateAgingAnalysis,
  calculateAgingDays,
  
  // Risk analysis
  calculateRiskScore,
  determineRiskLevel,
  generateRiskAnalysis,
  
  // Statistics
  calculateAccountStatistics,
  calculateMovementStatistics,
  
  // Filtering and sorting
  filterCurrentAccounts,
  filterMovements,
  sortCurrentAccounts,
  paginateResults,
  
  // Formatting
  formatCurrency,
  formatDate,
  formatAccountType,
  formatMovementType,
  getRiskLevelColor,
  getBalanceColor,
  
  // Validation
  validateTurkishTaxNumber,
  validateEmail,
  validateTurkishPhone,
  
  // Search
  searchAccounts,
  
  // Export
  accountsToCSV,
  movementsToCSV,
  
  // Business logic
  canExtendCredit,
  calculateRecommendedCreditLimit
};

export default currentAccountsUtils;