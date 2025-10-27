/**
 * Analytics Utility Functions
 * Performance optimizations and helper functions for the analytics dashboard
 */

import { format, parseISO, subDays, subMonths } from 'date-fns';
import { tr } from 'date-fns/locale';

// Memoization cache for expensive calculations
const calculationCache = new Map<string, any>();

// Cache timeout in milliseconds (5 minutes)
const CACHE_TIMEOUT = 5 * 60 * 1000;

/**
 * Memoized calculation wrapper with cache expiration
 */
export function memoizeWithTimeout<T>(
  fn: (...args: any[]) => T,
  key: string,
  timeout: number = CACHE_TIMEOUT,
  ...args: any[]
): T {
  const cacheKey = `${key}-${JSON.stringify(args)}`;
  const cached = calculationCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < timeout) {
    return cached.value;
  }
  
  const result = fn(...args);
  calculationCache.set(cacheKey, {
    value: result,
    timestamp: Date.now()
  });
  
  return result;
}

/**
 * Clear analytics cache (for real-time updates)
 */
export function clearAnalyticsCache(): void {
  calculationCache.clear();
}

/**
 * Format Turkish currency
 */
export function formatCurrency(amount: number, compact = false): string {
  if (compact && Math.abs(amount) >= 1000000) {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
      notation: 'compact',
      compactDisplay: 'short'
    }).format(amount);
  }
  
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals = 1): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value / 100);
}

/**
 * Format large numbers (compact notation)
 */
export function formatNumber(value: number, compact = false): string {
  if (compact && Math.abs(value) >= 1000) {
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
      notation: 'compact',
      compactDisplay: 'short'
    }).format(value);
  }
  
  return new Intl.NumberFormat('tr-TR').format(value);
}

/**
 * Get date range options for filters
 */
export function getDateRangeOptions() {
  const today = new Date();
  
  return [
    {
      label: 'Son 7 Gün',
      value: '7d',
      startDate: subDays(today, 7),
      endDate: today
    },
    {
      label: 'Son 30 Gün',
      value: '30d',
      startDate: subDays(today, 30),
      endDate: today
    },
    {
      label: 'Son 3 Ay',
      value: '3m',
      startDate: subMonths(today, 3),
      endDate: today
    },
    {
      label: 'Son 6 Ay',
      value: '6m',
      startDate: subMonths(today, 6),
      endDate: today
    },
    {
      label: 'Son 1 Yıl',
      value: '1y',
      startDate: subMonths(today, 12),
      endDate: today
    }
  ];
}

/**
 * Calculate growth rate between two values
 */
export function calculateGrowthRate(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Calculate trend direction
 */
export function getTrendDirection(growthRate: number): 'up' | 'down' | 'flat' {
  if (growthRate > 1) return 'up';
  if (growthRate < -1) return 'down';
  return 'flat';
}

/**
 * Get color based on performance value
 */
export function getPerformanceColor(
  value: number, 
  ranges: { excellent: number; good: number; warning: number }
): string {
  if (value >= ranges.excellent) return 'text-green-600';
  if (value >= ranges.good) return 'text-blue-600';
  if (value >= ranges.warning) return 'text-yellow-600';
  return 'text-red-600';
}

/**
 * Get background color based on performance value
 */
export function getPerformanceBgColor(
  value: number, 
  ranges: { excellent: number; good: number; warning: number }
): string {
  if (value >= ranges.excellent) return 'bg-green-100';
  if (value >= ranges.good) return 'bg-blue-100';
  if (value >= ranges.warning) return 'bg-yellow-100';
  return 'bg-red-100';
}

/**
 * Throttle function for performance optimization
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;
  let lastExecTime = 0;
  
  return (...args: Parameters<T>) => {
    const currentTime = Date.now();
    
    if (currentTime - lastExecTime > delay) {
      func(...args);
      lastExecTime = currentTime;
    } else {
      if (timeoutId) clearTimeout(timeoutId);
      
      timeoutId = setTimeout(() => {
        func(...args);
        lastExecTime = Date.now();
      }, delay - (currentTime - lastExecTime));
    }
  };
}

/**
 * Debounce function for search inputs
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Generate chart colors palette
 */
export const chartColors = {
  primary: ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'],
  success: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0'],
  warning: ['#F59E0B', '#FBBF24', '#FCD34D', '#FDE68A'],
  danger: ['#EF4444', '#F87171', '#FCA5A5', '#FECACA'],
  info: ['#6366F1', '#818CF8', '#A5B4FC', '#C7D2FE'],
  mixed: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#6366F1', '#8B5CF6']
};

/**
 * Export data to CSV format
 */
export function exportToCSV(data: any[], filename: string): void {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => 
        typeof row[header] === 'string' 
          ? `"${row[header].replace(/"/g, '""')}"` 
          : row[header]
      ).join(',')
    )
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

/**
 * Generate PDF export data structure
 */
export function preparePDFData(dashboardData: any) {
  return {
    title: 'Analytics Dashboard',
    subtitle: `Rapor Tarihi: ${format(new Date(), 'dd MMMM yyyy', { locale: tr })}`,
    sections: [
      {
        title: 'KPI Özeti',
        data: dashboardData.kpiMetrics
      },
      {
        title: 'Finansal Analiz',
        data: dashboardData.financialData
      },
      {
        title: 'Satış Performansı',
        data: dashboardData.salesData
      },
      {
        title: 'Operasyonel Metrikler',
        data: dashboardData.operationalData
      },
      {
        title: 'Müşteri Analitiği',
        data: dashboardData.customerData
      },
      {
        title: 'İK Analitiği',
        data: dashboardData.hrData
      }
    ],
    generatedAt: new Date().toISOString()
  };
}

/**
 * Performance monitoring utilities
 */
export const performanceMonitor = {
  startTimer: (label: string) => {
    if (typeof performance !== 'undefined') {
      performance.mark(`${label}-start`);
    }
  },
  
  endTimer: (label: string) => {
    if (typeof performance !== 'undefined') {
      performance.mark(`${label}-end`);
      performance.measure(label, `${label}-start`, `${label}-end`);
      
      const measure = performance.getEntriesByName(label)[0];
      if (measure && process.env.NODE_ENV === 'development') {
        console.log(`⏱️ ${label}: ${measure.duration.toFixed(2)}ms`);
      }
    }
  }
};