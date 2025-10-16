import { 
  KPIMetric, 
  FinancialData, 
  CashFlowData, 
  ProfitMarginData,
  SalesData,
  ProductPerformance,
  CustomerSegment,
  RegionalSalesData,
  OperationalMetrics,
  InventoryData,
  ProductionData,
  DeliveryMetrics,
  CustomerMetrics,
  CustomerLifetimeValue,
  ChurnAnalysis,
  CustomerSatisfactionData,
  HRMetrics,
  EmployeePerformance,
  DepartmentMetrics,
  TrainingData,
  SalaryAnalysis,
  AnalyticsDashboard,
  FilterOptions
} from '@/types/analytics';
import { subMonths, format, startOfMonth } from 'date-fns';

// Turkish Cities for Regional Data
const turkishCities = [
  { name: 'İstanbul', coordinates: [41.0082, 28.9784] },
  { name: 'Ankara', coordinates: [39.9334, 32.8597] },
  { name: 'İzmir', coordinates: [38.4192, 27.1287] },
  { name: 'Bursa', coordinates: [40.1826, 29.0665] },
  { name: 'Antalya', coordinates: [36.8841, 30.7056] },
  { name: 'Adana', coordinates: [37.0000, 35.3213] },
  { name: 'Konya', coordinates: [37.8667, 32.4833] },
  { name: 'Gaziantep', coordinates: [37.0662, 37.3781] },
  { name: 'Kayseri', coordinates: [38.7312, 35.4787] },
  { name: 'Trabzon', coordinates: [41.0015, 39.7178] }
];

// Product Categories
const productCategories = [
  'Kimyasal Ürünler',
  'İnşaat Malzemeleri', 
  'Endüstriyel Makineler',
  'Plastik Hammadde',
  'Metal İşleme',
  'Gıda Katkıları',
  'Tekstil Kimyasalları',
  'Temizlik Ürünleri'
];

// Turkish Product Names
const turkishProducts = [
  'Premium Polietilen Granül',
  'Endüstriyel Çimento Katkısı',
  'Yüksek Kalite PVC Reçine',
  'Organik Gıda Boyası',
  'Çevre Dostu Deterjan',
  'İnşaat Kimyasalları Seti',
  'Tekstil Renklendirici',
  'Metal Koruma Spreyi',
  'Plastik Kırma Makinesi',
  'Kimyasal Analiz Cihazı',
  'Endüstriyel Fırın',
  'Su Arıtma Sistemi'
];

// Department Names
const departments = [
  'Satış', 'Üretim', 'Pazarlama', 'İnsan Kaynakları', 
  'Finans', 'Lojistik', 'Ar-Ge', 'Kalite Kontrol'
];

// Generate date range for historical data
function generateDateRange(months: number = 12): string[] {
  const dates: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    dates.push(format(startOfMonth(date), 'yyyy-MM-dd'));
  }
  return dates;
}

// Generate random number within range
function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate random float within range
function randomFloat(min: number, max: number, decimals: number = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

// Generate KPI Metrics
export function generateKPIMetrics(): KPIMetric[] {
  return [
    {
      id: 'total-revenue',
      title: 'Toplam Gelir',
      value: '₺2.4M',
      previousValue: 2200000,
      change: 8.5,
      changeType: 'increase',
      format: 'currency',
      icon: 'TrendingUp',
      color: 'emerald',
      description: 'Bu ayki toplam gelir'
    },
    {
      id: 'total-expenses',
      title: 'Toplam Gider',
      value: '₺1.8M',
      previousValue: 1900000,
      change: -5.3,
      changeType: 'decrease',
      format: 'currency',
      icon: 'TrendingDown',
      color: 'red',
      description: 'Bu ayki toplam giderler'
    },
    {
      id: 'net-profit',
      title: 'Net Kar',
      value: '₺600K',
      previousValue: 300000,
      change: 100.0,
      changeType: 'increase',
      format: 'currency',
      icon: 'DollarSign',
      color: 'green',
      description: 'Bu ayki net kar'
    },
    {
      id: 'roi',
      title: 'Yatırım Getirisi',
      value: '25.0%',
      previousValue: 22.5,
      change: 2.5,
      changeType: 'increase',
      format: 'percentage',
      icon: 'Percent',
      color: 'blue',
      description: 'Yatırım getiri oranı'
    },
    {
      id: 'growth-rate',
      title: 'Büyüme Oranı',
      value: '12.3%',
      previousValue: 10.1,
      change: 2.2,
      changeType: 'increase',
      format: 'percentage',
      icon: 'BarChart3',
      color: 'purple',
      description: 'Yıllık büyüme oranı'
    },
    {
      id: 'active-customers',
      title: 'Aktif Müşteri',
      value: 1847,
      previousValue: 1756,
      change: 5.2,
      changeType: 'increase',
      format: 'number',
      icon: 'Users',
      color: 'indigo',
      description: 'Bu ay aktif müşteri sayısı'
    }
  ];
}

// Generate Financial Data
export function generateFinancialData(): FinancialData[] {
  const dates = generateDateRange(12);
  return dates.map((date, index) => {
    const baseRevenue = 2000000 + (index * 50000) + randomInRange(-100000, 200000);
    const costOfGoods = baseRevenue * 0.6;
    const operatingExpenses = baseRevenue * 0.25;
    const grossProfit = baseRevenue - costOfGoods;
    const netProfit = grossProfit - operatingExpenses;
    const expenses = costOfGoods + operatingExpenses;

    return {
      period: format(new Date(date), 'MMM yyyy'),
      revenue: baseRevenue,
      expenses,
      netProfit,
      grossProfit,
      operatingExpenses,
      costOfGoods,
      date
    };
  });
}

// Generate Cash Flow Data
export function generateCashFlowData(): CashFlowData[] {
  const dates = generateDateRange(12);
  return dates.map(date => ({
    period: format(new Date(date), 'MMM yyyy'),
    operatingCashFlow: randomInRange(300000, 800000),
    investingCashFlow: randomInRange(-200000, -50000),
    financingCashFlow: randomInRange(-100000, 100000),
    netCashFlow: randomInRange(150000, 650000),
    date
  }));
}

// Generate Profit Margin Data
export function generateProfitMarginData(): ProfitMarginData[] {
  const dates = generateDateRange(12);
  return dates.map(date => ({
    period: format(new Date(date), 'MMM yyyy'),
    grossMargin: randomFloat(35, 45),
    operatingMargin: randomFloat(15, 25),
    netMargin: randomFloat(10, 20),
    date
  }));
}

// Generate Sales Data
export function generateSalesData(): SalesData[] {
  const dates = generateDateRange(12);
  return dates.map(date => ({
    period: format(new Date(date), 'MMM yyyy'),
    totalSales: randomInRange(1800000, 2500000),
    units: randomInRange(1200, 1800),
    averageOrderValue: randomFloat(1200, 1800),
    conversion: randomFloat(2.5, 4.5),
    date
  }));
}

// Generate Product Performance Data
export function generateProductPerformance(): ProductPerformance[] {
  return turkishProducts.map((product, index) => ({
    id: `product-${index + 1}`,
    name: product,
    category: productCategories[index % productCategories.length],
    totalRevenue: randomInRange(150000, 500000),
    unitsSold: randomInRange(50, 300),
    averagePrice: randomFloat(800, 3000),
    margin: randomFloat(15, 35),
    growth: randomFloat(-10, 25),
    stock: randomInRange(10, 200)
  }));
}

// Generate Customer Segments
export function generateCustomerSegments(): CustomerSegment[] {
  return [
    {
      segment: 'Büyük Şirketler',
      customers: 89,
      revenue: 1200000,
      averageOrderValue: 13483,
      percentage: 45
    },
    {
      segment: 'Orta Ölçekli',
      customers: 234,
      revenue: 800000,
      averageOrderValue: 3419,
      percentage: 30
    },
    {
      segment: 'Küçük İşletmeler',
      customers: 567,
      revenue: 400000,
      averageOrderValue: 706,
      percentage: 15
    },
    {
      segment: 'Bireysel',
      customers: 957,
      revenue: 200000,
      averageOrderValue: 209,
      percentage: 10
    }
  ];
}

// Generate Regional Sales Data
export function generateRegionalSalesData(): RegionalSalesData[] {
  return turkishCities.map(city => ({
    region: city.name,
    sales: randomInRange(150000, 800000),
    customers: randomInRange(50, 300),
    growth: randomFloat(-5, 20),
    coordinates: city.coordinates as [number, number]
  }));
}

// Generate Operational Metrics
export function generateOperationalMetrics(): OperationalMetrics {
  return {
    inventoryTurnover: randomFloat(4.2, 6.8),
    productionEfficiency: randomFloat(85, 95),
    deliveryPerformance: randomFloat(92, 98),
    qualityScore: randomFloat(94, 99),
    capacityUtilization: randomFloat(78, 88),
    onTimeDelivery: randomFloat(89, 96)
  };
}

// Generate Inventory Data
export function generateInventoryData(): InventoryData[] {
  return productCategories.map(category => ({
    category,
    currentStock: randomInRange(500, 2000),
    minimumStock: randomInRange(100, 300),
    maximumStock: randomInRange(2500, 4000),
    turnoverRate: randomFloat(3.5, 8.2),
    value: randomInRange(200000, 800000)
  }));
}

// Generate Production Data
export function generateProductionData(): ProductionData[] {
  const dates = generateDateRange(12);
  return dates.map(date => ({
    date,
    planned: randomInRange(800, 1200),
    actual: randomInRange(750, 1150),
    efficiency: randomFloat(85, 98),
    defects: randomInRange(5, 25),
    downtime: randomFloat(2, 8)
  }));
}

// Generate Delivery Metrics
export function generateDeliveryMetrics(): DeliveryMetrics[] {
  const dates = generateDateRange(12);
  return dates.map(date => ({
    date,
    onTime: randomInRange(450, 550),
    late: randomInRange(20, 80),
    averageDeliveryTime: randomFloat(2.5, 4.2),
    customerSatisfaction: randomFloat(4.2, 4.8)
  }));
}

// Generate Customer Metrics
export function generateCustomerMetrics(): CustomerMetrics {
  return {
    totalCustomers: randomInRange(1800, 2000),
    newCustomers: randomInRange(150, 200),
    activeCustomers: randomInRange(1400, 1600),
    churnRate: randomFloat(3.5, 6.2),
    lifetimeValue: randomFloat(15000, 25000),
    acquisitionCost: randomFloat(800, 1500),
    retentionRate: randomFloat(92, 97),
    satisfactionScore: randomFloat(4.1, 4.7)
  };
}

// Generate Customer Lifetime Value Data
export function generateCustomerLifetimeValue(): CustomerLifetimeValue[] {
  return [
    { segment: 'Premium', averageLTV: 45000, customers: 234, revenue: 10530000 },
    { segment: 'Standard', averageLTV: 18000, customers: 567, revenue: 10206000 },
    { segment: 'Basic', averageLTV: 8000, customers: 891, revenue: 7128000 },
    { segment: 'Trial', averageLTV: 2500, customers: 445, revenue: 1112500 }
  ];
}

// Generate Churn Analysis Data
export function generateChurnAnalysis(): ChurnAnalysis[] {
  const dates = generateDateRange(12);
  return dates.map(date => {
    const newCustomers = randomInRange(80, 120);
    const churnedCustomers = randomInRange(25, 60);
    const netGrowth = newCustomers - churnedCustomers;
    const churnRate = randomFloat(3, 7);
    const retentionRate = 100 - churnRate;

    return {
      period: format(new Date(date), 'MMM yyyy'),
      newCustomers,
      churnedCustomers,
      netGrowth,
      churnRate,
      retentionRate,
      date
    };
  });
}

// Generate Customer Satisfaction Data
export function generateCustomerSatisfactionData(): CustomerSatisfactionData[] {
  const dates = generateDateRange(12);
  return dates.map(date => ({
    period: format(new Date(date), 'MMM yyyy'),
    nps: randomInRange(35, 65),
    csat: randomFloat(4.0, 4.8),
    ces: randomFloat(2.0, 3.5),
    responses: randomInRange(180, 250),
    date
  }));
}

// Generate HR Metrics
export function generateHRMetrics(): HRMetrics {
  return {
    totalEmployees: randomInRange(180, 220),
    newHires: randomInRange(8, 15),
    turnoverRate: randomFloat(5, 12),
    averageSalary: randomInRange(12000, 18000),
    trainingHours: randomInRange(35, 50),
    performanceScore: randomFloat(3.8, 4.5),
    satisfactionScore: randomFloat(4.0, 4.6),
    absenteeism: randomFloat(2.5, 4.8)
  };
}

// Generate Employee Performance Data
export function generateEmployeePerformance(): EmployeePerformance[] {
  const names = [
    'Ahmet Yılmaz', 'Ayşe Kaya', 'Mehmet Demir', 'Fatma Şahin', 'Ali Çelik',
    'Zeynep Yıldız', 'Mustafa Öz', 'Elif Arslan', 'Hakan Doğan', 'Seda Aydın'
  ];

  const positions = [
    'Satış Müdürü', 'Üretim Uzmanı', 'Pazarlama Uzmanı', 'İK Uzmanı',
    'Muhasebe Uzmanı', 'Lojistik Uzmanı', 'Ar-Ge Uzmanı', 'Kalite Kontrol'
  ];

  return names.map((name, index) => ({
    id: `emp-${index + 1}`,
    name,
    department: departments[index % departments.length],
    position: positions[index % positions.length],
    performanceScore: randomFloat(3.2, 4.8),
    goals: randomInRange(8, 12),
    completedGoals: randomInRange(6, 11),
    lastReview: format(subMonths(new Date(), randomInRange(1, 6)), 'yyyy-MM-dd')
  }));
}

// Generate Department Metrics
export function generateDepartmentMetrics(): DepartmentMetrics[] {
  return departments.map(dept => ({
    department: dept,
    employees: randomInRange(15, 35),
    averagePerformance: randomFloat(3.8, 4.6),
    turnoverRate: randomFloat(4, 15),
    averageSalary: randomInRange(11000, 19000),
    trainingCompleted: randomInRange(85, 98),
    budget: randomInRange(500000, 1200000),
    budgetUtilization: randomFloat(78, 95)
  }));
}

// Generate Training Data
export function generateTrainingData(): TrainingData[] {
  const courses = [
    'Güvenlik Eğitimi', 'Teknik Beceri Geliştirme', 'Liderlik Eğitimi',
    'Dijital Dönüşüm', 'Müşteri Hizmetleri', 'Proje Yönetimi',
    'Satış Teknikleri', 'Kalite Yönetimi'
  ];

  return courses.map(course => ({
    course,
    department: departments[Math.floor(Math.random() * departments.length)],
    enrolled: randomInRange(15, 45),
    completed: randomInRange(12, 42),
    completionRate: randomFloat(75, 95),
    averageScore: randomFloat(3.5, 4.8),
    cost: randomInRange(5000, 25000)
  }));
}

// Generate Salary Analysis Data
export function generateSalaryAnalysis(): SalaryAnalysis[] {
  const positions = [
    { dept: 'Satış', pos: 'Satış Temsilcisi' },
    { dept: 'Satış', pos: 'Satış Müdürü' },
    { dept: 'Üretim', pos: 'Üretim Operatörü' },
    { dept: 'Üretim', pos: 'Vardiya Amiri' },
    { dept: 'İnsan Kaynakları', pos: 'İK Uzmanı' },
    { dept: 'Finans', pos: 'Muhasebe Uzmanı' },
    { dept: 'Ar-Ge', pos: 'Ar-Ge Uzmanı' },
    { dept: 'Lojistik', pos: 'Lojistik Uzmanı' }
  ];

  return positions.map(({ dept, pos }) => {
    const avgSalary = randomInRange(12000, 25000);
    return {
      department: dept,
      position: pos,
      averageSalary: avgSalary,
      minSalary: Math.floor(avgSalary * 0.8),
      maxSalary: Math.floor(avgSalary * 1.3),
      employees: randomInRange(8, 25),
      marketComparison: randomFloat(-8, 12)
    };
  });
}

// Generate Complete Analytics Dashboard
export function generateAnalyticsDashboard(filters?: FilterOptions): AnalyticsDashboard {
  return {
    kpis: generateKPIMetrics(),
    financials: {
      data: generateFinancialData(),
      cashFlow: generateCashFlowData(),
      margins: generateProfitMarginData()
    },
    sales: {
      performance: generateSalesData(),
      products: generateProductPerformance(),
      segments: generateCustomerSegments(),
      regions: generateRegionalSalesData()
    },
    operations: {
      metrics: generateOperationalMetrics(),
      inventory: generateInventoryData(),
      production: generateProductionData(),
      delivery: generateDeliveryMetrics()
    },
    customers: {
      metrics: generateCustomerMetrics(),
      ltv: generateCustomerLifetimeValue(),
      churn: generateChurnAnalysis(),
      satisfaction: generateCustomerSatisfactionData()
    },
    hr: {
      metrics: generateHRMetrics(),
      performance: generateEmployeePerformance(),
      departments: generateDepartmentMetrics(),
      training: generateTrainingData(),
      salary: generateSalaryAnalysis()
    },
    lastUpdated: new Date().toISOString(),
    filters: filters || {
      dateRange: {
        from: subMonths(new Date(), 12),
        to: new Date()
      }
    }
  };
}