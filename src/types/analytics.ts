// Analytics Data Types for Pareto ERP
export interface DateRange {
  from: Date;
  to: Date;
}

export interface FilterOptions {
  dateRange: DateRange;
  department?: string;
  category?: string;
  region?: string;
}

// KPI Metrics
export interface KPIMetric {
  id: string;
  title: string;
  value: number | string;
  previousValue?: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  format: 'currency' | 'percentage' | 'number';
  icon: string;
  color: string;
  description?: string;
}

// Financial Analytics
export interface FinancialData {
  period: string;
  revenue: number;
  expenses: number;
  netProfit: number;
  grossProfit: number;
  operatingExpenses: number;
  costOfGoods: number;
  date: string;
}

export interface CashFlowData {
  period: string;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  netCashFlow: number;
  date: string;
}

export interface ProfitMarginData {
  period: string;
  grossMargin: number;
  operatingMargin: number;
  netMargin: number;
  date: string;
}

// Sales Analytics
export interface SalesData {
  period: string;
  totalSales: number;
  units: number;
  averageOrderValue: number;
  conversion: number;
  date: string;
}

export interface ProductPerformance {
  id: string;
  name: string;
  category: string;
  totalRevenue: number;
  unitsSold: number;
  averagePrice: number;
  margin: number;
  growth: number;
  stock: number;
  image?: string;
}

export interface CustomerSegment {
  segment: string;
  customers: number;
  revenue: number;
  averageOrderValue: number;
  percentage: number;
}

export interface RegionalSalesData {
  region: string;
  sales: number;
  customers: number;
  growth: number;
  coordinates: [number, number];
}

// Operational Analytics
export interface OperationalMetrics {
  inventoryTurnover: number;
  productionEfficiency: number;
  deliveryPerformance: number;
  qualityScore: number;
  capacityUtilization: number;
  onTimeDelivery: number;
}

export interface InventoryData {
  category: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  turnoverRate: number;
  value: number;
}

export interface ProductionData {
  date: string;
  planned: number;
  actual: number;
  efficiency: number;
  defects: number;
  downtime: number;
}

export interface DeliveryMetrics {
  date: string;
  onTime: number;
  late: number;
  averageDeliveryTime: number;
  customerSatisfaction: number;
}

// Customer Analytics
export interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  activeCustomers: number;
  churnRate: number;
  lifetimeValue: number;
  acquisitionCost: number;
  retentionRate: number;
  satisfactionScore: number;
}

export interface CustomerLifetimeValue {
  segment: string;
  averageLTV: number;
  customers: number;
  revenue: number;
}

export interface ChurnAnalysis {
  period: string;
  newCustomers: number;
  churnedCustomers: number;
  netGrowth: number;
  churnRate: number;
  retentionRate: number;
  date: string;
}

export interface CustomerSatisfactionData {
  period: string;
  nps: number;
  csat: number;
  ces: number;
  responses: number;
  date: string;
}

// HR Analytics
export interface HRMetrics {
  totalEmployees: number;
  newHires: number;
  turnoverRate: number;
  averageSalary: number;
  trainingHours: number;
  performanceScore: number;
  satisfactionScore: number;
  absenteeism: number;
}

export interface EmployeePerformance {
  id: string;
  name: string;
  department: string;
  position: string;
  performanceScore: number;
  goals: number;
  completedGoals: number;
  lastReview: string;
}

export interface DepartmentMetrics {
  department: string;
  employees: number;
  averagePerformance: number;
  turnoverRate: number;
  averageSalary: number;
  trainingCompleted: number;
  budget: number;
  budgetUtilization: number;
}

export interface TrainingData {
  course: string;
  department: string;
  enrolled: number;
  completed: number;
  completionRate: number;
  averageScore: number;
  cost: number;
}

export interface SalaryAnalysis {
  department: string;
  position: string;
  averageSalary: number;
  minSalary: number;
  maxSalary: number;
  employees: number;
  marketComparison: number;
}

// Chart Data Types
export interface ChartData {
  [key: string]: any;
}

export interface TimeSeriesData {
  date: string;
  value: number;
  category?: string;
}

export interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

export interface BarChartData {
  name: string;
  value: number;
  target?: number;
  color?: string;
}

export interface HeatmapData {
  x: string;
  y: string;
  value: number;
}

export interface GaugeData {
  value: number;
  min: number;
  max: number;
  target?: number;
  color?: string;
}

// Export functionality
export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv';
  dateRange: DateRange;
  sections: string[];
  includeCharts: boolean;
}

// Dashboard Configuration
export interface DashboardSection {
  id: string;
  title: string;
  enabled: boolean;
  order: number;
  component: string;
}

export interface AnalyticsConfig {
  refreshInterval: number;
  defaultDateRange: string;
  sections: DashboardSection[];
  filters: string[];
}

// Combined Analytics Dashboard Data
export interface AnalyticsDashboard {
  kpis: KPIMetric[];
  financials: {
    data: FinancialData[];
    cashFlow: CashFlowData[];
    margins: ProfitMarginData[];
  };
  sales: {
    performance: SalesData[];
    products: ProductPerformance[];
    segments: CustomerSegment[];
    regions: RegionalSalesData[];
  };
  operations: {
    metrics: OperationalMetrics;
    inventory: InventoryData[];
    production: ProductionData[];
    delivery: DeliveryMetrics[];
  };
  customers: {
    metrics: CustomerMetrics;
    ltv: CustomerLifetimeValue[];
    churn: ChurnAnalysis[];
    satisfaction: CustomerSatisfactionData[];
  };
  hr: {
    metrics: HRMetrics;
    performance: EmployeePerformance[];
    departments: DepartmentMetrics[];
    training: TrainingData[];
    salary: SalaryAnalysis[];
  };
  lastUpdated: string;
  filters: FilterOptions;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface AnalyticsApiResponse extends ApiResponse<AnalyticsDashboard> {
  cacheTime?: number;
  nextUpdate?: string;
}