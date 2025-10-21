"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { 
  Calendar as CalendarIcon,
  Package, 
  Clock, 
  Plus, 
  Filter,
  Search,
  Edit,
  Trash2,
  PlayCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

export default function ProductionPlanningPage() {
  const [date, setDate] = useState<Date>()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const productionPlans = [
    {
      id: "PL-001",
      productName: "Premium Karışım A",
      productCode: "PKA-001",
      quantity: 2500,
      unit: "kg",
      plannedDate: "2024-01-20",
      startDate: "2024-01-20",
      endDate: "2024-01-22",
      status: "PLANNED",
      priority: "HIGH",
      requiredMaterials: [
        { name: "Hammadde A", quantity: 1000, unit: "kg" },
        { name: "Hammadde B", quantity: 800, unit: "kg" },
        { name: "Katkı C", quantity: 200, unit: "kg" }
      ]
    },
    {
      id: "PL-002",
      productName: "Standart Karışım B",
      productCode: "SKB-002",
      quantity: 1800,
      unit: "kg",
      plannedDate: "2024-01-22",
      startDate: "2024-01-22",
      endDate: "2024-01-24",
      status: "APPROVED",
      priority: "MEDIUM",
      requiredMaterials: [
        { name: "Hammadde A", quantity: 900, unit: "kg" },
        { name: "Hammadde D", quantity: 600, unit: "kg" }
      ]
    },
    {
      id: "PL-003",
      productName: "Özel Formül C",
      productCode: "OFC-003",
      quantity: 900,
      unit: "kg",
      plannedDate: "2024-01-25",
      startDate: "2024-01-25",
      endDate: "2024-01-26",
      status: "IN_PROGRESS",
      priority: "URGENT",
      requiredMaterials: [
        { name: "Özel Hammadde X", quantity: 500, unit: "kg" },
        { name: "Katkı Y", quantity: 300, unit: "kg" }
      ]
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PLANNED":
        return <Badge className="bg-blue-100 text-blue-800">Planlandı</Badge>
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-800">Onaylandı</Badge>
      case "IN_PROGRESS":
        return <Badge className="bg-orange-100 text-orange-800">Üretimde</Badge>
      case "COMPLETED":
        return <Badge className="bg-gray-100 text-gray-800">Tamamlandı</Badge>
      case "CANCELLED":
        return <Badge className="bg-red-100 text-red-800">İptal</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return <Badge variant="destructive">Acil</Badge>
      case "HIGH":
        return <Badge className="bg-orange-100 text-orange-800">Yüksek</Badge>
      case "MEDIUM":
        return <Badge className="bg-yellow-100 text-yellow-800">Orta</Badge>
      case "LOW":
        return <Badge className="bg-gray-100 text-gray-800">Düşük</Badge>
      default:
        return <Badge variant="outline">Normal</Badge>
    }
  }

  const filteredPlans = productionPlans.filter(plan => {
    const matchesSearch = plan.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.productCode.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || plan.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Üretim Planlaması</h1>
          <p className="text-gray-600 mt-1">Üretim planlarını yönetin ve takip edin</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Plan Oluştur
        </Button>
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Durum filtrele" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="APPROVED">Onaylandı</SelectItem>
                <SelectItem value="IN_PROGRESS">Üretimde</SelectItem>
                <SelectItem value="COMPLETED">Tamamlandı</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-[240px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP", { locale: tr }) : "Tarih seçin"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Production Plans */}
      <div className="space-y-4">
        {filteredPlans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-3">
                    <Package className="h-5 w-5" />
                    {plan.productName}
                    <span className="text-sm text-gray-500 font-normal">({plan.productCode})</span>
                  </CardTitle>
                  <CardDescription>Plan ID: {plan.id}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {getPriorityBadge(plan.priority)}
                  {getStatusBadge(plan.status)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Plan Details */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Plan Detayları</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Miktar:</span>
                      <span className="ml-2 font-medium">{plan.quantity.toLocaleString()} {plan.unit}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Planlanan:</span>
                      <span className="ml-2 font-medium">{plan.plannedDate}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Başlangıç:</span>
                      <span className="ml-2 font-medium">{plan.startDate}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Bitiş:</span>
                      <span className="ml-2 font-medium">{plan.endDate}</span>
                    </div>
                  </div>
                </div>

                {/* Required Materials */}
                <div className="md:col-span-2 space-y-3">
                  <h4 className="font-semibold text-gray-900">Gerekli Hammaddeler</h4>
                  <div className="space-y-2">
                    {plan.requiredMaterials.map((material, index) => (
                      <div key={index} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-lg text-sm">
                        <span className="font-medium">{material.name}</span>
                        <span className="text-gray-600">
                          {material.quantity.toLocaleString()} {material.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">İşlemler</h4>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full">
                      <PlayCircle className="h-4 w-4 mr-2" />
                      Üretime Başla
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      <Edit className="h-4 w-4 mr-2" />
                      Düzenle
                    </Button>
                    <Button variant="outline" size="sm" className="w-full text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4 mr-2" />
                      İptal Et
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPlans.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Üretim planı bulunamadı</h3>
            <p className="text-gray-600 mb-4">Arama kriterlerinize uygun üretim planı bulunmamaktadır.</p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              İlk Planı Oluşturun
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}