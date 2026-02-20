"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  FileBarChart,
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Calendar,
  Download,
  Eye,
  Share,
  Clock,
  Filter,
  Plus,
  BarChart3,
  PieChart,
  LineChart,
  Activity
} from "lucide-react"
import Link from "next/link"

interface Report {
  id: string
  name: string
  description: string
  category: "satis" | "stok" | "finans" | "ozel"
  type: "scheduled" | "ondemand" | "automated"
  frequency?: "daily" | "weekly" | "monthly" | "quarterly"
  lastGenerated: string
  nextScheduled?: string
  status: "active" | "inactive" | "processing"
  format: "pdf" | "excel" | "csv"
  createdBy: string
  viewCount: number
}

const mockReports: Report[] = [
  {
    id: "RPT-001",
    name: "Günlük Satış Raporu",
    description: "Günlük satış performansı ve trend analizi",
    category: "satis",
    type: "scheduled",
    frequency: "daily",
    lastGenerated: "2024-01-21T08:00:00Z",
    nextScheduled: "2024-01-22T08:00:00Z",
    status: "active",
    format: "pdf",
    createdBy: "Ahmet Yılmaz",
    viewCount: 245
  },
  {
    id: "RPT-002",
    name: "Haftalık Stok Durumu",
    description: "Stok seviyeleri ve kritik ürün analizi",
    category: "stok", 
    type: "scheduled",
    frequency: "weekly",
    lastGenerated: "2024-01-20T09:00:00Z",
    nextScheduled: "2024-01-27T09:00:00Z",
    status: "active",
    format: "excel",
    createdBy: "Mehmet Kaya",
    viewCount: 187
  },
  {
    id: "RPT-003",
    name: "Aylık Finansal Özet",
    description: "Gelir, gider ve karlılık analizi",
    category: "finans",
    type: "scheduled", 
    frequency: "monthly",
    lastGenerated: "2024-01-01T10:00:00Z",
    nextScheduled: "2024-02-01T10:00:00Z",
    status: "active",
    format: "pdf",
    createdBy: "Fatma Demir",
    viewCount: 156
  },
  {
    id: "RPT-004",
    name: "Müşteri Performans Analizi",
    description: "En iyi performans gösteren müşteriler",
    category: "satis",
    type: "ondemand",
    lastGenerated: "2024-01-18T14:30:00Z",
    status: "active",
    format: "excel",
    createdBy: "Ali Özkan",
    viewCount: 89
  },
  {
    id: "RPT-005",
    name: "Üretim Verimliliği",
    description: "Üretim hattı performansı ve kalite metrikleri",
    category: "ozel",
    type: "automated",
    frequency: "daily",
    lastGenerated: "2024-01-21T06:00:00Z",
    nextScheduled: "2024-01-22T06:00:00Z", 
    status: "processing",
    format: "csv",
    createdBy: "Ayşe Şahin",
    viewCount: 134
  },
  {
    id: "RPT-006",
    name: "Nakit Akış Projeksiyonu",
    description: "6 aylık nakit akış tahmini",
    category: "finans",
    type: "ondemand",
    lastGenerated: "2024-01-15T11:20:00Z",
    status: "inactive",
    format: "pdf",
    createdBy: "Mehmet Kaya",
    viewCount: 67
  }
]

const categoryLabels = {
  satis: "Satış Raporları",
  stok: "Stok Raporları", 
  finans: "Finansal Raporlar",
  ozel: "Özel Raporlar"
}

const typeLabels = {
  scheduled: "Zamanlanmış",
  ondemand: "Talep Üzerine",
  automated: "Otomatik"
}

const statusLabels = {
  active: "Aktif",
  inactive: "Pasif",
  processing: "İşleniyor"
}

const getStatusBadge = (status: string) => {
  const variants = {
    active: "default",
    inactive: "secondary",
    processing: "outline"
  } as const
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {statusLabels[status as keyof typeof statusLabels]}
    </Badge>
  )
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "satis": return <TrendingUp className="h-5 w-5 text-green-600" />
    case "stok": return <Package className="h-5 w-5 text-blue-600" />
    case "finans": return <DollarSign className="h-5 w-5 text-purple-600" />
    case "ozel": return <BarChart3 className="h-5 w-5 text-orange-600" />
    default: return <FileBarChart className="h-5 w-5 text-gray-600" />
  }
}

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")

  const filteredReports = mockReports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || report.category === selectedCategory
    const matchesType = selectedType === "all" || report.type === selectedType
    const matchesStatus = selectedStatus === "all" || report.status === selectedStatus
    
    return matchesSearch && matchesCategory && matchesType && matchesStatus
  })

  const reportStats = {
    total: mockReports.length,
    scheduled: mockReports.filter(r => r.type === "scheduled").length,
    active: mockReports.filter(r => r.status === "active").length,
    processing: mockReports.filter(r => r.status === "processing").length,
    totalViews: mockReports.reduce((sum, r) => sum + r.viewCount, 0)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Raporlar</h1>
          <p className="text-gray-600 mt-1">
            İş zekası raporları ve analitik verilerinizi yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Gelişmiş Filtreler
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Rapor
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Rapor</p>
                <p className="text-2xl font-bold text-gray-900">{reportStats.total}</p>
              </div>
              <FileBarChart className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif Raporlar</p>
                <p className="text-2xl font-bold text-green-600">{reportStats.active}</p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Zamanlanmış</p>
                <p className="text-2xl font-bold text-orange-600">{reportStats.scheduled}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Görüntülenme</p>
                <p className="text-2xl font-bold text-purple-600">{reportStats.totalViews.toLocaleString()}</p>
              </div>
              <Eye className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Categories */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link href="/dashboard/reports/satis">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Satış Raporları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Satış performansı ve müşteri analizleri
                </p>
                <Badge variant="outline">
                  {mockReports.filter(r => r.category === "satis").length} Rapor
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/reports/stok">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Package className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Stok Raporları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Envanter durumu ve stok hareketleri
                </p>
                <Badge variant="outline">
                  {mockReports.filter(r => r.category === "stok").length} Rapor
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/reports/finans">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <DollarSign className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Finansal Raporlar</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Mali durum ve karlılık analizleri
                </p>
                <Badge variant="outline">
                  {mockReports.filter(r => r.category === "finans").length} Rapor
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/reports/ozel">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Özel Raporlar</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Özelleştirilmiş ve KPI raporları
                </p>
                <Badge variant="outline">
                  {mockReports.filter(r => r.category === "ozel").length} Rapor
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileBarChart className="h-5 w-5" />
              Tüm Raporlar ({filteredReports.length})
            </CardTitle>
            <div className="flex items-center gap-3">
              <Input
                placeholder="Rapor ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Kategoriler</SelectItem>
                  <SelectItem value="satis">Satış</SelectItem>
                  <SelectItem value="stok">Stok</SelectItem>
                  <SelectItem value="finans">Finans</SelectItem>
                  <SelectItem value="ozel">Özel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  {getCategoryIcon(report.category)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-gray-900">{report.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {categoryLabels[report.category]}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {typeLabels[report.type]}
                      </Badge>
                      {getStatusBadge(report.status)}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{report.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Son: {new Date(report.lastGenerated).toLocaleDateString('tr-TR')}
                      </div>
                      {report.nextScheduled && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Sonraki: {new Date(report.nextScheduled).toLocaleDateString('tr-TR')}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {report.viewCount} görüntülenme
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs uppercase">
                    {report.format}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            
            {filteredReports.length === 0 && (
              <div className="text-center py-12">
                <FileBarChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Rapor bulunamadı</h3>
                <p className="text-gray-600 mb-4">
                  Arama kriterlerinize uygun rapor bulunmuyor.
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Yeni Rapor Oluştur
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Popüler Raporlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockReports
                .sort((a, b) => b.viewCount - a.viewCount)
                .slice(0, 3)
                .map((report, index) => (
                  <div key={report.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="w-6 h-6 p-0 text-xs">
                        {index + 1}
                      </Badge>
                      <span className="text-sm font-medium">{report.name}</span>
                    </div>
                    <span className="text-xs text-gray-500">{report.viewCount}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Günlük Özet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Oluşturulan Raporlar:</span>
                <span className="font-medium">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">İndirilenler:</span>
                <span className="font-medium">8</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Paylaşılanlar:</span>
                <span className="font-medium">5</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sistem Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Rapor Motoru:</span>
                <Badge variant="default" className="text-xs">Çalışıyor</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Veri Kaynağı:</span>
                <Badge variant="default" className="text-xs">Bağlı</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Son Yedekleme:</span>
                <span className="text-xs text-gray-500">2 saat önce</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
