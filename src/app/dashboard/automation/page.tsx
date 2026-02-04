"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Package,
  TrendingUp,
  Calendar,
  Factory,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface ProductionRecord {
  id: string
  code: string
  productName: string
  batchNumber: string
  totalWeight: number
  date: string
  status: "PENDING" | "APPROVED" | "REJECTED"
  bunkerData: {
    bunker1: number
    bunker2: number
    bunker3: number
    bunker4: number
  }
  createdBy: string
  createdAt: string
}

export default function AutomationPage() {
  const router = useRouter()
  const [productions, setProductions] = useState<ProductionRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [dateFilter, setDateFilter] = useState<string>("ALL")

  // Mock data - gerçek API'ye bağlanacak
  useEffect(() => {
    loadProductions()
  }, [])

  const loadProductions = async () => {
    setIsLoading(true)
    try {
      // TODO: API'den veri çek
      // Şimdilik mock data
      const mockData: ProductionRecord[] = [
        {
          id: "1",
          code: "URE-20260204-001",
          productName: "Standart Yem Karışımı",
          batchNumber: "BATCH-001",
          totalWeight: 1000,
          date: "2026-02-04",
          status: "APPROVED",
          bunkerData: {
            bunker1: 400,
            bunker2: 300,
            bunker3: 200,
            bunker4: 100,
          },
          createdBy: "Admin User",
          createdAt: "2026-02-04T10:30:00",
        },
        {
          id: "2",
          code: "URE-20260204-002",
          productName: "Premium Yem",
          batchNumber: "BATCH-002",
          totalWeight: 1500,
          date: "2026-02-04",
          status: "PENDING",
          bunkerData: {
            bunker1: 600,
            bunker2: 450,
            bunker3: 300,
            bunker4: 150,
          },
          createdBy: "Admin User",
          createdAt: "2026-02-04T14:15:00",
        },
      ]
      setProductions(mockData)
    } catch (error) {
      console.error("Error loading productions:", error)
      toast.error("Üretimler yüklenirken hata oluştu")
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Onaylandı</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Bekliyor</Badge>
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-700 border-red-200">Reddedildi</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const filteredProductions = productions.filter((prod) => {
    const matchesSearch =
      prod.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.batchNumber.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "ALL" || prod.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // İstatistikler
  const stats = {
    total: productions.length,
    approved: productions.filter((p) => p.status === "APPROVED").length,
    pending: productions.filter((p) => p.status === "PENDING").length,
    totalWeight: productions.reduce((sum, p) => sum + p.totalWeight, 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Üretim Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Batch bazlı üretim kayıtları ve takip sistemi
          </p>
        </div>
        <Link href="/dashboard/automation/production/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Yeni Üretim Kaydı
          </Button>
        </Link>
      </div>

      {/* İstatistikler */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Toplam Üretim</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Factory className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Onaylanan</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Bekleyen</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Toplam Üretim</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalWeight.toLocaleString()}</p>
                <p className="text-xs text-gray-500">kg</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtreler */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Üretim kodu, ürün adı veya batch numarası ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Durum Filtrele" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                <SelectItem value="PENDING">Bekleyen</SelectItem>
                <SelectItem value="APPROVED">Onaylanan</SelectItem>
                <SelectItem value="REJECTED">Reddedilen</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Excel'e Aktar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Üretim Listesi */}
      <Card>
        <CardHeader>
          <CardTitle>Üretim Kayıtları</CardTitle>
          <CardDescription>
            Tüm batch bazlı üretim kayıtlarınız
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
          ) : filteredProductions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Henüz üretim kaydı yok
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Üretim Kodu</TableHead>
                    <TableHead>Ürün Adı</TableHead>
                    <TableHead>Batch No</TableHead>
                    <TableHead>Toplam Ağırlık</TableHead>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Oluşturan</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProductions.map((production) => (
                    <TableRow key={production.id}>
                      <TableCell className="font-mono text-sm">
                        {production.code}
                      </TableCell>
                      <TableCell className="font-medium">
                        {production.productName}
                      </TableCell>
                      <TableCell>{production.batchNumber}</TableCell>
                      <TableCell>
                        {production.totalWeight.toLocaleString()} kg
                      </TableCell>
                      <TableCell>
                        {new Date(production.date).toLocaleDateString("tr-TR")}
                      </TableCell>
                      <TableCell>{getStatusBadge(production.status)}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {production.createdBy}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(`/dashboard/automation/production/${production.id}`)
                          }
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
