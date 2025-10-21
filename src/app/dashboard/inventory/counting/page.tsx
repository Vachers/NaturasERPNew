"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  ClipboardList,
  Plus,
  Search,
  Check,
  X,
  AlertTriangle,
  Calculator,
  Eye,
  Download
} from "lucide-react"

export default function InventoryCountingPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [warehouseFilter, setWarehouseFilter] = useState("all")

  const countingSessions = [
    {
      id: "CNT-001",
      name: "Aylık Genel Sayım - Ocak 2024",
      warehouse: "Ana Depo", 
      startDate: "2024-01-20",
      endDate: "2024-01-22",
      status: "COMPLETED",
      totalProducts: 450,
      countedProducts: 450,
      discrepancies: 12,
      totalVariance: -2350.50,
      createdBy: "Ahmet Yılmaz",
      completedBy: "Mehmet Demir"
    },
    {
      id: "CNT-002",
      name: "Hammadde Spot Sayımı",
      warehouse: "Hammadde Deposu",
      startDate: "2024-01-22",
      endDate: null,
      status: "IN_PROGRESS", 
      totalProducts: 280,
      countedProducts: 180,
      discrepancies: 3,
      totalVariance: null,
      createdBy: "Ali Kaya",
      completedBy: null
    },
    {
      id: "CNT-003",
      name: "Kritik Stok Sayımı",
      warehouse: "Ana Depo",
      startDate: "2024-01-25",
      endDate: null,
      status: "PLANNED",
      totalProducts: 25,
      countedProducts: 0,
      discrepancies: 0,
      totalVariance: null,
      createdBy: "Fatma Özkan",
      completedBy: null
    }
  ]

  const countingDetails = [
    {
      productCode: "PKA-001",
      productName: "Premium Karışım A",
      systemQty: 2500,
      countedQty: 2485,
      variance: -15,
      unit: "kg",
      unitCost: 35.00,
      totalVariance: -525.00,
      status: "DISCREPANCY",
      counter: "Mehmet Demir",
      notes: "Ambalaj hasarı tespit edildi"
    },
    {
      productCode: "HM-001", 
      productName: "Temel Hammadde A",
      systemQty: 15000,
      countedQty: 15000,
      variance: 0,
      unit: "kg",
      unitCost: 18.00,
      totalVariance: 0,
      status: "MATCHED",
      counter: "Ali Kaya",
      notes: null
    },
    {
      productCode: "KT-001",
      productName: "Özel Katkı C",
      systemQty: 300,
      countedQty: 295,
      variance: -5,
      unit: "kg",
      unitCost: 120.00,
      totalVariance: -600.00,
      status: "DISCREPANCY",
      counter: "Ayşe Yılmaz",
      notes: "Küçük fire kaybı"
    },
    {
      productCode: "SKB-002",
      productName: "Standart Karışım B",
      systemQty: 1200,
      countedQty: 1205,
      variance: 5,
      unit: "kg", 
      unitCost: 25.00,
      totalVariance: 125.00,
      status: "DISCREPANCY",
      counter: "Mehmet Demir",
      notes: "Fazla tespit edildi"
    }
  ]

  const getSessionStatusInfo = (status: string) => {
    switch (status) {
      case "PLANNED":
        return { label: "Planlandı", color: "bg-blue-100 text-blue-800" }
      case "IN_PROGRESS":
        return { label: "Devam Ediyor", color: "bg-orange-100 text-orange-800" }
      case "COMPLETED":
        return { label: "Tamamlandı", color: "bg-green-100 text-green-800" }
      case "CANCELLED":
        return { label: "İptal", color: "bg-red-100 text-red-800" }
      default:
        return { label: "Bilinmiyor", color: "bg-gray-100 text-gray-800" }
    }
  }

  const getItemStatusInfo = (status: string) => {
    switch (status) {
      case "MATCHED":
        return { label: "Eşleşti", color: "bg-green-100 text-green-800", icon: <Check className="h-3 w-3" /> }
      case "DISCREPANCY":
        return { label: "Fark", color: "bg-red-100 text-red-800", icon: <AlertTriangle className="h-3 w-3" /> }
      case "NOT_COUNTED":
        return { label: "Sayılmadı", color: "bg-gray-100 text-gray-800", icon: <X className="h-3 w-3" /> }
      default:
        return { label: "Bilinmiyor", color: "bg-gray-100 text-gray-800", icon: <X className="h-3 w-3" /> }
    }
  }

  const filteredSessions = countingSessions.filter(session => {
    const matchesSearch = session.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || session.status === statusFilter
    const matchesWarehouse = warehouseFilter === "all" || session.warehouse === warehouseFilter
    return matchesSearch && matchesStatus && matchesWarehouse
  })

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Stok Sayımı</h1>
          <p className="text-gray-600 mt-1">Envanter sayım işlemleri ve sonuçları</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Sayım Başlat
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Toplam Sayım</p>
                <p className="text-2xl font-bold text-blue-600">{countingSessions.length}</p>
                <p className="text-xs text-gray-500">Bu ay</p>
              </div>
              <ClipboardList className="h-8 w-8 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Devam Eden</p>
                <p className="text-2xl font-bold text-orange-600">
                  {countingSessions.filter(s => s.status === "IN_PROGRESS").length}
                </p>
                <p className="text-xs text-gray-500">Aktif</p>
              </div>
              <Calculator className="h-8 w-8 text-orange-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Tamamlanan</p>
                <p className="text-2xl font-bold text-green-600">
                  {countingSessions.filter(s => s.status === "COMPLETED").length}
                </p>
                <p className="text-xs text-gray-500">Başarılı</p>
              </div>
              <Check className="h-8 w-8 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Toplam Fark</p>
                <p className="text-2xl font-bold text-red-600">
                  ₺{Math.abs(countingSessions
                    .filter(s => s.totalVariance !== null)
                    .reduce((sum, s) => sum + (s.totalVariance || 0), 0)
                  ).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Değer farkı</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Sayım adı ile ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="IN_PROGRESS">Devam Ediyor</SelectItem>
                <SelectItem value="COMPLETED">Tamamlandı</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
              </SelectContent>
            </Select>
            <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Depo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Depolar</SelectItem>
                <SelectItem value="Ana Depo">Ana Depo</SelectItem>
                <SelectItem value="Hammadde Deposu">Hammadde Deposu</SelectItem>
                <SelectItem value="Mamul Deposu">Mamul Deposu</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Counting Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Sayım Seansları</CardTitle>
          <CardDescription>Tüm stok sayım işlemleri ve durumları</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sayım Adı</TableHead>
                  <TableHead>Depo</TableHead>
                  <TableHead>Tarih Aralığı</TableHead>
                  <TableHead>İlerleme</TableHead>
                  <TableHead className="text-right">Fark Sayısı</TableHead>
                  <TableHead className="text-right">Toplam Fark</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="w-[100px]">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSessions.map((session) => {
                  const statusInfo = getSessionStatusInfo(session.status)
                  const progress = (session.countedProducts / session.totalProducts) * 100
                  
                  return (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{session.name}</p>
                          <p className="text-sm text-gray-500">#{session.id}</p>
                        </div>
                      </TableCell>
                      <TableCell>{session.warehouse}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{session.startDate}</p>
                          {session.endDate && <p className="text-gray-500">- {session.endDate}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="w-24">
                          <div className="text-xs mb-1">{Math.round(progress)}%</div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {session.countedProducts}/{session.totalProducts}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {session.discrepancies > 0 ? (
                          <Badge variant="outline" className="text-red-600">
                            {session.discrepancies}
                          </Badge>
                        ) : (
                          <span className="text-green-600">0</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {session.totalVariance !== null ? (
                          <span className={session.totalVariance >= 0 ? 'text-green-600' : 'text-red-600'}>
                            ₺{session.totalVariance.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Latest Counting Details */}
      <Card>
        <CardHeader>
          <CardTitle>Son Sayım Detayları</CardTitle>
          <CardDescription>En son tamamlanan sayımın ürün bazlı sonuçları</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead className="text-right">Sistem</TableHead>
                  <TableHead className="text-right">Sayım</TableHead>
                  <TableHead className="text-right">Fark</TableHead>
                  <TableHead className="text-right">Değer Farkı</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Sayıcı</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {countingDetails.map((detail, index) => {
                  const statusInfo = getItemStatusInfo(detail.status)
                  
                  return (
                    <TableRow key={index}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{detail.productName}</p>
                          <p className="text-sm text-gray-500">{detail.productCode}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {detail.systemQty.toLocaleString()} {detail.unit}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {detail.countedQty.toLocaleString()} {detail.unit}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        <span className={detail.variance > 0 ? 'text-green-600' : detail.variance < 0 ? 'text-red-600' : 'text-gray-600'}>
                          {detail.variance > 0 ? '+' : ''}{detail.variance} {detail.unit}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        <span className={detail.totalVariance > 0 ? 'text-green-600' : detail.totalVariance < 0 ? 'text-red-600' : 'text-gray-600'}>
                          ₺{detail.totalVariance.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusInfo.color}>
                          <span className="flex items-center gap-1">
                            {statusInfo.icon}
                            {statusInfo.label}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell>{detail.counter}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}