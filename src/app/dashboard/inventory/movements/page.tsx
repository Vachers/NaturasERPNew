"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw,
  Package,
  Plus,
  Search,
  Download,
  Eye,
  BarChart3
} from "lucide-react"

export default function InventoryMovementsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [warehouseFilter, setWarehouseFilter] = useState("all")

  const movements = [
    {
      id: "MOV-001",
      date: "2024-01-22 14:30:15",
      type: "IN",
      productCode: "HM-001",
      productName: "Temel Hammadde A",
      quantity: 2000,
      unit: "kg",
      warehouse: "Hammadde Deposu",
      reference: "PO-2024-001",
      refType: "Purchase Order",
      cost: 36000,
      unitCost: 18.00,
      user: "Ahmet Yılmaz",
      notes: "Tedarikçi sevkiyatı"
    },
    {
      id: "MOV-002",
      date: "2024-01-22 11:15:42",
      type: "OUT",
      productCode: "PKA-001",
      productName: "Premium Karışım A",
      quantity: -500,
      unit: "kg",
      warehouse: "Ana Depo",
      reference: "SO-2024-045",
      refType: "Sales Order",
      cost: -25000,
      unitCost: 50.00,
      user: "Mehmet Demir",
      notes: "Müşteri sevkiyatı - ABC Ltd."
    },
    {
      id: "MOV-003",
      date: "2024-01-22 09:45:23",
      type: "TRANSFER",
      productCode: "KT-001",
      productName: "Özel Katkı C",
      quantity: 100,
      unit: "kg",
      warehouse: "Ana Depo",
      reference: "TR-2024-012",
      refType: "Transfer",
      cost: 0,
      unitCost: 0,
      user: "Ali Kaya",
      notes: "Hammadde Deposu → Ana Depo"
    },
    {
      id: "MOV-004",
      date: "2024-01-21 16:20:11",
      type: "PRODUCTION_IN",
      productCode: "PKA-001", 
      productName: "Premium Karışım A",
      quantity: 2450,
      unit: "kg",
      warehouse: "Ana Depo",
      reference: "PR-2024-008",
      refType: "Production",
      cost: 85750,
      unitCost: 35.00,
      user: "Sistem",
      notes: "Üretim tamamlandı"
    },
    {
      id: "MOV-005",
      date: "2024-01-21 13:10:55",
      type: "ADJUSTMENT",
      productCode: "SKB-002",
      productName: "Standart Karışım B",
      quantity: -25,
      unit: "kg",
      warehouse: "Ana Depo",
      reference: "ADJ-2024-008",
      refType: "Stock Adjustment",
      cost: -875,
      unitCost: 35.00,
      user: "Fatma Özkan",
      notes: "Sayım farkı düzeltmesi"
    },
    {
      id: "MOV-006",
      date: "2024-01-21 10:30:20",
      type: "PRODUCTION_OUT",
      productCode: "HM-001",
      productName: "Temel Hammadde A",
      quantity: -1000,
      unit: "kg",
      warehouse: "Hammadde Deposu",
      reference: "PR-2024-008",
      refType: "Production",
      cost: -18000,
      unitCost: 18.00,
      user: "Sistem",
      notes: "Üretimde kullanıldı"
    }
  ]

  const getMovementTypeInfo = (type: string) => {
    switch (type) {
      case "IN":
        return {
          label: "Giriş",
          color: "bg-green-100 text-green-800",
          icon: <ArrowUpCircle className="h-4 w-4" />
        }
      case "OUT":
        return {
          label: "Çıkış", 
          color: "bg-red-100 text-red-800",
          icon: <ArrowDownCircle className="h-4 w-4" />
        }
      case "TRANSFER":
        return {
          label: "Transfer",
          color: "bg-blue-100 text-blue-800",
          icon: <RefreshCw className="h-4 w-4" />
        }
      case "PRODUCTION_IN":
        return {
          label: "Üretim Girişi",
          color: "bg-purple-100 text-purple-800",
          icon: <ArrowUpCircle className="h-4 w-4" />
        }
      case "PRODUCTION_OUT":
        return {
          label: "Üretim Çıkışı",
          color: "bg-orange-100 text-orange-800",
          icon: <ArrowDownCircle className="h-4 w-4" />
        }
      case "ADJUSTMENT":
        return {
          label: "Düzeltme",
          color: "bg-yellow-100 text-yellow-800",
          icon: <BarChart3 className="h-4 w-4" />
        }
      default:
        return {
          label: "Diğer",
          color: "bg-gray-100 text-gray-800",
          icon: <Package className="h-4 w-4" />
        }
    }
  }

  const filteredMovements = movements.filter(movement => {
    const matchesSearch = 
      movement.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.reference.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || movement.type === typeFilter
    const matchesWarehouse = warehouseFilter === "all" || movement.warehouse === warehouseFilter
    return matchesSearch && matchesType && matchesWarehouse
  })

  const stats = [
    {
      title: "Toplam Hareket",
      value: movements.length.toString(),
      description: "Bu ay",
      color: "text-blue-600"
    },
    {
      title: "Giriş Hareketleri",
      value: movements.filter(m => ["IN", "PRODUCTION_IN"].includes(m.type)).length.toString(),
      description: "Pozitif",
      color: "text-green-600"
    },
    {
      title: "Çıkış Hareketleri",
      value: movements.filter(m => ["OUT", "PRODUCTION_OUT"].includes(m.type)).length.toString(),
      description: "Negatif",
      color: "text-red-600"
    },
    {
      title: "Transferler",
      value: movements.filter(m => m.type === "TRANSFER").length.toString(),
      description: "İç",
      color: "text-purple-600"
    }
  ]

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Stok Hareketleri</h1>
          <p className="text-gray-600 mt-1">Tüm stok giriş, çıkış ve transfer hareketleri</p>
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
                <SelectItem value="IN">Giriş</SelectItem>
                <SelectItem value="OUT">Çıkış</SelectItem>
                <SelectItem value="TRANSFER">Transfer</SelectItem>
                <SelectItem value="PRODUCTION_IN">Üretim Girişi</SelectItem>
                <SelectItem value="PRODUCTION_OUT">Üretim Çıkışı</SelectItem>
                <SelectItem value="ADJUSTMENT">Düzeltme</SelectItem>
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

      {/* Movements Table */}
      <Card>
        <CardHeader>
          <CardTitle>Hareket Geçmişi</CardTitle>
          <CardDescription>
            Tüm stok hareketlerinin detaylı listesi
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
                  <TableHead>Depo</TableHead>
                  <TableHead>Referans</TableHead>
                  <TableHead className="text-right">Toplam</TableHead>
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
                      <TableCell className="text-sm text-gray-600">
                        {movement.warehouse}
                      </TableCell>
                      <TableCell>
                        <div>
                          <Badge variant="outline">{movement.reference}</Badge>
                          <div className="text-xs text-gray-500 mt-1">{movement.refType}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono font-medium ${
                          movement.cost > 0 ? 'text-green-600' : 
                          movement.cost < 0 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {movement.cost !== 0 ? `₺${movement.cost.toLocaleString()}` : '-'}
                        </span>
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