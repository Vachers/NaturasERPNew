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
  Beaker,
  Users,
  Calendar,
  Target,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  FileText,
  Download,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Star,
  DollarSign,
  BarChart3,
  Award,
  Zap,
  BookOpen,
  Microscope
} from "lucide-react"
import Link from "next/link"

interface RDProject {
  id: string
  title: string
  description: string
  category: "urun_gelistirme" | "proses_iyilestirme" | "malzeme_arastirma" | "teknoloji_transfer" | "yenilikci_cozumler"
  status: "planning" | "active" | "testing" | "completed" | "on_hold" | "cancelled"
  priority: "low" | "medium" | "high" | "critical"
  startDate: string
  endDate: string
  progress: number
  budget: number
  budgetUsed: number
  teamLead: string
  teamMembers: string[]
  department: string
  phase: string
  milestones: {
    id: string
    name: string
    dueDate: string
    status: "pending" | "in_progress" | "completed"
    progress: number
  }[]
  risks: {
    level: "low" | "medium" | "high"
    description: string
  }[]
  expectedOutcome: string
  businessImpact: "low" | "medium" | "high" | "critical"
  innovationLevel: number // 1-5
  technologyReadiness: number // 1-9 TRL scale
}

const mockProjects: RDProject[] = [
  {
    id: "RD-001",
    title: "Yeni Nesil Polimer Katkı Maddesi Geliştirme",
    description: "Mevcut polimer ürünlerimizin performansını %30 artıracak yenilikçi katkı maddesinin geliştirilmesi ve seri üretime geçiş süreci.",
    category: "urun_gelistirme",
    status: "active",
    priority: "high",
    startDate: "2024-01-15T00:00:00Z",
    endDate: "2024-06-15T00:00:00Z",
    progress: 65,
    budget: 450000,
    budgetUsed: 275000,
    teamLead: "Dr. Mehmet Kaya",
    teamMembers: ["Dr. Ayşe Demir", "Mühendis Ali Veli", "Tekniker Fatma Özkan", "Araştırmacı Emre Yılmaz"],
    department: "Malzeme Mühendisliği",
    phase: "Pilot Test",
    milestones: [
      { id: "M1", name: "Literatür Araştırması", dueDate: "2024-02-01", status: "completed", progress: 100 },
      { id: "M2", name: "Formülasyon Geliştirme", dueDate: "2024-03-15", status: "completed", progress: 100 },
      { id: "M3", name: "Laboratuvar Testleri", dueDate: "2024-04-30", status: "in_progress", progress: 80 },
      { id: "M4", name: "Pilot Üretim", dueDate: "2024-05-30", status: "pending", progress: 0 },
      { id: "M5", name: "Endüstriyel Test", dueDate: "2024-06-15", status: "pending", progress: 0 }
    ],
    risks: [
      { level: "medium", description: "Ham madde tedarik zinciri belirsizlikleri" },
      { level: "low", description: "Mevcut ekipman yetersizliği" }
    ],
    expectedOutcome: "Performansı %30 artırılmış yeni polimer katkı maddesi",
    businessImpact: "high",
    innovationLevel: 4,
    technologyReadiness: 6
  },
  {
    id: "RD-002",
    title: "Sürdürülebilir Üretim Prosesi Optimizasyonu",
    description: "Mevcut üretim süreçlerimizin çevre dostu hale getirilmesi ve enerji verimliliğinin %40 artırılması projesi.",
    category: "proses_iyilestirme",
    status: "testing",
    priority: "critical",
    startDate: "2023-11-01T00:00:00Z",
    endDate: "2024-04-30T00:00:00Z",
    progress: 85,
    budget: 680000,
    budgetUsed: 520000,
    teamLead: "Prof. Dr. Zeynep Aksoy",
    teamMembers: ["Süreç Mühendisi Ahmet Yurt", "Çevre Mühendisi Selin Kaya", "Enerji Uzmanı Barış Özdemir"],
    department: "Süreç Mühendisliği",
    phase: "Endüstriyel Test",
    milestones: [
      { id: "M1", name: "Mevcut Durum Analizi", dueDate: "2023-12-01", status: "completed", progress: 100 },
      { id: "M2", name: "Yeni Proses Tasarımı", dueDate: "2024-01-15", status: "completed", progress: 100 },
      { id: "M3", name: "Simülasyon Çalışmaları", dueDate: "2024-02-28", status: "completed", progress: 100 },
      { id: "M4", name: "Pilot Uygulama", dueDate: "2024-04-15", status: "in_progress", progress: 90 },
      { id: "M5", name: "Performans Değerlendirme", dueDate: "2024-04-30", status: "pending", progress: 0 }
    ],
    risks: [
      { level: "high", description: "Üretim hattında kesinti riski" },
      { level: "medium", description: "Yeni teknolojiye adaptasyon süreci" }
    ],
    expectedOutcome: "Enerji verimliliği %40 artırılmış sürdürülebilir üretim prosesi",
    businessImpact: "critical",
    innovationLevel: 3,
    technologyReadiness: 8
  },
  {
    id: "RD-003",
    title: "Nano-malzeme Tabanlı Kaplama Teknolojisi",
    description: "Yüzey işlemlerinde kullanılmak üzere nano-malzeme tabanlı gelişmiş kaplama teknolojisinin araştırılması ve geliştirilmesi.",
    category: "malzeme_arastirma",
    status: "planning",
    priority: "medium",
    startDate: "2024-03-01T00:00:00Z",
    endDate: "2024-12-31T00:00:00Z",
    progress: 15,
    budget: 320000,
    budgetUsed: 45000,
    teamLead: "Dr. Can Özkan",
    teamMembers: ["Nano-malzeme Uzmanı Dr. Elif Yıldız", "Yüzey Mühendisi Okan Demir"],
    department: "Malzeme Bilimi",
    phase: "Araştırma",
    milestones: [
      { id: "M1", name: "Teknoloji Araştırması", dueDate: "2024-04-01", status: "in_progress", progress: 60 },
      { id: "M2", name: "Malzeme Seçimi", dueDate: "2024-05-15", status: "pending", progress: 0 },
      { id: "M3", name: "Prototip Geliştirme", dueDate: "2024-08-30", status: "pending", progress: 0 },
      { id: "M4", name: "Test ve Değerlendirme", dueDate: "2024-11-30", status: "pending", progress: 0 },
      { id: "M5", name: "Ticari Fizibilite", dueDate: "2024-12-31", status: "pending", progress: 0 }
    ],
    risks: [
      { level: "high", description: "Nano-malzeme güvenlik standartları" },
      { level: "medium", description: "Yüksek üretim maliyeti riski" }
    ],
    expectedOutcome: "Patentli nano-kaplama teknolojisi",
    businessImpact: "medium",
    innovationLevel: 5,
    technologyReadiness: 3
  },
  {
    id: "RD-004",
    title: "Dijital İkiz Teknolojisi Entegrasyonu",
    description: "Üretim süreçlerimiz için dijital ikiz teknolojisinin geliştirilmesi ve IoT sensörleri ile gerçek zamanlı izleme sisteminin kurulması.",
    category: "teknoloji_transfer",
    status: "active",
    priority: "high",
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-08-31T00:00:00Z",
    progress: 42,
    budget: 850000,
    budgetUsed: 340000,
    teamLead: "Yazılım Mimarı Kemal Arslan",
    teamMembers: ["Sistem Analisti Pınar Koç", "IoT Uzmanı Murat Şen", "Veri Bilimci Gizem Aydın"],
    department: "Dijital Teknolojiler",
    phase: "Geliştirme",
    milestones: [
      { id: "M1", name: "Sistem Mimarisi", dueDate: "2024-02-15", status: "completed", progress: 100 },
      { id: "M2", name: "Sensör Ağı Kurulumu", dueDate: "2024-04-30", status: "in_progress", progress: 70 },
      { id: "M3", name: "Yazılım Geliştirme", dueDate: "2024-06-30", status: "in_progress", progress: 30 },
      { id: "M4", name: "Test ve Entegrasyon", dueDate: "2024-07-31", status: "pending", progress: 0 },
      { id: "M5", name: "Tam Operasyonel", dueDate: "2024-08-31", status: "pending", progress: 0 }
    ],
    risks: [
      { level: "medium", description: "Veri güvenliği ve siber güvenlik" },
      { level: "low", description: "Personel eğitimi süreci" }
    ],
    expectedOutcome: "Tam operasyonel dijital ikiz sistemi",
    businessImpact: "high",
    innovationLevel: 4,
    technologyReadiness: 5
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "active": return <Clock className="h-4 w-4 text-blue-600" />
    case "testing": return <Beaker className="h-4 w-4 text-purple-600" />
    case "planning": return <FileText className="h-4 w-4 text-gray-600" />
    case "on_hold": return <AlertTriangle className="h-4 w-4 text-orange-600" />
    case "cancelled": return <XCircle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    completed: "default",
    active: "default",
    testing: "secondary",
    planning: "outline",
    on_hold: "secondary",
    cancelled: "destructive"
  } as const
  
  const labels = {
    completed: "Tamamlandı",
    active: "Aktif",
    testing: "Test Aşamasında",
    planning: "Planlama",
    on_hold: "Beklemede",
    cancelled: "İptal Edildi"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "critical": return <Badge variant="destructive">Kritik</Badge>
    case "high": return <Badge variant="secondary" className="bg-red-100 text-red-800">Yüksek</Badge>
    case "medium": return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Orta</Badge>
    case "low": return <Badge variant="outline">Düşük</Badge>
    default: return <Badge variant="outline">Normal</Badge>
  }
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "urun_gelistirme": return <Lightbulb className="h-4 w-4 text-blue-600" />
    case "proses_iyilestirme": return <TrendingUp className="h-4 w-4 text-green-600" />
    case "malzeme_arastirma": return <Microscope className="h-4 w-4 text-purple-600" />
    case "teknoloji_transfer": return <Zap className="h-4 w-4 text-orange-600" />
    case "yenilikci_cozumler": return <Star className="h-4 w-4 text-yellow-600" />
    default: return <BookOpen className="h-4 w-4 text-gray-600" />
  }
}

const getCategoryLabel = (category: string) => {
  const labels = {
    urun_gelistirme: "Ürün Geliştirme",
    proses_iyilestirme: "Proses İyileştirme",
    malzeme_arastirma: "Malzeme Araştırması",
    teknoloji_transfer: "Teknoloji Transfer",
    yenilikci_cozumler: "Yenilikçi Çözümler"
  }
  return labels[category as keyof typeof labels] || category
}

export default function RDProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedPriority, setSelectedPriority] = useState<string>("all")

  const filteredProjects = mockProjects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.teamLead.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || project.status === selectedStatus
    const matchesCategory = selectedCategory === "all" || project.category === selectedCategory
    const matchesPriority = selectedPriority === "all" || project.priority === selectedPriority
    
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority
  })

  const projectStats = {
    total: mockProjects.length,
    active: mockProjects.filter(p => p.status === "active").length,
    completed: mockProjects.filter(p => p.status === "completed").length,
    testing: mockProjects.filter(p => p.status === "testing").length,
    planning: mockProjects.filter(p => p.status === "planning").length,
    totalBudget: mockProjects.reduce((sum, p) => sum + p.budget, 0),
    usedBudget: mockProjects.reduce((sum, p) => sum + p.budgetUsed, 0),
    avgProgress: Math.round(mockProjects.reduce((sum, p) => sum + p.progress, 0) / mockProjects.length),
    highImpact: mockProjects.filter(p => p.businessImpact === "high" || p.businessImpact === "critical").length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AR-GE Projeleri</h1>
          <p className="text-gray-600 mt-1">
            Araştırma ve geliştirme projelerini yönetin ve takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Proje
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Proje</p>
                <p className="text-2xl font-bold text-gray-900">{projectStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {projectStats.active} aktif proje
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
                <p className="text-sm font-medium text-gray-600">Ortalama İlerleme</p>
                <p className="text-2xl font-bold text-green-600">{projectStats.avgProgress}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  Genel proje ilerlemesi
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Bütçe Kullanımı</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.round((projectStats.usedBudget / projectStats.totalBudget) * 100)}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  ₺{(projectStats.usedBudget / 1000).toFixed(0)}K / ₺{(projectStats.totalBudget / 1000).toFixed(0)}K
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Yüksek Etki</p>
                <p className="text-2xl font-bold text-orange-600">{projectStats.highImpact}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Stratejik proje
                </p>
              </div>
              <Award className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Proje ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Proje Durumu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="testing">Test Aşamasında</SelectItem>
                <SelectItem value="planning">Planlama</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
                <SelectItem value="on_hold">Beklemede</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                <SelectItem value="urun_gelistirme">Ürün Geliştirme</SelectItem>
                <SelectItem value="proses_iyilestirme">Proses İyileştirme</SelectItem>
                <SelectItem value="malzeme_arastirma">Malzeme Araştırması</SelectItem>
                <SelectItem value="teknoloji_transfer">Teknoloji Transfer</SelectItem>
                <SelectItem value="yenilikci_cozumler">Yenilikçi Çözümler</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Öncelik" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Öncelikler</SelectItem>
                <SelectItem value="critical">Kritik</SelectItem>
                <SelectItem value="high">Yüksek</SelectItem>
                <SelectItem value="medium">Orta</SelectItem>
                <SelectItem value="low">Düşük</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Projects List */}
      <div className="space-y-4">
        {filteredProjects.map((project) => (
          <Card key={project.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  {getCategoryIcon(project.category)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{project.title}</h3>
                      {getStatusBadge(project.status)}
                      {getPriorityBadge(project.priority)}
                      <Badge variant="outline" className="text-xs">
                        {project.id}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Kategori:</span> {getCategoryLabel(project.category)}
                      </div>
                      <div>
                        <span className="font-medium">Takım Lideri:</span> {project.teamLead}
                      </div>
                      <div>
                        <span className="font-medium">Departman:</span> {project.department}
                      </div>
                      <div>
                        <span className="font-medium">Faz:</span> {project.phase}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(project.startDate).toLocaleDateString('tr-TR')} - {new Date(project.endDate).toLocaleDateString('tr-TR')}
                      </div>
                      <div>
                        <span className="font-medium">Bütçe:</span> ₺{(project.budget / 1000).toFixed(0)}K
                      </div>
                      <div>
                        <span className="font-medium">Kullanılan:</span> ₺{(project.budgetUsed / 1000).toFixed(0)}K ({Math.round((project.budgetUsed / project.budget) * 100)}%)
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">TRL:</span> 
                        <Badge variant="outline" className="text-xs">{project.technologyReadiness}</Badge>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium">Proje İlerlemesi</span>
                        <span className="text-gray-900 font-semibold">{project.progress}%</span>
                      </div>
                      <Progress value={project.progress} className="w-full" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">Takım Üyeleri:</span>
                        <div className="flex items-center gap-1 mt-1">
                          <Users className="h-3 w-3 text-gray-500" />
                          <span className="text-gray-600">{project.teamMembers.length} üye</span>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">Beklenen Sonuç:</span>
                        <p className="text-gray-600 mt-1">{project.expectedOutcome}</p>
                      </div>
                    </div>

                    {project.risks.length > 0 && (
                      <div className="mt-3">
                        <span className="font-medium text-gray-900">Riskler:</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {project.risks.map((risk, index) => (
                            <Badge 
                              key={index} 
                              variant="outline" 
                              className={`text-xs ${
                                risk.level === "high" ? "bg-red-50 text-red-700 border-red-200" :
                                risk.level === "medium" ? "bg-orange-50 text-orange-700 border-orange-200" :
                                "bg-yellow-50 text-yellow-700 border-yellow-200"
                              }`}
                            >
                              {risk.level === "high" ? "Yüksek" : risk.level === "medium" ? "Orta" : "Düşük"}: {risk.description}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Detay
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-2" />
                    Düzenle
                  </Button>
                </div>
              </div>

              {/* Milestones */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-sm text-gray-900 mb-3">Kilometre Taşları</h4>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                  {project.milestones.map((milestone) => (
                    <div key={milestone.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                      <div>
                        {milestone.status === "completed" && <CheckCircle className="h-4 w-4 text-green-600" />}
                        {milestone.status === "in_progress" && <Clock className="h-4 w-4 text-blue-600" />}
                        {milestone.status === "pending" && <Clock className="h-4 w-4 text-gray-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{milestone.name}</p>
                        <p className="text-xs text-gray-500">{new Date(milestone.dueDate).toLocaleDateString('tr-TR')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Proje bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni bir proje ekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}