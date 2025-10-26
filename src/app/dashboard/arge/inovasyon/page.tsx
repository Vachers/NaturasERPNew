"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { 
  Lightbulb,
  Sparkles,
  Rocket,
  Target,
  Award,
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  Shield,
  FileCheck,
  Globe,
  Zap,
  Brain,
  Star,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Share2,
  Download,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  BarChart3,
  PieChart,
  Activity,
  Workflow,
  Cog,
  Database,
  ChartArea,
  Trophy,
  Crown,
  Fingerprint,
  BookOpen,
  FlaskConical
} from "lucide-react"

interface Innovation {
  id: string
  title: string
  description: string
  category: "product_innovation" | "process_innovation" | "organizational_innovation" | "marketing_innovation" | "social_innovation"
  type: "incremental" | "radical" | "breakthrough" | "disruptive"
  stage: "ideation" | "concept" | "development" | "prototype" | "testing" | "commercialization" | "market_launch"
  status: "active" | "on_hold" | "completed" | "cancelled" | "under_review"
  priority: "low" | "medium" | "high" | "critical"
  submissionDate: string
  submittedBy: string
  assignedTo: string[]
  department: string
  estimatedValue: number
  investmentRequired: number
  innovationScore: number // 1-100
  marketPotential: "low" | "medium" | "high" | "very_high"
  technicalFeasibility: "low" | "medium" | "high" | "very_high"
  competitiveAdvantage: "none" | "minor" | "significant" | "game_changing"
  timeline: {
    milestones: {
      name: string
      targetDate: string
      status: "pending" | "in_progress" | "completed"
    }[]
  }
  resources: {
    budget: number
    personnel: number
    equipment: string[]
  }
  risks: {
    technical: string[]
    market: string[]
    financial: string[]
    regulatory: string[]
  }
  intellectualProperty: {
    patents: {
      title: string
      number?: string
      status: "idea" | "application" | "pending" | "granted"
      value: number
    }[]
    trademarks: {
      name: string
      status: "pending" | "registered"
    }[]
  }
  successMetrics: {
    metric: string
    target: string
    current: string
    unit: string
  }[]
  collaborators: string[]
  marketImpact: string
  sustainabilityScore: number // 1-100
}

const mockInnovations: Innovation[] = [
  {
    id: "INV-001",
    title: "Akıllı Malzeme Sensörü Teknolojisi",
    description: "IoT tabanlı akıllı sensörler ile malzeme kalitesini gerçek zamanlı olarak izleyen ve optimize eden sistem.",
    category: "product_innovation",
    type: "breakthrough",
    stage: "prototype",
    status: "active",
    priority: "critical",
    submissionDate: "2024-01-15T00:00:00Z",
    submittedBy: "Dr. Ayşe Kaya",
    assignedTo: ["Dr. Mehmet Özkan", "Mühendis Ali Veli", "Yazılımcı Zeynep Yurt"],
    department: "AR-GE",
    estimatedValue: 2500000,
    investmentRequired: 850000,
    innovationScore: 92,
    marketPotential: "very_high",
    technicalFeasibility: "high",
    competitiveAdvantage: "game_changing",
    timeline: {
      milestones: [
        { name: "Konsept Geliştirme", targetDate: "2024-02-28", status: "completed" },
        { name: "Prototip Üretimi", targetDate: "2024-05-15", status: "in_progress" },
        { name: "Test ve Doğrulama", targetDate: "2024-07-30", status: "pending" },
        { name: "Pilot Uygulama", targetDate: "2024-09-30", status: "pending" },
        { name: "Ticari Lansma", targetDate: "2024-12-15", status: "pending" }
      ]
    },
    resources: {
      budget: 850000,
      personnel: 8,
      equipment: ["IoT Sensörleri", "Test Ekipmanları", "Yazılım Lisansları"]
    },
    risks: {
      technical: ["Sensör kalibrasyonu zorlukları", "Veri güvenliği endişeleri"],
      market: ["Rekabet yoğunluğu", "Müşteri adaptasyon süresi"],
      financial: ["Yatırım geri dönüşü belirsizliği"],
      regulatory: ["IoT cihaz sertifikasyon süreci"]
    },
    intellectualProperty: {
      patents: [
        { title: "Akıllı Malzeme İzleme Sistemi", status: "application", value: 500000 },
        { title: "Gerçek Zamanlı Kalite Algoritması", status: "idea", value: 300000 }
      ],
      trademarks: [
        { name: "SmartMaterial Pro", status: "pending" }
      ]
    },
    successMetrics: [
      { metric: "Kalite İyileşme", target: "35", current: "22", unit: "%" },
      { metric: "Maliyet Azaltma", target: "25", current: "8", unit: "%" },
      { metric: "Üretkenlik Artışı", target: "40", current: "15", unit: "%" }
    ],
    collaborators: ["İTÜ", "ODTÜ Teknopark", "Bosch"],
    marketImpact: "Endüstriyel üretimde kalite kontrol paradigmasını değiştirecek",
    sustainabilityScore: 85
  },
  {
    id: "INV-002",
    title: "Sürdürülebilir Ambalaj Çözümü",
    description: "Tamamen biyobozunur ve geri dönüştürülebilir malzemelerden üretilen yenilikçi ambalaj sistemleri.",
    category: "product_innovation",
    type: "radical",
    stage: "development",
    status: "active",
    priority: "high",
    submissionDate: "2023-11-20T00:00:00Z",
    submittedBy: "Dr. Elif Yıldız",
    assignedTo: ["Kimya Mühendisi Okan Demir", "Tasarımcı Selin Kaya"],
    department: "Sürdürülebilirlik",
    estimatedValue: 1800000,
    investmentRequired: 650000,
    innovationScore: 78,
    marketPotential: "high",
    technicalFeasibility: "medium",
    competitiveAdvantage: "significant",
    timeline: {
      milestones: [
        { name: "Malzeme Araştırması", targetDate: "2024-01-31", status: "completed" },
        { name: "Formülasyon Geliştirme", targetDate: "2024-04-15", status: "completed" },
        { name: "Prototip Test", targetDate: "2024-06-30", status: "in_progress" },
        { name: "Üretim Skalası", targetDate: "2024-09-15", status: "pending" },
        { name: "Pazar Lansmanı", targetDate: "2024-11-30", status: "pending" }
      ]
    },
    resources: {
      budget: 650000,
      personnel: 6,
      equipment: ["Ekstrüzyon Makinesi", "Test Ekipmanları", "Kalite Kontrol Cihazları"]
    },
    risks: {
      technical: ["Malzeme dayanıklılığı", "Üretim prosesi karmaşıklığı"],
      market: ["Tüketici kabulü", "Fiyat rekabeti"],
      financial: ["Üretim maliyeti yüksekliği"],
      regulatory: ["Gıda güvenliği sertifikasyonu"]
    },
    intellectualProperty: {
      patents: [
        { title: "Biyobozunur Ambalaj Kompoziti", status: "pending", value: 400000 }
      ],
      trademarks: [
        { name: "EcoPack", status: "registered" },
        { name: "GreenWrap", status: "pending" }
      ]
    },
    successMetrics: [
      { metric: "Biyobozunma Süresi", target: "60", current: "75", unit: "gün" },
      { metric: "Maliyet Paritesi", target: "105", current: "120", unit: "%" },
      { metric: "Karbon Ayak İzi Azalma", target: "70", current: "45", unit: "%" }
    ],
    collaborators: ["Ege Üniversitesi", "TÜBİTAK MAM"],
    marketImpact: "Ambalaj endüstrisinde sürdürülebilirlik standardını yükseltecek",
    sustainabilityScore: 95
  },
  {
    id: "INV-003",
    title: "Dijital Çalışan Deneyimi Platformu",
    description: "AI destekli çalışan memnuniyeti ve verimlilik artırma platformu ile personel yönetiminde devrim.",
    category: "organizational_innovation",
    type: "disruptive",
    stage: "testing",
    status: "active",
    priority: "medium",
    submissionDate: "2024-02-10T00:00:00Z",
    submittedBy: "İK Müdürü Pınar Koç",
    assignedTo: ["Yazılım Mimarı Kemal Arslan", "UX Tasarımcı Gizem Aydın"],
    department: "İnsan Kaynakları",
    estimatedValue: 1200000,
    investmentRequired: 420000,
    innovationScore: 84,
    marketPotential: "medium",
    technicalFeasibility: "high",
    competitiveAdvantage: "significant",
    timeline: {
      milestones: [
        { name: "Platform Tasarımı", targetDate: "2024-03-30", status: "completed" },
        { name: "MVP Geliştirme", targetDate: "2024-05-31", status: "completed" },
        { name: "Beta Test", targetDate: "2024-07-15", status: "in_progress" },
        { name: "Tam Entegrasyon", targetDate: "2024-08-30", status: "pending" },
        { name: "Şirket Geneli Kullanım", targetDate: "2024-10-15", status: "pending" }
      ]
    },
    resources: {
      budget: 420000,
      personnel: 5,
      equipment: ["Yazılım Lisansları", "Cloud Altyapı", "Analytics Tools"]
    },
    risks: {
      technical: ["Veri entegrasyonu zorluğu"],
      market: ["Çalışan direnç"],
      financial: ["ROI belirsizliği"],
      regulatory: ["KVKK uyumluluk"]
    },
    intellectualProperty: {
      patents: [
        { title: "AI Destekli Çalışan Analiz Sistemi", status: "idea", value: 200000 }
      ],
      trademarks: [
        { name: "WorkSmart", status: "pending" }
      ]
    },
    successMetrics: [
      { metric: "Çalışan Memnuniyeti", target: "85", current: "72", unit: "%" },
      { metric: "Verimlilik Artışı", target: "20", current: "12", unit: "%" },
      { metric: "Personel Devir Azalma", target: "30", current: "15", unit: "%" }
    ],
    collaborators: ["Boğaziçi Üniversitesi Bilgisayar Mühendisliği"],
    marketImpact: "İK yönetiminde veri güdümlü karar verme kültürü oluşturacak",
    sustainabilityScore: 60
  },
  {
    id: "INV-004",
    title: "Blockchain Tabanlı Tedarik Zinciri",
    description: "Şeffaf, güvenli ve izlenebilir tedarik zinciri yönetimi için blockchain teknolojisi entegrasyonu.",
    category: "process_innovation",
    type: "breakthrough",
    stage: "concept",
    status: "under_review",
    priority: "medium",
    submissionDate: "2024-03-05T00:00:00Z",
    submittedBy: "Tedarik Zinciri Müdürü Murat Şen",
    assignedTo: ["Blockchain Geliştiricisi Barış Özdemir"],
    department: "Operasyon",
    estimatedValue: 3200000,
    investmentRequired: 1150000,
    innovationScore: 88,
    marketPotential: "very_high",
    technicalFeasibility: "medium",
    competitiveAdvantage: "game_changing",
    timeline: {
      milestones: [
        { name: "Fizibilite Çalışması", targetDate: "2024-04-30", status: "in_progress" },
        { name: "Prototip Geliştirme", targetDate: "2024-08-15", status: "pending" },
        { name: "Pilot Test", targetDate: "2024-11-30", status: "pending" },
        { name: "Aşamalı Uygulama", targetDate: "2025-03-31", status: "pending" },
        { name: "Tam Entegrasyon", targetDate: "2025-07-15", status: "pending" }
      ]
    },
    resources: {
      budget: 1150000,
      personnel: 7,
      equipment: ["Blockchain Altyapısı", "Güvenlik Sistemleri", "API Geliştirme Tools"]
    },
    risks: {
      technical: ["Blockchain skalabilite", "Enerji tüketimi"],
      market: ["Tedarikçi adaptasyon", "Endüstri standardı eksikliği"],
      financial: ["Yüksek başlangıç yatırımı"],
      regulatory: ["Kripto regülasyon belirsizliği"]
    },
    intellectualProperty: {
      patents: [
        { title: "Blockchain Tedarik Zinciri Sistemi", status: "idea", value: 800000 }
      ],
      trademarks: [
        { name: "ChainTrace", status: "pending" }
      ]
    },
    successMetrics: [
      { metric: "Tedarik Şeffaflığı", target: "95", current: "45", unit: "%" },
      { metric: "İzlenebilirlik Süresi", target: "5", current: "48", unit: "saat" },
      { metric: "Dolandırıcılık Azalma", target: "80", current: "0", unit: "%" }
    ],
    collaborators: ["IBM Blockchain", "Ethereum Foundation"],
    marketImpact: "Endüstriyel tedarik zincirinde güven ve şeffaflık standardını yeniden tanımlayacak",
    sustainabilityScore: 75
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "active": return <Activity className="h-4 w-4 text-green-600" />
    case "completed": return <CheckCircle className="h-4 w-4 text-blue-600" />
    case "on_hold": return <Clock className="h-4 w-4 text-yellow-600" />
    case "cancelled": return <XCircle className="h-4 w-4 text-red-600" />
    case "under_review": return <AlertTriangle className="h-4 w-4 text-orange-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    active: "default",
    completed: "default",
    on_hold: "secondary",
    cancelled: "destructive",
    under_review: "outline"
  } as const
  
  const labels = {
    active: "Aktif",
    completed: "Tamamlandı",
    on_hold: "Beklemede",
    cancelled: "İptal",
    under_review: "İnceleme"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "product_innovation": return <Rocket className="h-4 w-4 text-blue-600" />
    case "process_innovation": return <Workflow className="h-4 w-4 text-green-600" />
    case "organizational_innovation": return <Users className="h-4 w-4 text-purple-600" />
    case "marketing_innovation": return <TrendingUp className="h-4 w-4 text-orange-600" />
    case "social_innovation": return <Globe className="h-4 w-4 text-teal-600" />
    default: return <Lightbulb className="h-4 w-4 text-gray-600" />
  }
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case "breakthrough": return <Crown className="h-4 w-4 text-purple-600" />
    case "radical": return <Zap className="h-4 w-4 text-yellow-600" />
    case "disruptive": return <Sparkles className="h-4 w-4 text-red-600" />
    case "incremental": return <TrendingUp className="h-4 w-4 text-green-600" />
    default: return <Lightbulb className="h-4 w-4 text-gray-600" />
  }
}

const getStageProgress = (stage: string): number => {
  const stageMap = {
    ideation: 15,
    concept: 30,
    development: 50,
    prototype: 65,
    testing: 80,
    commercialization: 90,
    market_launch: 100
  }
  return stageMap[stage as keyof typeof stageMap] || 0
}

const getStageBadge = (stage: string) => {
  const labels = {
    ideation: "Fikir",
    concept: "Konsept", 
    development: "Geliştirme",
    prototype: "Prototip",
    testing: "Test",
    commercialization: "Ticarileştirme",
    market_launch: "Pazar Lansmanı"
  }
  return <Badge variant="outline">{labels[stage as keyof typeof labels] || stage}</Badge>
}

export default function InnovationPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")

  const filteredInnovations = mockInnovations.filter(innovation => {
    const matchesSearch = innovation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         innovation.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         innovation.submittedBy.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || innovation.status === selectedStatus
    const matchesCategory = selectedCategory === "all" || innovation.category === selectedCategory
    const matchesType = selectedType === "all" || innovation.type === selectedType
    
    return matchesSearch && matchesStatus && matchesCategory && matchesType
  })

  const innovationStats = {
    total: mockInnovations.length,
    active: mockInnovations.filter(i => i.status === "active").length,
    completed: mockInnovations.filter(i => i.status === "completed").length,
    totalValue: mockInnovations.reduce((sum, i) => sum + i.estimatedValue, 0),
    totalInvestment: mockInnovations.reduce((sum, i) => sum + i.investmentRequired, 0),
    avgInnovationScore: Math.round(mockInnovations.reduce((sum, i) => sum + i.innovationScore, 0) / mockInnovations.length),
    totalPatents: mockInnovations.reduce((sum, i) => sum + i.intellectualProperty.patents.length, 0),
    highPotential: mockInnovations.filter(i => i.marketPotential === "very_high" || i.marketPotential === "high").length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AR-GE İnovasyon</h1>
          <p className="text-gray-600 mt-1">
            İnovasyon fikirlerini yönetin ve fikri mülkiyet portföyünüzü takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            İnovasyon Raporu
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni İnovasyon
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam İnovasyon</p>
                <p className="text-2xl font-bold text-gray-900">{innovationStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {innovationStats.active} aktif proje
                </p>
              </div>
              <Lightbulb className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">İnovasyon Skoru</p>
                <p className="text-2xl font-bold text-purple-600">{innovationStats.avgInnovationScore}/100</p>
                <p className="text-xs text-gray-500 mt-1">
                  Ortalama skor
                </p>
              </div>
              <Star className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tahmini Değer</p>
                <p className="text-2xl font-bold text-green-600">
                  ₺{(innovationStats.totalValue / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Pazar potansiyeli
                </p>
              </div>
              <Trophy className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Patent Sayısı</p>
                <p className="text-2xl font-bold text-orange-600">{innovationStats.totalPatents}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Fikri mülkiyet
                </p>
              </div>
              <Shield className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Innovation Pipeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="h-5 w-5" />
            İnovasyon Boru Hattı
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-4 text-center">
            {["ideation", "concept", "development", "prototype", "testing", "commercialization"].map((stage, index) => {
              const stageCount = mockInnovations.filter(i => i.stage === stage).length
              const stageLabel = {
                ideation: "Fikir",
                concept: "Konsept",
                development: "Geliştirme", 
                prototype: "Prototip",
                testing: "Test",
                commercialization: "Ticari"
              }[stage]
              
              return (
                <div key={stage} className="relative">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center mb-2 ${
                      stageCount > 0 
                        ? "bg-blue-100 border-blue-500 text-blue-600" 
                        : "bg-gray-100 border-gray-300 text-gray-500"
                    }`}>
                      <span className="font-bold">{stageCount}</span>
                    </div>
                    <p className="text-sm font-medium">{stageLabel}</p>
                  </div>
                  {index < 5 && (
                    <div className="absolute top-6 left-full w-full h-0.5 bg-gray-300 -translate-y-1/2 -translate-x-1/2"></div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="İnovasyon ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="under_review">İnceleme</SelectItem>
                <SelectItem value="on_hold">Beklemede</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                <SelectItem value="product_innovation">Ürün İnovasyonu</SelectItem>
                <SelectItem value="process_innovation">Süreç İnovasyonu</SelectItem>
                <SelectItem value="organizational_innovation">Organizasyonel</SelectItem>
                <SelectItem value="marketing_innovation">Pazarlama</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="İnovasyon Türü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                <SelectItem value="breakthrough">Atılım</SelectItem>
                <SelectItem value="radical">Radikal</SelectItem>
                <SelectItem value="disruptive">Yıkıcı</SelectItem>
                <SelectItem value="incremental">Arttırımsal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Innovations List */}
      <div className="space-y-4">
        {filteredInnovations.map((innovation) => (
          <Card key={innovation.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex flex-col items-center gap-2">
                    {getCategoryIcon(innovation.category)}
                    {getTypeIcon(innovation.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{innovation.title}</h3>
                      {getStatusBadge(innovation.status)}
                      {getStageBadge(innovation.stage)}
                      <Badge variant="outline" className="text-xs">
                        {innovation.id}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                      {innovation.description}
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Gönderen:</span> {innovation.submittedBy}
                      </div>
                      <div>
                        <span className="font-medium">Departman:</span> {innovation.department}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(innovation.submissionDate).toLocaleDateString('tr-TR')}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Takım:</span>
                        <Users className="h-3 w-3" />
                        <span>{innovation.assignedTo.length + 1} kişi</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                      <div>
                        <span className="font-medium">Tahmini Değer:</span> ₺{(innovation.estimatedValue / 1000000).toFixed(1)}M
                      </div>
                      <div>
                        <span className="font-medium">Yatırım:</span> ₺{(innovation.investmentRequired / 1000).toFixed(0)}K
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">İnovasyon Skoru:</span>
                        <Badge variant="outline" className={`text-xs ${
                          innovation.innovationScore >= 90 ? "bg-green-50 text-green-700" :
                          innovation.innovationScore >= 75 ? "bg-blue-50 text-blue-700" :
                          innovation.innovationScore >= 60 ? "bg-yellow-50 text-yellow-700" :
                          "bg-gray-50 text-gray-700"
                        }`}>
                          {innovation.innovationScore}/100
                        </Badge>
                      </div>
                      <div>
                        <span className="font-medium">Sürdürülebilirlik:</span> {innovation.sustainabilityScore}/100
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium">Aşama İlerlemesi ({getStageBadge(innovation.stage)})</span>
                        <span className="text-gray-900 font-semibold">{getStageProgress(innovation.stage)}%</span>
                      </div>
                      <Progress value={getStageProgress(innovation.stage)} className="w-full" />
                    </div>

                    <Tabs defaultValue="metrics" className="w-full">
                      <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="metrics" className="text-xs">Metrikler</TabsTrigger>
                        <TabsTrigger value="resources" className="text-xs">Kaynaklar</TabsTrigger>
                        <TabsTrigger value="ip" className="text-xs">Fikri Mülkiyet</TabsTrigger>
                        <TabsTrigger value="risks" className="text-xs">Riskler</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="metrics" className="mt-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {innovation.successMetrics.map((metric, index) => (
                            <div key={index} className="p-3 bg-gray-50 rounded">
                              <p className="text-sm font-medium text-gray-900">{metric.metric}</p>
                              <div className="flex items-center justify-between mt-1">
                                <span className="text-xs text-gray-600">
                                  Hedef: {metric.target}{metric.unit}
                                </span>
                                <span className="text-xs font-medium text-blue-600">
                                  Mevcut: {metric.current}{metric.unit}
                                </span>
                              </div>
                              <Progress 
                                value={Math.min((parseFloat(metric.current) / parseFloat(metric.target)) * 100, 100)} 
                                className="mt-2" 
                              />
                            </div>
                          ))}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="resources" className="mt-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="font-medium text-gray-900 mb-2">Bütçe</p>
                            <div className="flex items-center gap-2">
                              <DollarSign className="h-4 w-4 text-green-600" />
                              <span>₺{(innovation.resources.budget / 1000).toFixed(0)}K</span>
                            </div>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 mb-2">Personel</p>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-blue-600" />
                              <span>{innovation.resources.personnel} kişi</span>
                            </div>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 mb-2">Ekipmanlar</p>
                            <div className="space-y-1">
                              {innovation.resources.equipment.map((item, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs mr-1">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="ip" className="mt-3">
                        <div className="space-y-4 text-sm">
                          <div>
                            <p className="font-medium text-gray-900 mb-2">Patentler ({innovation.intellectualProperty.patents.length})</p>
                            {innovation.intellectualProperty.patents.map((patent, idx) => (
                              <div key={idx} className="flex items-center justify-between p-2 bg-blue-50 rounded mb-2">
                                <div>
                                  <p className="font-medium">{patent.title}</p>
                                  {patent.number && <p className="text-xs text-gray-600">{patent.number}</p>}
                                </div>
                                <div className="text-right">
                                  <Badge variant="outline" className="text-xs">
                                    {patent.status === "granted" ? "Verildi" :
                                     patent.status === "pending" ? "Beklemede" :
                                     patent.status === "application" ? "Başvuru" : "Fikir"}
                                  </Badge>
                                  <p className="text-xs text-gray-600 mt-1">₺{(patent.value / 1000).toFixed(0)}K</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {innovation.intellectualProperty.trademarks.length > 0 && (
                            <div>
                              <p className="font-medium text-gray-900 mb-2">Markalar</p>
                              {innovation.intellectualProperty.trademarks.map((tm, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2 bg-purple-50 rounded mb-2">
                                  <span className="font-medium">{tm.name}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {tm.status === "registered" ? "Tescilli" : "Beklemede"}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="risks" className="mt-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          {Object.entries(innovation.risks).map(([category, risks]) => (
                            <div key={category}>
                              <p className="font-medium text-gray-900 mb-2 capitalize">
                                {category === "technical" ? "Teknik" :
                                 category === "market" ? "Pazar" :
                                 category === "financial" ? "Finansal" : "Regülasyon"} Riskleri
                              </p>
                              <div className="space-y-1">
                                {risks.map((risk: string, idx: number) => (
                                  <div key={idx} className="flex items-start gap-2 p-2 bg-red-50 rounded">
                                    <AlertTriangle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-red-700">{risk}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </TabsContent>
                    </Tabs>

                    <div className="mt-4 pt-3 border-t">
                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <span className="font-medium text-gray-900">Pazar Etkisi:</span>
                          <p className="text-gray-600 mt-1">{innovation.marketImpact}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-600">Pazar Potansiyeli:</span>
                            <Badge variant={
                              innovation.marketPotential === "very_high" ? "default" :
                              innovation.marketPotential === "high" ? "secondary" : "outline"
                            }>
                              {innovation.marketPotential === "very_high" ? "Çok Yüksek" :
                               innovation.marketPotential === "high" ? "Yüksek" :
                               innovation.marketPotential === "medium" ? "Orta" : "Düşük"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-600">Rekabet Avantajı:</span>
                            <Badge variant={
                              innovation.competitiveAdvantage === "game_changing" ? "default" :
                              innovation.competitiveAdvantage === "significant" ? "secondary" : "outline"
                            }>
                              {innovation.competitiveAdvantage === "game_changing" ? "Oyun Değiştirici" :
                               innovation.competitiveAdvantage === "significant" ? "Önemli" :
                               innovation.competitiveAdvantage === "minor" ? "Küçük" : "Yok"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 ml-4">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Detay
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-2" />
                    Düzenle
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="h-4 w-4 mr-2" />
                    Paylaş
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredInnovations.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">İnovasyon bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni bir inovasyon fikri ekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}