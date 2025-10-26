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
  BookOpen,
  Search,
  Microscope,
  FileText,
  Users,
  Calendar,
  TrendingUp,
  Award,
  Globe,
  Database,
  Brain,
  Atom,
  FlaskConical,
  Zap,
  Download,
  Plus,
  Filter,
  Eye,
  Edit,
  Share2,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  Target,
  BarChart3,
  BookMarked,
  Lightbulb,
  Workflow
} from "lucide-react"

interface ResearchStudy {
  id: string
  title: string
  description: string
  type: "literature_review" | "experimental" | "theoretical" | "applied" | "survey" | "case_study"
  field: "material_science" | "process_engineering" | "chemistry" | "physics" | "biotechnology" | "environmental" | "digital_tech"
  status: "planning" | "active" | "analysis" | "reporting" | "completed" | "published"
  priority: "low" | "medium" | "high" | "critical"
  startDate: string
  endDate: string
  progress: number
  leadResearcher: string
  team: string[]
  institution: string
  funding: {
    source: string
    amount: number
    currency: string
  }
  methodology: string[]
  objectives: string[]
  keyFindings: string[]
  publications: {
    title: string
    journal: string
    status: "submitted" | "accepted" | "published" | "rejected"
    date: string
  }[]
  patents: {
    title: string
    number: string
    status: "application" | "granted" | "pending"
    date: string
  }[]
  collaborations: string[]
  impact: "low" | "medium" | "high" | "revolutionary"
  citations: number
  researchOutput: {
    papers: number
    presentations: number
    prototypes: number
    datasets: number
  }
}

const mockResearch: ResearchStudy[] = [
  {
    id: "RES-001",
    title: "Nano-kompozit Malzemelerin Mekanik Özelliklerinin İncelenmesi",
    description: "Karbon nanotüp takviyeli polimer kompozitlerin mekanik özellikleri ve dayanıklılık karakteristiklerinin detaylı analizi.",
    type: "experimental",
    field: "material_science",
    status: "active",
    priority: "high",
    startDate: "2024-01-10T00:00:00Z",
    endDate: "2024-08-30T00:00:00Z",
    progress: 68,
    leadResearcher: "Dr. Ayşe Kaya",
    team: ["Dr. Mehmet Özkan", "Yüksek Lisans Öğrencisi Zeynep Demir", "Araştırma Görevlisi Can Yılmaz"],
    institution: "Pareto AR-GE Merkezi",
    funding: {
      source: "TÜBİTAK 1001 Projesi",
      amount: 380000,
      currency: "TRY"
    },
    methodology: ["SEM Analizi", "Mekanik Test", "Termogravimetrik Analiz", "FTIR Spektroskopi"],
    objectives: [
      "Nano-kompozit malzemelerin üretim parametrelerini optimize etmek",
      "Mekanik özellikler ile mikroyapı arasındaki ilişkiyi belirlemek",
      "Endüstriyel uygulamalar için performans kriterlerini oluşturmak"
    ],
    keyFindings: [
      "Karbon nanotüp konsantrasyonu %2'de optimal performans",
      "Çekme dayanımında %45 artış gözlendi",
      "Termal kararlılık 50°C yüksek sıcaklığa kadar korundu"
    ],
    publications: [
      {
        title: "Enhanced Mechanical Properties of CNT-Reinforced Polymer Composites",
        journal: "Journal of Materials Science",
        status: "accepted",
        date: "2024-03-15"
      }
    ],
    patents: [
      {
        title: "Nano-kompozit Polimer Üretim Yöntemi",
        number: "TR2024/001234",
        status: "application",
        date: "2024-02-20"
      }
    ],
    collaborations: ["İTÜ Malzeme Mühendisliği", "ODTÜ Nano-teknoloji Merkezi"],
    impact: "high",
    citations: 12,
    researchOutput: {
      papers: 2,
      presentations: 4,
      prototypes: 3,
      datasets: 5
    }
  },
  {
    id: "RES-002",
    title: "Sürdürülebilir Üretim Süreçlerinde Enerji Optimizasyonu",
    description: "Endüstriyel üretim proseslerinin enerji tüketimini minimize eden algoritmaların geliştirilmesi ve uygulanması.",
    type: "applied",
    field: "process_engineering",
    status: "analysis",
    priority: "critical",
    startDate: "2023-09-01T00:00:00Z",
    endDate: "2024-06-30T00:00:00Z",
    progress: 82,
    leadResearcher: "Prof. Dr. Kemal Arslan",
    team: ["Dr. Pınar Koç", "Süreç Mühendisi Murat Şen", "Veri Bilimci Gizem Aydın"],
    institution: "Pareto Sürdürülebilirlik Enstitüsü",
    funding: {
      source: "AB Horizon Europe",
      amount: 650000,
      currency: "EUR"
    },
    methodology: ["Makine Öğrenmesi", "Simülasyon", "Optimizasyon Algoritmaları", "Saha Testleri"],
    objectives: [
      "Enerji tüketimini %30 azaltmak",
      "Üretim verimliliğini artırmak",
      "Sürdürülebilirlik metriklerini geliştirmek",
      "Endüstri 4.0 uyumlu çözümler üretmek"
    ],
    keyFindings: [
      "Makine öğrenmesi modeli %28 enerji tasarrufu sağladı",
      "Üretim hızında %15 artış elde edildi",
      "CO2 emisyonunda %35 azalma gerçekleştirildi"
    ],
    publications: [
      {
        title: "AI-Driven Energy Optimization in Manufacturing",
        journal: "Energy and Buildings",
        status: "published",
        date: "2024-01-20"
      },
      {
        title: "Sustainable Manufacturing Through Machine Learning",
        journal: "Journal of Cleaner Production",
        status: "submitted",
        date: "2024-04-10"
      }
    ],
    patents: [
      {
        title: "Akıllı Enerji Yönetim Sistemi",
        number: "EP2024/789456",
        status: "pending",
        date: "2024-03-05"
      }
    ],
    collaborations: ["TU Delft", "RWTH Aachen", "Politecnico di Milano"],
    impact: "revolutionary",
    citations: 28,
    researchOutput: {
      papers: 5,
      presentations: 8,
      prototypes: 2,
      datasets: 12
    }
  },
  {
    id: "RES-003",
    title: "Biyobozunur Plastik Alternatifleri Araştırması",
    description: "Doğal kaynaklardan elde edilen biyobozunur polimerlerin karakterizasyonu ve endüstriyel uygulamaları.",
    type: "experimental",
    field: "biotechnology",
    status: "planning",
    priority: "medium",
    startDate: "2024-04-01T00:00:00Z",
    endDate: "2024-12-31T00:00:00Z",
    progress: 25,
    leadResearcher: "Dr. Elif Yıldız",
    team: ["Biyolog Dr. Okan Demir", "Kimya Mühendisi Selin Kaya"],
    institution: "Pareto Biyoteknoloji Laboratuvarı",
    funding: {
      source: "KOSGEB AR-GE Desteği",
      amount: 220000,
      currency: "TRY"
    },
    methodology: ["Mikroorganizma Kültürü", "Polimer Sentezi", "Biyodegradabilite Testleri", "Mekanik Karakterizasyon"],
    objectives: [
      "Çevre dostu plastik alternatifi geliştirmek",
      "Üretim maliyetlerini optimize etmek",
      "Endüstriyel ölçeklenebilirlik sağlamak"
    ],
    keyFindings: [
      "PHA bazlı polimer umut verici sonuçlar veriyor",
      "Biyodegradabilite süresi 90 gün altında"
    ],
    publications: [],
    patents: [],
    collaborations: ["Ege Üniversitesi Biyomühendislik"],
    impact: "medium",
    citations: 3,
    researchOutput: {
      papers: 0,
      presentations: 2,
      prototypes: 1,
      datasets: 3
    }
  },
  {
    id: "RES-004",
    title: "Dijital İkiz Teknolojisi ile Tahminsel Bakım",
    description: "Endüstriyel ekipmanlar için dijital ikiz modelleme ve yapay zeka tabanlı tahminsel bakım sistemlerinin geliştirilmesi.",
    type: "applied",
    field: "digital_tech",
    status: "reporting",
    priority: "high",
    startDate: "2023-12-01T00:00:00Z",
    endDate: "2024-05-30T00:00:00Z",
    progress: 95,
    leadResearcher: "Dr. Can Özkan",
    team: ["Yazılım Mimarı Barış Özdemir", "IoT Uzmanı Deniz Acar", "Makine Mühendisi Serkan Yurt"],
    institution: "Pareto Dijital Dönüşüm Merkezi",
    funding: {
      source: "Sanayi ve Teknoloji Bakanlığı",
      amount: 480000,
      currency: "TRY"
    },
    methodology: ["IoT Sensör Ağları", "Makine Öğrenmesi", "3D Modelleme", "Gerçek Zamanlı Analiz"],
    objectives: [
      "Ekipman arızalarını %80 önceden tahmin etmek",
      "Bakım maliyetlerini %40 azaltmak",
      "Üretim kesinti sürelerini minimize etmek"
    ],
    keyFindings: [
      "Tahmin doğruluğu %87 seviyesinde",
      "Bakım maliyetleri %43 azaltıldı",
      "Planlanmamış duraksama %65 azaldı"
    ],
    publications: [
      {
        title: "Digital Twin-Based Predictive Maintenance System",
        journal: "IEEE Transactions on Industrial Informatics",
        status: "submitted",
        date: "2024-04-25"
      }
    ],
    patents: [
      {
        title: "Tahminsel Bakım için Dijital İkiz Sistemi",
        number: "TR2024/005678",
        status: "application",
        date: "2024-04-01"
      }
    ],
    collaborations: ["Boğaziçi Üniversitesi Endüstri Mühendisliği"],
    impact: "high",
    citations: 15,
    researchOutput: {
      papers: 3,
      presentations: 6,
      prototypes: 4,
      datasets: 8
    }
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "published": return <Award className="h-4 w-4 text-purple-600" />
    case "active": return <Clock className="h-4 w-4 text-blue-600" />
    case "analysis": return <BarChart3 className="h-4 w-4 text-orange-600" />
    case "reporting": return <FileText className="h-4 w-4 text-indigo-600" />
    case "planning": return <Target className="h-4 w-4 text-gray-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    completed: "default",
    published: "default",
    active: "default", 
    analysis: "secondary",
    reporting: "secondary",
    planning: "outline"
  } as const
  
  const labels = {
    completed: "Tamamlandı",
    published: "Yayınlandı",
    active: "Aktif",
    analysis: "Analiz",
    reporting: "Raporlama",
    planning: "Planlama"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case "experimental": return <FlaskConical className="h-4 w-4 text-green-600" />
    case "theoretical": return <Brain className="h-4 w-4 text-purple-600" />
    case "applied": return <Zap className="h-4 w-4 text-blue-600" />
    case "literature_review": return <BookMarked className="h-4 w-4 text-orange-600" />
    case "survey": return <Users className="h-4 w-4 text-indigo-600" />
    case "case_study": return <Microscope className="h-4 w-4 text-red-600" />
    default: return <BookOpen className="h-4 w-4 text-gray-600" />
  }
}

const getFieldIcon = (field: string) => {
  switch (field) {
    case "material_science": return <Atom className="h-4 w-4 text-blue-600" />
    case "process_engineering": return <Workflow className="h-4 w-4 text-green-600" />
    case "chemistry": return <FlaskConical className="h-4 w-4 text-purple-600" />
    case "physics": return <Zap className="h-4 w-4 text-yellow-600" />
    case "biotechnology": return <Microscope className="h-4 w-4 text-teal-600" />
    case "environmental": return <Globe className="h-4 w-4 text-emerald-600" />
    case "digital_tech": return <Database className="h-4 w-4 text-indigo-600" />
    default: return <BookOpen className="h-4 w-4 text-gray-600" />
  }
}

const getFieldLabel = (field: string) => {
  const labels = {
    material_science: "Malzeme Bilimi",
    process_engineering: "Süreç Mühendisliği", 
    chemistry: "Kimya",
    physics: "Fizik",
    biotechnology: "Biyoteknoloji",
    environmental: "Çevre",
    digital_tech: "Dijital Teknoloji"
  }
  return labels[field as keyof typeof labels] || field
}

const getTypeLabel = (type: string) => {
  const labels = {
    experimental: "Deneysel",
    theoretical: "Teorik",
    applied: "Uygulamalı",
    literature_review: "Literatür Tarama",
    survey: "Anket",
    case_study: "Vaka Çalışması"
  }
  return labels[type as keyof typeof labels] || type
}

const getImpactBadge = (impact: string) => {
  switch (impact) {
    case "revolutionary": return <Badge className="bg-purple-100 text-purple-800 border-purple-200">Devrimsel</Badge>
    case "high": return <Badge className="bg-red-100 text-red-800 border-red-200">Yüksek</Badge>
    case "medium": return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Orta</Badge>
    case "low": return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Düşük</Badge>
    default: return <Badge variant="outline">Belirsiz</Badge>
  }
}

export default function ResearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedField, setSelectedField] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")

  const filteredResearch = mockResearch.filter(research => {
    const matchesSearch = research.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         research.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         research.leadResearcher.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || research.status === selectedStatus
    const matchesField = selectedField === "all" || research.field === selectedField
    const matchesType = selectedType === "all" || research.type === selectedType
    
    return matchesSearch && matchesStatus && matchesField && matchesType
  })

  const researchStats = {
    total: mockResearch.length,
    active: mockResearch.filter(r => r.status === "active").length,
    completed: mockResearch.filter(r => r.status === "completed" || r.status === "published").length,
    totalPublications: mockResearch.reduce((sum, r) => sum + r.publications.length, 0),
    totalCitations: mockResearch.reduce((sum, r) => sum + r.citations, 0),
    totalFunding: mockResearch.reduce((sum, r) => sum + (r.funding.currency === "TRY" ? r.funding.amount : r.funding.amount * 32), 0),
    avgProgress: Math.round(mockResearch.reduce((sum, r) => sum + r.progress, 0) / mockResearch.length),
    highImpact: mockResearch.filter(r => r.impact === "high" || r.impact === "revolutionary").length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AR-GE Araştırmaları</h1>
          <p className="text-gray-600 mt-1">
            Araştırma çalışmalarını yönetin ve bilimsel çıktıları takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Araştırma Raporu
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Araştırma
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Araştırma</p>
                <p className="text-2xl font-bold text-gray-900">{researchStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {researchStats.active} aktif çalışma
                </p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Yayın Sayısı</p>
                <p className="text-2xl font-bold text-green-600">{researchStats.totalPublications}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {researchStats.totalCitations} toplam atıf
                </p>
              </div>
              <Award className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Bütçe</p>
                <p className="text-2xl font-bold text-purple-600">
                  ₺{(researchStats.totalFunding / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Araştırma fonları
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Yüksek Etki</p>
                <p className="text-2xl font-bold text-orange-600">{researchStats.highImpact}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Önemli araştırma
                </p>
              </div>
              <Star className="h-8 w-8 text-orange-600" />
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
                placeholder="Araştırma ara..."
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
                <SelectItem value="analysis">Analiz</SelectItem>
                <SelectItem value="reporting">Raporlama</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
                <SelectItem value="published">Yayınlandı</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedField} onValueChange={setSelectedField}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Araştırma Alanı" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Alanlar</SelectItem>
                <SelectItem value="material_science">Malzeme Bilimi</SelectItem>
                <SelectItem value="process_engineering">Süreç Mühendisliği</SelectItem>
                <SelectItem value="chemistry">Kimya</SelectItem>
                <SelectItem value="biotechnology">Biyoteknoloji</SelectItem>
                <SelectItem value="digital_tech">Dijital Teknoloji</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Araştırma Türü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                <SelectItem value="experimental">Deneysel</SelectItem>
                <SelectItem value="applied">Uygulamalı</SelectItem>
                <SelectItem value="theoretical">Teorik</SelectItem>
                <SelectItem value="literature_review">Literatür Tarama</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Research List */}
      <div className="space-y-4">
        {filteredResearch.map((research) => (
          <Card key={research.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex flex-col items-center gap-2">
                    {getFieldIcon(research.field)}
                    {getTypeIcon(research.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{research.title}</h3>
                      {getStatusBadge(research.status)}
                      {getImpactBadge(research.impact)}
                      <Badge variant="outline" className="text-xs">
                        {research.id}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                      {research.description}
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Alan:</span> {getFieldLabel(research.field)}
                      </div>
                      <div>
                        <span className="font-medium">Tür:</span> {getTypeLabel(research.type)}
                      </div>
                      <div>
                        <span className="font-medium">Araştırmacı:</span> {research.leadResearcher}
                      </div>
                      <div>
                        <span className="font-medium">Kurum:</span> {research.institution}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(research.startDate).toLocaleDateString('tr-TR')} - {new Date(research.endDate).toLocaleDateString('tr-TR')}
                      </div>
                      <div>
                        <span className="font-medium">Fon:</span> {research.funding.source}
                      </div>
                      <div>
                        <span className="font-medium">Bütçe:</span> {research.funding.currency === "TRY" ? "₺" : "€"}{(research.funding.amount / 1000).toFixed(0)}K
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Takım:</span>
                        <Users className="h-3 w-3" />
                        <span>{research.team.length + 1} kişi</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium">Araştırma İlerlemesi</span>
                        <span className="text-gray-900 font-semibold">{research.progress}%</span>
                      </div>
                      <Progress value={research.progress} className="w-full" />
                    </div>

                    <Tabs defaultValue="objectives" className="w-full">
                      <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="objectives" className="text-xs">Hedefler</TabsTrigger>
                        <TabsTrigger value="findings" className="text-xs">Bulgular</TabsTrigger>
                        <TabsTrigger value="publications" className="text-xs">Yayınlar</TabsTrigger>
                        <TabsTrigger value="collaboration" className="text-xs">İşbirlikleri</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="objectives" className="mt-3">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 mb-2">Araştırma Hedefleri:</p>
                          <ul className="list-disc list-inside text-gray-600 space-y-1">
                            {research.objectives.map((objective, index) => (
                              <li key={index}>{objective}</li>
                            ))}
                          </ul>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="findings" className="mt-3">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 mb-2">Temel Bulgular:</p>
                          {research.keyFindings.length > 0 ? (
                            <ul className="list-disc list-inside text-gray-600 space-y-1">
                              {research.keyFindings.map((finding, index) => (
                                <li key={index}>{finding}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-gray-500">Henüz bulgu rapor edilmedi.</p>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="publications" className="mt-3">
                        <div className="text-sm space-y-2">
                          <p className="font-medium text-gray-900">Yayınlar ({research.publications.length}):</p>
                          {research.publications.length > 0 ? (
                            research.publications.map((pub, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <div>
                                  <p className="font-medium text-gray-800">{pub.title}</p>
                                  <p className="text-xs text-gray-600">{pub.journal}</p>
                                </div>
                                <Badge 
                                  variant={pub.status === "published" ? "default" : "outline"}
                                  className="text-xs"
                                >
                                  {pub.status === "published" ? "Yayınlandı" : 
                                   pub.status === "accepted" ? "Kabul Edildi" :
                                   pub.status === "submitted" ? "Gönderildi" : "Reddedildi"}
                                </Badge>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-500">Henüz yayın yok.</p>
                          )}
                          
                          {research.patents.length > 0 && (
                            <div className="mt-3">
                              <p className="font-medium text-gray-900 mb-2">Patentler ({research.patents.length}):</p>
                              {research.patents.map((patent, index) => (
                                <div key={index} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                                  <div>
                                    <p className="font-medium text-gray-800">{patent.title}</p>
                                    <p className="text-xs text-gray-600">{patent.number}</p>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {patent.status === "granted" ? "Verildi" :
                                     patent.status === "pending" ? "Beklemede" : "Başvuru"}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="collaboration" className="mt-3">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 mb-2">İşbirliği Kurumları:</p>
                          {research.collaborations.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {research.collaborations.map((collab, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {collab}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500">Harici işbirliği yok.</p>
                          )}
                          
                          <div className="mt-3">
                            <p className="font-medium text-gray-900 mb-2">Araştırma Çıktıları:</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                              <div className="text-center p-2 bg-gray-50 rounded">
                                <p className="font-bold text-lg">{research.researchOutput.papers}</p>
                                <p className="text-xs text-gray-600">Makale</p>
                              </div>
                              <div className="text-center p-2 bg-gray-50 rounded">
                                <p className="font-bold text-lg">{research.researchOutput.presentations}</p>
                                <p className="text-xs text-gray-600">Sunum</p>
                              </div>
                              <div className="text-center p-2 bg-gray-50 rounded">
                                <p className="font-bold text-lg">{research.researchOutput.prototypes}</p>
                                <p className="text-xs text-gray-600">Prototip</p>
                              </div>
                              <div className="text-center p-2 bg-gray-50 rounded">
                                <p className="font-bold text-lg">{research.citations}</p>
                                <p className="text-xs text-gray-600">Atıf</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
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

      {filteredResearch.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Araştırma bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni bir araştırma başlatın.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}