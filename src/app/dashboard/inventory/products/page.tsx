"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  Package, 
  Plus, 
  Search,
  Edit,
  Eye,
  BarChart3,
  AlertTriangle,
  CheckCircle
} from "lucide-react"

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const products = [
    {
      id: "PRD-001",
      code: "PKA-001",
      name: "Premium Karışım A",
      category: "Mamul",
      unit: "kg",
      price: 50.00,
      cost: 35.00,
      stock: 2500,
      minLevel: 500,
      maxLevel: 5000,
      warehouse: "Ana Depo",
      status: "IN_STOCK",
      turnover: 8.5,
      lastMovement: "2024-01-22",
      supplier: "İç Üretim"
    },
    {
      id: "PRD-002", 
      code: "HM-001",
      name: "Temel Hammadde A",
      category: "Hammadde",
      unit: "kg",
      price: 20.00,
      cost: 18.00,
      stock: 15000,
      minLevel: 2000,
      maxLevel: 20000,
      warehouse: "Hammadde Deposu",
      status: "IN_STOCK",
      turnover: 12.2,
      lastMovement: "2024-01-22",
      supplier: "ABC Kimya Ltd."
    },
    {
      id: "PRD-003",
      code: "KT-001",
      name: "Özel Katkı C",
      category: "Katkı",
      unit: "kg", 
      price: 150.00,
      cost: 120.00,
      stock: 300,
      minLevel: 100,
      maxLevel: 1000,
      warehouse: "Ana Depo",
      status: "LOW_STOCK",
      turnover: 6.3,
      lastMovement: "2024-01-20",
      supplier: "XYZ Specialty"
    },
    {
      id: "PRD-004",
      code: "SKB-002",
      name: "Standart Karışım B", 
      category: "Mamul",
      unit: "kg",
      price: 35.00,
      cost: 25.00,
      stock: 1200,
      minLevel: 300,
      maxLevel: 3000,
      warehouse: "Ana Depo",
      status: "IN_STOCK", 
      turnover: 4.8,
      lastMovement: "2024-01-21",
      supplier: "İç Üretim"
    },
    {
      id: "PRD-005",
      code: "KT-002", 
      name: "Premium Katkı X",
      category: "Katkı",
      unit: "kg",
      price: 500.00,
      cost: 450.00,
      stock: 25,
      minLevel: 50,
      maxLevel: 200,
      warehouse: "Ana Depo",
      status: "CRITICAL",
      turnover: 2.1,
      lastMovement: "2024-01-19",
      supplier: "Premium Additives"
    }
  ]

  const getStatusInfo = (product: any) => {
    if (product.stock <= 0) {
      return { label: "Tükendi", color: "bg-gray-100 text-gray-800", icon: <AlertTriangle className="h-3 w-3" /> }
    } else if (product.stock < product.minLevel) {
      return { label: "Kritik", color: "bg-red-100 text-red-800", icon: <AlertTriangle className="h-3 w-3" /> }
    } else if (product.stock < product.minLevel * 1.5) {
      return { label: "Az Stok", color: "bg-yellow-100 text-yellow-800", icon: <AlertTriangle className="h-3 w-3" /> }
    } else {
      return { label: "Stokta", color: "bg-green-100 text-green-800", icon: <CheckCircle className="h-3 w-3" /> }
    }
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter
    const matchesStatus = statusFilter === "all" || product.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ürün Yönetimi</h1>
          <p className="text-gray-600 mt-1">Ürün bilgileri ve stok durumları</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Ürün Ekle
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Toplam Ürün</p>
                <p className="text-2xl font-bold text-blue-600">{products.length}</p>
              </div>
              <Package className="h-8 w-8 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Aktif Ürün</p>
                <p className="text-2xl font-bold text-green-600">
                  {products.filter(p => p.stock > p.minLevel).length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Kritik Stok</p>
                <p className="text-2xl font-bold text-red-600">
                  {products.filter(p => p.stock < p.minLevel).length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Ort. Devir</p>
                <p className="text-2xl font-bold text-purple-600">
                  {(products.reduce((sum, p) => sum + p.turnover, 0) / products.length).toFixed(1)}x
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600 opacity-20" />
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
                  placeholder="Ürün adı veya kodu ile ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                <SelectItem value="Mamul">Mamul</SelectItem>
                <SelectItem value="Hammadde">Hammadde</SelectItem>
                <SelectItem value="Katkı">Katkı</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Stok durumu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="IN_STOCK">Stokta</SelectItem>
                <SelectItem value="LOW_STOCK">Az Stok</SelectItem>
                <SelectItem value="CRITICAL">Kritik</SelectItem>
                <SelectItem value="OUT_OF_STOCK">Tükendi</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ürün Listesi</CardTitle>
          <CardDescription>Tüm ürünlerin detaylı bilgileri ve stok durumları</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Stok</TableHead>
                  <TableHead className="text-right">Min/Max</TableHead>
                  <TableHead className="text-right">Fiyat</TableHead>
                  <TableHead className="text-right">Devir</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="w-[100px]">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => {
                  const statusInfo = getStatusInfo(product)
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.code}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{product.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {product.stock.toLocaleString()} {product.unit}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm text-gray-600">
                        {product.minLevel.toLocaleString()} / {product.maxLevel.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₺{product.price.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {product.turnover}x
                      </TableCell>
                      <TableCell>
                        <Badge className={statusInfo.color}>
                          <span className="flex items-center gap-1">
                            {statusInfo.icon}
                            {statusInfo.label}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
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
    </div>
  )
}