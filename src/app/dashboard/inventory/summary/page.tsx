"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Warehouse, 
  Package, 
  AlertTriangle, 
  TrendingUp,
  TrendingDown,
  BarChart3,
  RefreshCw,
  Download,
  Eye,
  ArrowUpCircle,
  ArrowDownCircle,
  Boxes
} from "lucide-react"

export default function InventorySummaryPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("month")

  const inventoryStats = [
    {
      title: "Toplam Ürün",
      value: "1,247",
      change: "+12%",
      trend: "up",
      description: "Kayıtlı ürün sayısı",
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Toplam Değer",
      value: "₺2.8M",
      change: "+8.5%", 
      trend: "up",
      description: "Envanter toplam değeri",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Kritik Stok",
      value: "23",
      change: "-2",
      trend: "down",
      description: "Minimum seviyenin altında",
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-50"
    },
    {
      title: "Stok Devir Hızı",
      value: "4.2x",
      change: "+0.3",
      trend: "up", 
      description: "Yıllık devir oranı",
      icon: RefreshCw,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    }
  ]

  const warehouseData = [
    {
      id: "WH-001",
      name: "Ana Depo",
      location: "İstanbul - Avrupa",
      capacity: 10000,
      occupied: 7500,
      productCount: 450,
      value: 1200000,
      utilization: 75,
      status: "ACTIVE"
    },
    {
      id: "WH-002", 
      name: "Hammadde Deposu",
      location: "İstanbul - Asya",
      capacity: 5000,
      occupied: 4200,
      productCount: 280,
      value: 800000,
      utilization: 84,
      status: "ACTIVE"
    },
    {
      id: "WH-003",
      name: "Mamul Deposu",
      location: "Ankara",
      capacity: 8000,
      occupied: 3600,
      productCount: 180,
      value: 900000,
      utilization: 45,
      status: "ACTIVE"
    },
    {
      id: "WH-004",
      name: "Yedek Depo",
      location: "İzmir",
      capacity: 3000,
      occupied: 800,
      productCount: 120,
      value: 150000,
      utilization: 27,
      status: "MAINTENANCE"
    }
  ]

  const topProducts = [
    {
      code: "PRD-001",
      name: "Premium Karışım A",
      category: "Mamul",
      quantity: 2500,
      unit: "kg",
      value: 125000,
      turnover: 8.5,
      status: "IN_STOCK"
    },
    {
      code: "PRD-002",
      name: "Hammadde Temel A",
      category: "Hammadde", 
      quantity: 15000,
      unit: "kg",
      value: 300000,
      turnover: 12.2,
      status: "IN_STOCK"
    },
    {
      code: "PRD-003",
      name: "Özel Katkı C",
      category: "Katkı",
      quantity: 500,
      unit: "kg",
      value: 75000,
      turnover: 6.3,
      status: "LOW_STOCK"
    },
    {
      code: "PRD-004",
      name: "Standart Karışım B",
      category: "Mamul",
      quantity: 1200,
      unit: "kg", 
      value: 48000,
      turnover: 4.8,
      status: "IN_STOCK"
    },
    {
      code: "PRD-005",
      name: "Premium Katkı X",
      category: "Katkı",
      quantity: 50,
      unit: "kg",
      value: 25000,
      turnover: 2.1,
      status: "CRITICAL"
    }
  ]

  const recentMovements = [
    {
      date: "2024-01-22 14:30",
      type: "IN",
      product: "Hammadde Temel A",
      quantity: "+2000 kg",
      warehouse: "Hammadde Deposu",
      reference: "PO-2024-001"
    },
    {
      date: "2024-01-22 11:15",
      type: "OUT",
      product: "Premium Karışım A", 
      quantity: "-500 kg",
      warehouse: "Ana Depo",
      reference: "SO-2024-045"
    },
    {
      date: "2024-01-22 09:45",
      type: "TRANSFER",
      product: "Özel Katkı C",
      quantity: "100 kg",
      warehouse: "Ana Depo → Mamul Deposu",
      reference: "TR-2024-012"
    },
    {
      date: "2024-01-21 16:20",
      type: "ADJUSTMENT",
      product: "Standart Karışım B",
      quantity: "-25 kg",
      warehouse: "Ana Depo",
      reference: "ADJ-2024-008"
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "IN_STOCK":
        return "bg-green-100 text-green-800"
      case "LOW_STOCK":
        return "bg-yellow-100 text-yellow-800"
      case "CRITICAL":
        return "bg-red-100 text-red-800"
      case "OUT_OF_STOCK":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getMovementIcon = (type: string) => {
    switch (type) {
      case "IN":
        return <ArrowUpCircle className="h-4 w-4 text-green-600" />
      case "OUT":
        return <ArrowDownCircle className="h-4 w-4 text-red-600" />
      case "TRANSFER":
        return <RefreshCw className="h-4 w-4 text-blue-600" />
      case "ADJUSTMENT":
        return <BarChart3 className="h-4 w-4 text-orange-600" />
      default:
        return <Package className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Stok Özeti</h1>
          <p className="text-gray-600 mt-1">Envanter durumu ve stok yönetimi özeti</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Button>
            <RefreshCw className="h-4 w-4 mr-2" />
            Güncelle
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {inventoryStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    {stat.trend === "up" ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-medium ${
                      stat.trend === "up" ? "text-green-500" : "text-red-500"
                    }`}>
                      {stat.change}
                    </span>
                    <span className="text-sm text-gray-500 ml-2">{stat.description}</span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Warehouse Overview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Warehouse className="h-5 w-5" />
                Depo Durumu
              </CardTitle>
              <CardDescription>
                Depo kapasiteleri ve kullanım oranları
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {warehouseData.map((warehouse) => (
                  <div key={warehouse.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{warehouse.name}</h4>
                        <p className="text-sm text-gray-600">{warehouse.location}</p>
                      </div>
                      <Badge 
                        className={warehouse.status === "ACTIVE" ? 
                          "bg-green-100 text-green-800" : 
                          "bg-orange-100 text-orange-800"}
                      >
                        {warehouse.status === "ACTIVE" ? "Aktif" : "Bakım"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-500">Ürün Sayısı</p>
                        <p className="font-semibold">{warehouse.productCount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Değer</p>
                        <p className="font-semibold">₺{warehouse.value.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Doluluk</p>
                        <p className="font-semibold">{warehouse.utilization}%</p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Kapasite Kullanımı</span>
                        <span>{warehouse.occupied.toLocaleString()} / {warehouse.capacity.toLocaleString()} m³</span>
                      </div>
                      <Progress value={warehouse.utilization} className="h-2" />
                    </div>

                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Detay Görüntüle
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Movements */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Son Hareketler
              </CardTitle>
              <CardDescription>
                Son stok hareketleri
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentMovements.map((movement, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    {getMovementIcon(movement.type)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-gray-900">{movement.product}</p>
                      <p className="text-sm text-gray-600">{movement.warehouse}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className={`text-sm font-medium ${
                          movement.type === "IN" ? "text-green-600" : 
                          movement.type === "OUT" ? "text-red-600" : "text-blue-600"
                        }`}>
                          {movement.quantity}
                        </span>
                        <span className="text-xs text-gray-500">{movement.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Boxes className="h-5 w-5" />
            En Çok Hareket Eden Ürünler
          </CardTitle>
          <CardDescription>
            Stok devir hızı yüksek ürünler ve durumları
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-semibold">Ürün</th>
                  <th className="text-left p-2 font-semibold">Kategori</th>
                  <th className="text-right p-2 font-semibold">Miktar</th>
                  <th className="text-right p-2 font-semibold">Değer</th>
                  <th className="text-right p-2 font-semibold">Devir Hızı</th>
                  <th className="text-center p-2 font-semibold">Durum</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-2">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-500">{product.code}</p>
                      </div>
                    </td>
                    <td className="p-2">
                      <Badge variant="outline">{product.category}</Badge>
                    </td>
                    <td className="p-2 text-right font-mono">
                      {product.quantity.toLocaleString()} {product.unit}
                    </td>
                    <td className="p-2 text-right font-mono">
                      ₺{product.value.toLocaleString()}
                    </td>
                    <td className="p-2 text-right font-mono">
                      {product.turnover}x
                    </td>
                    <td className="p-2 text-center">
                      <Badge className={getStatusColor(product.status)}>
                        {product.status === "IN_STOCK" ? "Stokta" :
                         product.status === "LOW_STOCK" ? "Az Stok" :
                         product.status === "CRITICAL" ? "Kritik" : "Tükendi"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}