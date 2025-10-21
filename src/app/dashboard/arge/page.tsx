"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Lightbulb,
  Microscope,
  FlaskConical,
  BeakerIcon as Beaker,
  Atom,
  TrendingUp,
  Target,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Users,
  Calendar,
  DollarSign,
  FileText,
  BookOpen,
  Award,
  Zap,
  Eye,
  Edit,
  Download,
  Plus,
  Search,
  Filter,
  BarChart3,
  PieChart,
  Activity,
  Star,
  Rocket,
  Brain
} from "lucide-react"
import Link from "next/link"

interface ResearchProject {
  id: string
  title: string
  description: string
  category: "product_development" | "process_improvement" | "material_research" | "sustainability" | "innovation"
  status: "planning" | "active" | "testing" | "review" | "completed" | "cancelled" | "on_hold"
  priority: "low" | "medium" | "high" | "strategic"
  startDate: string
  expectedEndDate: string
  actualEndDate?: string
  progress: number
  budget: number
  spent: number
  teamMembers: string[]
  leadResearcher: string
  sponsor: string
  milestones: number
  completedMilestones: number
  publications: number
  patents: number
  prototypes: number
  tags: string[]
  riskLevel: "low" | "medium" | "high"
  marketPotential: "low" | "medium" | "high" | "breakthrough"
  technicalFeasibility: number // 1-10
  commercialViability: number // 1-10
}

interface Innovation {
  id: string
  title: string
  description: string
  type: "product" | "process" | "service" | "technology"
  inventor: string
  submissionDate: string
  status: "submitted" | "under_review" | "approved" | "in_development" | "implemented" | "rejected"
  category: string
  expectedImpact: "low" | "medium" | "high" | "revolutionary"
  implementationCost: number
  potentialSavings: number
  timeToImplement: number // months
  votes: number
  department: string
}

const mockResearchProjects: ResearchProject[] = [
  {
    id: "RND-001",
    title: "Biyobozunur Polimer Geliştirme",
    description: "Çevre dostu, tamamen biyobozunur polimer malzemesi araştırması ve geliştirme projesi",
    category: "product_development",
    status: "active",
    priority: "strategic",
    startDate: "2024-01-15T00:00:00Z",
    expectedEndDate: "2024-12-31T23:59:59Z",
    progress: 68,
    budget: 2500000,
    spent: 1700000,
    teamMembers: ["Dr. Ali Demir", "Dr. Fatma Kaya", "Mühendis Can Özkan", "Teknisyen Elif Yılmaz"],
    leadResearcher: "Dr. Ali Demir",
    sponsor: "Şirket Yönetimi",
    milestones: 8,
    completedMilestones: 5,
    publications: 2,
    patents: 1,
    prototypes: 3,
    tags: ["Sürdürülebilirlik", "Polimer", "Çevre", "İnovasyon"],
    riskLevel: "medium",
    marketPotential: "breakthrough",
    technicalFeasibility: 7,
    commercialViability: 8
  },
  {
    id: "RND-002",
    title: "Akıllı Sensör Entegrasyonu",
    description: "IoT tabanlı akıllı sensör sistemleri ile üretim süreçlerinin optimizasyonu",
    category: "process_improvement",
    status: "testing",
    priority: "high",
    startDate: "2023-09-01T00:00:00Z",
    expectedEndDate: "2024-06-30T23:59:59Z",
    progress: 85,
    budget: 800000,
    spent: 650000,
    teamMembers: ["Dr. Mehmet Yılmaz", "Mühendis Ayşe Demir"],
    leadResearcher: "Dr. Mehmet Yılmaz",
    sponsor: "Üretim Departmanı",
    milestones: 6,
    completedMilestones: 5,
    publications: 1,
    patents: 0,
    prototypes: 2,
    tags: ["IoT", "Sensör", "Otomasyon", "Optimizasyon"],
    riskLevel: "low",
    marketPotential: "high",
    technicalFeasibility: 9,
    commercialViability: 7
  },
  {
    id: "RND-003",
    title: "Nano-Parçacık Katkı Maddeleri",
    description: "Nano teknoloji ile geliştirilmiş katkı maddeleri araştırması",
    category: "material_research",
    status: "planning",
    priority: "medium",
    startDate: "2024-03-01T00:00:00Z",
    expectedEndDate: "2025-02-28T23:59:59Z",
    progress: 15,
    budget: 1200000,
    spent: 180000,
    teamMembers: ["Dr. Zeynep Arslan", "Dr. Emre Şahin"],
    leadResearcher: "Dr. Zeynep Arslan",
    sponsor: "Ar-Ge Bütçesi",
    milestones: 10,
    completedMilestones: 1,
    publications: 0,
    patents: 0,
    prototypes: 0,
    tags: ["Nanoteknoloji", "Malzeme", "Katkı", "İleri Teknoloji"],
    riskLevel: "high",
    marketPotential: "medium",
    technicalFeasibility: 6,
    commercialViability: 6
  },
  {
    id: "RND-004",
    title: "Enerji Verimlilik Optimizasyonu",
    description: "Fabrika genelinde enerji tüketimini %30 azaltacak sistem geliştirme",
    category: "sustainability",
    status: "completed",
    priority: "high",
    startDate: "2023-03-15T00:00:00Z",
    expectedEndDate: "2024-01-31T23:59:59Z",
    actualEndDate: "2024-01-20T00:00:00Z",
    progress: 100,
    budget: 600000,
    spent: 580000,
    teamMembers: ["Dr. Mehmet Yılmaz", "Mühendis Fatma Kaya", "Teknisyen Ali Can"],
    leadResearcher: "Dr. Mehmet Yılmaz",
    sponsor: "Çevre ve Sürdürülebilirlik",
    milestones: 5,
    completedMilestones: 5,
    publications: 3,
    patents: 2,
    prototypes: 1,
    tags: ["Enerji", "Verimlilik", "Sürdürülebilirlik", "Optimizasyon"],
    riskLevel: "low",
    marketPotential: "high",
    technicalFeasibility: 9,
    commercialViability: 9
  }
]

const mockInnovations: Innovation[] = [
  {
    id: "INN-001",
    title: "Otomatik Kalite Kontrol Sistemi",
    description: "AI tabanlı görüntü işleme ile otomatik kalite kontrol sistemi",
    type: "technology",
    inventor: "Mühendis Ayşe Demir",
    submissionDate: "2024-01-18T00:00:00Z",
    status: "approved",
    category: "Kalite Güvence",
    expectedImpact: "high",
    implementationCost: 350000,
    potentialSavings: 800000,
    timeToImplement: 8,
    votes: 15,
    department: "Kalite Güvence"
  },
  {
    id: "INN-002",
    title: "Mobil Laboratuvar Takip Uygulaması",
    description: "Test sonuçları ve numune takibi için mobil uygulama",
    type: "service",
    inventor: "Dr. Ali Demir",
    submissionDate: "2024-01-20T00:00:00Z",
    status: "in_development",
    category: "Laboratuvar",
    expectedImpact: "medium",
    implementationCost: 120000,
    potentialSavings: 200000,
    timeToImplement: 4,
    votes: 12,
    department: "Laboratuvar"
  },
  {
    id: "INN-003",
    title: "Atık Su Geri Dönüşüm Sistemi",
    description: "Üretim atık sularının %95 geri dönüştürülmesi sistemi",
    type: "process",
    inventor: "Çevre Mühendisi Mehmet Can",
    submissionDate: "2024-01-15T00:00:00Z",
    status: "under_review",
    category: "Çevre",
    expectedImpact: "revolutionary",
    implementationCost: 1500000,
    potentialSavings: 3000000,
    timeToImplement: 18,
    votes: 23,
    department: "Çevre ve Sürdürülebilirlik"
  }
]

const getCategoryInfo = (category: string) => {
  const categories = {
    product_development: { name: "Ürün Geliştirme", color: "bg-blue-100 text-blue-800", icon: <Rocket className="h-3 w-3" /> },
    process_improvement: { name: "Süreç İyileştirme", color: "bg-green-100 text-green-800", icon: <TrendingUp className="h-3 w-3" /> },
    material_research: { name: "Malzeme Araştırması", color: "bg-purple-100 text-purple-800", icon: <Atom className="h-3 w-3" /> },
    sustainability: { name: "Sürdürülebilirlik", color: "bg-emerald-100 text-emerald-800", icon: <Lightbulb className="h-3 w-3" /> },
    innovation: { name: "İnovasyon", color: "bg-yellow-100 text-yellow-800", icon: <Brain className="h-3 w-3" /> }
  }
  
  return categories[category as keyof typeof categories] || categories.innovation
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "active": return <Activity className="h-4 w-4 text-blue-600" />
    case "testing": return <FlaskConical className="h-4 w-4 text-purple-600" />
    case "review": return <Eye className="h-4 w-4 text-orange-600" />
    case "planning": return <Clock className="h-4 w-4 text-gray-600" />
    case "on_hold": return <Clock className="h-4 w-4 text-yellow-600" />
    case "cancelled": return <XCircle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    completed: "default",
    active: "secondary",
    testing: "secondary",
    review: "outline",
    planning: "outline",
    on_hold: "secondary",
    cancelled: "destructive"
  } as const
  
  const labels = {
    completed: "Tamamlandı",
    active: "Aktif",
    testing: "Test",
    review: "İnceleme",
    planning: "Planlama",
    on_hold: "Beklemede",
    cancelled: "İptal"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "strategic": return <Badge variant="default">Stratejik</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "medium": return <Badge variant="outline">Orta</Badge>
    case "low": return <Badge variant="outline">Düşük</Badge>
    default: return <Badge variant="outline">Orta</Badge>
  }
}

const getMarketPotentialBadge = (potential: string) => {
  switch (potential) {
    case "breakthrough": return <Badge variant="default" className="bg-gold text-gold-foreground">Çığır Açan</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "medium": return <Badge variant="outline">Orta</Badge>
    case "low": return <Badge variant="outline">Düşük</Badge>
    default: return <Badge variant="outline">Orta</Badge>
  }
}

const getRiskBadge = (risk: string) => {
  switch (risk) {
    case "high": return <Badge variant="destructive">Yüksek Risk</Badge>
    case "medium": return <Badge variant="secondary">Orta Risk</Badge>
    case "low": return <Badge variant="default">Düşük Risk</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

export default function RDPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedPriority, setSelectedPriority] = useState<string>("all")

  const filteredProjects = mockResearchProjects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = selectedCategory === "all" || project.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || project.status === selectedStatus
    const matchesPriority = selectedPriority === "all" || project.priority === selectedPriority
    
    return matchesSearch && matchesCategory && matchesStatus && matchesPriority
  })

  const categories = Array.from(new Set(mockResearchProjects.map(p => p.category)))
  const statuses = Array.from(new Set(mockResearchProjects.map(p => p.status)))
  const priorities = Array.from(new Set(mockResearchProjects.map(p => p.priority)))

  const rdStats = {
    totalProjects: mockResearchProjects.length,
    activeProjects: mockResearchProjects.filter(p => p.status === "active").length,
    completedProjects: mockResearchProjects.filter(p => p.status === "completed").length,
    totalBudget: mockResearchProjects.reduce((acc, p) => acc + p.budget, 0),
    totalSpent: mockResearchProjects.reduce((acc, p) => acc + p.spent, 0),
    totalPatents: mockResearchProjects.reduce((acc, p) => acc + p.patents, 0),
    totalPublications: mockResearchProjects.reduce((acc, p) => acc + p.publications, 0),
    avgProgress: Math.round(mockResearchProjects.reduce((acc, p) => acc + p.progress, 0) / mockResearchProjects.length),
    strategicProjects: mockResearchProjects.filter(p => p.priority === "strategic").length,
    innovationIdeas: mockInnovations.length,
    approvedInnovations: mockInnovations.filter(i => i.status === "approved").length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ar-Ge Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Araştırma geliştirme projeleri ve inovasyon faaliyetleri
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Ar-Ge Raporu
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
                <p className="text-2xl font-bold text-gray-900">{rdStats.totalProjects}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {rdStats.activeProjects} aktif
                </p>
              </div>
              <Microscope className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ar-Ge Bütçesi</p>
                <p className="text-2xl font-bold text-green-600">
                  {(rdStats.totalBudget / 1000000).toFixed(1)}M₺
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  %{Math.round((rdStats.totalSpent / rdStats.totalBudget) * 100)} kullanıldı
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Patent/Yayın</p>
                <p className="text-2xl font-bold text-purple-600">
                  {rdStats.totalPatents + rdStats.totalPublications}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {rdStats.totalPatents} patent, {rdStats.totalPublications} yayın
                </p>
              </div>
              <Award className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">İnovasyon</p>
                <p className="text-2xl font-bold text-orange-600">{rdStats.innovationIdeas}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {rdStats.approvedInnovations} onaylandı
                </p>
              </div>
              <Lightbulb className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/arge/projeler">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Microscope className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Ar-Ge Projeleri</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Aktif araştırma ve geliştirme projeleri
                </p>
                <Badge variant="outline">
                  {rdStats.activeProjects} Aktif
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/arge/inovasyon">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Lightbulb className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">İnovasyon Merkezi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  İnovasyon fikirleri ve değerlendirme
                </p>
                <Badge variant="outline">
                  {rdStats.innovationIdeas} Fikir
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/arge/raporlar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Ar-Ge Raporları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Performans ve çıktı raporları
                </p>
                <Badge variant="outline">
                  Analitik
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Portfolio */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Proje Portföyü
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categories.map((category) => {
                const categoryInfo = getCategoryInfo(category)
                const projectCount = mockResearchProjects.filter(p => p.category === category).length
                const percentage = Math.round((projectCount / mockResearchProjects.length) * 100)
                
                return (
                  <div key={category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {categoryInfo.icon}
                        <span className="text-sm font-medium">{categoryInfo.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">{projectCount} proje</span>
                        <span className="text-sm font-bold">{percentage}%</span>
                      </div>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Innovation Ideas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Son İnovasyon Fikirleri
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockInnovations.slice(0, 5).map((innovation) => (
                <div key={innovation.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{innovation.title}</h4>
                        <Badge variant={innovation.status === "approved" ? "default" : 
                                       innovation.status === "in_development" ? "secondary" : "outline"}
                               className="text-xs">
                          {innovation.status === "approved" ? "Onaylandı" :
                           innovation.status === "in_development" ? "Geliştiriliyor" :
                           innovation.status === "under_review" ? "İnceleniyor" : "Beklemede"}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{innovation.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Bölüm: {innovation.department}</span>
                        <span>Maliyet: {(innovation.implementationCost / 1000).toFixed(0)}K₺</span>
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          {innovation.votes} oy
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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
                placeholder="Proje, açıklama, etiket ara..."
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
                {categories.map(category => {
                  const categoryInfo = getCategoryInfo(category)
                  return (
                    <SelectItem key={category} value={category}>{categoryInfo.name}</SelectItem>
                  )
                })}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>{
                    status === "active" ? "Aktif" :
                    status === "completed" ? "Tamamlandı" :
                    status === "testing" ? "Test" :
                    status === "planning" ? "Planlama" : status
                  }</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Öncelik" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Öncelikler</SelectItem>
                {priorities.map(priority => (
                  <SelectItem key={priority} value={priority}>{
                    priority === "strategic" ? "Stratejik" :
                    priority === "high" ? "Yüksek" :
                    priority === "medium" ? "Orta" : 
                    priority === "low" ? "Düşük" : priority
                  }</SelectItem>
                ))}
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
        {filteredProjects.map((project) => {
          const categoryInfo = getCategoryInfo(project.category)
          const budgetUsage = (project.spent / project.budget) * 100
          
          return (
            <Card key={project.id} className={`hover:shadow-md transition-shadow ${
              project.priority === "strategic" ? "border-gold bg-amber-50" : ""
            }`}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {getStatusIcon(project.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{project.title}</h3>
                        <Badge variant="outline" className="text-xs">{project.id}</Badge>
                        {getStatusBadge(project.status)}
                        {getPriorityBadge(project.priority)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryInfo.color} flex items-center gap-1`}>
                          {categoryInfo.icon}
                          {categoryInfo.name}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-3">{project.description}</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          Ekip: {project.teamMembers.length} kişi
                        </div>
                        <div className="flex items-center gap-1">
                          <Target className="h-3 w-3" />
                          Kilometre Taşı: {project.completedMilestones}/{project.milestones}
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="h-3 w-3" />
                          {project.patents} patent, {project.publications} yayın
                        </div>
                        <div className="flex items-center gap-1">
                          <FlaskConical className="h-3 w-3" />
                          {project.prototypes} prototip
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Başlangıç: {new Date(project.startDate).toLocaleDateString('tr-TR')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Hedef Bitiş: {new Date(project.expectedEndDate).toLocaleDateString('tr-TR')}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Bütçe: {(project.budget / 1000000).toFixed(1)}M₺
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          Harcanan: %{budgetUsage.toFixed(0)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Araştırmacı:</span> {project.leadResearcher}
                        </div>
                        <div>
                          <span className="font-medium">Sponsor:</span> {project.sponsor}
                        </div>
                        <div className="flex items-center gap-2">
                          {getRiskBadge(project.riskLevel)}
                          {getMarketPotentialBadge(project.marketPotential)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Teknik Fizibilite:</span>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={project.technicalFeasibility * 10} className="flex-1 h-2" />
                            <span className="text-xs">{project.technicalFeasibility}/10</span>
                          </div>
                        </div>
                        <div>
                          <span className="font-medium">Ticari Uygulanabilirlik:</span>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={project.commercialViability * 10} className="flex-1 h-2" />
                            <span className="text-xs">{project.commercialViability}/10</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Etiketler:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {project.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="mb-4">
                      <span className="text-2xl font-bold text-blue-600">{project.progress}%</span>
                      <p className="text-xs text-gray-500">Tamamlandı</p>
                    </div>
                    <div className="flex items-center gap-2">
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
                </div>

                {/* Progress bars */}
                <div className="mt-4 space-y-2">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Proje İlerlemesi</span>
                      <span>{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Bütçe Kullanımı</span>
                      <span>{budgetUsage.toFixed(0)}%</span>
                    </div>
                    <Progress 
                      value={budgetUsage} 
                      className={`h-2 ${budgetUsage > 90 ? "[&>div]:bg-red-600" : budgetUsage > 75 ? "[&>div]:bg-yellow-600" : "[&>div]:bg-green-600"}`}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredProjects.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Microscope className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Proje bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni proje başlatın.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Strategic Projects Alert */}
      {rdStats.strategicProjects > 0 && (
        <Card className="border-yellow-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <Zap className="h-5 w-5" />
              Stratejik Projeler
            </CardTitle>
            <CardDescription className="text-amber-700">
              Şirket için kritik öneme sahip stratejik Ar-Ge projeleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockResearchProjects
                .filter(project => project.priority === "strategic")
                .slice(0, 3)
                .map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center gap-3">
                      <Rocket className="h-4 w-4 text-amber-600" />
                      <div>
                        <p className="font-medium">{project.title}</p>
                        <p className="text-sm text-gray-600">
                          İlerleme: %{project.progress} • Bütçe: {(project.budget / 1000000).toFixed(1)}M₺
                        </p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      İncele
                    </Button>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}