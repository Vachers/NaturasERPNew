"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { 
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  LineChart,
  Download,
  Upload,
  Calendar,
  Filter,
  Search,
  RefreshCw,
  FileText,
  Eye,
  Share2,
  Printer,
  Mail,
  Settings,
  ArrowUp,
  ArrowDown,
  Minus,
  Target,
  CreditCard,
  Wallet,
  Banknote,
  Receipt,
  Calculator,
  Building,
  Users,
  ShoppingCart,
  Package,
  Truck,
  Factory,
  Zap,
  AlertTriangle,
  CheckCircle,
  Info
} from "lucide-react"

interface FinancialMetric {
  id: string
  name: string
  value: number
  previousValue: number
  change: number
  changePercent: number
  trend: "up" | "down" | "neutral"
  category: "revenue" | "expenses" | "profit" | "cash_flow" | "assets" | "liabilities"
  unit: "currency" | "percentage" | "count"
  description: string
  target?: number
  status: "good" | "warning" | "critical"
}

interface FinancialReport {
  id: string
  name: string
  description: string
  category: "balance_sheet" | "income_statement" | "cash_flow" | "ratios" | "budget" | "forecast"
  period: string
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
  lastGenerated: string
  status: "ready" | "generating" | "error"
  size: string
  format: "pdf" | "excel" | "csv"
}

const mockFinancialMetrics: FinancialMetric[] = [
  {
    id: "REV-001",
    name: "Toplam Gelir",
    value: 2850000,
    previousValue: 2650000,
    change: 200000,
    changePercent: 7.5,
    trend: "up",
    category: "revenue",
    unit: "currency",
    description: "Aylık toplam gelir",
    target: 3000000,
    status: "good"
  },
  {
    id: "EXP-001",
    name: "İşletme Giderleri",
    value: 1850000,
    previousValue: 1750000,
    change: 100000,
    changePercent: 5.7,
    trend: "up",
    category: "expenses",
    unit: "currency",
    description: "Aylık toplam giderler",
    target: 1800000,
    status: "warning"
  },
  {
    id: "PRF-001",
    name: "Net Kâr",
    value: 1000000,
    previousValue: 900000,
    change: 100000,
    changePercent: 11.1,
    trend: "up",
    category: "profit",
    unit: "currency",
    description: "Aylık net kâr",
    target: 1200000,
    status: "good"
  },
  {
    id: "CSH-001",
    name: "Nakit Akışı",
    value: 750000,
    previousValue: 800000,
    change: -50000,
    changePercent: -6.25,
    trend: "down",
    category: "cash_flow",
    unit: "currency",
    description: "Aylık nakit akışı",
    target: 800000,
    status: "warning"
  },
  {
    id: "AST-001",
    name: "Toplam Aktifler",
    value: 15500000,
    previousValue: 15200000,
    change: 300000,
    changePercent: 2.0,
    trend: "up",
    category: "assets",
    unit: "currency",
    description: "Toplam varlık değeri",
    status: "good"
  },
  {
    id: "LIB-001",
    name: "Toplam Pasifler",
    value: 8200000,
    previousValue: 8500000,
    change: -300000,
    changePercent: -3.5,
    trend: "down",
    category: "liabilities",
    unit: "currency",
    description: "Toplam borç miktarı",
    status: "good"
  },
  {
    id: "RTN-001",
    name: "Yatırım Getirisi (ROI)",
    value: 18.5,
    previousValue: 16.2,
    change: 2.3,
    changePercent: 14.2,
    trend: "up",
    category: "profit",
    unit: "percentage",
    description: "Yıllık yatırım getirisi",
    target: 20,
    status: "good"
  },
  {
    id: "LIQ-001",
    name: "Likidite Oranı",
    value: 2.4,
    previousValue: 2.2,
    change: 0.2,
    changePercent: 9.1,
    trend: "up",
    category: "cash_flow",
    unit: "percentage",
    description: "Cari oran",
    target: 2.0,
    status: "good"
  }
]

const mockFinancialReports: FinancialReport[] = [
  {
    id: "RPT-001",
    name: "Bilanço Raporu",
    description: "Detaylı bilanço ve mali durum raporu",
    category: "balance_sheet",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-31T23:59:00Z",
    status: "ready",
    size: "2.1 MB",
    format: "pdf"
  },
  {
    id: "RPT-002",
    name: "Gelir Tablosu",
    description: "Aylık gelir ve gider analizi",
    category: "income_statement",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-31T23:59:00Z",
    status: "ready",
    size: "1.8 MB",
    format: "excel"
  },
  {
    id: "RPT-003",
    name: "Nakit Akış Raporu",
    description: "Haftalık nakit akış analizi",
    category: "cash_flow",
    period: "22-28 Ocak 2024",
    frequency: "weekly",
    lastGenerated: "2024-01-28T18:00:00Z",
    status: "ready",
    size: "876 KB",
    format: "pdf"
  },
  {
    id: "RPT-004",
    name: "Mali Oranlar Analizi",
    description: "Likidite, karlılık ve verimlilik oranları",
    category: "ratios",
    period: "Q4 2023",
    frequency: "quarterly",
    lastGenerated: "2024-01-15T16:30:00Z",
    status: "ready",
    size: "1.2 MB",
    format: "excel"
  },
  {
    id: "RPT-005",
    name: "Bütçe Karşılaştırması",
    description: "Bütçe vs gerçekleşen performans analizi",
    category: "budget",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-30T14:20:00Z",
    status: "ready",
    size: "3.4 MB",
    format: "pdf"
  },
  {
    id: "RPT-006",
    name: "Finansal Tahminler",
    description: "Çeyreklik finansal projeksiyonlar",
    category: "forecast",
    period: "Q1 2024",
    frequency: "quarterly",
    lastGenerated: "2024-01-25T10:15:00Z",
    status: "generating",
    size: "-",
    format: "excel"
  }
]

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "revenue": return <TrendingUp className="h-4 w-4 text-green-600" />
    case "expenses": return <TrendingDown className="h-4 w-4 text-red-600" />
    case "profit": return <DollarSign className="h-4 w-4 text-blue-600" />
    case "cash_flow": return <Wallet className="h-4 w-4 text-purple-600" />
    case "assets": return <Building className="h-4 w-4 text-orange-600" />
    case "liabilities": return <CreditCard className="h-4 w-4 text-gray-600" />
    default: return <Calculator className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "good":
      return <Badge variant="default" className="bg-green-100 text-green-800">İyi</Badge>
    case "warning":
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Uyarı</Badge>
    case "critical":
      return <Badge variant="destructive">Kritik</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY'
  }).format(amount)
}

const formatPercentage = (value: number) => {
  return `${value.toFixed(1)}%`
}

export default function FinancialReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("monthly")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [dateRange, setDateRange] = useState<string>("2024-01-01")
  const [activeTab, setActiveTab] = useState<"overview" | "reports" | "analytics" | "custom">("overview")
  const [selectedReport, setSelectedReport] = useState<FinancialReport | null>(null)
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)

  const filteredMetrics = mockFinancialMetrics.filter(metric => {
    const matchesSearch = metric.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         metric.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || metric.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const filteredReports = mockFinancialReports.filter(report => {
    return report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           report.description.toLowerCase().includes(searchQuery.toLowerCase())
  })

  const handleReportView = (report: FinancialReport) => {
    setSelectedReport(report)
    setIsReportDialogOpen(true)
  }

  const handleGenerateReport = () => {
    // Generate custom report logic
    console.log("Generating custom report...")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finansal Raporlar</h1>
          <p className="text-gray-600 mt-1">
            Mali durum, gelir-gider analizi ve finansal performans raporları
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Toplu İndir
          </Button>
          <Button>
            <FileText className="h-4 w-4 mr-2" />
            Özel Rapor
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "overview" | "reports" | "analytics" | "custom")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="reports">Hazır Raporlar</TabsTrigger>
          <TabsTrigger value="analytics">Analitik</TabsTrigger>
          <TabsTrigger value="custom">Özel Raporlar</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredMetrics.slice(0, 8).map((metric) => (
              <Card key={metric.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(metric.category)}
                      {getStatusBadge(metric.status)}
                    </div>
                    <div className={`flex items-center gap-1 text-sm ${
                      metric.trend === 'up' ? 'text-green-600' : 
                      metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {metric.trend === 'up' ? <ArrowUp className="h-3 w-3" /> :
                       metric.trend === 'down' ? <ArrowDown className="h-3 w-3" /> :
                       <Minus className="h-3 w-3" />}
                      {formatPercentage(Math.abs(metric.changePercent))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-medium text-gray-900">{metric.name}</h3>
                    <div className="flex items-baseline gap-2">
                      <p className="text-2xl font-bold text-gray-900">
                        {metric.unit === 'currency' ? formatCurrency(metric.value) :
                         metric.unit === 'percentage' ? formatPercentage(metric.value) :
                         metric.value.toLocaleString('tr-TR')}
                      </p>
                      {metric.target && (
                        <p className="text-sm text-gray-500">
                          / {metric.unit === 'currency' ? formatCurrency(metric.target) :
                             metric.unit === 'percentage' ? formatPercentage(metric.target) :
                             metric.target.toLocaleString('tr-TR')}
                        </p>
                      )}
                    </div>
                    
                    <p className="text-xs text-gray-600">{metric.description}</p>
                    
                    {metric.target && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            metric.status === 'good' ? 'bg-green-500' :
                            metric.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Financial Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Gelir-Gider Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-900">Toplam Gelir</p>
                        <p className="text-sm text-green-700">Bu ay</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(2850000)}</p>
                      <p className="text-sm text-green-700">↑ %7.5</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <TrendingDown className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium text-red-900">Toplam Gider</p>
                        <p className="text-sm text-red-700">Bu ay</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-red-900">{formatCurrency(1850000)}</p>
                      <p className="text-sm text-red-700">↑ %5.7</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">Net Kâr</p>
                        <p className="text-sm text-blue-700">Bu ay</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-900">{formatCurrency(1000000)}</p>
                      <p className="text-sm text-blue-700">↑ %11.1</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Mali Durum Özeti
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Toplam Aktifler</span>
                    <span className="font-medium">{formatCurrency(15500000)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Toplam Pasifler</span>
                    <span className="font-medium">{formatCurrency(8200000)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-2">
                    <span className="text-sm font-medium text-gray-900">Öz Kaynak</span>
                    <span className="font-bold text-blue-600">{formatCurrency(7300000)}</span>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Likidite Oranı</span>
                      <span className="font-medium text-green-600">2.4</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Borç/Özkaynak</span>
                      <span className="font-medium text-orange-600">1.12</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">ROI</span>
                      <span className="font-medium text-blue-600">%18.5</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Performance Indicators */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Performans Göstergeleri
              </CardTitle>
              <CardDescription>
                Bu ayki hedeflere göre performans durumu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockFinancialMetrics.filter(m => m.target).map((metric) => {
                  const achievement = (metric.value / metric.target!) * 100
                  return (
                    <div key={metric.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(metric.category)}
                          <span className="font-medium">{metric.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm text-gray-600">
                            {metric.unit === 'currency' ? formatCurrency(metric.value) :
                             metric.unit === 'percentage' ? formatPercentage(metric.value) :
                             metric.value.toLocaleString('tr-TR')}
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            / {metric.unit === 'currency' ? formatCurrency(metric.target!) :
                               metric.unit === 'percentage' ? formatPercentage(metric.target!) :
                               metric.target!.toLocaleString('tr-TR')}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all ${
                              achievement >= 90 ? 'bg-green-500' :
                              achievement >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(achievement, 100)}%` }}
                          ></div>
                        </div>
                        <span className={`text-sm font-medium ${
                          achievement >= 90 ? 'text-green-600' :
                          achievement >= 70 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          %{achievement.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reports" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Rapor ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Dönem" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Günlük</SelectItem>
                    <SelectItem value="weekly">Haftalık</SelectItem>
                    <SelectItem value="monthly">Aylık</SelectItem>
                    <SelectItem value="quarterly">Çeyreklik</SelectItem>
                    <SelectItem value="yearly">Yıllık</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  type="date"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-64"
                />

                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrele
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Available Reports */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{report.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {report.description}
                      </CardDescription>
                    </div>
                    <Badge variant={
                      report.status === 'ready' ? 'default' :
                      report.status === 'generating' ? 'secondary' : 'destructive'
                    } className="text-xs">
                      {report.status === 'ready' ? 'Hazır' :
                       report.status === 'generating' ? 'Oluşturuluyor' : 'Hata'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Dönem:</span>
                        <p className="font-medium">{report.period}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Sıklık:</span>
                        <p className="font-medium capitalize">{report.frequency}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Boyut:</span>
                        <p className="font-medium">{report.size}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Format:</span>
                        <p className="font-medium uppercase">{report.format}</p>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      Son güncelleme: {new Date(report.lastGenerated).toLocaleDateString('tr-TR')}
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleReportView(report)}
                        disabled={report.status !== 'ready'}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Görüntüle
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        disabled={report.status !== 'ready'}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        İndir
                      </Button>
                      <Button size="sm" variant="outline">
                        <Share2 className="h-4 w-4 mr-1" />
                        Paylaş
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Finansal Analitik Dashboard</CardTitle>
              <CardDescription>
                Gelişmiş finansal analiz ve görselleştirme araçları
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <LineChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Analitik Dashboard</p>
                <p className="text-gray-600 mb-4">
                  İnteraktif grafikler ve detaylı finansal analizler burada yer alacak
                </p>
                <Button>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analitik Sayfasına Git
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="custom" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Özel Rapor Oluştur</CardTitle>
              <CardDescription>
                İhtiyacınıza özel finansal raporlar oluşturun
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Rapor Adı</Label>
                    <Input placeholder="Rapor adını girin" />
                  </div>
                  <div>
                    <Label>Rapor Türü</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Rapor türü seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="balance_sheet">Bilanço</SelectItem>
                        <SelectItem value="income_statement">Gelir Tablosu</SelectItem>
                        <SelectItem value="cash_flow">Nakit Akış</SelectItem>
                        <SelectItem value="ratios">Mali Oranlar</SelectItem>
                        <SelectItem value="custom">Özel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Dönem</Label>
                    <Input
                      type="date"
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label>Format</Label>
                    <Select defaultValue="pdf">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="excel">Excel</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Sıklık</Label>
                    <Select defaultValue="once">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="once">Tek seferlik</SelectItem>
                        <SelectItem value="daily">Günlük</SelectItem>
                        <SelectItem value="weekly">Haftalık</SelectItem>
                        <SelectItem value="monthly">Aylık</SelectItem>
                        <SelectItem value="quarterly">Çeyreklik</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2 pt-4">
                    <Button onClick={handleGenerateReport}>
                      <FileText className="h-4 w-4 mr-2" />
                      Raporu Oluştur
                    </Button>
                    <Button variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Gelişmiş Ayarlar
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Detail Dialog */}
      <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {selectedReport?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedReport?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedReport && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <p className="text-sm capitalize">{selectedReport.category.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Dönem</Label>
                    <p className="text-sm">{selectedReport.period}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Sıklık</Label>
                    <p className="text-sm capitalize">{selectedReport.frequency}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">
                      <Badge variant={selectedReport.status === 'ready' ? 'default' : 'secondary'}>
                        {selectedReport.status === 'ready' ? 'Hazır' : 'Oluşturuluyor'}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Boyut</Label>
                    <p className="text-sm">{selectedReport.size}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Format</Label>
                    <p className="text-sm uppercase">{selectedReport.format}</p>
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-6 bg-gray-50">
                <p className="text-center text-gray-500 py-8">
                  Rapor önizlemesi burada gösterilecek
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReportDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Printer className="h-4 w-4 mr-2" />
              Yazdır
            </Button>
            <Button variant="outline">
              <Mail className="h-4 w-4 mr-2" />
              E-posta Gönder
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              İndir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}