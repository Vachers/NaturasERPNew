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
  Users,
  UserCheck,
  UserX,
  UserPlus,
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
  Clock,
  DollarSign,
  Award,
  GraduationCap,
  Briefcase,
  Heart,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Building,
  MapPin,
  Phone,
  Star,
  BookOpen,
  Activity,
  Calendar as CalendarIcon,
  Timer
} from "lucide-react"

interface HRMetric {
  id: string
  name: string
  value: number | string
  previousValue?: number | string
  change?: number
  changePercent?: number
  trend?: "up" | "down" | "neutral"
  category: "headcount" | "recruitment" | "retention" | "performance" | "compensation" | "development"
  unit: "percentage" | "count" | "days" | "currency" | "hours" | "ratio"
  description: string
  target?: number | string
  status: "good" | "warning" | "critical"
  icon?: React.ReactNode
}

interface HRReport {
  id: string
  name: string
  description: string
  category: "headcount" | "recruitment" | "performance" | "payroll" | "training" | "compliance"
  period: string
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
  lastGenerated: string
  status: "ready" | "generating" | "error"
  size: string
  format: "pdf" | "excel" | "csv"
  department: string
  confidentiality: "public" | "internal" | "confidential"
}

const mockHRMetrics: HRMetric[] = [
  {
    id: "HC-001",
    name: "Toplam Çalışan Sayısı",
    value: 847,
    previousValue: 832,
    change: 15,
    changePercent: 1.8,
    trend: "up",
    category: "headcount",
    unit: "count",
    description: "Aktif çalışan sayısı",
    target: 850,
    status: "good",
    icon: <Users className="h-4 w-4 text-blue-600" />
  },
  {
    id: "HC-002",
    name: "Personel Devir Oranı",
    value: 8.5,
    previousValue: 9.2,
    change: -0.7,
    changePercent: -7.6,
    trend: "down",
    category: "retention",
    unit: "percentage",
    description: "Yıllık personel devir oranı",
    target: 8.0,
    status: "warning",
    icon: <UserX className="h-4 w-4 text-red-600" />
  },
  {
    id: "REC-001",
    name: "İşe Alma Süresi",
    value: 28,
    previousValue: 35,
    change: -7,
    changePercent: -20.0,
    trend: "down",
    category: "recruitment",
    unit: "days",
    description: "Ortalama işe alma süresi",
    target: 25,
    status: "warning",
    icon: <UserPlus className="h-4 w-4 text-green-600" />
  },
  {
    id: "REC-002",
    name: "Pozisyon Doldurma Oranı",
    value: 92.3,
    previousValue: 89.1,
    change: 3.2,
    changePercent: 3.6,
    trend: "up",
    category: "recruitment",
    unit: "percentage",
    description: "Açık pozisyonların doldurulma oranı",
    target: 95.0,
    status: "good",
    icon: <UserCheck className="h-4 w-4 text-blue-600" />
  },
  {
    id: "PER-001",
    name: "Ortalama Performans Skoru",
    value: 4.2,
    previousValue: 4.0,
    change: 0.2,
    changePercent: 5.0,
    trend: "up",
    category: "performance",
    unit: "ratio",
    description: "5 üzerinden performans değerlendirmesi",
    target: 4.3,
    status: "good",
    icon: <Award className="h-4 w-4 text-yellow-600" />
  },
  {
    id: "PER-002",
    name: "Yüksek Performans Oranı",
    value: 23.8,
    previousValue: 21.5,
    change: 2.3,
    changePercent: 10.7,
    trend: "up",
    category: "performance",
    unit: "percentage",
    description: "4.5+ puan alan çalışan oranı",
    target: 25.0,
    status: "good",
    icon: <Star className="h-4 w-4 text-gold-600" />
  },
  {
    id: "COM-001",
    name: "Ortalama Maaş",
    value: "₺18,500",
    previousValue: "₺17,800",
    change: 700,
    changePercent: 3.9,
    trend: "up",
    category: "compensation",
    unit: "currency",
    description: "Aylık ortalama brüt maaş",
    target: "₺19,000",
    status: "good",
    icon: <DollarSign className="h-4 w-4 text-green-600" />
  },
  {
    id: "COM-002",
    name: "Maaş Memnuniyeti",
    value: 73.2,
    previousValue: 71.8,
    change: 1.4,
    changePercent: 1.9,
    trend: "up",
    category: "compensation",
    unit: "percentage",
    description: "Maaş memnuniyet anketi sonucu",
    target: 75.0,
    status: "warning",
    icon: <Heart className="h-4 w-4 text-pink-600" />
  },
  {
    id: "DEV-001",
    name: "Eğitim Saati (Kişi Başı)",
    value: 32.5,
    previousValue: 28.7,
    change: 3.8,
    changePercent: 13.2,
    trend: "up",
    category: "development",
    unit: "hours",
    description: "Yıllık kişi başı eğitim saati",
    target: 40.0,
    status: "warning",
    icon: <GraduationCap className="h-4 w-4 text-purple-600" />
  },
  {
    id: "DEV-002",
    name: "İç Terfi Oranı",
    value: 68.7,
    previousValue: 65.2,
    change: 3.5,
    changePercent: 5.4,
    trend: "up",
    category: "development",
    unit: "percentage",
    description: "Terfilerde iç aday tercihi oranı",
    target: 70.0,
    status: "good",
    icon: <TrendingUp className="h-4 w-4 text-blue-600" />
  },
  {
    id: "ABS-001",
    name: "Devamsızlık Oranı",
    value: 3.2,
    previousValue: 3.8,
    change: -0.6,
    changePercent: -15.8,
    trend: "down",
    category: "headcount",
    unit: "percentage",
    description: "Aylık ortalama devamsızlık oranı",
    target: 3.0,
    status: "warning",
    icon: <UserX className="h-4 w-4 text-orange-600" />
  },
  {
    id: "SAT-001",
    name: "Çalışan Memnuniyeti",
    value: 81.5,
    previousValue: 79.2,
    change: 2.3,
    changePercent: 2.9,
    trend: "up",
    category: "performance",
    unit: "percentage",
    description: "Genel çalışan memnuniyet skoru",
    target: 85.0,
    status: "good",
    icon: <Heart className="h-4 w-4 text-red-600" />
  }
]

const mockHRReports: HRReport[] = [
  {
    id: "HR-001",
    name: "Aylık İK Dashboard",
    description: "Temel İK metrikleri ve KPI'lar özeti",
    category: "headcount",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-31T23:59:00Z",
    status: "ready",
    size: "2.3 MB",
    format: "pdf",
    department: "İnsan Kaynakları",
    confidentiality: "internal"
  },
  {
    id: "HR-002",
    name: "İşe Alım Performans Raporu",
    description: "İşe alım süreçleri ve başarı oranları analizi",
    category: "recruitment",
    period: "Q1 2024",
    frequency: "quarterly",
    lastGenerated: "2024-01-30T16:45:00Z",
    status: "ready",
    size: "1.8 MB",
    format: "excel",
    department: "İnsan Kaynakları",
    confidentiality: "internal"
  },
  {
    id: "HR-003",
    name: "Performans Değerlendirme Özeti",
    description: "Çalışan performans değerlendirmeleri ve analizi",
    category: "performance",
    period: "2023 Yıl Sonu",
    frequency: "yearly",
    lastGenerated: "2024-01-15T14:20:00Z",
    status: "ready",
    size: "3.1 MB",
    format: "pdf",
    department: "İnsan Kaynakları",
    confidentiality: "confidential"
  },
  {
    id: "HR-004",
    name: "Bordro Analizi",
    description: "Maaş dağılımı ve bordro istatistikleri",
    category: "payroll",
    period: "Ocak 2024",
    frequency: "monthly",
    lastGenerated: "2024-01-31T18:00:00Z",
    status: "ready",
    size: "1.5 MB",
    format: "excel",
    department: "İnsan Kaynakları",
    confidentiality: "confidential"
  },
  {
    id: "HR-005",
    name: "Eğitim ve Gelişim Raporu",
    description: "Çalışan eğitimleri ve gelişim programları özeti",
    category: "training",
    period: "Q1 2024",
    frequency: "quarterly",
    lastGenerated: "2024-01-28T12:30:00Z",
    status: "ready",
    size: "2.7 MB",
    format: "pdf",
    department: "İnsan Kaynakları",
    confidentiality: "internal"
  },
  {
    id: "HR-006",
    name: "Uyumluluk ve Politikalar",
    description: "İş kanunu uyumluluğu ve politika adheransı",
    category: "compliance",
    period: "Q1 2024",
    frequency: "quarterly",
    lastGenerated: "2024-01-25T10:15:00Z",
    status: "generating",
    size: "-",
    format: "pdf",
    department: "İnsan Kaynakları",
    confidentiality: "confidential"
  }
]

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "headcount": return <Users className="h-4 w-4 text-blue-600" />
    case "recruitment": return <UserPlus className="h-4 w-4 text-green-600" />
    case "retention": return <UserCheck className="h-4 w-4 text-purple-600" />
    case "performance": return <Award className="h-4 w-4 text-yellow-600" />
    case "compensation": return <DollarSign className="h-4 w-4 text-green-600" />
    case "development": return <GraduationCap className="h-4 w-4 text-indigo-600" />
    case "payroll": return <DollarSign className="h-4 w-4 text-emerald-600" />
    case "training": return <BookOpen className="h-4 w-4 text-orange-600" />
    case "compliance": return <CheckCircle className="h-4 w-4 text-red-600" />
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

const getConfidentialityBadge = (level: string) => {
  switch (level) {
    case "public":
      return <Badge variant="outline" className="text-green-700">Genel</Badge>
    case "internal":
      return <Badge variant="secondary" className="text-blue-700">İç Kullanım</Badge>
    case "confidential":
      return <Badge variant="destructive" className="text-red-700">Gizli</Badge>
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
      return value.toLocaleString('tr-TR')
    case 'hours':
      return `${value.toFixed(1)} saat`
    case 'days':
      return `${value.toFixed(0)} gün`
    case 'currency':
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY'
      }).format(value)
    case 'ratio':
      return `${value.toFixed(1)}/5.0`
    default:
      return value.toString()
  }
}

export default function HRReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("monthly")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [dateRange, setDateRange] = useState<string>("2024-01-31")
  const [activeTab, setActiveTab] = useState<"overview" | "reports" | "analytics" | "workforce">("overview")
  const [selectedReport, setSelectedReport] = useState<HRReport | null>(null)
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)

  const filteredMetrics = mockHRMetrics.filter(metric => {
    const matchesSearch = metric.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         metric.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || metric.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const filteredReports = mockHRReports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || report.department === selectedDepartment
    return matchesSearch && matchesDepartment
  })

  const departments = Array.from(new Set(mockHRReports.map(r => r.department))).sort()
  const categories = Array.from(new Set(mockHRMetrics.map(m => m.category))).sort()

  const handleReportView = (report: HRReport) => {
    setSelectedReport(report)
    setIsReportDialogOpen(true)
  }

  const handleGenerateReport = () => {
    console.log("Generating HR report...")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">İK Raporları</h1>
          <p className="text-gray-600 mt-1">
            İnsan kaynakları metrikleri, performans ve işgücü analizi raporları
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
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "overview" | "reports" | "analytics" | "workforce")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="reports">Hazır Raporlar</TabsTrigger>
          <TabsTrigger value="analytics">İK Analitik</TabsTrigger>
          <TabsTrigger value="workforce">İşgücü Analizi</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          {/* Key HR Metrics */}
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

          {/* HR Dashboard Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  İşgücü Durumu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">Toplam Çalışan</p>
                        <p className="text-sm text-blue-700">847 kişi</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-900">↑ 1.8%</p>
                      <p className="text-sm text-blue-700">Geçen aya göre</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <UserPlus className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-900">Yeni İşe Alım</p>
                        <p className="text-sm text-green-700">Bu ay 15 kişi</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-900">28 gün</p>
                      <p className="text-sm text-green-700">Ort. işe alım süresi</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <UserX className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium text-red-900">Personel Devri</p>
                        <p className="text-sm text-red-700">%8.5 oranında</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-red-900">↓ 7.6%</p>
                      <p className="text-sm text-red-700">İyileşme var</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Performans ve Memnuniyet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                        <Award className="h-5 w-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium text-yellow-900">Performans Skoru</p>
                        <p className="text-sm text-yellow-700">4.2/5.0 ortalama</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-yellow-900">↑ 5.0%</p>
                      <p className="text-sm text-yellow-700">Geçen döneme göre</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Heart className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-purple-900">Çalışan Memnuniyeti</p>
                        <p className="text-sm text-purple-700">%81.5</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-900">↑ 2.9%</p>
                      <p className="text-sm text-purple-700">Hedef: %85</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-900">Ortalama Maaş</p>
                        <p className="text-sm text-green-700">₺18,500</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-900">↑ 3.9%</p>
                      <p className="text-sm text-green-700">Maaş artışı</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* HR Alerts and Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                İK Uyarıları ve Aksiyonlar
              </CardTitle>
              <CardDescription>
                Dikkat gerektiren İK durumları ve öneriler
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-yellow-900">Eğitim Hedefi Düşük</h4>
                    <p className="text-sm text-yellow-800 mt-1">
                      Kişi başı eğitim saati 32.5 ile hedeflenen 40 saatin altında. Eğitim programları artırılmalı.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="sm" variant="outline">
                        <BookOpen className="h-3 w-3 mr-1" />
                        Eğitim Planı
                      </Button>
                      <Button size="sm">
                        <Calendar className="h-3 w-3 mr-1" />
                        Programa Ekle
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-orange-50 border-l-4 border-orange-400 rounded">
                  <UserX className="h-5 w-5 text-orange-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-orange-900">İşe Alım Süresi Uzun</h4>
                    <p className="text-sm text-orange-800 mt-1">
                      Ortalama işe alım süresi 28 gün ile hedeflenen 25 günün üzerinde. Süreç optimizasyonu gerekli.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Süreç Analizi
                      </Button>
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Süreç İyileştir
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
                  <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-900">Maaş Memnuniyeti İyileştirmeli</h4>
                    <p className="text-sm text-blue-800 mt-1">
                      Maaş memnuniyeti %73.2 ile hedeflenen %75'in altında. Ücret politikası gözden geçirilmeli.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="sm" variant="outline">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        Maaş Analizi
                      </Button>
                      <Button size="sm">
                        <DollarSign className="h-3 w-3 mr-1" />
                        Ücret Planı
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
                    <SelectItem value="yearly">Yıllık</SelectItem>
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
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={
                        report.status === 'ready' ? 'default' :
                        report.status === 'generating' ? 'secondary' : 'destructive'
                      } className="text-xs">
                        {report.status === 'ready' ? 'Hazır' :
                         report.status === 'generating' ? 'Oluşturuluyor' : 'Hata'}
                      </Badge>
                      {getConfidentialityBadge(report.confidentiality)}
                    </div>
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
        
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>İK Analitik Dashboard</CardTitle>
              <CardDescription>
                Gelişmiş İK analizleri ve trend görselleştirmeleri
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">İK Analitik Dashboard</p>
                <p className="text-gray-600 mb-4">
                  İnteraktif grafikler ve detaylı İK analizleri burada yer alacak
                </p>
                <Button>
                  <LineChart className="h-4 w-4 mr-2" />
                  Analitik Sayfasına Git
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="workforce" className="space-y-6">
          {/* Workforce Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map(category => {
              const categoryMetrics = mockHRMetrics.filter(m => m.category === category)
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
                      {category === 'headcount' ? 'Personel Sayısı' :
                       category === 'recruitment' ? 'İşe Alım' :
                       category === 'retention' ? 'Elde Tutma' :
                       category === 'performance' ? 'Performans' :
                       category === 'compensation' ? 'Ücretlendirme' :
                       category === 'development' ? 'Gelişim' : category}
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
                    <Label className="text-sm font-medium text-gray-600">Gizlilik</Label>
                    <div className="mt-1">
                      {getConfidentialityBadge(selectedReport.confidentiality)}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Boyut</Label>
                    <p className="text-sm">{selectedReport.size}</p>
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