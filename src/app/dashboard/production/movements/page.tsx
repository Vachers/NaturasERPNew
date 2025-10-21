"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  ArrowUpDown,
  Package, 
  Clock, 
  Plus, 
  Filter,
  Search,
  Download,
  Eye,
  TrendingUp,
  TrendingDown
} from "lucide-react"

export default function ProductionMovementsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")

  const movements = [
    {
      id: "MOV-001",
      date: "2024-01-20 14:30",
      type: "MATERIAL_IN",
      productCode: "PKA-001",
      productName: "Premium Karışım A",
      quantity: 2500,
      unit: "kg",
      reference: "UR-001",
      warehouse: "Ana Depo",
      user: "Ahmet Yılmaz",
      notes: "Üretim planı UR-001 için hammadde girişi"
    },
    {
      id: "MOV-002",
      date: "2024-01-20 16:45",
      type: "PRODUCTION_OUT",
      productCode: "HM-A001",
      productName: "Hammadde A",
      quantity: -1000,
      unit: "kg",
      reference: "UR-001",
      warehouse: "Hammadde Deposu",
      user: "Mehmet Demir",
      notes: "Üretim UR-001 için hammadde kullanımı"
    },
    {
      id: "MOV-003",
      date: "2024-01-21 09:15",
      type: "PRODUCTION_IN",
      productCode: "PKA-001",
      productName: "Premium Karışım A",
      quantity: 2450,
      unit: "kg",
      reference: "UR-001",
      warehouse: "Mamul Depo",
      user: "Sistem",
      notes: "Üretim UR-001 tamamlandı - mamul girişi"
    },
    {
      id: "MOV-004",
      date: "2024-01-21 11:30",
      type: "WASTE_OUT",
      productCode: "FIRE",
      productName: "Fire/Atık",
      quantity: 50,
      unit: "kg",
      reference: "UR-001",
      warehouse: "Fire Deposu",
      user: "Ali Kaya",
      notes: "Üretim fire kaybı"
    },
    {
      id: "MOV-005",
      date: "2024-01-21 13:20",
      type: "QUALITY_HOLD",
      productCode: "SKB-002",
      productName: "Standart Karışım B",
      quantity: 100,
      unit: "kg",
      reference: "QC-001",
      warehouse: "Karantina",
      user: "Fatma Özkan",
      notes: "Kalite kontrol beklemede"
    }
  ]

  const getMovementTypeInfo = (type: string) => {
    switch (type) {
      case "MATERIAL_IN":
        return {
          label: "Hammadde Girişi",
          color: "bg-green-100 text-green-800",
          icon: <TrendingUp className="h-3 w-3" />
        }
      case "PRODUCTION_OUT":
        return {
          label: "Üretim Çıkışı",
          color: "bg-red-100 text-red-800", 
          icon: <TrendingDown className="h-3 w-3" />
        }
      case "PRODUCTION_IN":
        return {
          label: "Mamul Girişi",
          color: "bg-blue-100 text-blue-800",
          icon: <TrendingUp className="h-3 w-3" />
        }
      case "WASTE_OUT":
        return {
          label: "Fire/Atık",
          color: "bg-orange-100 text-orange-800",
          icon: <TrendingDown className="h-3 w-3" />
        }
      case "QUALITY_HOLD":
        return {
          label: "Kalite Bekleme",
          color: "bg-yellow-100 text-yellow-800",
          icon: <Clock className="h-3 w-3" />
        }
      default:
        return {
          label: "Diğer",
          color: "bg-gray-100 text-gray-800",
          icon: <Package className="h-3 w-3" />
        }
    }
  }

  const filteredMovements = movements.filter(movement => {
    const matchesSearch = 
      movement.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.reference.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || movement.type === typeFilter
    return matchesSearch && matchesType
  })

  const stats = [
    {
      title: "Toplam Hareket",
      value: movements.length.toString(),
      description: "Bu ay",
      color: "text-blue-600"
    },
    {
      title: "Hammadde Girişi", 
      value: movements.filter(m => m.type === "MATERIAL_IN").length.toString(),
      description: "Adet",
      color: "text-green-600"
    },
    {
      title: "Mamul Üretimi",
      value: movements.filter(m => m.type === "PRODUCTION_IN").length.toString(),
      description: "Adet", 
      color: "text-purple-600"
    },
    {
      title: "Fire/Atık",
      value: movements.filter(m => m.type === "WASTE_OUT").length.toString(),
      description: "Adet",
      color: "text-orange-600"
    }
  ]

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Üretim Hareketleri</h1>
          <p className="text-gray-600 mt-1">Üretim süreçlerindeki tüm stok hareketleri</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Dışa Aktar
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Manuel Hareket
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.description}</p>
                </div>
                <Package className={`h-8 w-8 ${stat.color.replace('text-', 'text-').split('-')[0]}-${stat.color.split('-')[1]} opacity-20`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Ürün, kod veya referans ile ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Hareket tipi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Hareketler</SelectItem>
                <SelectItem value="MATERIAL_IN">Hammadde Girişi</SelectItem>
                <SelectItem value="PRODUCTION_OUT">Üretim Çıkışı</SelectItem>
                <SelectItem value="PRODUCTION_IN">Mamul Girişi</SelectItem>
                <SelectItem value="WASTE_OUT">Fire/Atık</SelectItem>
                <SelectItem value="QUALITY_HOLD">Kalite Bekleme</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tarih aralığı" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Zamanlar</SelectItem>
                <SelectItem value="today">Bugün</SelectItem>
                <SelectItem value="week">Bu Hafta</SelectItem>
                <SelectItem value="month">Bu Ay</SelectItem>
                <SelectItem value="quarter">Bu Çeyrek</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Movements Table */}
      <Card>
        <CardHeader>
          <CardTitle>Hareket Listesi</CardTitle>
          <CardDescription>
            Üretim süreçlerindeki tüm stok hareketleri detayları
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tarih/Saat</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Ürün</TableHead>
                  <TableHead className="text-right">Miktar</TableHead>
                  <TableHead>Referans</TableHead>
                  <TableHead>Depo</TableHead>
                  <TableHead>Kullanıcı</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMovements.map((movement) => {
                  const typeInfo = getMovementTypeInfo(movement.type)
                  return (
                    <TableRow key={movement.id}>
                      <TableCell className="font-mono text-sm">
                        {movement.date}
                      </TableCell>
                      <TableCell>
                        <Badge className={typeInfo.color}>
                          <span className="flex items-center gap-1">
                            {typeInfo.icon}
                            {typeInfo.label}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{movement.productName}</div>
                          <div className="text-sm text-gray-500">{movement.productCode}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono font-medium ${
                          movement.quantity > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {movement.quantity > 0 ? '+' : ''}{movement.quantity.toLocaleString()} {movement.unit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{movement.reference}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {movement.warehouse}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {movement.user}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {filteredMovements.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Hareket bulunamadı</h3>
            <p className="text-gray-600">Arama kriterlerinize uygun hareket bulunmamaktadır.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}