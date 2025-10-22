"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  Filter
} from "lucide-react"
import Link from "next/link"

interface AnalysisResult {
  id: string
  sampleId: string
  testName: string
  testType: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  status: "completed" | "inprogress" | "pending" | "failed"
  result: string
  unit: string
  specification: string
  passStatus: "pass" | "fail" | "warning"
  analyst: string
  completedAt?: string
  startedAt: string
  priority: "low" | "normal" | "high" | "urgent"
}

interface Sample {
  id: string
  name: string
  type: "hammadde" | "urun" | "proses" | "kalite_kontrol"
  batchNumber: string
  receivedAt: string
  status: "received" | "testing" | "inprogress" | "completed" | "approved" | "rejected" | "pending"
  customer?: string
  location: string
  analysisCount: number
  completedAnalysis: number
  priority: "low" | "normal" | "high" | "urgent"
}

const mockSamples: Sample[] = [
  {
    id: "SMP-001",
    name: "Polimer Hammadde Batch A",
    type: "hammadde",
    batchNumber: "BTH-2024-001",
    receivedAt: "2024-01-21T09:00:00Z",
    status: "testing",
    location: "Lab Bölge A",
    analysisCount: 5,
    completedAnalysis: 3,
    priority: "high"
  },
  {
    id: "SMP-002", 
    name: "Bitmiş Ürün QC",
    type: "urun",
    batchNumber: "PRD-2024-025",
    receivedAt: "2024-01-21T10:30:00Z",
    status: "completed",
    customer: "ABC Kimya Sanayi",
    location: "Lab Bölge B",
    analysisCount: 8,
    completedAnalysis: 8,
    priority: "urgent"
  },
  {
    id: "SMP-003",
    name: "Proses Kontrol Numunesi",
    type: "proses",
    batchNumber: "PRC-2024-012", 
    receivedAt: "2024-01-20T14:15:00Z",
    status: "approved",
    location: "Lab Bölge A",
    analysisCount: 3,
    completedAnalysis: 3,
    priority: "normal"
  },
  {
    id: "SMP-004",
    name: "Kalite Kontrol Testi",
    type: "kalite_kontrol",
    batchNumber: "QC-2024-089",
    receivedAt: "2024-01-21T08:45:00Z",
    status: "received",
    location: "Lab Bölge C",
    analysisCount: 6,
    completedAnalysis: 0,
    priority: "high"
  }
]

const mockAnalysisResults: AnalysisResult[] = [
  {
    id: "ANL-001",
    sampleId: "SMP-001",
    testName: "Yoğunluk Testi",
    testType: "fiziksel",
    status: "completed",
    result: "0.95",
    unit: "g/cm³",
    specification: "0.92-0.98",
    passStatus: "pass",
    analyst: "Dr. Mehmet Yılmaz",
    completedAt: "2024-01-21T11:30:00Z",
    startedAt: "2024-01-21T10:00:00Z",
    priority: "normal"
  },
  {
    id: "ANL-002",
    sampleId: "SMP-001", 
    testName: "pH Değeri",
    testType: "kimyasal",
    status: "completed",
    result: "7.8",
    unit: "pH",
    specification: "7.0-8.0",
    passStatus: "warning",
    analyst: "Dr. Fatma Kaya",
    completedAt: "2024-01-21T12:15:00Z",
    startedAt: "2024-01-21T10:30:00Z",
    priority: "high"
  },
  {
    id: "ANL-003",
    sampleId: "SMP-002",
    testName: "FTIR Spektroskopi",
    testType: "spektroskopi",
    status: "inprogress",
    result: "Bekleniyor",
    unit: "",
    specification: "Referans ile uyum",
    passStatus: "pass",
    analyst: "Dr. Ali Demir",
    startedAt: "2024-01-21T09:00:00Z",
    priority: "urgent"
  },
  {
    id: "ANL-004",
    sampleId: "SMP-004",
    testName: "Mikrobiyolojik Kontaminasyon",
    testType: "mikrobiyolojik",
    status: "pending",
    result: "Test başlatılmadı",
    unit: "CFU/ml",
    specification: "<100",
    passStatus: "pass",
    analyst: "Dr. Ayşe Özkan",
    startedAt: "2024-01-21T08:45:00Z",
    priority: "high"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "approved": return <CheckCircle className="h-4 w-4 text-blue-600" />
    case "inprogress": return <Clock className="h-4 w-4 text-orange-600" />
    case "testing": return <Clock className="h-4 w-4 text-orange-600" />
    case "pending": return <Clock className="h-4 w-4 text-gray-600" />
    case "received": return <TestTube className="h-4 w-4 text-blue-600" />
    case "failed": return <XCircle className="h-4 w-4 text-red-600" />
    case "rejected": return <XCircle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    completed: "default",
    approved: "default",
    inprogress: "secondary", 
    testing: "secondary",
    pending: "outline",
    received: "outline",
    failed: "destructive",
    rejected: "destructive"
  } as const
  
  const labels = {
    completed: "Tamamlandı",
    approved: "Onaylandı",
    inprogress: "Devam Ediyor",
    testing: "Test Ediliyor",
    pending: "Beklemede",
    received: "Alındı",
    failed: "Başarısız",
    rejected: "Reddedildi"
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
    default: return <Badge variant="outline">Beklemede</Badge>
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

export default function LaboratoryPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")

  const filteredSamples = mockSamples.filter(sample => {
    const matchesSearch = sample.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sample.batchNumber.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === "all" || sample.type === selectedType
    const matchesStatus = selectedStatus === "all" || sample.status === selectedStatus
    
    return matchesSearch && matchesType && matchesStatus
  })

  const labStats = {
    totalSamples: mockSamples.length,
    activeSamples: mockSamples.filter(s => s.status === "testing" || s.status === "inprogress").length,
    completedSamples: mockSamples.filter(s => s.status === "completed" || s.status === "approved").length,
    pendingSamples: mockSamples.filter(s => s.status === "received" || s.status === "pending").length,
    totalTests: mockAnalysisResults.length,
    completedTests: mockAnalysisResults.filter(t => t.status === "completed").length,
    passedTests: mockAnalysisResults.filter(t => t.passStatus === "pass").length,
    failedTests: mockAnalysisResults.filter(t => t.passStatus === "fail").length
  }

  const passingRate = labStats.completedTests > 0 ? Math.round((labStats.passedTests / labStats.completedTests) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Laboratuvar</h1>
          <p className="text-gray-600 mt-1">
            Kalite kontrol ve analiz işlemlerini yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Link href="/dashboard/laboratory/samples/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Numune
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
                <p className="text-sm font-medium text-gray-600">Toplam Numune</p>
                <p className="text-2xl font-bold text-gray-900">{labStats.totalSamples}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {labStats.activeSamples} aktif test
                </p>
              </div>
              <TestTube className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tamamlanan</p>
                <p className="text-2xl font-bold text-green-600">{labStats.completedSamples}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Onaylanmış numuneler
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
                <p className="text-2xl font-bold text-orange-600">{labStats.pendingSamples}</p>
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
                <p className="text-sm font-medium text-gray-600">Başarı Oranı</p>
                <p className="text-2xl font-bold text-purple-600">{passingRate}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  {labStats.passedTests}/{labStats.completedTests} test geçti
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/laboratuvar/analizler">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <FlaskConical className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Analizler</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Test sonuçları ve analiz raporları
                </p>
                <Badge variant="outline">
                  {mockAnalysisResults.length} Analiz
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/laboratuvar/numuneler">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <TestTube className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Numuneler</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Numune kayıtları ve takip sistemi
                </p>
                <Badge variant="outline">
                  {mockSamples.length} Numune
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/laboratuvar/sonuclar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Microscope className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Test Sonuçları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Detaylı sonuç raporları ve trend analizi
                </p>
                <Badge variant="outline">
                  {labStats.completedTests} Sonuç
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Samples */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Son Numuneler ({filteredSamples.length})
              </CardTitle>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Numune ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredSamples.slice(0, 5).map((sample) => (
                <div key={sample.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(sample.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-sm text-gray-900">{sample.name}</h3>
                        {getStatusBadge(sample.status)}
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center gap-4">
                          <span>Batch: {sample.batchNumber}</span>
                          <span>{sample.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(sample.receivedAt).toLocaleDateString('tr-TR')}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {sample.completedAnalysis}/{sample.analysisCount}
                    </div>
                    <div className="text-xs text-gray-500">
                      Test tamamlandı
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Test Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="h-5 w-5" />
              Son Test Sonuçları
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAnalysisResults.slice(0, 5).map((result) => (
                <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    {getTestTypeIcon(result.testType)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-sm text-gray-900">{result.testName}</h3>
                        {getStatusBadge(result.status)}
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center gap-4">
                          <span>Numune: {result.sampleId}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {result.analyst}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium mb-1">
                      {result.result} {result.unit}
                    </div>
                    {getPassStatusBadge(result.passStatus)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts */}
      {(labStats.failedTests > 0) && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Kritik Uyarılar
            </CardTitle>
            <CardDescription className="text-red-700">
              Başarısız testler veya spesifikasyon dışı sonuçlar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockAnalysisResults
                .filter(result => result.passStatus === "fail" || result.passStatus === "warning")
                .slice(0, 3)
                .map((result) => (
                  <div key={result.id} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <div>
                        <p className="font-medium">{result.testName}</p>
                        <p className="text-sm text-gray-600">
                          Sonuç: {result.result} {result.unit} (Spesifikasyon: {result.specification})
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