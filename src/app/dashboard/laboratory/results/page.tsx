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
  BarChart3,
  Activity,
  Target,
  Award,
  Eye,
  Edit,
  Trash2,
  RefreshCw
} from "lucide-react"
import Link from "next/link"

interface TestResult {
  id: string
  sampleId: string
  sampleName: string
  batchNumber: string
  testName: string
  testType: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  method: string
  result: string
  unit: string
  specification: string
  passStatus: "pass" | "fail" | "warning"
  analyst: string
  equipment: string
  testDate: string
  reportDate: string
  priority: "low" | "normal" | "high" | "urgent"
  customer?: string
  certificateNumber?: string
  remarks?: string
  retestRequired: boolean
  approvedBy?: string
  approvedAt?: string
}

const mockTestResults: TestResult[] = [
  {
    id: "TR-001",
    sampleId: "SMP-001",
    sampleName: "Polimer Hammadde Batch A",
    batchNumber: "BTH-2024-001",
    testName: "Yoğunluk Testi",
    testType: "fiziksel",
    method: "ASTM D792",
    result: "0.95",
    unit: "g/cm³",
    specification: "0.92-0.98",
    passStatus: "pass",
    analyst: "Dr. Mehmet Yılmaz",
    equipment: "Pycnometer-01",
    testDate: "2024-01-21T11:30:00Z",
    reportDate: "2024-01-21T12:00:00Z",
    priority: "normal",
    customer: "ABC Kimya",
    certificateNumber: "CERT-2024-001",
    remarks: "Test standart koşullarda gerçekleştirildi",
    retestRequired: false,
    approvedBy: "Lab Müdürü",
    approvedAt: "2024-01-21T13:00:00Z"
  },
  {
    id: "TR-002",
    sampleId: "SMP-001",
    sampleName: "Polimer Hammadde Batch A", 
    batchNumber: "BTH-2024-001",
    testName: "pH Değeri",
    testType: "kimyasal",
    method: "ISO 976",
    result: "7.8",
    unit: "pH",
    specification: "7.0-8.0",
    passStatus: "warning",
    analyst: "Dr. Fatma Kaya",
    equipment: "pH Meter-02",
    testDate: "2024-01-21T12:15:00Z",
    reportDate: "2024-01-21T13:00:00Z",
    priority: "high",
    customer: "ABC Kimya",
    certificateNumber: "CERT-2024-002",
    remarks: "pH değeri üst sınıra yakın, izleme önerilir",
    retestRequired: true,
    approvedBy: "Lab Müdürü",
    approvedAt: "2024-01-21T14:00:00Z"
  },
  {
    id: "TR-003",
    sampleId: "SMP-002",
    sampleName: "Bitmiş Ürün QC",
    batchNumber: "PRD-2024-025",
    testName: "FTIR Spektroskopi",
    testType: "spektroskopi",
    method: "ASTM E1131",
    result: "Referans ile %98.5 uyumlu",
    unit: "% Uyum",
    specification: "Referans ile >95% uyum",
    passStatus: "pass",
    analyst: "Dr. Ali Demir",
    equipment: "FTIR-Spectrometer-01",
    testDate: "2024-01-21T14:30:00Z",
    reportDate: "2024-01-21T15:00:00Z",
    priority: "urgent",
    customer: "XYZ Sanayi",
    certificateNumber: "CERT-2024-003",
    remarks: "Spektral analiz başarıyla tamamlandı",
    retestRequired: false,
    approvedBy: "Baş Kimyager",
    approvedAt: "2024-01-21T15:30:00Z"
  },
  {
    id: "TR-004",
    sampleId: "SMP-004",
    sampleName: "Kalite Kontrol Testi",
    batchNumber: "QC-2024-089",
    testName: "Mikrobiyolojik Kontaminasyon",
    testType: "mikrobiyolojik",
    method: "USP <61>",
    result: "150 CFU/ml",
    unit: "CFU/ml",
    specification: "<100 CFU/ml",
    passStatus: "fail",
    analyst: "Dr. Ayşe Özkan",
    equipment: "Incubator-03",
    testDate: "2024-01-22T09:00:00Z",
    reportDate: "2024-01-22T10:00:00Z",
    priority: "high",
    certificateNumber: "CERT-2024-004",
    remarks: "Mikrobiyolojik limit aşıldı, üretim incelenmeli",
    retestRequired: true,
    approvedBy: "Mikrobiyoloji Uzmanı",
    approvedAt: "2024-01-22T10:30:00Z"
  },
  {
    id: "TR-005",
    sampleId: "SMP-003",
    sampleName: "Proses Kontrol Numunesi",
    batchNumber: "PRC-2024-012",
    testName: "Viskozite Ölçümü",
    testType: "fiziksel",
    method: "ASTM D445",
    result: "125",
    unit: "cP",
    specification: "50-200 cP",
    passStatus: "pass",
    analyst: "Dr. Mehmet Yılmaz",
    equipment: "Viscometer-02",
    testDate: "2024-01-20T15:30:00Z",
    reportDate: "2024-01-20T16:00:00Z",
    priority: "normal",
    certificateNumber: "CERT-2024-005",
    remarks: "Viskozite değeri spesifikasyon içerisinde",
    retestRequired: false,
    approvedBy: "Proses Mühendisi",
    approvedAt: "2024-01-20T16:30:00Z"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "pass": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "fail": return <XCircle className="h-4 w-4 text-red-600" />
    case "warning": return <AlertTriangle className="h-4 w-4 text-orange-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getPassStatusBadge = (status: string) => {
  switch (status) {
    case "pass": return <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">Geçti</Badge>
    case "fail": return <Badge variant="destructive">Kaldı</Badge>
    case "warning": return <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">Uyarı</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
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

const getTestTypeLabel = (type: string) => {
  const labels = {
    fiziksel: "Fiziksel",
    kimyasal: "Kimyasal", 
    mikrobiyolojik: "Mikrobiyolojik",
    spektroskopi: "Spektroskopi"
  }
  return labels[type as keyof typeof labels] || type
}

export default function LaboratoryResultsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedAnalyst, setSelectedAnalyst] = useState<string>("all")
  const [activeTab, setActiveTab] = useState("all")

  const filteredResults = mockTestResults.filter(result => {
    const matchesSearch = result.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         result.sampleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         result.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (result.customer && result.customer.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = selectedType === "all" || result.testType === selectedType
    const matchesStatus = selectedStatus === "all" || result.passStatus === selectedStatus
    const matchesAnalyst = selectedAnalyst === "all" || result.analyst === selectedAnalyst
    const matchesTab = activeTab === "all" || result.passStatus === activeTab
    
    return matchesSearch && matchesType && matchesStatus && matchesAnalyst && matchesTab
  })

  const analysts = Array.from(new Set(mockTestResults.map(r => r.analyst)))

  const resultStats = {
    total: mockTestResults.length,
    passed: mockTestResults.filter(r => r.passStatus === "pass").length,
    failed: mockTestResults.filter(r => r.passStatus === "fail").length,
    warning: mockTestResults.filter(r => r.passStatus === "warning").length,
    retestRequired: mockTestResults.filter(r => r.retestRequired).length,
    passRate: Math.round((mockTestResults.filter(r => r.passStatus === "pass").length / mockTestResults.length) * 100),
    avgProcessingTime: "2.5 saat"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Test Sonuçları</h1>
          <p className="text-gray-600 mt-1">
            Laboratuvar test sonuçlarını görüntüleyin ve analiz edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Link href="/dashboard/laboratory/analyses/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Test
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
                <p className="text-sm font-medium text-gray-600">Toplam Sonuç</p>
                <p className="text-2xl font-bold text-gray-900">{resultStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Test sonucu
                </p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Geçen Testler</p>
                <p className="text-2xl font-bold text-green-600">{resultStats.passed}</p>
                <p className="text-xs text-gray-500 mt-1">
                  %{resultStats.passRate} başarı oranı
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
                <p className="text-sm font-medium text-gray-600">Başarısız</p>
                <p className="text-2xl font-bold text-red-600">{resultStats.failed}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Kalan testler
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tekrar Gerekli</p>
                <p className="text-2xl font-bold text-orange-600">{resultStats.retestRequired}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Yeniden test
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-lg font-bold text-green-900">%{resultStats.passRate}</p>
                <p className="text-sm text-green-700">Genel Başarı Oranı</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-lg font-bold text-blue-900">{resultStats.avgProcessingTime}</p>
                <p className="text-sm text-blue-700">Ortalama İşlem Süresi</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-lg font-bold text-purple-900">{analysts.length}</p>
                <p className="text-sm text-purple-700">Aktif Analist</p>
              </div>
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
                placeholder="Test, numune, batch veya müşteri ara..."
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
                <SelectValue placeholder="Sonuç Durumu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Sonuçlar</SelectItem>
                <SelectItem value="pass">Geçti</SelectItem>
                <SelectItem value="fail">Kaldı</SelectItem>
                <SelectItem value="warning">Uyarı</SelectItem>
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
      </div>

      {/* Tabs for Result Status */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">
            Tüm Sonuçlar ({resultStats.total})
          </TabsTrigger>
          <TabsTrigger value="pass" className="text-green-700">
            Geçen ({resultStats.passed})
          </TabsTrigger>
          <TabsTrigger value="fail" className="text-red-700">
            Kalan ({resultStats.failed})
          </TabsTrigger>
          <TabsTrigger value="warning" className="text-orange-700">
            Uyarı ({resultStats.warning})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4 mt-6">
          {filteredResults.map((result) => (
            <Card key={result.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {getStatusIcon(result.passStatus)}
                    {getTestTypeIcon(result.testType)}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{result.testName}</h3>
                        {getPassStatusBadge(result.passStatus)}
                        {getPriorityBadge(result.priority)}
                        {result.retestRequired && (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                            Tekrar Gerekli
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Numune:</span> {result.sampleName}
                        </div>
                        <div>
                          <span className="font-medium">Batch:</span> {result.batchNumber}
                        </div>
                        <div>
                          <span className="font-medium">Test Tipi:</span> {getTestTypeLabel(result.testType)}
                        </div>
                        <div>
                          <span className="font-medium">Metod:</span> {result.method}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Sonuç:</span> <span className="font-semibold">{result.result} {result.unit}</span>
                        </div>
                        <div>
                          <span className="font-medium">Spesifikasyon:</span> {result.specification}
                        </div>
                        <div>
                          <span className="font-medium">Analist:</span> {result.analyst}
                        </div>
                        <div>
                          <span className="font-medium">Cihaz:</span> {result.equipment}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(result.testDate).toLocaleDateString('tr-TR')}
                        </div>
                        {result.customer && (
                          <div>
                            <span className="font-medium">Müşteri:</span> {result.customer}
                          </div>
                        )}
                        {result.certificateNumber && (
                          <div>
                            <span className="font-medium">Sertifika:</span> {result.certificateNumber}
                          </div>
                        )}
                        {result.approvedBy && (
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {result.approvedBy}
                          </div>
                        )}
                      </div>

                      {result.remarks && (
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Notlar:</span> {result.remarks}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Detay
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      PDF
                    </Button>
                    {result.retestRequired && (
                      <Button size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Tekrarla
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {filteredResults.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Sonuç bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni test sonuçlarını bekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}