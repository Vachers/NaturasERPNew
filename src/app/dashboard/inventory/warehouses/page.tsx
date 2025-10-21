"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { 
  Warehouse, 
  MapPin, 
  Plus, 
  Search,
  Edit,
  Eye,
  BarChart3,
  Package,
  AlertCircle
} from "lucide-react"

export default function WarehousesPage() {
  const [searchTerm, setSearchTerm] = useState("")

  const warehouses = [
    {
      id: "WH-001",
      name: "Ana Depo",
      code: "ANA-001",
      location: "İstanbul - Avrupa",
      address: "Beylikdüzü OSB, 34520 İstanbul",
      manager: "Ahmet Yılmaz",
      capacity: 10000,
      occupied: 7500,
      utilization: 75,
      productCount: 450,
      totalValue: 1200000,
      status: "ACTIVE",
      temperature: { min: 15, max: 25, current: 22 },
      humidity: 45,
      lastInspection: "2024-01-15"
    },
    {
      id: "WH-002", 
      name: "Hammadde Deposu",
      code: "HAM-001",
      location: "İstanbul - Asya",
      address: "Tuzla OSB, 34940 İstanbul",
      manager: "Mehmet Demir",
      capacity: 5000,
      occupied: 4200,
      utilization: 84,
      productCount: 280,
      totalValue: 800000,
      status: "ACTIVE",
      temperature: { min: 10, max: 30, current: 18 },
      humidity: 60,
      lastInspection: "2024-01-20"
    },
    {
      id: "WH-003",
      name: "Mamul Deposu",
      code: "MAM-001",
      location: "Ankara",
      address: "Sincan OSB, 06935 Ankara",
      manager: "Ali Kaya",
      capacity: 8000,
      occupied: 3600,
      utilization: 45,
      productCount: 180,
      totalValue: 900000,
      status: "ACTIVE",
      temperature: { min: 20, max: 28, current: 24 },
      humidity: 40,
      lastInspection: "2024-01-18"
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE": return "bg-green-100 text-green-800"
      case "MAINTENANCE": return "bg-orange-100 text-orange-800"
      case "INACTIVE": return "bg-gray-100 text-gray-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return "text-red-600"
    if (utilization >= 75) return "text-orange-600"
    if (utilization >= 50) return "text-yellow-600"
    return "text-green-600"
  }

  const filteredWarehouses = warehouses.filter(warehouse =>
    warehouse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.location.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Depo Yönetimi</h1>
          <p className="text-gray-600 mt-1">Depo bilgileri ve kapasitelerini yönetin</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Depo Ekle
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Depo adı, kodu veya lokasyon ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Warehouses Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredWarehouses.map((warehouse) => (
          <Card key={warehouse.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Warehouse className="h-5 w-5" />
                    {warehouse.name}
                  </CardTitle>
                  <CardDescription>{warehouse.code} - {warehouse.location}</CardDescription>
                </div>
                <Badge className={getStatusColor(warehouse.status)}>
                  {warehouse.status === "ACTIVE" ? "Aktif" : 
                   warehouse.status === "MAINTENANCE" ? "Bakım" : "Pasif"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Sorumlu</p>
                  <p className="font-medium">{warehouse.manager}</p>
                </div>
                <div>
                  <p className="text-gray-500">Ürün Sayısı</p>
                  <p className="font-medium">{warehouse.productCount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-500">Toplam Değer</p>
                  <p className="font-medium">₺{warehouse.totalValue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-500">Son Denetim</p>
                  <p className="font-medium">{warehouse.lastInspection}</p>
                </div>
              </div>

              {/* Capacity */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Kapasite Kullanımı</span>
                  <span className={`text-sm font-medium ${getUtilizationColor(warehouse.utilization)}`}>
                    {warehouse.utilization}%
                  </span>
                </div>
                <Progress value={warehouse.utilization} className="h-2 mb-1" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{warehouse.occupied.toLocaleString()} m³ kullanılan</span>
                  <span>{warehouse.capacity.toLocaleString()} m³ toplam</span>
                </div>
              </div>

              {/* Environmental Conditions */}
              <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500">Sıcaklık</p>
                  <p className="font-medium text-sm">
                    {warehouse.temperature.current}°C
                    <span className="text-gray-500 ml-1">
                      ({warehouse.temperature.min}-{warehouse.temperature.max}°C)
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Nem</p>
                  <p className="font-medium text-sm">{warehouse.humidity}%</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span>{warehouse.address}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" className="flex-1">
                  <Eye className="h-4 w-4 mr-1" />
                  Detay
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <BarChart3 className="h-4 w-4 mr-1" />
                  Rapor
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Edit className="h-4 w-4 mr-1" />
                  Düzenle
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredWarehouses.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Warehouse className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Depo bulunamadı</h3>
            <p className="text-gray-600">Arama kriterlerinize uygun depo bulunmamaktadır.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}