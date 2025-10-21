"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  FileText, 
  Search, 
  Filter, 
  Download,
  Plus,
  Calendar,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  FileCheck,
  FileX,
  FileWarning
} from "lucide-react"
import Link from "next/link"

interface Document {
  id: string
  title: string
  type: "teklif" | "proforma" | "loi" | "sozlesme"
  status: "draft" | "pending" | "approved" | "rejected"
  customer: string
  amount: number
  currency: string
  createdAt: string
  dueDate: string
  createdBy: string
}

const mockDocuments: Document[] = [
  {
    id: "DOC-001",
    title: "ABC Kimya Sanayi Teklifi",
    type: "teklif",
    status: "pending",
    customer: "ABC Kimya Sanayi Ltd. Şti.",
    amount: 125000,
    currency: "TRY",
    createdAt: "2024-01-15",
    dueDate: "2024-02-15",
    createdBy: "Ahmet Yılmaz"
  },
  {
    id: "DOC-002", 
    title: "DEF Endüstriyel Proforma",
    type: "proforma",
    status: "approved",
    customer: "DEF Endüstriyel Ürünler Ltd.",
    amount: 75000,
    currency: "TRY",
    createdAt: "2024-01-10",
    dueDate: "2024-02-10",
    createdBy: "Mehmet Kaya"
  },
  {
    id: "DOC-003",
    title: "GHI Specialty Chemicals LOI",
    type: "loi",
    status: "draft",
    customer: "GHI Specialty Chemicals Inc.",
    amount: 250000,
    currency: "USD",
    createdAt: "2024-01-12",
    dueDate: "2024-03-01",
    createdBy: "Fatma Demir"
  },
  {
    id: "DOC-004",
    title: "JKL Manufacturing Sözleşmesi",
    type: "sozlesme",
    status: "approved",
    customer: "JKL Manufacturing Corp.",
    amount: 180000,
    currency: "EUR",
    createdAt: "2024-01-05",
    dueDate: "2024-06-01",
    createdBy: "Ali Özkan"
  },
  {
    id: "DOC-005",
    title: "MNO Chemicals Teklifi",
    type: "teklif", 
    status: "rejected",
    customer: "MNO Chemicals Ltd.",
    amount: 95000,
    currency: "TRY",
    createdAt: "2024-01-08",
    dueDate: "2024-02-08",
    createdBy: "Ayşe Şahin"
  }
]

const documentTypeLabels = {
  teklif: "Teklif",
  proforma: "Proforma",
  loi: "LOI",
  sozlesme: "Sözleşme"
}

const statusLabels = {
  draft: "Taslak",
  pending: "Beklemede",
  approved: "Onaylandı", 
  rejected: "Reddedildi"
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "approved": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "pending": return <Clock className="h-4 w-4 text-orange-600" />
    case "rejected": return <XCircle className="h-4 w-4 text-red-600" />
    case "draft": return <FileWarning className="h-4 w-4 text-gray-600" />
    default: return <FileText className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    approved: "default",
    pending: "secondary", 
    rejected: "destructive",
    draft: "outline"
  } as const
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {statusLabels[status as keyof typeof statusLabels]}
    </Badge>
  )
}

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")

  const filteredDocuments = mockDocuments.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.customer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === "all" || doc.type === selectedType
    const matchesStatus = selectedStatus === "all" || doc.status === selectedStatus
    
    return matchesSearch && matchesType && matchesStatus
  })

  const documentStats = {
    total: mockDocuments.length,
    approved: mockDocuments.filter(d => d.status === "approved").length,
    pending: mockDocuments.filter(d => d.status === "pending").length,
    draft: mockDocuments.filter(d => d.status === "draft").length,
    rejected: mockDocuments.filter(d => d.status === "rejected").length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Belgeler</h1>
          <p className="text-gray-600 mt-1">
            Tüm iş belgelerinizi yönetin ve takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Dışa Aktar
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Belge
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Belge</p>
                <p className="text-2xl font-bold text-gray-900">{documentStats.total}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Onaylandı</p>
                <p className="text-2xl font-bold text-green-600">{documentStats.approved}</p>
              </div>
              <FileCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Beklemede</p>
                <p className="text-2xl font-bold text-orange-600">{documentStats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Taslak</p>
                <p className="text-2xl font-bold text-gray-600">{documentStats.draft}</p>
              </div>
              <FileWarning className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Reddedildi</p>
                <p className="text-2xl font-bold text-red-600">{documentStats.rejected}</p>
              </div>
              <FileX className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Document Type Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList className="grid w-full max-w-md grid-cols-5">
            <TabsTrigger value="all">Tümü</TabsTrigger>
            <TabsTrigger value="teklif">Teklifler</TabsTrigger>
            <TabsTrigger value="proforma">Proforma</TabsTrigger>
            <TabsTrigger value="loi">LOI</TabsTrigger>
            <TabsTrigger value="sozlesme">Sözleşme</TabsTrigger>
          </TabsList>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Belge ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </div>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Tüm Belgeler ({filteredDocuments.length})
              </CardTitle>
              <CardDescription>
                Sistemdeki tüm iş belgeleri
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredDocuments.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(doc.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900">{doc.title}</h3>
                          <Badge variant="outline" className="text-xs">
                            {documentTypeLabels[doc.type]}
                          </Badge>
                          {getStatusBadge(doc.status)}
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {doc.customer}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(doc.createdAt).toLocaleDateString('tr-TR')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {doc.amount.toLocaleString()} {doc.currency}
                      </p>
                      <p className="text-sm text-gray-500">
                        Vade: {new Date(doc.dueDate).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  </div>
                ))}
                
                {filteredDocuments.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Belge bulunamadı</h3>
                    <p className="text-gray-600 mb-4">
                      Arama kriterlerinize uygun belge bulunmuyor.
                    </p>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Yeni Belge Oluştur
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Hızlı İşlemler</CardTitle>
          <CardDescription>
            Sık kullanılan belge işlemleri
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/dashboard/documents/teklif">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-medium mb-1">Teklifler</h3>
                    <p className="text-sm text-gray-600">Teklif belgelerinizi yönetin</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/dashboard/documents/proforma">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <FileCheck className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-medium mb-1">Proforma</h3>
                    <p className="text-sm text-gray-600">Proforma faturalarınız</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/dashboard/documents/loi">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <FileWarning className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                    <h3 className="font-medium mb-1">LOI</h3>
                    <p className="text-sm text-gray-600">Letter of Intent belgeleri</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/dashboard/documents/sozlesme">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <AlertCircle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <h3 className="font-medium mb-1">Sözleşmeler</h3>
                    <p className="text-sm text-gray-600">Müşteri sözleşmeleri</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}