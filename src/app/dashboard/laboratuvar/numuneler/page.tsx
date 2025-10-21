"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { 
  TestTube,
  Package,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Calendar,
  User,
  MapPin,
  FileText,
  Download,
  Plus,
  Search,
  Filter,
  Edit,
  Eye,
  Trash2,
  BarChart3,
  Activity,
  Building2
} from "lucide-react"

interface Sample {
  id: string
  name: string
  type: "hammadde" | "urun" | "proses" | "kalite_kontrol" | "musteri_numune" | "iade"
  batchNumber: string
  receivedAt: string
  status: "received" | "testing" | "completed" | "approved" | "rejected" | "hold"
  customer?: string
  supplier?: string
  location: string
  quantity: number
  unit: string
  temperature?: number
  humidity?: number
  analysisCount: number
  completedAnalysis: number
  priority: "low" | "normal" | "high" | "urgent"
  receivedBy: string
  storageConditions: string
  sampleCondition: "good" | "damaged" | "contaminated" | "expired"
  testRequests: string[]
  remarks?: string
  expiryDate?: string
  retentionPeriod: number // days
}

const mockSamples: Sample[] = [
  {
    id: "SMP-001",
    name: "Polimer Hammadde Batch A",
    type: "hammadde",
    batchNumber: "BTH-2024-001",
    receivedAt: "2024-01-21T09:00:00Z",
    status: "testing",
    supplier: "PetroKimya Ltd.",
    location: "Lab Bölge A - Raf 1",
    quantity: 5,
    unit: "kg",
    temperature: 23,
    humidity: 45,
    analysisCount: 5,
    completedAnalysis: 3,
    priority: "high",
    receivedBy: "Lab Teknikeri Ahmet",
    storageConditions: "Oda sıcaklığı, kuru yer",
    sampleCondition: "good",
    testRequests: ["Yoğunluk", "pH", "Viskozite", "FTIR", "GPC"],
    remarks: "Kalite kontrol için acil test gerekli",
    retentionPeriod: 90
  },
  {
    id: "SMP-002",
    name: "Bitmiş Ürün QC",
    type: "urun",
    batchNumber: "PRD-2024-025",
    receivedAt: "2024-01-21T10:30:00Z",
    status: "completed",
    customer: "ABC Kimya Sanayi",
    location: "Lab Bölge B - Raf 3",
    quantity: 2,
    unit: "kg",
    temperature: 22,
    humidity: 42,
    analysisCount: 8,
    completedAnalysis: 8,
    priority: "urgent",
    receivedBy: "Lab Teknikeri Fatma",
    storageConditions: "Soğuk hava, karanlık",
    sampleCondition: "good",
    testRequests: ["FTIR", "NMR", "GC-MS", "DSC", "TGA", "Mikrobiyoloji", "pH", "Yoğunluk"],
    remarks: "Müşteri sevkiyatı öncesi son kontrol",
    expiryDate: "2024-03-21",
    retentionPeriod: 365
  },
  {
    id: "SMP-003",
    name: "Proses Kontrol Numunesi",
    type: "proses",
    batchNumber: "PRC-2024-012",
    receivedAt: "2024-01-20T14:15:00Z",
    status: "approved",
    location: "Lab Bölge A - Raf 2",
    quantity: 1,
    unit: "L",
    temperature: 25,
    humidity: 50,
    analysisCount: 3,
    completedAnalysis: 3,
    priority: "normal",
    receivedBy: "Proses Mühendisi Ali",
    storageConditions: "Oda sıcaklığı",
    sampleCondition: "good",
    testRequests: ["pH", "Yoğunluk", "Viskozite"],
    remarks: "Reaktör-3 proses kontrolü",
    retentionPeriod: 30
  },
  {
    id: "SMP-004",
    name: "Kalite Kontrol Testi",
    type: "kalite_kontrol",
    batchNumber: "QC-2024-089",
    receivedAt: "2024-01-21T08:45:00Z",
    status: "received",
    location: "Lab Bölge C - Raf 1",
    quantity: 500,
    unit: "ml",
    temperature: 20,
    humidity: 40,
    analysisCount: 6,
    completedAnalysis: 0,
    priority: "high",
    receivedBy: "QC Uzmanı Ayşe",
    storageConditions: "Buzdolabı (+4°C)",
    sampleCondition: "good",
    testRequests: ["Mikrobiyoloji", "Endotoksin", "Sterilite", "pH", "Osmolalite", "Partikül"],
    remarks: "Steril numune, aseptik koşullarda saklanmalı",
    retentionPeriod: 180
  },
  {
    id: "SMP-005",
    name: "Müşteri İade Numunesi",
    type: "iade",
    batchNumber: "RET-2024-003",
    receivedAt: "2024-01-19T16:20:00Z",
    status: "hold",
    customer: "XYZ Sanayi A.Ş.",
    location: "Karantina Bölgesi",
    quantity: 3,
    unit: "kg",
    temperature: 18,
    humidity: 55,
    analysisCount: 4,
    completedAnalysis: 2,
    priority: "urgent",
    receivedBy: "Müşteri Hizmetleri",
    storageConditions: "Karantina koşulları",
    sampleCondition: "damaged",
    testRequests: ["Kontaminant Analizi", "FTIR", "Mikrobiyoloji", "Fiziksel İnceleme"],
    remarks: "Müşteri şikayeti - renk değişimi gözlemlendi",
    retentionPeriod: 365
  },
  {
    id: "SMP-006",
    name: "Müşteri Test Numunesi",
    type: "musteri_numune",
    batchNumber: "CST-2024-015",
    receivedAt: "2024-01-21T11:00:00Z",
    status: "testing",
    customer: "DEF Teknoloji",
    location: "Lab Bölge B - Raf 2",
    quantity: 100,
    unit: "g",
    temperature: 23,
    humidity: 48,
    analysisCount: 3,
    completedAnalysis: 1,
    priority: "normal",
    receivedBy: "Satış Mühendisi",
    storageConditions: "Oda sıcaklığı, kuru",
    sampleCondition: "good",
    testRequests: ["Compatibility Test", "Termal Analiz", "Mekanik Test"],
    remarks: "Potansiyel müşteri için uygunluk testi",
    retentionPeriod: 60
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "approved": return <CheckCircle className="h-4 w-4 text-blue-600" />
    case "testing": return <Activity className="h-4 w-4 text-orange-600" />
    case "received": return <TestTube className="h-4 w-4 text-blue-600" />
    case "hold": return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    case "rejected": return <XCircle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    completed: "default",
    approved: "default",
    testing: "secondary",
    received: "outline",
    hold: "secondary",
    rejected: "destructive"
  } as const
  
  const labels = {
    completed: "Tamamlandı",
    approved: "Onaylandı",
    testing: "Test Ediliyor",
    received: "Alındı",
    hold: "Beklemede",
    rejected: "Reddedildi"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getTypeBadge = (type: string) => {
  const labels = {
    hammadde: "Hammadde",
    urun: "Ürün",
    proses: "Proses",
    kalite_kontrol: "QC",
    musteri_numune: "Müşteri",
    iade: "İade"
  }
  
  const colors = {
    hammadde: "bg-blue-100 text-blue-800",
    urun: "bg-green-100 text-green-800",
    proses: "bg-purple-100 text-purple-800",
    kalite_kontrol: "bg-orange-100 text-orange-800",
    musteri_numune: "bg-cyan-100 text-cyan-800",
    iade: "bg-red-100 text-red-800"
  }
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type as keyof typeof colors]}`}>
      {labels[type as keyof typeof labels] || type}
    </span>
  )
}

const getConditionBadge = (condition: string) => {
  switch (condition) {
    case "good": return <Badge variant="default">İyi</Badge>
    case "damaged": return <Badge variant="destructive">Hasarlı</Badge>
    case "contaminated": return <Badge variant="destructive">Kontamine</Badge>
    case "expired": return <Badge variant="secondary">Süresi Geçmiş</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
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

export default function SamplesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedLocation, setSelectedLocation] = useState<string>("all")
  const [isNewSampleOpen, setIsNewSampleOpen] = useState(false)

  const filteredSamples = mockSamples.filter(sample => {
    const matchesSearch = sample.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sample.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (sample.customer && sample.customer.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (sample.supplier && sample.supplier.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = selectedType === "all" || sample.type === selectedType
    const matchesStatus = selectedStatus === "all" || sample.status === selectedStatus
    const matchesLocation = selectedLocation === "all" || sample.location.includes(selectedLocation)
    
    return matchesSearch && matchesType && matchesStatus && matchesLocation
  })

  const locations = Array.from(new Set(mockSamples.map(s => s.location.split(' -')[0]))).sort()

  const sampleStats = {
    total: mockSamples.length,
    received: mockSamples.filter(s => s.status === "received").length,
    testing: mockSamples.filter(s => s.status === "testing").length,
    completed: mockSamples.filter(s => s.status === "completed" || s.status === "approved").length,
    hold: mockSamples.filter(s => s.status === "hold").length,
    avgCompletionRate: Math.round(
      (mockSamples.reduce((acc, s) => acc + (s.completedAnalysis / s.analysisCount), 0) / mockSamples.length) * 100
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Numuneler</h1>
          <p className="text-gray-600 mt-1">
            Laboratuvar numunelerini yönetin ve takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Dialog open={isNewSampleOpen} onOpenChange={setIsNewSampleOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Numune
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Yeni Numune Kaydı</DialogTitle>
                <DialogDescription>
                  Yeni numune bilgilerini girin ve test taleplerini belirtin.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sampleName">Numune Adı</Label>
                  <Input id="sampleName" placeholder="Numune adını girin..." />
                </div>
                <div>
                  <Label htmlFor="batchNumber">Batch Numarası</Label>
                  <Input id="batchNumber" placeholder="Batch numarası..." />
                </div>
                <div>
                  <Label htmlFor="sampleType">Numune Tipi</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Tip seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hammadde">Hammadde</SelectItem>
                      <SelectItem value="urun">Ürün</SelectItem>
                      <SelectItem value="proses">Proses</SelectItem>
                      <SelectItem value="kalite_kontrol">Kalite Kontrol</SelectItem>
                      <SelectItem value="musteri_numune">Müşteri Numunesi</SelectItem>
                      <SelectItem value="iade">İade</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="priority">Öncelik</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Öncelik seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Düşük</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">Yüksek</SelectItem>
                      <SelectItem value="urgent">Acil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="remarks">Notlar</Label>
                  <Textarea id="remarks" placeholder="Ek notlar..." />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewSampleOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewSampleOpen(false)}>
                  Numune Kaydet
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam</p>
                <p className="text-2xl font-bold text-gray-900">{sampleStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">Numune</p>
              </div>
              <TestTube className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Alındı</p>
                <p className="text-2xl font-bold text-blue-600">{sampleStats.received}</p>
                <p className="text-xs text-gray-500 mt-1">Test bekleyen</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Test Ediliyor</p>
                <p className="text-2xl font-bold text-orange-600">{sampleStats.testing}</p>
                <p className="text-xs text-gray-500 mt-1">Aktif testler</p>
              </div>
              <Activity className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tamamlandı</p>
                <p className="text-2xl font-bold text-green-600">{sampleStats.completed}</p>
                <p className="text-xs text-gray-500 mt-1">Onaylı/Ret</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tamamlanma</p>
                <p className="text-2xl font-bold text-purple-600">{sampleStats.avgCompletionRate}%</p>
                <p className="text-xs text-gray-500 mt-1">Ort. oran</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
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
                placeholder="Numune, batch, müşteri ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Numune Tipi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                <SelectItem value="hammadde">Hammadde</SelectItem>
                <SelectItem value="urun">Ürün</SelectItem>
                <SelectItem value="proses">Proses</SelectItem>
                <SelectItem value="kalite_kontrol">Kalite Kontrol</SelectItem>
                <SelectItem value="musteri_numune">Müşteri Numunesi</SelectItem>
                <SelectItem value="iade">İade</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="received">Alındı</SelectItem>
                <SelectItem value="testing">Test Ediliyor</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
                <SelectItem value="approved">Onaylandı</SelectItem>
                <SelectItem value="hold">Beklemede</SelectItem>
                <SelectItem value="rejected">Reddedildi</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Konum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Konumlar</SelectItem>
                {locations.map(location => (
                  <SelectItem key={location} value={location}>{location}</SelectItem>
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

      {/* Samples List */}
      <div className="space-y-4">
        {filteredSamples.map((sample) => (
          <Card key={sample.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {getStatusIcon(sample.status)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{sample.name}</h3>
                      {getStatusBadge(sample.status)}
                      {getTypeBadge(sample.type)}
                      {getPriorityBadge(sample.priority)}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Batch:</span> {sample.batchNumber}
                      </div>
                      <div>
                        <span className="font-medium">Miktar:</span> {sample.quantity} {sample.unit}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(sample.receivedAt).toLocaleDateString('tr-TR')}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {sample.receivedBy}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {sample.location}
                      </div>
                      {sample.customer && (
                        <div className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {sample.customer}
                        </div>
                      )}
                      {sample.supplier && (
                        <div className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {sample.supplier}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Durum:</span> {getConditionBadge(sample.sampleCondition)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Sıcaklık:</span> {sample.temperature}°C
                      </div>
                      <div>
                        <span className="font-medium">Nem:</span> {sample.humidity}%
                      </div>
                      <div>
                        <span className="font-medium">Saklama:</span> {sample.storageConditions}
                      </div>
                      <div>
                        <span className="font-medium">Test İlerlemesi:</span> {sample.completedAnalysis}/{sample.analysisCount}
                      </div>
                    </div>

                    <div className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">Test Talepleri:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {sample.testRequests.map((test, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {test}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {sample.remarks && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Notlar:</span> {sample.remarks}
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
                    <Edit className="h-4 w-4 mr-2" />
                    Düzenle
                  </Button>
                  <Button variant="outline" size="sm">
                    <FileText className="h-4 w-4 mr-2" />
                    Etiket
                  </Button>
                </div>
              </div>

              {/* Progress bar for test completion */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>Test Tamamlanma</span>
                  <span>{Math.round((sample.completedAnalysis / sample.analysisCount) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(sample.completedAnalysis / sample.analysisCount) * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSamples.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <TestTube className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Numune bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni bir numune kaydedin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}