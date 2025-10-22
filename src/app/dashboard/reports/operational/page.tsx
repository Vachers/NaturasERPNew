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
import { 
  TrendingUp,
  TrendingDown,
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
  Package,
  Truck,
  Factory,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Zap,
  ShoppingCart,
  Boxes,
  MapPin,
  Calendar as CalendarIcon,
  Activity,
  Gauge,
  Timer,
  Wrench,
  Building,
  Clipboard,
  Monitor,
  HardDrive,
  Cpu,
  Wifi,
  Battery,
  ThermometerSun
} from "lucide-react"

interface OperationalMetric {
  id: string
  name: string
  value: number | string
  previousValue?: number | string
  change?: number
  changePercent?: number
  trend?: "up" | "down" | "neutral"
  category: "production" | "logistics" | "quality" | "efficiency" | "maintenance" | "inventory"
  unit: "percentage" | "count" | "hours" | "tons" | "units" | "days" | "currency"
  description: string
  target?: number | string
  status: "good" | "warning" | "critical"
  icon?: React.ReactNode
}

interface OperationalReport {
  id: string
  name: string
  description: string
  category: "production" | "logistics" | "quality" | "maintenance" | "inventory" | "performance"
  period: string
  frequency: "daily" | "weekly" | "monthly" | "quarterly"
  lastGenerated: string
  status: "ready" | "generating" | "error"
  size: string
  format: "pdf" | "excel" | "csv"
  department: string
}

const mockOperationalMetrics: OperationalMetric[] = [
  {
    id: "PROD-001",
    name: "Üretim Verimi",
    value: 87.5,
    previousValue: 85.2,
    change: 2.3,
    changePercent: 2.7,
    trend: "up",
    category: "production",
    unit: "percentage",
    description: "Günlük üretim hedefine ulaşma oranı",
    target: 90,
    status: "warning",
    icon: <Factory className="h-4 w-4 text-blue-600" />
  },
  {
    id: "PROD-002",
    name: "Günlük Üretim",
    value: "12,450",
    previousValue: "11,800",
    change: 650,
    changePercent: 5.5,
    trend: "up",
    category: "production",
    unit: "units",
    description: "Günlük üretilen toplam birim sayısı",
    target: "13,000",
    status: "good",
    icon: <Boxes className="h-4 w-4 text-green-600" />
  },
  {
    id: "LOG-001",
    name: "Teslimat Süresi",
    value: 3.2,
    previousValue: 3.8,
    change: -0.6,
    changePercent: -15.8,
    trend: "down",
    category: "logistics",
    unit: "days",
    description: "Ortalama teslimat süresi",
    target: 3.0,
    status: "warning",
    icon: <Truck className="h-4 w-4 text-orange-600" />
  },
  {
    id: "LOG-002",
    name: "Zamanında Teslimat",
    value: 94.2,
    previousValue: 92.8,
    change: 1.4,
    changePercent: 1.5,
    trend: "up",
    category: "logistics",
    unit: "percentage",
    description: "Zamanında teslim edilen sipariş oranı",
    target: 95,
    status: "good",
    icon: <CheckCircle className="h-4 w-4 text-green-600" />
  },
  {
    id: "QUA-001",
    name: "Kalite Skoru",
    value: 96.8,
    previousValue: 95.9,
    change: 0.9,
    changePercent: 0.9,
    trend: "up",
    category: "quality",
    unit: "percentage",
    description: "Genel kalite değerlendirme skoru",
    target: 97,
    status: "good",
    icon: <Target className="h-4 w-4 text-blue-600" />
  },
  {
    id: "QUA-002",
    name: "Hatalı Ürün Oranı",
    value: 1.8,
    previousValue: 2.3,
    change: -0.5,
    changePercent: -21.7,
    trend: "down",
    category: "quality",
    unit: "percentage",
    description: "Toplam üretim içinde hatalı ürün oranı",
    target: 1.5,
    status: "warning",
    icon: <XCircle className="h-4 w-4 text-red-600" />
  },
  {
    id: "EFF-001",
    name: "Makine Kullanım Oranı",
    value: 78.5,
    previousValue: 76.2,
    change: 2.3,
    changePercent: 3.0,
    trend: "up",
    category: "efficiency",
    unit: "percentage",
    description: "Makinelerin aktif kullanım oranı",
    target: 80,
    status: "warning",
    icon: <Gauge className="h-4 w-4 text-purple-600" />
  },
  {
    id: "EFF-002",
    name: "İşgücü Verimliliği",
    value: 145,
    previousValue: 138,
    change: 7,
    changePercent: 5.1,
    trend: "up",
    category: "efficiency",
    unit: "units",
    description: "Kişi başına günlük üretim (birim/kişi)",
    target: 150,
    status: "good",
    icon: <Users className="h-4 w-4 text-green-600" />
  },
  {
    id: "MAIN-001",
    name: "Bakım Maliyeti",
    value: "₺24,500",
    previousValue: "₺28,200",
    change: -3700,
    changePercent: -13.1,
    trend: "down",
    category: "maintenance",
    unit: "currency",
    description: "Aylık bakım ve onarım maliyeti",
    target: "₺22,000",
    status: "warning",
    icon: <Wrench className="h-4 w-4 text-orange-600" />
  },
  {
    id: "MAIN-002",
    name: "Planlı Bakım Oranı",
    value: 89.2,
    previousValue: 85.7,
    change: 3.5,
    changePercent: 4.1,
    trend: "up",
    category: "maintenance",
    unit: "percentage",
    description: "Toplam bakım içinde planlı bakım oranı",
    target: 90,
    status: "good",
    icon: <Calendar className="h-4 w-4 text-blue-600" />
  },
  {
    id: "INV-001",
    name: "Stok Devir Hızı",
    value: 8.2,
    previousValue: 7.8,
    change: 0.4,
    changePercent: 5.1,
    trend: "up",
    category: "inventory",
    unit: "count",
    description: "Yıllık stok devir sayısı",
    target: 8.5,
    status: "good",
    icon: <Package className="h-4 w-4 text-green-600" />
  },
  {
    id: "INV-002",
    name: "Stok Yetersizliği",
    value: 2.3,
    previousValue: 3.1,
    change: -0.8,
    changePercent: -25.8,
    trend: "down",
    category: "inventory",
    unit: "percentage",
    description: "Stok yetersizliği nedeniyle durma oranı",
    target: 2.0,
    status: "warning",
    icon: <AlertTriangle className="h-4 w-4 text-red-600" />
  }
]

const mockOperationalReports: OperationalReport[] = [
  {
    id: "OPR-001",
    name: "Günlük Üretim Raporu",
    description: "Günlük üretim performansı ve hedef karşılaştırması",
    category: "production",
    period: "22 Ocak 2024",
    frequency: "daily",
    lastGenerated: "2024-01-22T18:00:00Z",
    status: "ready",
    size: "1.2 MB",
    format: "pdf",
    department: "Üretim"
  },
  {
    id: "OPR-002",
    name: "Haftalık Lojistik Analizi",
    description: "Teslimat performansı ve dağıtım analizi",
    category: "logistics",
    period: "15-21 Ocak 2024",
    frequency: "weekly",
    lastGenerated: "2024-01-21T23:30:00Z",
    status: "ready",
    size: "2.8 MB",
    format: "excel",
    department: "Lojistik"
  },
  {
    id: "OPR-003",
    name: "Kalite Kontrol Raporu",
    description: "Ürün kalitesi ve test sonuçları analizi",
    category: "quality",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-20T16:45:00Z",
    status: "ready",
    size: "1.9 MB",
    format: "pdf",
    department: "Kalite"
  },
  {
    id: "OPR-004",
    name: "Bakım ve Onarım Özeti",
    description: "Makine bakımları ve arıza analizi",
    category: "maintenance",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-19T14:20:00Z",
    status: "ready",
    size: "3.2 MB",
    format: "excel",
    department: "Bakım"
  },
  {
    id: "OPR-005",
    name: "Envanter Durumu",
    description: "Stok seviyeleri ve hareket analizi",
    category: "inventory",
    period: "21 Ocak 2024",
    frequency: "weekly",
    lastGenerated: "2024-01-21T10:15:00Z",
    status: "ready",
    size: "1.5 MB",
    format: "csv",
    department: "Depo"
  },
  {
    id: "OPR-006",
    name: "Genel Performans Dashboard",
    description: "Tüm operasyonel KPI'ların özeti",
    category: "performance",
    period: "Q1 2024",
    frequency: "quarterly",
    lastGenerated: "2024-01-18T12:00:00Z",
    status: "generating",
    size: "-",
    format: "pdf",
    department: "Genel"
  }
]

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "production": return <Factory className="h-4 w-4 text-blue-600" />
    case "logistics": return <Truck className="h-4 w-4 text-orange-600" />
    case "quality": return <Target className="h-4 w-4 text-green-600" />
    case "efficiency": return <Zap className="h-4 w-4 text-purple-600" />
    case "maintenance": return <Wrench className="h-4 w-4 text-red-600" />
    case "inventory": return <Package className="h-4 w-4 text-gray-600" />
    case "performance": return <BarChart3 className="h-4 w-4 text-indigo-600" />
    default: return <Activity className="h-4 w-4" />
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

const formatValue = (value: number | string, unit: string) => {
  if (typeof value === 'string') return value
  
  switch (unit) {
    case 'percentage':
      return `%${value.toFixed(1)}`
    case 'count':
    case 'units':
      return value.toLocaleString('tr-TR')
    case 'hours':
      return `${value.toFixed(1)} saat`
    case 'days':
      return `${value.toFixed(1)} gün`
    case 'tons':
      return `${value.toFixed(1)} ton`
    default:
      return value.toString()
  }
}

export default function OperationalReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("daily")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [dateRange, setDateRange] = useState<string>("2024-01-22")
  const [activeTab, setActiveTab] = useState<"overview" | "reports" | "kpi" | "analysis">("overview")
  const [selectedReport, setSelectedReport] = useState<OperationalReport | null>(null)
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)

  const filteredMetrics = mockOperationalMetrics.filter(metric => {
    const matchesSearch = metric.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         metric.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || metric.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const filteredReports = mockOperationalReports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || report.department === selectedDepartment
    return matchesSearch && matchesDepartment
  })

  const departments = Array.from(new Set(mockOperationalReports.map(r => r.department))).sort()
  const categories = Array.from(new Set(mockOperationalMetrics.map(m => m.category))).sort()

  const handleReportView = (report: OperationalReport) => {
    setSelectedReport(report)
    setIsReportDialogOpen(true)
  }

  const handleGenerateReport = () => {
    console.log("Generating operational report...")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Operasyonel Raporlar</h1>
          <p className="text-gray-600 mt-1">
            Üretim, lojistik, kalite ve verimlilik performans raporları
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
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "overview" | "reports" | "kpi" | "analysis")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="reports">Hazır Raporlar</TabsTrigger>
          <TabsTrigger value="kpi">KPI Dashboard</TabsTrigger>
          <TabsTrigger value="analysis">Analiz</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          {/* Key Operational Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredMetrics.slice(0, 8).map((metric) => (
              <Card key={metric.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {metric.icon}
                      {getStatusBadge(metric.status)}
                    </div>
                    {metric.trend && metric.changePercent && (
                      <div className={`flex items-center gap-1 text-sm ${
                        metric.trend === 'up' ? 'text-green-600' : 
                        metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {metric.trend === 'up' ? <ArrowUp className="h-3 w-3" /> :
                         metric.trend === 'down' ? <ArrowDown className="h-3 w-3" /> :
                         <Minus className="h-3 w-3" />}
                        {Math.abs(metric.changePercent).toFixed(1)}%
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-medium text-gray-900">{metric.name}</h3>
                    <div className="flex items-baseline gap-2">
                      <p className="text-2xl font-bold text-gray-900">
                        {formatValue(metric.value, metric.unit)}
                      </p>
                      {metric.target && (
                        <p className="text-sm text-gray-500">
                          / {formatValue(metric.target, metric.unit)}
                        </p>
                      )}
                    </div>
                    
                    <p className="text-xs text-gray-600">{metric.description}</p>
                    
                    {metric.target && typeof metric.value === 'number' && typeof metric.target === 'number' && (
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

          {/* Department Performance Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5" />
                  Üretim Performansı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Boxes className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">Günlük Üretim</p>
                        <p className="text-sm text-blue-700">12,450 birim</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-900">87.5%</p>
                      <p className="text-sm text-blue-700">Hedef: 90%</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-900">İşgücü Verimliliği</p>
                        <p className="text-sm text-green-700">145 birim/kişi</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-900">↑ 5.1%</p>
                      <p className="text-sm text-green-700">Geçen aya göre</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Gauge className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-purple-900">Makine Kullanımı</p>
                        <p className="text-sm text-purple-700">78.5%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-900">↑ 3.0%</p>
                      <p className="text-sm text-purple-700">Hedef: 80%</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Kalite ve Lojistik
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Target className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-900">Kalite Skoru</p>
                        <p className="text-sm text-green-700">96.8%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-900">Mükemmel</p>
                      <p className="text-sm text-green-700">↑ 0.9%</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <Truck className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-orange-900">Teslimat Süresi</p>
                        <p className="text-sm text-orange-700">3.2 gün</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-orange-900">↓ 15.8%</p>
                      <p className="text-sm text-orange-700">İyileştirme</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">Zamanında Teslimat</p>
                        <p className="text-sm text-blue-700">94.2%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-900">↑ 1.5%</p>
                      <p className="text-sm text-blue-700">Hedef: 95%</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Critical Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Kritik Uyarılar ve Aksiyonlar
              </CardTitle>
              <CardDescription>
                Dikkat gerektiren operasyonel durumlar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-yellow-900">Makine Kullanım Oranı Düşük</h4>
                    <p className="text-sm text-yellow-800 mt-1">
                      Makine kullanım oranı %78.5 ile hedeflenen %80'in altında. Vardiya planlaması gözden geçirilmeli.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Detay
                      </Button>
                      <Button size="sm">
                        <Wrench className="h-3 w-3 mr-1" />
                        Aksiyon Al
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-red-50 border-l-4 border-red-400 rounded">
                  <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-red-900">Hatalı Ürün Oranı Yüksek</h4>
                    <p className="text-sm text-red-800 mt-1">
                      Hatalı ürün oranı %1.8 ile hedeflenen %1.5'in üzerinde. Kalite kontrol süreçleri gözden geçirilmeli.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Analiz Et
                      </Button>
                      <Button size="sm" variant="destructive">
                        <Target className="h-3 w-3 mr-1" />
                        Acil Aksiyon
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-orange-50 border-l-4 border-orange-400 rounded">
                  <Package className="h-5 w-5 text-orange-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-orange-900">Stok Yetersizliği Riski</h4>
                    <p className="text-sm text-orange-800 mt-1">
                      Stok yetersizliği %2.3 ile hedef %2.0'ın üzerinde. Tedarik planlaması optimizasyonu gerekli.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="sm" variant="outline">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        Trend Analizi
                      </Button>
                      <Button size="sm">
                        <ShoppingCart className="h-3 w-3 mr-1" />
                        Tedarik Planı
                      </Button>
                    </div>
                  </div>
                </div>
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
                
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Departman" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Departmanlar</SelectItem>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sıklık" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Günlük</SelectItem>
                    <SelectItem value="weekly">Haftalık</SelectItem>
                    <SelectItem value="monthly">Aylık</SelectItem>
                    <SelectItem value="quarterly">Çeyreklik</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  type="date"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-48"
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
                        <span className="text-gray-500">Departman:</span>
                        <p className="font-medium">{report.department}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Dönem:</span>
                        <p className="font-medium">{report.period}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Sıklık:</span>
                        <p className="font-medium capitalize">{report.frequency}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Format:</span>
                        <p className="font-medium uppercase">{report.format}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(report.category)}
                        <span className="text-sm text-gray-600 capitalize">{report.category}</span>
                      </div>
                      <span className="text-sm text-gray-500">{report.size}</span>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      Son güncelleme: {new Date(report.lastGenerated).toLocaleString('tr-TR')}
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
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="kpi" className="space-y-6">
          {/* KPI Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map(category => {
              const categoryMetrics = mockOperationalMetrics.filter(m => m.category === category)
              const avgStatus = categoryMetrics.reduce((acc, m) => {
                if (m.status === 'good') return acc + 3
                if (m.status === 'warning') return acc + 2
                return acc + 1
              }, 0) / categoryMetrics.length
              
              return (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 capitalize">
                      {getCategoryIcon(category)}
                      {category === 'production' ? 'Üretim' :
                       category === 'logistics' ? 'Lojistik' :
                       category === 'quality' ? 'Kalite' :
                       category === 'efficiency' ? 'Verimlilik' :
                       category === 'maintenance' ? 'Bakım' :
                       category === 'inventory' ? 'Envanter' : category}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {categoryMetrics.map(metric => (
                        <div key={metric.id} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{metric.name}</p>
                            <p className="text-xs text-gray-500">{formatValue(metric.value, metric.unit)}</p>
                          </div>
                          {getStatusBadge(metric.status)}
                        </div>
                      ))}
                      <div className="pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Genel Durum</span>
                          {getStatusBadge(avgStatus >= 2.5 ? 'good' : avgStatus >= 2 ? 'warning' : 'critical')}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
        
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Operasyonel Analiz Dashboard</CardTitle>
              <CardDescription>
                Detaylı performans analizi ve trend görselleştirmeleri
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <LineChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Analiz Dashboard</p>
                <p className="text-gray-600 mb-4">
                  İnteraktif grafikler ve detaylı operasyonel analizler burada yer alacak
                </p>
                <Button>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analitik Sayfasına Git
                </Button>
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
                    <p className="text-sm capitalize">{selectedReport.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Departman</Label>
                    <p className="text-sm">{selectedReport.department}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Dönem</Label>
                    <p className="text-sm">{selectedReport.period}</p>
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