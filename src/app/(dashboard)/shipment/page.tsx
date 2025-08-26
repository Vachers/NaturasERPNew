"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Search,
  Plus,
  Truck,
  Package,
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  User,
  Phone,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Navigation,
  Package2,
  Loader2,
  ArrowUpDown,
  ChevronRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format, addDays, startOfWeek, endOfWeek, isWithinInterval, parseISO } from "date-fns"
import { tr } from "date-fns/locale"

// Sample shipment data
const sampleShipments = [
  {
    id: "SHP001",
    code: "SEV-2024-001",
    type: "outgoing",
    customer: "ABC Kimya Ltd. Şti.",
    customerId: "CARI-001",
    vehicleId: "1",
    vehiclePlate: "34 ABC 123",
    driver: "Ahmet Yılmaz",
    driverPhone: "+90 555 123 4567",
    origin: "İstanbul - Ana Depo",
    destination: "Ankara - Ostim",
    departureDate: "2024-03-20T08:00:00",
    arrivalDate: "2024-03-20T14:00:00",
    status: "delivered",
    weight: 2500,
    volume: 15,
    cost: 3500,
    items: [
      { product: "Kimyasal A", quantity: 500, unit: "kg" },
      { product: "Kimyasal B", quantity: 300, unit: "kg" }
    ],
    distance: 450,
    notes: "Dikkatli taşınmalı"
  },
  {
    id: "SHP002",
    code: "SEV-2024-002",
    type: "incoming",
    customer: "XYZ Tekstil A.Ş.",
    customerId: "CARI-002",
    vehicleId: "2",
    vehiclePlate: "34 XYZ 789",
    driver: "Mehmet Demir",
    driverPhone: "+90 555 234 5678",
    origin: "Bursa - Tedarikçi",
    destination: "İstanbul - Ana Depo",
    departureDate: "2024-03-21T10:00:00",
    arrivalDate: null,
    status: "in_transit",
    weight: 1800,
    volume: 12,
    cost: 2200,
    items: [
      { product: "Hammadde X", quantity: 800, unit: "kg" },
      { product: "Hammadde Y", quantity: 1000, unit: "kg" }
    ],
    distance: 240,
    notes: ""
  },
  {
    id: "SHP003",
    code: "SEV-2024-003",
    type: "outgoing",
    customer: "123 Metal San. Tic.",
    customerId: "CARI-003",
    vehicleId: null,
    vehiclePlate: null,
    driver: null,
    driverPhone: null,
    origin: "İstanbul - Ana Depo",
    destination: "İzmir - Aliağa",
    departureDate: "2024-03-22T09:00:00",
    arrivalDate: null,
    status: "planned",
    weight: 5000,
    volume: 25,
    cost: 4500,
    items: [
      { product: "Metal Kaplama", quantity: 2000, unit: "kg" },
      { product: "Boya", quantity: 500, unit: "lt" }
    ],
    distance: 580,
    notes: "Araç ataması bekliyor"
  },
  {
    id: "SHP004",
    code: "SEV-2024-004",
    type: "outgoing",
    customer: "Global Trade Co.",
    customerId: "CARI-004",
    vehicleId: "1",
    vehiclePlate: "34 ABC 123",
    driver: "Ahmet Yılmaz",
    driverPhone: "+90 555 123 4567",
    origin: "İstanbul - Ana Depo",
    destination: "Kocaeli - Gebze",
    departureDate: "2024-03-21T14:00:00",
    arrivalDate: null,
    status: "loading",
    weight: 1200,
    volume: 8,
    cost: 1500,
    items: [
      { product: "Plastik Granül", quantity: 600, unit: "kg" }
    ],
    distance: 65,
    notes: "Acil teslimat"
  }
]

export default function ShipmentPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [shipments, setShipments] = useState(sampleShipments)
  const [selectedShipment, setSelectedShipment] = useState<any>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list")

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "planned":
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Planlandı</Badge>
      case "loading":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Yükleniyor</Badge>
      case "in_transit":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Yolda</Badge>
      case "delivered":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Teslim Edildi</Badge>
      case "cancelled":
        return <Badge className="bg-red-100 text-red-700 border-red-200">İptal</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch(status) {
      case "delivered":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "in_transit":
        return <Truck className="h-4 w-4 text-blue-600 animate-pulse" />
      case "loading":
        return <Loader2 className="h-4 w-4 text-yellow-600 animate-spin" />
      case "cancelled":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const filteredShipments = shipments.filter(shipment => {
    const matchesSearch = searchTerm === "" || 
      shipment.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.destination.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = filterType === "all" || shipment.type === filterType
    const matchesStatus = filterStatus === "all" || shipment.status === filterStatus
    
    return matchesSearch && matchesType && matchesStatus
  })

  const todaysShipments = filteredShipments.filter(s => {
    const departureDate = parseISO(s.departureDate)
    return format(departureDate, 'yyyy-MM-dd') === format(selectedDate || new Date(), 'yyyy-MM-dd')
  })

  const stats = {
    total: shipments.length,
    planned: shipments.filter(s => s.status === "planned").length,
    inTransit: shipments.filter(s => s.status === "in_transit").length,
    delivered: shipments.filter(s => s.status === "delivered").length,
    todayCount: todaysShipments.length,
    totalWeight: shipments.reduce((sum, s) => sum + s.weight, 0),
    totalDistance: shipments.reduce((sum, s) => sum + s.distance, 0)
  }

  const handleViewDetails = (shipment: any) => {
    setSelectedShipment(shipment)
    setDetailsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sevkiyat Yönetimi</h1>
          <p className="text-muted-foreground">
            Gelen ve giden sevkiyatlarınızı planlayın ve takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor İndir
          </Button>
          <Button asChild>
            <Link href="/shipment/new">
              <Plus className="h-4 w-4 mr-2" />
              Yeni Sevkiyat
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Sevkiyat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.todayCount} bugün
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Yoldaki Araçlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inTransit}</div>
            <div className="flex items-center text-xs text-blue-600 mt-1">
              <Truck className="h-3 w-3 mr-1" />
              <span>Teslimat yapılıyor</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Ağırlık</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(stats.totalWeight / 1000).toFixed(1)} ton
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Bu ay taşınan
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Mesafe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalDistance.toLocaleString("tr-TR")} km
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Bu ay katedilen
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="list" value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="list">Liste Görünümü</TabsTrigger>
            <TabsTrigger value="calendar">Takvim Görünümü</TabsTrigger>
          </TabsList>
          
          {/* Filters */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Sevkiyat ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-[250px]"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="incoming">Gelen</SelectItem>
                <SelectItem value="outgoing">Giden</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="planned">Planlandı</SelectItem>
                <SelectItem value="loading">Yükleniyor</SelectItem>
                <SelectItem value="in_transit">Yolda</SelectItem>
                <SelectItem value="delivered">Teslim Edildi</SelectItem>
                <SelectItem value="cancelled">İptal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* List View */}
        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kod</TableHead>
                      <TableHead>Tip</TableHead>
                      <TableHead>Müşteri</TableHead>
                      <TableHead>Güzergah</TableHead>
                      <TableHead>Araç/Sürücü</TableHead>
                      <TableHead>Tarih</TableHead>
                      <TableHead>Ağırlık</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead className="text-right">İşlemler</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredShipments.map((shipment) => (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-mono text-sm">
                          {shipment.code}
                        </TableCell>
                        <TableCell>
                          {shipment.type === "incoming" ? (
                            <Badge variant="outline" className="bg-green-50">
                              <Package className="h-3 w-3 mr-1" />
                              Gelen
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-blue-50">
                              <Truck className="h-3 w-3 mr-1" />
                              Giden
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{shipment.customer}</div>
                            <div className="text-xs text-muted-foreground">
                              {shipment.customerId}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <MapPin className="h-3 w-3 mr-1 text-green-600" />
                              {shipment.origin}
                            </div>
                            <div className="flex items-center text-sm">
                              <MapPin className="h-3 w-3 mr-1 text-red-600" />
                              {shipment.destination}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {shipment.distance} km
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {shipment.vehiclePlate ? (
                            <div className="space-y-1">
                              <div className="font-medium">{shipment.vehiclePlate}</div>
                              <div className="text-sm text-muted-foreground">
                                {shipment.driver}
                              </div>
                            </div>
                          ) : (
                            <Badge variant="outline" className="bg-yellow-50">
                              Atanmadı
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">
                              {format(parseISO(shipment.departureDate), "dd MMM HH:mm", { locale: tr })}
                            </div>
                            {shipment.arrivalDate && (
                              <div className="text-xs text-muted-foreground">
                                → {format(parseISO(shipment.arrivalDate), "HH:mm", { locale: tr })}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm font-medium">
                              {shipment.weight.toLocaleString("tr-TR")} kg
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {shipment.volume} m³
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(shipment.status)}
                            {getStatusBadge(shipment.status)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(shipment)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar View */}
        <TabsContent value="calendar" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-[300px_1fr]">
            {/* Calendar */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Takvim</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md"
                  locale={tr}
                />
              </CardContent>
            </Card>

            {/* Daily Shipments */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {selectedDate && format(selectedDate, "dd MMMM yyyy", { locale: tr })} Sevkiyatları
                </CardTitle>
                <CardDescription>
                  {todaysShipments.length} sevkiyat planlandı
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {todaysShipments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Bu tarihte sevkiyat bulunmuyor</p>
                  </div>
                ) : (
                  todaysShipments.map((shipment) => (
                    <div
                      key={shipment.id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleViewDetails(shipment)}
                    >
                      <div className="flex items-center gap-3">
                        {getStatusIcon(shipment.status)}
                        <div>
                          <div className="font-medium">
                            {shipment.code}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {shipment.customer}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {format(parseISO(shipment.departureDate), "HH:mm")} • {shipment.destination}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(shipment.status)}
                        <ChevronRight className="h-4 w-4 mt-2 text-gray-400" />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Sevkiyat Detayları</DialogTitle>
            <DialogDescription>
              {selectedShipment?.code} numaralı sevkiyat bilgileri
            </DialogDescription>
          </DialogHeader>
          {selectedShipment && (
            <div className="grid gap-4">
              {/* Status */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-2">
                  {getStatusIcon(selectedShipment.status)}
                  <span className="font-medium">Durum:</span>
                </div>
                {getStatusBadge(selectedShipment.status)}
              </div>

              {/* Details Grid */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Müşteri</Label>
                    <p className="font-medium">{selectedShipment.customer}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Başlangıç</Label>
                    <p className="font-medium">{selectedShipment.origin}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Varış</Label>
                    <p className="font-medium">{selectedShipment.destination}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Mesafe</Label>
                    <p className="font-medium">{selectedShipment.distance} km</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Araç</Label>
                    <p className="font-medium">
                      {selectedShipment.vehiclePlate || "Atanmadı"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Sürücü</Label>
                    <p className="font-medium">
                      {selectedShipment.driver || "-"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Telefon</Label>
                    <p className="font-medium">
                      {selectedShipment.driverPhone || "-"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Tahmini Maliyet</Label>
                    <p className="font-medium">₺{selectedShipment.cost.toLocaleString("tr-TR")}</p>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <Label className="text-xs text-muted-foreground">Yük Detayları</Label>
                <div className="mt-2 space-y-2">
                  {selectedShipment.items.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded border">
                      <div className="flex items-center gap-2">
                        <Package2 className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{item.product}</span>
                      </div>
                      <span className="text-sm font-medium">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Toplam Ağırlık</span>
                  <span className="font-medium">{selectedShipment.weight.toLocaleString("tr-TR")} kg</span>
                </div>
              </div>

              {/* Notes */}
              {selectedShipment.notes && (
                <div>
                  <Label className="text-xs text-muted-foreground">Notlar</Label>
                  <p className="mt-1 p-2 rounded bg-yellow-50 text-sm">
                    {selectedShipment.notes}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Kapat
            </Button>
            <Button>
              <Navigation className="h-4 w-4 mr-2" />
              Haritada Göster
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
