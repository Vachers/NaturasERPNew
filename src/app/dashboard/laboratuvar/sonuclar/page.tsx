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
  TrendingDown,
  Calendar,
  User,
  FileText,
  Download,
  Plus,
  Search,
  Filter,
  Eye,
  BarChart3,
  LineChart,
  PieChart,
  Activity,
  Target,
  Award,
  AlertCircle
} from "lucide-react"
import Link from "next/link"

interface TestResult {
  id: string
  testId: string
  sampleId: string
  sampleName: string
  testName: string
  testType: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  method: string
  result: string
  unit: string
  specification: string
  lowerLimit?: number
  upperLimit?: number
  passStatus: "pass" | "fail" | "warning" | "out_of_spec"
  analyst: string
  equipment: string
  testDate: string
  reportDate: string
  batchNumber: string
  customerName?: string
  certificate?: boolean
  validated: boolean
  calibrationDue?: boolean
  repeatCount: number
  averageResult?: number
  stdDeviation?: number
  uncertainty?: number
  remarks?: string
}

const mockTestResults: TestResult[] = [
  {
    id: "RES-001",
    testId: "ANL-001",
    sampleId: "SMP-001",
    sampleName: "Polimer Hammadde Batch A",
    testName: "Yoğunluk Testi",
    testType: "fiziksel",
    method: "ASTM D792",
    result: "0.95",
    unit: "g/cm³",
    specification: "0.92-0.98",
    lowerLimit: 0.92,
    upperLimit: 0.98,
    passStatus: "pass",
    analyst: "Dr. Mehmet Yılmaz",
    equipment: "Pycnometer-01",
    testDate: "2024-01-21T11:30:00Z",
    reportDate: "2024-01-21T12:00:00Z",
    batchNumber: "BTH-2024-001",
    customerName: "ABC Kimya",
    certificate: true,
    validated: true,
    calibrationDue: false,
    repeatCount: 3,
    averageResult: 0.949,
    stdDeviation: 0.002,
    uncertainty: 0.01,
    remarks: "Test başarıyla tamamlandı, spesifikasyon içinde"
  },
  {
    id: "RES-002",
    testId: "ANL-002",
    sampleId: "SMP-001",
    sampleName: "Polimer Hammadde Batch A",
    testName: "pH Değeri",
    testType: "kimyasal",
    method: "ISO 976",
    result: "7.8",
    unit: "pH",
    specification: "7.0-8.0",
    lowerLimit: 7.0,
    upperLimit: 8.0,
    passStatus: "warning",
    analyst: "Dr. Fatma Kaya",
    equipment: "pH Meter-02",
    testDate: "2024-01-21T12:15:00Z",
    reportDate: "2024-01-21T12:45:00Z",
    batchNumber: "BTH-2024-001",
    customerName: "ABC Kimya",
    certificate: true,
    validated: true,
    calibrationDue: false,
    repeatCount: 2,
    averageResult: 7.75,
    stdDeviation: 0.07,
    uncertainty: 0.05,
    remarks: "pH değeri üst sınıra yakın, takip edilmeli"
  },
  {
    id: "RES-003",
    testId: "ANL-005",
    sampleId: "SMP-003",
    sampleName: "Proses Kontrol Numunesi",
    testName: "Viskozite Ölçümü",
    testType: "fiziksel",
    method: "ASTM D445",
    result: "245.2",
    unit: "cP",
    specification: "50-200",
    lowerLimit: 50,
    upperLimit: 200,
    passStatus: "out_of_spec",
    analyst: "Dr. Mehmet Yılmaz",
    equipment: "Viscometer-02",
    testDate: "2024-01-20T15:30:00Z",
    reportDate: "2024-01-20T16:00:00Z",
    batchNumber: "PRC-2024-012",
    certificate: false,
    validated: false,
    calibrationDue: true,
    repeatCount: 1,
    remarks: "Spesifikasyon dışı değer, kalibrasyon gerekli"
  },
  {
    id: "RES-004",
    testId: "ANL-006",
    sampleId: "SMP-002",
    sampleName: "Bitmiş Ürün QC",
    testName: "FTIR Spektroskopi",
    testType: "spektroskopi",
    method: "ASTM E1131",
    result: "Uyumlu",
    unit: "",
    specification: "Referans ile uyum",
    passStatus: "pass",
    analyst: "Dr. Ali Demir",
    equipment: "FTIR-Spectrometer-01",
    testDate: "2024-01-21T14:30:00Z",
    reportDate: "2024-01-21T15:00:00Z",
    batchNumber: "PRD-2024-025",
    customerName: "XYZ Sanayi",
    certificate: true,
    validated: true,
    calibrationDue: false,
    repeatCount: 1,
    remarks: "Spektral analiz referans ile tam uyumlu"
  },
  {
    id: "RES-005",
    testId: "ANL-007",
    sampleId: "SMP-004",
    sampleName: "Kalite Kontrol Testi",
    testName: "Mikrobiyolojik Kontaminasyon",
    testType: "mikrobiyolojik",
    method: "USP <61>",
    result: "85",
    unit: "CFU/ml",
    specification: "<100",
    upperLimit: 100,
    passStatus: "pass",
    analyst: "Dr. Ayşe Özkan",
    equipment: "Incubator-03",
    testDate: "2024-01-22T10:00:00Z",
    reportDate: "2024-01-22T10:30:00Z",
    batchNumber: "QC-2024-089",
    certificate: true,
    validated: true,
    calibrationDue: false,
    repeatCount: 2,
    averageResult: 87.5,
    stdDeviation: 3.5,
    uncertainty: 10,
    remarks: "Mikrobiyolojik yük kabul edilebilir seviyede"
  },
  {
    id: "RES-006",
    testId: "ANL-008",
    sampleId: "SMP-005",
    sampleName: "Müşteri İade Numunesi",
    testName: "Kontaminant Analizi",
    testType: "kimyasal",
    method: "GC-MS",
    result: "Tespit edildi",
    unit: "",
    specification: "Tespit edilmemeli",
    passStatus: "fail",
    analyst: "Dr. Fatma Kaya",
    equipment: "GC-MS-01",
    testDate: "2024-01-22T16:00:00Z",
    reportDate: "2024-01-22T17:00:00Z",
    batchNumber: "RET-2024-003",
    customerName: "XYZ Sanayi A.Ş.",
    certificate: true,
    validated: true,
    calibrationDue: false,
    repeatCount: 2,
    remarks: "Organik kontaminant tespit edildi, detay analiz raporu hazırlandı"
  }
]

const getPassStatusIcon = (status: string) => {
  switch (status) {
    case "pass": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "warning": return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    case "fail": return <XCircle className="h-4 w-4 text-red-600" />
    case "out_of_spec": return <AlertCircle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getPassStatusBadge = (status: string) => {
  switch (status) {
    case "pass": return <Badge variant="default">Geçti</Badge>
    case "warning": return <Badge variant="secondary">Uyarı</Badge>
    case "fail": return <Badge variant="destructive">Kaldı</Badge>
    case "out_of_spec": return <Badge variant="destructive">Spesifikasyon Dışı</Badge>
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

const isInSpec = (result: TestResult): boolean => {
  if (!result.lowerLimit && !result.upperLimit) return result.passStatus === "pass"
  
  const numericResult = parseFloat(result.result)
  if (isNaN(numericResult)) return result.passStatus === "pass"
  
  if (result.lowerLimit && numericResult < result.lowerLimit) return false
  if (result.upperLimit && numericResult > result.upperLimit) return false
  
  return true
}

export default function TestResultsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedAnalyst, setSelectedAnalyst] = useState<string>("all")
  const [dateRange, setDateRange] = useState<string>("week")

  const filteredResults = mockTestResults.filter(result => {
    const matchesSearch = result.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         result.sampleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         result.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (result.customerName && result.customerName.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = selectedType === "all" || result.testType === selectedType
    const matchesStatus = selectedStatus === "all" || result.passStatus === selectedStatus
    const matchesAnalyst = selectedAnalyst === "all" || result.analyst === selectedAnalyst
    
    return matchesSearch && matchesType && matchesStatus && matchesAnalyst
  })

  const analysts = Array.from(new Set(mockTestResults.map(r => r.analyst)))

  const resultStats = {
    total: mockTestResults.length,
    passed: mockTestResults.filter(r => r.passStatus === "pass").length,
    warning: mockTestResults.filter(r => r.passStatus === "warning").length,
    failed: mockTestResults.filter(r => r.passStatus === "fail" || r.passStatus === "out_of_spec").length,
    validated: mockTestResults.filter(r => r.validated).length,
    withCertificate: mockTestResults.filter(r => r.certificate).length,
    calibrationDue: mockTestResults.filter(r => r.calibrationDue).length,
    passRate: Math.round((mockTestResults.filter(r => r.passStatus === "pass").length / mockTestResults.length) * 100),
    avgReportTime: 45 // minutes
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Test Sonuçları</h1>
          <p className="text-gray-600 mt-1">
            Laboratuvar test sonuçlarını inceleyin ve raporlarınızı yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Trend Analizi
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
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
                  {resultStats.validated} doğrulanmış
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
                <p className="text-sm font-medium text-gray-600">Başarı Oranı</p>
                <p className="text-2xl font-bold text-green-600">{resultStats.passRate}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  {resultStats.passed} geçti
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
                <p className="text-sm font-medium text-gray-600">Sertifikalı</p>
                <p className="text-2xl font-bold text-purple-600">{resultStats.withCertificate}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Sertifika ile
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Uyarılar</p>
                <p className="text-2xl font-bold text-red-600">{resultStats.failed + resultStats.calibrationDue}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Dikkat gerekli
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Test Sonuçları Dağılımı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-600">{resultStats.passed}</p>
                <p className="text-sm text-gray-600">Geçti</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-yellow-600">{resultStats.warning}</p>
                <p className="text-sm text-gray-600">Uyarı</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <XCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-600">{resultStats.failed}</p>
                <p className="text-sm text-gray-600">Kaldı</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-600">{resultStats.avgReportTime}</p>
                <p className="text-sm text-gray-600">Dk Rapor</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Kritik Uyarılar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {resultStats.calibrationDue > 0 && (
                <div className="p-3 border border-red-200 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="font-medium text-red-800">Kalibrasyon Gerekli</span>
                  </div>
                  <p className="text-sm text-red-700">
                    {resultStats.calibrationDue} cihazda kalibrasyon süresi dolmuş
                  </p>
                </div>
              )}
              
              {resultStats.failed > 0 && (
                <div className="p-3 border border-orange-200 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <XCircle className="h-4 w-4 text-orange-600" />
                    <span className="font-medium text-orange-800">Başarısız Testler</span>
                  </div>
                  <p className="text-sm text-orange-700">
                    {resultStats.failed} test spesifikasyon dışı sonuç verdi
                  </p>
                </div>
              )}

              <div className="p-3 border border-green-200 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-green-800">Sistem Durumu</span>
                </div>
                <p className="text-sm text-green-700">
                  Genel kalite performansı iyi durumda
                </p>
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
                placeholder="Test, numune, batch ara..."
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
                <SelectItem value="warning">Uyarı</SelectItem>
                <SelectItem value="fail">Kaldı</SelectItem>
                <SelectItem value="out_of_spec">Spesifikasyon Dışı</SelectItem>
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

            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Tarih Aralığı" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Bugün</SelectItem>
                <SelectItem value="week">Bu Hafta</SelectItem>
                <SelectItem value="month">Bu Ay</SelectItem>
                <SelectItem value="quarter">Son 3 Ay</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results List */}
      <div className="space-y-4">
        {filteredResults.map((result) => (
          <Card key={result.id} className={`hover:shadow-md transition-shadow ${
            result.passStatus === "fail" || result.passStatus === "out_of_spec" ? "border-red-200 bg-red-50" : 
            result.passStatus === "warning" ? "border-yellow-200 bg-yellow-50" : ""
          }`}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {getPassStatusIcon(result.passStatus)}
                  {getTestTypeIcon(result.testType)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{result.testName}</h3>
                      {getPassStatusBadge(result.passStatus)}
                      {result.certificate && <Badge variant="outline">Sertifikalı</Badge>}
                      {result.validated && <Badge variant="default">Doğrulanmış</Badge>}
                      {result.calibrationDue && <Badge variant="destructive">Kalibrasyon Gerekli</Badge>}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Numune:</span> {result.sampleName}
                      </div>
                      <div>
                        <span className="font-medium">Batch:</span> {result.batchNumber}
                      </div>
                      <div>
                        <span className="font-medium">Metod:</span> {result.method}
                      </div>
                      <div>
                        <span className="font-medium">Cihaz:</span> {result.equipment}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Sonuç:</span> 
                        <span className={`ml-1 font-bold ${
                          result.passStatus === "fail" || result.passStatus === "out_of_spec" ? "text-red-600" :
                          result.passStatus === "warning" ? "text-yellow-600" : "text-green-600"
                        }`}>
                          {result.result} {result.unit}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Spesifikasyon:</span> {result.specification}
                      </div>
                      <div>
                        <span className="font-medium">Analist:</span> {result.analyst}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(result.testDate).toLocaleDateString('tr-TR')}
                      </div>
                    </div>

                    {(result.averageResult || result.stdDeviation || result.uncertainty) && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        {result.averageResult && (
                          <div>
                            <span className="font-medium">Ortalama:</span> {result.averageResult} {result.unit}
                          </div>
                        )}
                        {result.stdDeviation && (
                          <div>
                            <span className="font-medium">Std. Sapma:</span> ±{result.stdDeviation}
                          </div>
                        )}
                        {result.uncertainty && (
                          <div>
                            <span className="font-medium">Belirsizlik:</span> ±{result.uncertainty}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Tekrar:</span> {result.repeatCount}x
                        </div>
                      </div>
                    )}

                    {result.customerName && (
                      <div className="text-sm text-gray-600 mb-3">
                        <span className="font-medium">Müşteri:</span> {result.customerName}
                      </div>
                    )}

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
                    Rapor
                  </Button>
                  {result.certificate && (
                    <Button variant="outline" size="sm">
                      <FileText className="h-4 w-4 mr-2" />
                      Sertifika
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredResults.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Test sonucu bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya farklı bir tarih aralığı seçin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}