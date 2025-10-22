"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  FlaskConical,
  TestTube,
  Microscope,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Calendar,
  User,
  FileText,
  Download,
  Plus,
  Search,
  Filter,
  Play,
  Pause,
  RotateCcw,
  Eye,
  Edit,
  Trash2
} from "lucide-react"
import Link from "next/link"

interface Analysis {
  id: string
  sampleId: string
  sampleName: string
  testName: string
  testType: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  method: string
  status: "completed" | "inprogress" | "pending" | "failed" | "cancelled"
  result?: string
  unit?: string
  specification: string
  passStatus: "pass" | "fail" | "warning" | "pending"
  analyst: string
  equipment: string
  startedAt: string
  completedAt?: string
  estimatedDuration: number // in minutes
  actualDuration?: number // in minutes
  priority: "low" | "normal" | "high" | "urgent"
  batchNumber: string
  customerName?: string
  remarks?: string
}

const mockAnalyses: Analysis[] = [
  {
    id: "ANL-001",
    sampleId: "SMP-001",
    sampleName: "Polimer Hammadde Batch A",
    testName: "Yoğunluk Testi",
    testType: "fiziksel",
    method: "ASTM D792",
    status: "completed",
    result: "0.95",
    unit: "g/cm³",
    specification: "0.92-0.98",
    passStatus: "pass",
    analyst: "Dr. Mehmet Yılmaz",
    equipment: "Pycnometer-01",
    startedAt: "2024-01-21T10:00:00Z",
    completedAt: "2024-01-21T11:30:00Z",
    estimatedDuration: 90,
    actualDuration: 90,
    priority: "normal",
    batchNumber: "BTH-2024-001",
    customerName: "ABC Kimya",
    remarks: "Normal koşullarda test tamamlandı"
  },
  {
    id: "ANL-002",
    sampleId: "SMP-001",
    sampleName: "Polimer Hammadde Batch A",
    testName: "pH Değeri",
    testType: "kimyasal",
    method: "ISO 976",
    status: "completed",
    result: "7.8",
    unit: "pH",
    specification: "7.0-8.0",
    passStatus: "warning",
    analyst: "Dr. Fatma Kaya",
    equipment: "pH Meter-02",
    startedAt: "2024-01-21T10:30:00Z",
    completedAt: "2024-01-21T12:15:00Z",
    estimatedDuration: 60,
    actualDuration: 105,
    priority: "high",
    batchNumber: "BTH-2024-001",
    customerName: "ABC Kimya",
    remarks: "pH değeri üst sınıra yakın"
  },
  {
    id: "ANL-003",
    sampleId: "SMP-002",
    sampleName: "Bitmiş Ürün QC",
    testName: "FTIR Spektroskopi",
    testType: "spektroskopi",
    method: "ASTM E1131",
    status: "inprogress",
    specification: "Referans ile uyum",
    passStatus: "pending",
    analyst: "Dr. Ali Demir",
    equipment: "FTIR-Spectrometer-01",
    startedAt: "2024-01-21T09:00:00Z",
    estimatedDuration: 120,
    priority: "urgent",
    batchNumber: "PRD-2024-025",
    customerName: "XYZ Sanayi",
    remarks: "Spektral analiz devam ediyor"
  },
  {
    id: "ANL-004",
    sampleId: "SMP-004",
    sampleName: "Kalite Kontrol Testi",
    testName: "Mikrobiyolojik Kontaminasyon",
    testType: "mikrobiyolojik",
    method: "USP <61>",
    status: "pending",
    specification: "<100 CFU/ml",
    passStatus: "pending",
    analyst: "Dr. Ayşe Özkan",
    equipment: "Incubator-03",
    startedAt: "2024-01-21T08:45:00Z",
    estimatedDuration: 1440, // 24 hours
    priority: "high",
    batchNumber: "QC-2024-089",
    remarks: "İnkübasyona bekleniyor"
  },
  {
    id: "ANL-005",
    sampleId: "SMP-003",
    sampleName: "Proses Kontrol Numunesi",
    testName: "Viskozite Ölçümü",
    testType: "fiziksel",
    method: "ASTM D445",
    status: "failed",
    result: "Ölçüm başarısız",
    specification: "50-200 cP",
    passStatus: "fail",
    analyst: "Dr. Mehmet Yılmaz",
    equipment: "Viscometer-02",
    startedAt: "2024-01-20T14:00:00Z",
    completedAt: "2024-01-20T15:30:00Z",
    estimatedDuration: 90,
    actualDuration: 90,
    priority: "normal",
    batchNumber: "PRC-2024-012",
    remarks: "Cihaz kalibrasyonu gerekli, test tekrarlanacak"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "inprogress": return <Clock className="h-4 w-4 text-orange-600" />
    case "pending": return <Clock className="h-4 w-4 text-gray-600" />
    case "failed": return <XCircle className="h-4 w-4 text-red-600" />
    case "cancelled": return <XCircle className="h-4 w-4 text-gray-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    completed: "default",
    inprogress: "secondary",
    pending: "outline",
    failed: "destructive",
    cancelled: "secondary"
  } as const
  
  const labels = {
    completed: "Tamamlandı",
    inprogress: "Devam Ediyor",
    pending: "Beklemede",
    failed: "Başarısız",
    cancelled: "İptal Edildi"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getPassStatusBadge = (status: string) => {
  switch (status) {
    case "pass": return <Badge variant="default">Geçti</Badge>
    case "fail": return <Badge variant="destructive">Kaldı</Badge>
    case "warning": return <Badge variant="secondary">Uyarı</Badge>
    case "pending": return <Badge variant="outline">Beklemede</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
  }
}

const getTestTypeIcon = (type: string) => {
  switch (type) {
    case "fiziksel": return <TestTube className="h-4 w-4 text-blue-600" />
    case "kimyasal": return <FlaskConical className="h-4 w-4 text-purple-600" />
    case "mikrobiyolojik": return <Microscope className="h-4 w-4 text-green-600" />
    case "spektroskopi": return <TrendingUp className="h-4 w-4 text-orange-600" />
    default: return <TestTube className="h-4 w-4 text-gray-600" />
  }
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "urgent": return <Badge variant="destructive">Acil</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "normal": return <Badge variant="outline">Normal</Badge>
    case "low": return <Badge variant="outline">Düşük</Badge>
    default: return <Badge variant="outline">Normal</Badge>
  }
}

export default function AnalysisPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedAnalyst, setSelectedAnalyst] = useState<string>("all")

  const filteredAnalyses = mockAnalyses.filter(analysis => {
    const matchesSearch = analysis.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         analysis.sampleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         analysis.batchNumber.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === "all" || analysis.testType === selectedType
    const matchesStatus = selectedStatus === "all" || analysis.status === selectedStatus
    const matchesAnalyst = selectedAnalyst === "all" || analysis.analyst === selectedAnalyst
    
    return matchesSearch && matchesType && matchesStatus && matchesAnalyst
  })

  const analysts = Array.from(new Set(mockAnalyses.map(a => a.analyst)))

  const analysisStats = {
    total: mockAnalyses.length,
    completed: mockAnalyses.filter(a => a.status === "completed").length,
    inprogress: mockAnalyses.filter(a => a.status === "inprogress").length,
    pending: mockAnalyses.filter(a => a.status === "pending").length,
    failed: mockAnalyses.filter(a => a.status === "failed").length,
    avgDuration: Math.round(
      mockAnalyses
        .filter(a => a.actualDuration)
        .reduce((acc, a) => acc + (a.actualDuration || 0), 0) / 
      mockAnalyses.filter(a => a.actualDuration).length
    ),
    passRate: Math.round(
      (mockAnalyses.filter(a => a.passStatus === "pass").length / 
       mockAnalyses.filter(a => a.status === "completed").length) * 100
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analizler</h1>
          <p className="text-gray-600 mt-1">
            Test analizlerini yönetin ve sonuçları takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Link href="/dashboard/laboratory/analyses/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Analiz
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Analiz</p>
                <p className="text-2xl font-bold text-gray-900">{analysisStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {analysisStats.inprogress} devam ediyor
                </p>
              </div>
              <FlaskConical className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tamamlanan</p>
                <p className="text-2xl font-bold text-green-600">{analysisStats.completed}</p>
                <p className="text-xs text-gray-500 mt-1">
                  %{analysisStats.passRate} başarı oranı
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Bekleyen</p>
                <p className="text-2xl font-bold text-orange-600">{analysisStats.pending}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Test bekleyen
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ort. Süre</p>
                <p className="text-2xl font-bold text-purple-600">{analysisStats.avgDuration}dk</p>
                <p className="text-xs text-gray-500 mt-1">
                  Test süresi
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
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
                placeholder="Analiz, numune veya batch ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Test Tipi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                <SelectItem value="fiziksel">Fiziksel</SelectItem>
                <SelectItem value="kimyasal">Kimyasal</SelectItem>
                <SelectItem value="mikrobiyolojik">Mikrobiyolojik</SelectItem>
                <SelectItem value="spektroskopi">Spektroskopi</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
                <SelectItem value="inprogress">Devam Ediyor</SelectItem>
                <SelectItem value="pending">Beklemede</SelectItem>
                <SelectItem value="failed">Başarısız</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedAnalyst} onValueChange={setSelectedAnalyst}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Analist" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Analistler</SelectItem>
                {analysts.map(analyst => (
                  <SelectItem key={analyst} value={analyst}>{analyst}</SelectItem>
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

      {/* Analysis List */}
      <div className="space-y-4">
        {filteredAnalyses.map((analysis) => (
          <Card key={analysis.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {getStatusIcon(analysis.status)}
                  {getTestTypeIcon(analysis.testType)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{analysis.testName}</h3>
                      {getStatusBadge(analysis.status)}
                      {getPriorityBadge(analysis.priority)}
                      {getPassStatusBadge(analysis.passStatus)}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Numune:</span> {analysis.sampleName}
                      </div>
                      <div>
                        <span className="font-medium">Batch:</span> {analysis.batchNumber}
                      </div>
                      <div>
                        <span className="font-medium">Analist:</span> {analysis.analyst}
                      </div>
                      <div>
                        <span className="font-medium">Cihaz:</span> {analysis.equipment}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mt-2">
                      <div>
                        <span className="font-medium">Metod:</span> {analysis.method}
                      </div>
                      <div>
                        <span className="font-medium">Başlangıç:</span> {new Date(analysis.startedAt).toLocaleString('tr-TR')}
                      </div>
                      {analysis.result && (
                        <div>
                          <span className="font-medium">Sonuç:</span> {analysis.result} {analysis.unit}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Spesifikasyon:</span> {analysis.specification}
                      </div>
                    </div>

                    {analysis.remarks && (
                      <div className="text-sm text-gray-600 mt-2">
                        <span className="font-medium">Not:</span> {analysis.remarks}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Detay
                  </Button>
                  {analysis.status === "inprogress" && (
                    <Button variant="outline" size="sm">
                      <Pause className="h-4 w-4 mr-2" />
                      Duraklat
                    </Button>
                  )}
                  {analysis.status === "pending" && (
                    <Button size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      Başlat
                    </Button>
                  )}
                  {analysis.status === "failed" && (
                    <Button variant="outline" size="sm">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Tekrarla
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAnalyses.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FlaskConical className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Analiz bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni bir analiz ekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}