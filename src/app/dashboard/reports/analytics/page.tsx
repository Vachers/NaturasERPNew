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
import { Switch } from "@/components/ui/switch"
import { 
  BarChart3,
  LineChart,
  PieChart,
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Layers,
  Database,
  Brain,
  Zap,
  Eye,
  Download,
  Upload,
  Share2,
  Settings,
  Filter,
  Search,
  RefreshCw,
  Calendar,
  Users,
  DollarSign,
  Package,
  Truck,
  Clock,
  AlertTriangle,
  CheckCircle,
  Info,
  XCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  MoreVertical,
  Play,
  Pause,
  Square,
  RotateCcw,
  Save,
  FileText,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  MapPin,
  Building,
  Award,
  Star,
  ThumbsUp,
  MessageSquare,
  Heart,
  ShoppingCart,
  CreditCard,
  Briefcase,
  Factory,
  Wrench
} from "lucide-react"

interface AnalyticsWidget {
  id: string
  title: string
  type: "chart" | "metric" | "table" | "heatmap" | "funnel" | "gauge"
  size: "small" | "medium" | "large" | "xlarge"
  category: "sales" | "operations" | "finance" | "hr" | "inventory" | "customer" | "production" | "logistics"
  data: any
  config: {
    refreshRate?: number
    autoRefresh?: boolean
    showTrend?: boolean
    showComparison?: boolean
    dateRange?: string
    filters?: any[]
  }
  status: "active" | "loading" | "error" | "paused"
  lastUpdate: string
  description?: string
}

interface AnalyticsModel {
  id: string
  name: string
  description: string
  type: "predictive" | "descriptive" | "prescriptive" | "diagnostic"
  status: "trained" | "training" | "error" | "pending"
  accuracy: number
  lastTrained: string
  dataSource: string
  targetVariable: string
  features: string[]
  category: "sales_forecast" | "demand_prediction" | "customer_churn" | "quality_analysis" | "resource_optimization"
}

interface CustomReport {
  id: string
  name: string
  description: string
  query: string
  visualizationType: "bar" | "line" | "pie" | "table" | "scatter" | "heatmap"
  dataSource: string[]
  filters: any[]
  schedule?: {
    frequency: "hourly" | "daily" | "weekly" | "monthly"
    time: string
    recipients: string[]
  }
  isPublic: boolean
  createdBy: string
  createdAt: string
  lastRun?: string
}

const mockWidgets: AnalyticsWidget[] = [
  {
    id: "W-001",
    title: "Satış Trendi",
    type: "chart",
    size: "large",
    category: "sales",
    data: { trend: "up", value: "₺2.4M", change: "+15.3%" },
    config: { refreshRate: 300, autoRefresh: true, showTrend: true, dateRange: "30d" },
    status: "active",
    lastUpdate: "2024-01-31T14:30:00Z",
    description: "Son 30 günün satış trend analizi"
  },
  {
    id: "W-002", 
    title: "Üretim Verimliliği",
    type: "gauge",
    size: "medium",
    category: "production",
    data: { value: 87.5, target: 90, status: "warning" },
    config: { refreshRate: 600, autoRefresh: true, showComparison: true },
    status: "active",
    lastUpdate: "2024-01-31T14:25:00Z",
    description: "Gerçek zamanlı üretim verimlilik skoru"
  },
  {
    id: "W-003",
    title: "Müşteri Segmentasyonu",
    type: "chart",
    size: "medium",
    category: "customer",
    data: { segments: 4, totalCustomers: 1247, topSegment: "Premium" },
    config: { refreshRate: 3600, showTrend: false },
    status: "active",
    lastUpdate: "2024-01-31T13:00:00Z",
    description: "RFM analizi ile müşteri segmentasyonu"
  },
  {
    id: "W-004",
    title: "Stok Devir Analizi",
    type: "heatmap",
    size: "large",
    category: "inventory",
    data: { avgTurnover: 6.2, fastMoving: 156, slowMoving: 43 },
    config: { refreshRate: 1800, autoRefresh: true, dateRange: "90d" },
    status: "active", 
    lastUpdate: "2024-01-31T14:15:00Z",
    description: "Kategori bazlı stok devir hızı analizi"
  },
  {
    id: "W-005",
    title: "İK Metrikleri",
    type: "metric",
    size: "small",
    category: "hr",
    data: { employees: 847, turnover: "8.5%", satisfaction: "81.5%" },
    config: { refreshRate: 86400, showTrend: true },
    status: "active",
    lastUpdate: "2024-01-31T00:00:00Z",
    description: "Temel İK performans göstergeleri"
  },
  {
    id: "W-006",
    title: "Finansal Sağlık Skoru",
    type: "gauge",
    size: "medium",
    category: "finance",
    data: { score: 78, trend: "stable", riskLevel: "low" },
    config: { refreshRate: 7200, autoRefresh: true },
    status: "active",
    lastUpdate: "2024-01-31T12:00:00Z",
    description: "Genel finansal durum değerlendirmesi"
  }
]

const mockModels: AnalyticsModel[] = [
  {
    id: "M-001",
    name: "Satış Tahmin Modeli",
    description: "Gelecek 3 ay satış tahminleri için makine öğrenmesi modeli",
    type: "predictive",
    status: "trained",
    accuracy: 89.2,
    lastTrained: "2024-01-30T10:00:00Z",
    dataSource: "sales_data, customer_data, market_data",
    targetVariable: "monthly_sales",
    features: ["historical_sales", "seasonality", "promotions", "market_trends", "customer_segments"],
    category: "sales_forecast"
  },
  {
    id: "M-002",
    name: "Müşteri Churn Modeli",
    description: "Risk altındaki müşterileri belirleme modeli",
    type: "predictive",
    status: "trained",
    accuracy: 84.7,
    lastTrained: "2024-01-29T16:30:00Z",
    dataSource: "customer_transactions, support_tickets, engagement_data",
    targetVariable: "churn_probability",
    features: ["purchase_frequency", "last_purchase_days", "support_interactions", "engagement_score"],
    category: "customer_churn"
  },
  {
    id: "M-003",
    name: "Talep Tahmin Modeli",
    description: "Ürün bazlı talep tahminleme modeli",
    type: "predictive",
    status: "training",
    accuracy: 0,
    lastTrained: "",
    dataSource: "inventory_data, sales_data, external_factors",
    targetVariable: "product_demand",
    features: ["historical_demand", "seasonality", "price_changes", "competitor_activity"],
    category: "demand_prediction"
  },
  {
    id: "M-004",
    name: "Kalite Analiz Modeli",
    description: "Üretim kalitesi tahmin ve anomali tespit modeli",
    type: "diagnostic",
    status: "trained",
    accuracy: 92.1,
    lastTrained: "2024-01-28T14:00:00Z",
    dataSource: "production_data, quality_metrics, machine_sensors",
    targetVariable: "quality_score",
    features: ["machine_parameters", "material_quality", "operator_experience", "environmental_factors"],
    category: "quality_analysis"
  },
  {
    id: "M-005",
    name: "Kaynak Optimizasyon Modeli",
    description: "İş gücü ve makine kaynaklarının optimal dağılımı",
    type: "prescriptive",
    status: "pending",
    accuracy: 0,
    lastTrained: "",
    dataSource: "resource_data, schedule_data, capacity_data",
    targetVariable: "optimal_allocation",
    features: ["resource_availability", "demand_forecast", "cost_constraints", "efficiency_metrics"],
    category: "resource_optimization"
  }
]

const mockCustomReports: CustomReport[] = [
  {
    id: "CR-001",
    name: "Haftalık Satış Dashboard",
    description: "Satış ekibi için haftalık performans özeti",
    query: "SELECT * FROM sales_summary WHERE date >= CURRENT_DATE - INTERVAL '7 days'",
    visualizationType: "bar",
    dataSource: ["sales", "customers", "products"],
    filters: [{ field: "region", operator: "in", value: ["İstanbul", "Ankara", "İzmir"] }],
    schedule: {
      frequency: "weekly",
      time: "09:00",
      recipients: ["sales@company.com", "management@company.com"]
    },
    isPublic: false,
    createdBy: "sales_manager",
    createdAt: "2024-01-15T10:00:00Z",
    lastRun: "2024-01-29T09:00:00Z"
  },
  {
    id: "CR-002",
    name: "Müşteri Memnuniyet Analizi",
    description: "Aylık müşteri memnuniyet skorları ve trend analizi",
    query: "SELECT customer_id, satisfaction_score, feedback_date FROM customer_feedback",
    visualizationType: "line",
    dataSource: ["customer_feedback", "support_tickets"],
    filters: [{ field: "satisfaction_score", operator: ">=", value: 1 }],
    isPublic: true,
    createdBy: "customer_success",
    createdAt: "2024-01-20T14:30:00Z",
    lastRun: "2024-01-30T10:00:00Z"
  },
  {
    id: "CR-003",
    name: "Operasyonel Verimlilik",
    description: "Departman bazlı verimlilik metrikleri",
    query: "SELECT department, efficiency_score, cost_per_unit FROM operational_metrics",
    visualizationType: "heatmap",
    dataSource: ["operations", "hr", "finance"],
    filters: [],
    schedule: {
      frequency: "monthly",
      time: "08:00",
      recipients: ["operations@company.com"]
    },
    isPublic: false,
    createdBy: "ops_manager",
    createdAt: "2024-01-10T16:00:00Z"
  }
]

const getCategoryColor = (category: string) => {
  const colors = {
    sales: "text-green-600 bg-green-50",
    operations: "text-blue-600 bg-blue-50",
    finance: "text-purple-600 bg-purple-50",
    hr: "text-orange-600 bg-orange-50",
    inventory: "text-red-600 bg-red-50",
    customer: "text-indigo-600 bg-indigo-50",
    production: "text-yellow-600 bg-yellow-50",
    logistics: "text-gray-600 bg-gray-50"
  }
  return colors[category as keyof typeof colors] || "text-gray-600 bg-gray-50"
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "active":
    case "trained":
      return "text-green-700 bg-green-100"
    case "loading":
    case "training":
      return "text-blue-700 bg-blue-100"
    case "error":
      return "text-red-700 bg-red-100"
    case "paused":
    case "pending":
      return "text-yellow-700 bg-yellow-100"
    default:
      return "text-gray-700 bg-gray-100"
  }
}

const getModelTypeIcon = (type: string) => {
  switch (type) {
    case "predictive":
      return <TrendingUp className="h-4 w-4" />
    case "descriptive":
      return <BarChart3 className="h-4 w-4" />
    case "prescriptive":
      return <Target className="h-4 w-4" />
    case "diagnostic":
      return <Activity className="h-4 w-4" />
    default:
      return <Brain className="h-4 w-4" />
  }
}

const getVisualizationIcon = (type: string) => {
  switch (type) {
    case "bar":
      return <BarChart3 className="h-4 w-4" />
    case "line":
      return <LineChart className="h-4 w-4" />
    case "pie":
      return <PieChart className="h-4 w-4" />
    case "table":
      return <FileText className="h-4 w-4" />
    case "scatter":
      return <Activity className="h-4 w-4" />
    case "heatmap":
      return <Layers className="h-4 w-4" />
    default:
      return <BarChart3 className="h-4 w-4" />
  }
}

export default function AdvancedAnalyticsPage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "models" | "reports" | "insights">("dashboard")
  const [selectedWidget, setSelectedWidget] = useState<AnalyticsWidget | null>(null)
  const [selectedModel, setSelectedModel] = useState<AnalyticsModel | null>(null)
  const [selectedReport, setSelectedReport] = useState<CustomReport | null>(null)
  const [isWidgetDialogOpen, setIsWidgetDialogOpen] = useState(false)
  const [isModelDialogOpen, setIsModelDialogOpen] = useState(false)
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")

  const filteredWidgets = mockWidgets.filter(widget => {
    const matchesSearch = widget.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         widget.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || widget.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || widget.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const filteredModels = mockModels.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         model.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || model.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const filteredReports = mockCustomReports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const handleWidgetView = (widget: AnalyticsWidget) => {
    setSelectedWidget(widget)
    setIsWidgetDialogOpen(true)
  }

  const handleModelView = (model: AnalyticsModel) => {
    setSelectedModel(model)
    setIsModelDialogOpen(true)
  }

  const handleReportView = (report: CustomReport) => {
    setSelectedReport(report)
    setIsReportDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gelişmiş Analitik</h1>
          <p className="text-gray-600 mt-1">
            Yapay zeka destekli analitik, öngörüsel modelleme ve özel rapor oluşturma
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Ayarlar
          </Button>
          <Button>
            <Zap className="h-4 w-4 mr-2" />
            Yeni Model
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "dashboard" | "models" | "reports" | "insights")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard">Analitik Dashboard</TabsTrigger>
          <TabsTrigger value="models">ML Modelleri</TabsTrigger>
          <TabsTrigger value="reports">Özel Raporlar</TabsTrigger>
          <TabsTrigger value="insights">Akıllı İçgörüler</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Widget ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Kategoriler</SelectItem>
                    <SelectItem value="sales">Satış</SelectItem>
                    <SelectItem value="operations">Operasyon</SelectItem>
                    <SelectItem value="finance">Finans</SelectItem>
                    <SelectItem value="hr">İK</SelectItem>
                    <SelectItem value="inventory">Envanter</SelectItem>
                    <SelectItem value="customer">Müşteri</SelectItem>
                    <SelectItem value="production">Üretim</SelectItem>
                    <SelectItem value="logistics">Lojistik</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Durum" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Durumlar</SelectItem>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="loading">Yükleniyor</SelectItem>
                    <SelectItem value="error">Hata</SelectItem>
                    <SelectItem value="paused">Duraklat</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrele
                </Button>
                <Button size="sm">
                  <Monitor className="h-4 w-4 mr-2" />
                  Yeni Widget
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Analytics Widgets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredWidgets.map((widget) => (
              <Card 
                key={widget.id} 
                className={`hover:shadow-lg transition-shadow cursor-pointer ${
                  widget.size === 'large' ? 'md:col-span-2' : 
                  widget.size === 'xlarge' ? 'md:col-span-3' : ''
                }`}
                onClick={() => handleWidgetView(widget)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{widget.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {widget.description}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className={`text-xs ${getStatusColor(widget.status)}`}>
                        {widget.status === 'active' ? 'Aktif' :
                         widget.status === 'loading' ? 'Yükleniyor' :
                         widget.status === 'error' ? 'Hata' : 'Duraklat'}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${getCategoryColor(widget.category)}`}>
                        {widget.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Widget Data Preview */}
                    {widget.type === 'metric' && (
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {Object.entries(widget.data).map(([key, value]) => (
                          <div key={key}>
                            <span className="text-gray-500 capitalize">{key}:</span>
                            <p className="font-medium">{value as string}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {widget.type === 'chart' && (
                      <div className="text-center py-8">
                        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Grafik Görünümü</p>
                      </div>
                    )}
                    
                    {widget.type === 'gauge' && (
                      <div className="text-center py-8">
                        <Activity className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          {widget.data.value}% / {widget.data.target}%
                        </p>
                      </div>
                    )}

                    {widget.type === 'heatmap' && (
                      <div className="text-center py-8">
                        <Layers className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Isı Haritası Görünümü</p>
                      </div>
                    )}
                    
                    {/* Widget Configuration */}
                    <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                      <div className="flex items-center gap-2">
                        {widget.config.autoRefresh && (
                          <span className="flex items-center gap-1">
                            <RefreshCw className="h-3 w-3" />
                            {widget.config.refreshRate}s
                          </span>
                        )}
                      </div>
                      <span>
                        {new Date(widget.lastUpdate).toLocaleString('tr-TR')}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Hızlı Aksiyonlar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span className="text-sm">Yeni Dashboard</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Brain className="h-6 w-6" />
                  <span className="text-sm">ML Model</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  <span className="text-sm">Özel Rapor</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col gap-2">
                  <Settings className="h-6 w-6" />
                  <span className="text-sm">Veri Kaynağı</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          {/* ML Models Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModels.map((model) => (
              <Card key={model.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        {getModelTypeIcon(model.type)}
                        {model.name}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {model.description}
                      </CardDescription>
                    </div>
                    <Badge className={`text-xs ${getStatusColor(model.status)}`}>
                      {model.status === 'trained' ? 'Eğitildi' :
                       model.status === 'training' ? 'Eğitiliyor' :
                       model.status === 'error' ? 'Hata' : 'Bekliyor'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Tip:</span>
                        <p className="font-medium capitalize">{model.type}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Doğruluk:</span>
                        <p className="font-medium">
                          {model.accuracy > 0 ? `%${model.accuracy.toFixed(1)}` : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Hedef:</span>
                        <p className="font-medium">{model.targetVariable}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Özellikler:</span>
                        <p className="font-medium">{model.features.length} adet</p>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      <p>Veri Kaynağı: {model.dataSource}</p>
                      {model.lastTrained && (
                        <p>Son Eğitim: {new Date(model.lastTrained).toLocaleString('tr-TR')}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2">
                      <Button size="sm" variant="outline" onClick={() => handleModelView(model)}>
                        <Eye className="h-3 w-3 mr-1" />
                        Detay
                      </Button>
                      {model.status === 'trained' && (
                        <Button size="sm">
                          <Play className="h-3 w-3 mr-1" />
                          Çalıştır
                        </Button>
                      )}
                      {model.status === 'pending' && (
                        <Button size="sm" variant="outline">
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Eğit
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Model Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Model Performans Özeti
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <h3 className="text-2xl font-bold text-green-900">4</h3>
                  <p className="text-sm text-green-700">Aktif Model</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <h3 className="text-2xl font-bold text-blue-900">88.6%</h3>
                  <p className="text-sm text-blue-700">Ortalama Doğruluk</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <h3 className="text-2xl font-bold text-purple-900">1</h3>
                  <p className="text-sm text-purple-700">Eğitimde</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <h3 className="text-2xl font-bold text-orange-900">24h</h3>
                  <p className="text-sm text-orange-700">Son Güncelleme</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          {/* Custom Reports */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        {getVisualizationIcon(report.visualizationType)}
                        {report.name}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {report.description}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={report.isPublic ? "default" : "secondary"} className="text-xs">
                        {report.isPublic ? 'Genel' : 'Özel'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Görselleştirme:</span>
                        <p className="font-medium capitalize">{report.visualizationType}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Veri Kaynakları:</span>
                        <p className="font-medium">{report.dataSource.length} adet</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Filtreler:</span>
                        <p className="font-medium">{report.filters.length} adet</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Oluşturan:</span>
                        <p className="font-medium">{report.createdBy}</p>
                      </div>
                    </div>
                    
                    {report.schedule && (
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm font-medium text-blue-900">Otomatik Çalıştırma</p>
                        <p className="text-xs text-blue-700">
                          {report.schedule.frequency} - {report.schedule.time}
                        </p>
                        <p className="text-xs text-blue-700">
                          {report.schedule.recipients.length} alıcı
                        </p>
                      </div>
                    )}
                    
                    <div className="text-xs text-gray-500">
                      <p>Oluşturulma: {new Date(report.createdAt).toLocaleString('tr-TR')}</p>
                      {report.lastRun && (
                        <p>Son Çalıştırma: {new Date(report.lastRun).toLocaleString('tr-TR')}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2">
                      <Button size="sm" variant="outline" onClick={() => handleReportView(report)}>
                        <Eye className="h-3 w-3 mr-1" />
                        Görüntüle
                      </Button>
                      <Button size="sm">
                        <Play className="h-3 w-3 mr-1" />
                        Çalıştır
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Report Builder Quick Start */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Rapor Oluşturucu
              </CardTitle>
              <CardDescription>
                Drag-and-drop ile hızlı rapor oluşturma
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Özel Rapor Oluşturucu</p>
                <p className="text-gray-600 mb-4">
                  Görsel rapor oluşturma araçları burada yer alacak
                </p>
                <Button>
                  <Zap className="h-4 w-4 mr-2" />
                  Yeni Rapor Oluştur
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Akıllı İçgörüler
              </CardTitle>
              <CardDescription>
                Yapay zeka destekli öngörüler ve öneriler
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">AI İçgörü Motoru</p>
                <p className="text-gray-600 mb-4">
                  Otomatik trend analizi, anomali tespit ve akıllı öneriler
                </p>
                <Button>
                  <Zap className="h-4 w-4 mr-2" />
                  İçgörüleri Keşfet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Widget Detail Dialog */}
      <Dialog open={isWidgetDialogOpen} onOpenChange={setIsWidgetDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              {selectedWidget?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedWidget?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedWidget && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <p className="text-sm capitalize">{selectedWidget.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Tip</Label>
                    <p className="text-sm capitalize">{selectedWidget.type}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Boyut</Label>
                    <p className="text-sm capitalize">{selectedWidget.size}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">
                      <Badge className={`text-xs ${getStatusColor(selectedWidget.status)}`}>
                        {selectedWidget.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Yenileme</Label>
                    <p className="text-sm">
                      {selectedWidget.config.autoRefresh ? 
                        `${selectedWidget.config.refreshRate}s otomatik` : 'Manuel'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Son Güncelleme</Label>
                    <p className="text-sm">
                      {new Date(selectedWidget.lastUpdate).toLocaleString('tr-TR')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-6 bg-gray-50">
                <p className="text-center text-gray-500 py-8">
                  Widget önizlemesi ve konfigürasyonu burada gösterilecek
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsWidgetDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Ayarlar
            </Button>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Model Detail Dialog */}
      <Dialog open={isModelDialogOpen} onOpenChange={setIsModelDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {selectedModel?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedModel?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedModel && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Model Tipi</Label>
                    <p className="text-sm capitalize">{selectedModel.type}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <p className="text-sm capitalize">{selectedModel.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Hedef Değişken</Label>
                    <p className="text-sm">{selectedModel.targetVariable}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">
                      <Badge className={`text-xs ${getStatusColor(selectedModel.status)}`}>
                        {selectedModel.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Doğruluk</Label>
                    <p className="text-sm">
                      {selectedModel.accuracy > 0 ? `%${selectedModel.accuracy.toFixed(1)}` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Veri Kaynağı</Label>
                    <p className="text-sm">{selectedModel.dataSource}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Özellikler</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedModel.features.map((feature, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="border rounded-lg p-6 bg-gray-50">
                <p className="text-center text-gray-500 py-8">
                  Model performans metrikleri ve grafikleri burada gösterilecek
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModelDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              İndir
            </Button>
            <Button>
              <Play className="h-4 w-4 mr-2" />
              Çalıştır
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                    <Label className="text-sm font-medium text-gray-600">Görselleştirme</Label>
                    <p className="text-sm capitalize">{selectedReport.visualizationType}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Veri Kaynakları</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedReport.dataSource.map((source, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {source}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Erişim</Label>
                    <Badge variant={selectedReport.isPublic ? "default" : "secondary"} className="text-xs">
                      {selectedReport.isPublic ? 'Genel' : 'Özel'}
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Oluşturan</Label>
                    <p className="text-sm">{selectedReport.createdBy}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Oluşturulma</Label>
                    <p className="text-sm">
                      {new Date(selectedReport.createdAt).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  {selectedReport.lastRun && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Son Çalıştırma</Label>
                      <p className="text-sm">
                        {new Date(selectedReport.lastRun).toLocaleString('tr-TR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              
              {selectedReport.schedule && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Otomatik Çalıştırma Ayarları</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700">Sıklık:</span>
                      <p className="font-medium">{selectedReport.schedule.frequency}</p>
                    </div>
                    <div>
                      <span className="text-blue-700">Saat:</span>
                      <p className="font-medium">{selectedReport.schedule.time}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="text-blue-700">Alıcılar:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedReport.schedule.recipients.map((recipient, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {recipient}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              <div className="border rounded-lg p-6 bg-gray-50">
                <p className="text-center text-gray-500 py-8">
                  Rapor önizlemesi ve SQL sorgusu burada gösterilecek
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReportDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Share2 className="h-4 w-4 mr-2" />
              Paylaş
            </Button>
            <Button>
              <Play className="h-4 w-4 mr-2" />
              Çalıştır
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}