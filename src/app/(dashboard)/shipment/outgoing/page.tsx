"use client"

import React, { useState, useEffect, useCallback } from "react"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  RefreshCw,
  Download,
  Eye,
  Package,
  Truck,
  User,
  Calendar,
  MapPin,
  Phone,
  Mail,
  ArrowUpFromLine,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Loader2,
  Building,
  FileText,
  MoreHorizontal
} from "lucide-react"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Types
interface OutgoingShipment {
  id: string
  shipmentNumber: string
  type: "outgoing"
  status: "preparing" | "ready" | "shipped" | "delivered" | "cancelled"
  priority: "low" | "medium" | "high" | "urgent"
  origin: {
    name: string
    address: string
    city: string
    country: string
    contact?: string
    phone?: string
    email?: string
  }
  destination: {
    name: string
    address: string
    city: string
    country: string
    contact?: string
    phone?: string
    email?: string
  }
  vehicle?: {
    id: string
    plate: string
    type: string
  }
  driver?: {
    id: string
    name: string
    phone: string
  }
  cargo: {
    description: string
    weight?: number
    volume?: number
    quantity?: number
    value?: number
  }
  pickupDate?: string
  deliveryDate?: string
  actualDeliveryDate?: string
  createdAt: string
  updatedAt: string
  notes?: string
}

interface ShipmentStatistics {
  total: number
  preparing: number
  ready: number
  shipped: number
  delivered: number
  cancelled: number
}

export default function OutgoingShipmentsPage() {
  const { toast } = useToast()
  
  const [shipments, setShipments] = useState<OutgoingShipment[]>([])
  const [statistics, setStatistics] = useState<ShipmentStatistics>({
    total: 0,
    preparing: 0,
    ready: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingShipment, setViewingShipment] = useState<OutgoingShipment | null>(null)

  // Load shipments
  const loadShipments = useCallback(async () => {
    setIsLoading(true)
    try {
      const params: any = {
        type: "outgoing",
        page: currentPage,
        limit: 20,
        sortBy,
        sortOrder
      }
      
      if (searchTerm) params.search = searchTerm
      if (statusFilter !== "all") params.status = statusFilter
      if (priorityFilter !== "all") params.priority = priorityFilter
      
      const queryParams = new URLSearchParams(params).toString()
      const response = await fetch(`/api/shipments-mock?${queryParams}`)
      const result = await response.json()
      
      if (result.success) {
        setShipments(result.data || [])
        setStatistics(result.statistics || {
          total: 0,
          preparing: 0,
          ready: 0,
          shipped: 0,
          delivered: 0,
          cancelled: 0
        })
        setTotalPages(result.pagination?.totalPages || 1)
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sevkiyatlar yüklenirken bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, searchTerm, statusFilter, priorityFilter, sortBy, sortOrder, toast])

  useEffect(() => {
    loadShipments()
  }, [loadShipments])

  const handleViewShipment = (shipment: OutgoingShipment) => {
    setViewingShipment(shipment)
    setViewDialogOpen(true)
  }

  // Helper functions
  const getStatusBadge = (status: string) => {
    switch(status) {
      case "preparing":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200"><Loader2 className="h-3 w-3 mr-1 animate-spin" />Hazırlanıyor</Badge>
      case "ready":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200"><Package className="h-3 w-3 mr-1" />Hazır</Badge>
      case "shipped":
        return <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200"><Truck className="h-3 w-3 mr-1" />Sevk Edildi</Badge>
      case "delivered":
        return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="h-3 w-3 mr-1" />Teslim Edildi</Badge>
      case "cancelled":
        return <Badge className="bg-red-100 text-red-700 border-red-200"><XCircle className="h-3 w-3 mr-1" />İptal</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case "low":
        return <Badge variant="outline" className="text-gray-600">Düşük</Badge>
      case "medium":
        return <Badge variant="outline" className="text-blue-600">Normal</Badge>
      case "high":
        return <Badge variant="outline" className="text-orange-600">Yüksek</Badge>
      case "urgent":
        return <Badge variant="outline" className="text-red-600 border-red-300">Acil</Badge>
      default:
        return <Badge variant="outline">Normal</Badge>
    }
  }

  // Mock data for demonstration
  useEffect(() => {
    if (shipments.length === 0 && !isLoading) {
      setShipments([
        {
          id: "1",
          shipmentNumber: "OUT-2024-001",
          type: "outgoing",
          status: "shipped",
          priority: "high",
          origin: {
            name: "Merkez Depo",
            address: "Lojistik Merkezi A Blok",
            city: "İstanbul",
            country: "Türkiye",
            contact: "Depo Müdürü",
            phone: "0212 987 65 43",
            email: "depo@sirket.com"
          },
          destination: {
            name: "XYZ Müşteri Ltd.",
            address: "Ticaret Bölgesi C-25",
            city: "İzmir",
            country: "Türkiye",
            contact: "Satınalma Müdürü",
            phone: "0232 444 55 66"
          },
          vehicle: {
            id: "v1",
            plate: "35 XYZ 456",
            type: "Kamyonet"
          },
          driver: {
            id: "d1",
            name: "Mehmet Öz",
            phone: "0533 222 33 44"
          },
          cargo: {
            description: "Yedek Parça Siparişi",
            weight: 850,
            volume: 12,
            quantity: 75,
            value: 45000
          },
          pickupDate: new Date(2024, 11, 26).toISOString(),
          deliveryDate: new Date(2024, 11, 29).toISOString(),
          createdAt: new Date(2024, 11, 24).toISOString(),
          updatedAt: new Date().toISOString(),
          notes: "Acil teslimat gerekli"
        },
        {
          id: "2",
          shipmentNumber: "OUT-2024-002",
          type: "outgoing",
          status: "preparing",
          priority: "medium",
          origin: {
            name: "Bölge Deposu",
            address: "Sanayi Sitesi D-4",
            city: "Ankara",
            country: "Türkiye"
          },
          destination: {
            name: "ABC Market Zinciri",
            address: "Perakende Plaza No:12",
            city: "Antalya",
            country: "Türkiye",
            contact: "Lojistik Koordinatörü",
            phone: "0242 333 44 55"
          },
          cargo: {
            description: "Gıda Ürünleri",
            weight: 2200,
            volume: 35,
            quantity: 200
          },
          pickupDate: new Date(2024, 11, 28).toISOString(),
          deliveryDate: new Date(2024, 11, 31).toISOString(),
          createdAt: new Date(2024, 11, 25).toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "3",
          shipmentNumber: "OUT-2024-003",
          type: "outgoing",
          status: "ready",
          priority: "urgent",
          origin: {
            name: "Ana Fabrika",
            address: "Üretim Tesisleri 1. Cadde",
            city: "Bursa",
            country: "Türkiye"
          },
          destination: {
            name: "İhracat Limanı",
            address: "Liman İşletmeleri Gümrük Sahası",
            city: "Mersin",
            country: "Türkiye"
          },
          cargo: {
            description: "İhracat Konteyneri",
            weight: 15000,
            volume: 65,
            quantity: 1,
            value: 250000
          },
          pickupDate: new Date(2024, 11, 27).toISOString(),
          deliveryDate: new Date(2024, 11, 28).toISOString(),
          createdAt: new Date(2024, 11, 23).toISOString(),
          updatedAt: new Date().toISOString(),
          notes: "Gümrük evrakları hazır, acil sevkiyat"
        }
      ])
      setStatistics({
        total: 3,
        preparing: 1,
        ready: 1,
        shipped: 1,
        delivered: 0,
        cancelled: 0
      })
    }
  }, [shipments.length, isLoading])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Giden Sevkiyatlar</h1>
          <p className="text-muted-foreground">
            Giden sevkiyatlarınızı takip edin ve yönetin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadShipments}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Giden sevkiyat
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Hazırlanan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statistics.preparing}
            </div>
            <div className="flex items-center text-xs text-yellow-600 mt-1">
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              <span>İşleniyor</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Hazır</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {statistics.ready}
            </div>
            <div className="flex items-center text-xs text-blue-600 mt-1">
              <Package className="h-3 w-3 mr-1" />
              <span>Bekliyor</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Sevk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">
              {statistics.shipped}
            </div>
            <div className="flex items-center text-xs text-indigo-600 mt-1">
              <Truck className="h-3 w-3 mr-1" />
              <span>Yolda</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Teslim</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statistics.delivered}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <CheckCircle className="h-3 w-3 mr-1" />
              <span>Tamamlandı</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">İptal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {statistics.cancelled}
            </div>
            <div className="flex items-center text-xs text-red-600 mt-1">
              <XCircle className="h-3 w-3 mr-1" />
              <span>İptal edildi</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sevkiyat Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Sevkiyat no, gönderici veya alıcı ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="preparing">Hazırlanıyor</SelectItem>
                <SelectItem value="ready">Hazır</SelectItem>
                <SelectItem value="shipped">Sevk Edildi</SelectItem>
                <SelectItem value="delivered">Teslim Edildi</SelectItem>
                <SelectItem value="cancelled">İptal</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Öncelik" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="low">Düşük</SelectItem>
                <SelectItem value="medium">Normal</SelectItem>
                <SelectItem value="high">Yüksek</SelectItem>
                <SelectItem value="urgent">Acil</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sevkiyat No</TableHead>
                    <TableHead>Gönderici</TableHead>
                    <TableHead>Alıcı</TableHead>
                    <TableHead>Kargo</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Öncelik</TableHead>
                    <TableHead>Teslimat</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Package className="h-12 w-12 text-muted-foreground" />
                          <p className="text-muted-foreground">Henüz giden sevkiyat yok</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    shipments.map((shipment) => (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-mono font-medium">
                          {shipment.shipmentNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{shipment.origin.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {shipment.origin.city}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{shipment.destination.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {shipment.destination.city}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="text-sm">{shipment.cargo.description}</div>
                            {shipment.cargo.weight && (
                              <div className="text-xs text-muted-foreground">
                                {shipment.cargo.weight} kg
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(shipment.status)}
                        </TableCell>
                        <TableCell>
                          {getPriorityBadge(shipment.priority)}
                        </TableCell>
                        <TableCell>
                          {shipment.deliveryDate && (
                            <div className="text-sm">
                              {format(new Date(shipment.deliveryDate), "dd MMM yyyy", { locale: tr })}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>İşlemler</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleViewShipment(shipment)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Detayları Gör
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <p className="text-sm text-muted-foreground">
                Sayfa {currentPage} / {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Önceki
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Sonraki
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sevkiyat Detayları</DialogTitle>
            <DialogDescription>
              {viewingShipment?.shipmentNumber}
            </DialogDescription>
          </DialogHeader>
          {viewingShipment && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <ArrowUpFromLine className="h-8 w-8 text-indigo-600" />
                  <div>
                    <h3 className="text-xl font-bold">{viewingShipment.shipmentNumber}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusBadge(viewingShipment.status)}
                      {getPriorityBadge(viewingShipment.priority)}
                    </div>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Gönderici Bilgileri</h4>
                    <Card>
                      <CardContent className="pt-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-start gap-2">
                            <Building className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                              <div className="font-medium">{viewingShipment.origin.name}</div>
                              <div className="text-muted-foreground">{viewingShipment.origin.address}</div>
                              <div className="text-muted-foreground">
                                {viewingShipment.origin.city}, {viewingShipment.origin.country}
                              </div>
                            </div>
                          </div>
                          {viewingShipment.origin.contact && (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>{viewingShipment.origin.contact}</span>
                            </div>
                          )}
                          {viewingShipment.origin.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span>{viewingShipment.origin.phone}</span>
                            </div>
                          )}
                          {viewingShipment.origin.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span>{viewingShipment.origin.email}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Alıcı Bilgileri</h4>
                    <Card>
                      <CardContent className="pt-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-start gap-2">
                            <Building className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                              <div className="font-medium">{viewingShipment.destination.name}</div>
                              <div className="text-muted-foreground">{viewingShipment.destination.address}</div>
                              <div className="text-muted-foreground">
                                {viewingShipment.destination.city}, {viewingShipment.destination.country}
                              </div>
                            </div>
                          </div>
                          {viewingShipment.destination.contact && (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>{viewingShipment.destination.contact}</span>
                            </div>
                          )}
                          {viewingShipment.destination.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span>{viewingShipment.destination.phone}</span>
                            </div>
                          )}
                          {viewingShipment.destination.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span>{viewingShipment.destination.email}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Kargo Bilgileri</h4>
                <Card>
                  <CardContent className="pt-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Açıklama:</span>
                          <p className="font-medium">{viewingShipment.cargo.description}</p>
                        </div>
                        {viewingShipment.cargo.quantity && (
                          <div>
                            <span className="text-muted-foreground">Miktar:</span>
                            <p className="font-medium">{viewingShipment.cargo.quantity} adet</p>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2 text-sm">
                        {viewingShipment.cargo.weight && (
                          <div>
                            <span className="text-muted-foreground">Ağırlık:</span>
                            <p className="font-medium">{viewingShipment.cargo.weight} kg</p>
                          </div>
                        )}
                        {viewingShipment.cargo.volume && (
                          <div>
                            <span className="text-muted-foreground">Hacim:</span>
                            <p className="font-medium">{viewingShipment.cargo.volume} m³</p>
                          </div>
                        )}
                        {viewingShipment.cargo.value && (
                          <div>
                            <span className="text-muted-foreground">Değer:</span>
                            <p className="font-medium">₺{viewingShipment.cargo.value.toLocaleString('tr-TR')}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {(viewingShipment.vehicle || viewingShipment.driver) && (
                <div>
                  <h4 className="font-semibold mb-2">Taşıma Bilgileri</h4>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        {viewingShipment.vehicle && (
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{viewingShipment.vehicle.plate}</p>
                                <p className="text-xs text-muted-foreground">{viewingShipment.vehicle.type}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        {viewingShipment.driver && (
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{viewingShipment.driver.name}</p>
                                <p className="text-xs text-muted-foreground">{viewingShipment.driver.phone}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {viewingShipment.notes && (
                <div>
                  <h4 className="font-semibold mb-2">Notlar</h4>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm">{viewingShipment.notes}</p>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              <div>
                <h4 className="font-semibold mb-2">Tarihler</h4>
                <Card>
                  <CardContent className="pt-4">
                    <div className="space-y-2 text-sm">
                      {viewingShipment.pickupDate && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Yükleme Tarihi:</span>
                          <span className="font-medium">
                            {format(new Date(viewingShipment.pickupDate), "dd MMMM yyyy", { locale: tr })}
                          </span>
                        </div>
                      )}
                      {viewingShipment.deliveryDate && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Planlanan Teslimat:</span>
                          <span className="font-medium">
                            {format(new Date(viewingShipment.deliveryDate), "dd MMMM yyyy", { locale: tr })}
                          </span>
                        </div>
                      )}
                      {viewingShipment.actualDeliveryDate && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Gerçek Teslimat:</span>
                          <span className="font-medium">
                            {format(new Date(viewingShipment.actualDeliveryDate), "dd MMMM yyyy", { locale: tr })}
                          </span>
                        </div>
                      )}
                      <Separator className="my-2" />
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Oluşturulma:</span>
                        <span>
                          {format(new Date(viewingShipment.createdAt), "dd.MM.yyyy HH:mm", { locale: tr })}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Son Güncelleme:</span>
                        <span>
                          {format(new Date(viewingShipment.updatedAt), "dd.MM.yyyy HH:mm", { locale: tr })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Kapat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
