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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Phone,
  User,
  Package,
  Calendar,
  MapPin,
  Truck,
  DollarSign,
  FileText,
  RefreshCw,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  Building,
  Navigation,
  CreditCard,
  Hash,
  Info,
  PackageCheck,
  Timer,
  Route
} from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { tr } from "date-fns/locale"

// Types
interface Shipment {
  id: string
  shipmentNumber: string
  customerId: string
  customerName: string
  origin: string
  destination: string
  loadDate: string
  deliveryDate?: string | null
  vehicleType: string
  vehiclePlate?: string | null
  driverName?: string | null
  driverPhone?: string | null
  driverLicense?: string | null
  loadType: string
  loadAmount: number
  loadUnit: string
  distance?: number | null
  price: number
  currency: string
  paymentStatus: "pending" | "partial" | "paid"
  status: "pending" | "loading" | "in_transit" | "delivered" | "cancelled"
  notes?: string | null
  transportCompany?: string | null
  transportContact?: string | null
  waybillNumber?: string | null
  invoiceNumber?: string | null
  createdAt: string
  updatedAt: string
}

interface ShipmentStatistics {
  total: number
  totalRevenue: number
  totalDistance: number
  totalLoad: number
  todayCount: number
  pending: number
  loading: number
  inTransit: number
  delivered: number
  cancelled: number
  paymentPending: number
  paymentPartial: number
  paymentPaid: number
}

interface Customer {
  id: string
  name: string
  taxNumber: string
  phone: string
}

// API Functions
const fetchShipments = async (params: any = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString()
    const response = await fetch(`/api/shipments${queryParams ? `?${queryParams}` : ''}`)
    if (!response.ok) throw new Error('Failed to fetch shipments')
    return await response.json()
  } catch (error) {
    console.error('Error fetching shipments:', error)
    throw error
  }
}

const fetchCustomers = async () => {
  try {
    const response = await fetch('/api/current-accounts?type=customer&limit=100')
    if (!response.ok) throw new Error('Failed to fetch customers')
    const data = await response.json()
    return data.accounts || []
  } catch (error) {
    console.error('Error fetching customers:', error)
    return []
  }
}

const createShipment = async (data: any) => {
  try {
    const response = await fetch('/api/shipments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create shipment')
    return await response.json()
  } catch (error) {
    console.error('Error creating shipment:', error)
    throw error
  }
}

const updateShipment = async (id: string, data: any) => {
  try {
    const response = await fetch('/api/shipments', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
    if (!response.ok) throw new Error('Failed to update shipment')
    return await response.json()
  } catch (error) {
    console.error('Error updating shipment:', error)
    throw error
  }
}

const deleteShipment = async (id: string) => {
  try {
    const response = await fetch(`/api/shipments?id=${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete shipment')
    return await response.json()
  } catch (error) {
    console.error('Error deleting shipment:', error)
    throw error
  }
}

export default function ShipmentsPage() {
  const { toast } = useToast()
  
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [statistics, setStatistics] = useState<ShipmentStatistics>({
    total: 0,
    totalRevenue: 0,
    totalDistance: 0,
    totalLoad: 0,
    todayCount: 0,
    pending: 0,
    loading: 0,
    inTransit: 0,
    delivered: 0,
    cancelled: 0,
    paymentPending: 0,
    paymentPartial: 0,
    paymentPaid: 0
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [shipmentToDelete, setShipmentToDelete] = useState<Shipment | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingShipment, setViewingShipment] = useState<Shipment | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const initialFormData = {
    customerId: "",
    customerName: "",
    origin: "",
    destination: "",
    loadDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    deliveryDate: "",
    vehicleType: "truck",
    vehiclePlate: "",
    driverName: "",
    driverPhone: "",
    driverLicense: "",
    loadType: "",
    loadAmount: 0,
    loadUnit: "ton",
    distance: 0,
    price: 0,
    currency: "TRY",
    paymentStatus: "pending" as const,
    status: "pending" as const,
    notes: "",
    transportCompany: "",
    transportContact: "",
    waybillNumber: "",
    invoiceNumber: ""
  }

  const [formData, setFormData] = useState(initialFormData)

  // Load shipments
  const loadShipments = useCallback(async () => {
    setIsLoading(true)
    try {
      const params: any = {
        page: currentPage,
        limit: 20,
        sortBy,
        sortOrder
      }
      
      if (searchTerm) params.search = searchTerm
      if (statusFilter !== "all") params.status = statusFilter
      if (paymentFilter !== "all") params.paymentStatus = paymentFilter
      
      // Date filter
      if (dateFilter !== "all") {
        const today = new Date()
        if (dateFilter === "today") {
          params.startDate = format(today, "yyyy-MM-dd")
          params.endDate = format(today, "yyyy-MM-dd")
        } else if (dateFilter === "week") {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
          params.startDate = format(weekAgo, "yyyy-MM-dd")
          params.endDate = format(today, "yyyy-MM-dd")
        } else if (dateFilter === "month") {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
          params.startDate = format(monthAgo, "yyyy-MM-dd")
          params.endDate = format(today, "yyyy-MM-dd")
        }
      }
      
      const result = await fetchShipments(params)
      
      if (result.success) {
        setShipments(result.data || [])
        setStatistics(result.statistics || {
          total: 0,
          totalRevenue: 0,
          totalDistance: 0,
          totalLoad: 0,
          todayCount: 0,
          pending: 0,
          loading: 0,
          inTransit: 0,
          delivered: 0,
          cancelled: 0,
          paymentPending: 0,
          paymentPartial: 0,
          paymentPaid: 0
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
  }, [currentPage, searchTerm, statusFilter, paymentFilter, dateFilter, sortBy, sortOrder, toast])

  // Load customers
  const loadCustomers = useCallback(async () => {
    const customerList = await fetchCustomers()
    setCustomers(customerList)
  }, [])

  useEffect(() => {
    loadShipments()
  }, [loadShipments])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  // Handle add/edit shipment
  const handleAddShipment = () => {
    setEditingShipment(null)
    setFormData(initialFormData)
    setAddDialogOpen(true)
  }

  const handleEditShipment = (shipment: Shipment) => {
    setEditingShipment(shipment)
    setFormData({
      customerId: shipment.customerId,
      customerName: shipment.customerName,
      origin: shipment.origin,
      destination: shipment.destination,
      loadDate: format(new Date(shipment.loadDate), "yyyy-MM-dd'T'HH:mm"),
      deliveryDate: shipment.deliveryDate ? format(new Date(shipment.deliveryDate), "yyyy-MM-dd'T'HH:mm") : "",
      vehicleType: shipment.vehicleType,
      vehiclePlate: shipment.vehiclePlate || "",
      driverName: shipment.driverName || "",
      driverPhone: shipment.driverPhone || "",
      driverLicense: shipment.driverLicense || "",
      loadType: shipment.loadType,
      loadAmount: shipment.loadAmount,
      loadUnit: shipment.loadUnit,
      distance: shipment.distance || 0,
      price: shipment.price,
      currency: shipment.currency,
      paymentStatus: shipment.paymentStatus,
      status: shipment.status,
      notes: shipment.notes || "",
      transportCompany: shipment.transportCompany || "",
      transportContact: shipment.transportContact || "",
      waybillNumber: shipment.waybillNumber || "",
      invoiceNumber: shipment.invoiceNumber || ""
    })
    setAddDialogOpen(true)
  }

  const handleSaveShipment = async () => {
    setIsSaving(true)
    try {
      // Prepare data for API
      const dataToSend = {
        ...formData,
        loadDate: new Date(formData.loadDate).toISOString(),
        deliveryDate: formData.deliveryDate ? new Date(formData.deliveryDate).toISOString() : null,
        distance: formData.distance || null,
        vehiclePlate: formData.vehiclePlate || null,
        driverName: formData.driverName || null,
        driverPhone: formData.driverPhone || null,
        driverLicense: formData.driverLicense || null,
        notes: formData.notes || null,
        transportCompany: formData.transportCompany || null,
        transportContact: formData.transportContact || null,
        waybillNumber: formData.waybillNumber || null,
        invoiceNumber: formData.invoiceNumber || null
      }

      const result = editingShipment
        ? await updateShipment(editingShipment.id, dataToSend)
        : await createShipment(dataToSend)
      
      if (result.success) {
        toast({
          title: "Başarılı",
          description: editingShipment ? "Sevkiyat güncellendi" : "Sevkiyat oluşturuldu"
        })
        setAddDialogOpen(false)
        loadShipments()
      } else {
        throw new Error(result.error)
      }
    } catch (error: any) {
      toast({
        title: "Hata",
        description: error.message || "İşlem sırasında bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteShipment = (shipment: Shipment) => {
    setShipmentToDelete(shipment)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!shipmentToDelete) return
    
    setIsSaving(true)
    try {
      const result = await deleteShipment(shipmentToDelete.id)
      
      if (result.success) {
        toast({
          title: "Başarılı",
          description: "Sevkiyat silindi"
        })
        setDeleteDialogOpen(false)
        setShipmentToDelete(null)
        loadShipments()
      } else {
        throw new Error(result.error)
      }
    } catch (error: any) {
      toast({
        title: "Hata",
        description: error.message || "Sevkiyat silinirken bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleViewShipment = (shipment: Shipment) => {
    setViewingShipment(shipment)
    setViewDialogOpen(true)
  }

  const handleCustomerSelect = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId)
    if (customer) {
      setFormData({
        ...formData,
        customerId,
        customerName: customer.name
      })
    }
  }

  // Helper functions
  const getStatusBadge = (status: string) => {
    switch(status) {
      case "pending":
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Bekliyor</Badge>
      case "loading":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Yükleniyor</Badge>
      case "in_transit":
        return <Badge className="bg-purple-100 text-purple-700 border-purple-200">Yolda</Badge>
      case "delivered":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Teslim Edildi</Badge>
      case "cancelled":
        return <Badge className="bg-red-100 text-red-700 border-red-200">İptal</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getPaymentBadge = (status: string) => {
    switch(status) {
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Ödeme Bekliyor</Badge>
      case "partial":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Kısmi Ödeme</Badge>
      case "paid":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ödendi</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getVehicleTypeName = (type: string) => {
    const types: Record<string, string> = {
      truck: "Kamyon",
      trailer: "Tır",
      van: "Kamyonet",
      pickup: "Pikap",
      container: "Konteyner",
      tanker: "Tanker",
      flatbed: "Açık Kasa",
      refrigerated: "Frigorifik"
    }
    return types[type] || type
  }

  const formatCurrency = (amount: number, currency: string = "TRY") => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sevkiyat Yönetimi</h1>
          <p className="text-muted-foreground">
            Sevkiyatlarınızı takip edin ve yönetin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadShipments}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button onClick={handleAddShipment}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Sevkiyat
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Bugünkü Sevkiyat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.todayCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Toplam {statistics.total} sevkiyat
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Yolda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {statistics.inTransit}
            </div>
            <div className="flex items-center text-xs text-purple-600 mt-1">
              <Truck className="h-3 w-3 mr-1" />
              <span>Teslimat sürecinde</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Gelir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(statistics.totalRevenue)}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>Tahsilat</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Yük</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.totalLoad.toLocaleString("tr-TR")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">ton</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Mesafe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.totalDistance?.toLocaleString("tr-TR") || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">km</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Sevkiyat Listesi</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Sevkiyat no, müşteri, plaka veya irsaliye no ile ara..."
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
                <SelectItem value="pending">Bekliyor</SelectItem>
                <SelectItem value="loading">Yükleniyor</SelectItem>
                <SelectItem value="in_transit">Yolda</SelectItem>
                <SelectItem value="delivered">Teslim Edildi</SelectItem>
                <SelectItem value="cancelled">İptal</SelectItem>
              </SelectContent>
            </Select>

            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Ödeme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="pending">Bekliyor</SelectItem>
                <SelectItem value="partial">Kısmi</SelectItem>
                <SelectItem value="paid">Ödendi</SelectItem>
              </SelectContent>
            </Select>

            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tarih" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="today">Bugün</SelectItem>
                <SelectItem value="week">Bu Hafta</SelectItem>
                <SelectItem value="month">Bu Ay</SelectItem>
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
                    <TableHead>Müşteri</TableHead>
                    <TableHead>Güzergah</TableHead>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Araç/Sürücü</TableHead>
                    <TableHead>Yük</TableHead>
                    <TableHead>Tutar</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Package className="h-12 w-12 text-muted-foreground" />
                          <p className="text-muted-foreground">Henüz sevkiyat eklenmemiş</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    shipments.map((shipment) => (
                      <TableRow key={shipment.id}>
                        <TableCell>
                          <div>
                            <div className="font-mono text-sm font-bold">{shipment.shipmentNumber}</div>
                            {shipment.waybillNumber && (
                              <div className="text-xs text-muted-foreground">
                                İrsaliye: {shipment.waybillNumber}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{shipment.customerName}</div>
                            {shipment.transportCompany && (
                              <div className="text-xs text-muted-foreground">
                                {shipment.transportCompany}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <MapPin className="h-3 w-3 mr-1 text-green-600" />
                              {shipment.origin}
                            </div>
                            <div className="flex items-center text-sm">
                              <Navigation className="h-3 w-3 mr-1 text-red-600" />
                              {shipment.destination}
                            </div>
                            {shipment.distance && (
                              <div className="text-xs text-muted-foreground">
                                {shipment.distance} km
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">
                              {format(new Date(shipment.loadDate), "dd.MM.yyyy HH:mm")}
                            </div>
                            {shipment.deliveryDate && (
                              <div className="text-xs text-muted-foreground">
                                Teslim: {format(new Date(shipment.deliveryDate), "dd.MM.yyyy")}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Truck className="h-3 w-3 mr-1 text-muted-foreground" />
                              {shipment.vehiclePlate || getVehicleTypeName(shipment.vehicleType)}
                            </div>
                            {shipment.driverName && (
                              <div className="flex items-center text-xs text-muted-foreground">
                                <User className="h-3 w-3 mr-1" />
                                {shipment.driverName}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {shipment.loadAmount} {shipment.loadUnit}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {shipment.loadType}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">
                              {formatCurrency(shipment.price, shipment.currency)}
                            </div>
                            {getPaymentBadge(shipment.paymentStatus)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(shipment.status)}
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
                              <DropdownMenuItem onClick={() => handleEditShipment(shipment)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Düzenle
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteShipment(shipment)}
                                disabled={shipment.status === "in_transit" || shipment.status === "loading"}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Sil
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

      {/* Add/Edit Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingShipment ? "Sevkiyatı Düzenle" : "Yeni Sevkiyat Oluştur"}
            </DialogTitle>
            <DialogDescription>
              Sevkiyat bilgilerini eksiksiz olarak girin
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="general" className="mt-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">Genel Bilgiler</TabsTrigger>
              <TabsTrigger value="transport">Taşıma Bilgileri</TabsTrigger>
              <TabsTrigger value="load">Yük Bilgileri</TabsTrigger>
              <TabsTrigger value="payment">Ödeme & Belgeler</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerId">Müşteri *</Label>
                    <Select
                      value={formData.customerId}
                      onValueChange={handleCustomerSelect}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Müşteri seçiniz" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name} - {customer.taxNumber}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Durum</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: any) => setFormData({...formData, status: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Bekliyor</SelectItem>
                        <SelectItem value="loading">Yükleniyor</SelectItem>
                        <SelectItem value="in_transit">Yolda</SelectItem>
                        <SelectItem value="delivered">Teslim Edildi</SelectItem>
                        <SelectItem value="cancelled">İptal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="origin">Yükleme Yeri *</Label>
                    <Input
                      id="origin"
                      value={formData.origin}
                      onChange={(e) => setFormData({...formData, origin: e.target.value})}
                      placeholder="İstanbul, Ataşehir"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="destination">Teslim Yeri *</Label>
                    <Input
                      id="destination"
                      value={formData.destination}
                      onChange={(e) => setFormData({...formData, destination: e.target.value})}
                      placeholder="Ankara, Çankaya"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="loadDate">Yükleme Tarihi *</Label>
                    <Input
                      id="loadDate"
                      type="datetime-local"
                      value={formData.loadDate}
                      onChange={(e) => setFormData({...formData, loadDate: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliveryDate">Teslim Tarihi</Label>
                    <Input
                      id="deliveryDate"
                      type="datetime-local"
                      value={formData.deliveryDate}
                      onChange={(e) => setFormData({...formData, deliveryDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="distance">Mesafe (km)</Label>
                    <Input
                      id="distance"
                      type="number"
                      value={formData.distance}
                      onChange={(e) => setFormData({...formData, distance: parseFloat(e.target.value)})}
                      placeholder="450"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="transport" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vehicleType">Araç Tipi *</Label>
                    <Select
                      value={formData.vehicleType}
                      onValueChange={(value) => setFormData({...formData, vehicleType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="truck">Kamyon</SelectItem>
                        <SelectItem value="trailer">Tır</SelectItem>
                        <SelectItem value="van">Kamyonet</SelectItem>
                        <SelectItem value="pickup">Pikap</SelectItem>
                        <SelectItem value="container">Konteyner</SelectItem>
                        <SelectItem value="tanker">Tanker</SelectItem>
                        <SelectItem value="flatbed">Açık Kasa</SelectItem>
                        <SelectItem value="refrigerated">Frigorifik</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehiclePlate">Araç Plakası</Label>
                    <Input
                      id="vehiclePlate"
                      value={formData.vehiclePlate}
                      onChange={(e) => setFormData({...formData, vehiclePlate: e.target.value})}
                      placeholder="34 ABC 123"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="transportCompany">Taşıma Firması</Label>
                    <Input
                      id="transportCompany"
                      value={formData.transportCompany}
                      onChange={(e) => setFormData({...formData, transportCompany: e.target.value})}
                      placeholder="ABC Lojistik"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="transportContact">Firma İletişim</Label>
                    <Input
                      id="transportContact"
                      value={formData.transportContact}
                      onChange={(e) => setFormData({...formData, transportContact: e.target.value})}
                      placeholder="0212 123 45 67"
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <h4 className="font-medium">Sürücü Bilgileri</h4>
                  <p className="text-sm text-muted-foreground">
                    Sürücü bilgilerini girerek otomatik olarak sürücü listesine ekleyebilirsiniz
                  </p>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="driverName">Sürücü Adı</Label>
                    <Input
                      id="driverName"
                      value={formData.driverName}
                      onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                      placeholder="Mehmet Yılmaz"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="driverPhone">Telefon</Label>
                    <Input
                      id="driverPhone"
                      value={formData.driverPhone}
                      onChange={(e) => setFormData({...formData, driverPhone: e.target.value})}
                      placeholder="0532 123 45 67"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="driverLicense">Ehliyet No</Label>
                    <Input
                      id="driverLicense"
                      value={formData.driverLicense}
                      onChange={(e) => setFormData({...formData, driverLicense: e.target.value})}
                      placeholder="123456"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="load" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="loadType">Yük Tipi *</Label>
                  <Input
                    id="loadType"
                    value={formData.loadType}
                    onChange={(e) => setFormData({...formData, loadType: e.target.value})}
                    placeholder="Paletli Mal, Dökme Yük, Parça Eşya vb."
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="loadAmount">Yük Miktarı *</Label>
                    <Input
                      id="loadAmount"
                      type="number"
                      value={formData.loadAmount}
                      onChange={(e) => setFormData({...formData, loadAmount: parseFloat(e.target.value)})}
                      placeholder="25"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="loadUnit">Birim *</Label>
                    <Select
                      value={formData.loadUnit}
                      onValueChange={(value) => setFormData({...formData, loadUnit: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ton">Ton</SelectItem>
                        <SelectItem value="kg">Kg</SelectItem>
                        <SelectItem value="m3">m³</SelectItem>
                        <SelectItem value="palet">Palet</SelectItem>
                        <SelectItem value="koli">Koli</SelectItem>
                        <SelectItem value="adet">Adet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Notlar</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Sevkiyat hakkında notlar..."
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="payment" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Tutar *</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                      placeholder="5000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Para Birimi</Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData({...formData, currency: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TRY">TRY</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentStatus">Ödeme Durumu</Label>
                    <Select
                      value={formData.paymentStatus}
                      onValueChange={(value: any) => setFormData({...formData, paymentStatus: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Bekliyor</SelectItem>
                        <SelectItem value="partial">Kısmi Ödeme</SelectItem>
                        <SelectItem value="paid">Ödendi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="waybillNumber">İrsaliye No</Label>
                    <Input
                      id="waybillNumber"
                      value={formData.waybillNumber}
                      onChange={(e) => setFormData({...formData, waybillNumber: e.target.value})}
                      placeholder="İRS2024001234"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNumber">Fatura No</Label>
                    <Input
                      id="invoiceNumber"
                      value={formData.invoiceNumber}
                      onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})}
                      placeholder="FAT2024001234"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setAddDialogOpen(false)} disabled={isSaving}>
              İptal
            </Button>
            <Button onClick={handleSaveShipment} disabled={isSaving}>
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                editingShipment ? "Güncelle" : "Oluştur"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sevkiyat Detayları</DialogTitle>
          </DialogHeader>
          {viewingShipment && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{viewingShipment.shipmentNumber}</h3>
                  <p className="text-muted-foreground">
                    {viewingShipment.customerName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(viewingShipment.status)}
                  {getPaymentBadge(viewingShipment.paymentStatus)}
                </div>
              </div>
              
              <Separator />
              
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Route className="h-4 w-4 mr-2" />
                      Güzergah Bilgileri
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-green-600 mt-0.5" />
                        <div>
                          <p className="font-medium">Yükleme</p>
                          <p className="text-muted-foreground">{viewingShipment.origin}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(viewingShipment.loadDate), "dd MMMM yyyy HH:mm", { locale: tr })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Navigation className="h-4 w-4 text-red-600 mt-0.5" />
                        <div>
                          <p className="font-medium">Teslim</p>
                          <p className="text-muted-foreground">{viewingShipment.destination}</p>
                          {viewingShipment.deliveryDate && (
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(viewingShipment.deliveryDate), "dd MMMM yyyy HH:mm", { locale: tr })}
                            </p>
                          )}
                        </div>
                      </div>
                      {viewingShipment.distance && (
                        <div className="flex items-center gap-2 pt-2">
                          <Info className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            Mesafe: {viewingShipment.distance} km
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Package className="h-4 w-4 mr-2" />
                      Yük Bilgileri
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Yük Tipi:</span>
                        <span>{viewingShipment.loadType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Miktar:</span>
                        <span className="font-medium">
                          {viewingShipment.loadAmount} {viewingShipment.loadUnit}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Truck className="h-4 w-4 mr-2" />
                      Taşıma Bilgileri
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Araç Tipi:</span>
                        <span>{getVehicleTypeName(viewingShipment.vehicleType)}</span>
                      </div>
                      {viewingShipment.vehiclePlate && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Plaka:</span>
                          <span className="font-mono">{viewingShipment.vehiclePlate}</span>
                        </div>
                      )}
                      {viewingShipment.transportCompany && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Taşıma Firması:</span>
                          <span>{viewingShipment.transportCompany}</span>
                        </div>
                      )}
                      {viewingShipment.driverName && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Sürücü:</span>
                          <span>{viewingShipment.driverName}</span>
                        </div>
                      )}
                      {viewingShipment.driverPhone && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Sürücü Tel:</span>
                          <span>{viewingShipment.driverPhone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <DollarSign className="h-4 w-4 mr-2" />
                      Ödeme Bilgileri
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tutar:</span>
                        <span className="font-medium text-lg">
                          {formatCurrency(viewingShipment.price, viewingShipment.currency)}
                        </span>
                      </div>
                      {viewingShipment.waybillNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">İrsaliye No:</span>
                          <span>{viewingShipment.waybillNumber}</span>
                        </div>
                      )}
                      {viewingShipment.invoiceNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fatura No:</span>
                          <span>{viewingShipment.invoiceNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {viewingShipment.notes && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-semibold mb-2">Notlar</h4>
                    <p className="text-sm text-muted-foreground">{viewingShipment.notes}</p>
                  </div>
                </>
              )}
              
              <Separator />
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Oluşturulma: {format(new Date(viewingShipment.createdAt), "dd.MM.yyyy HH:mm")}</span>
                <span>Güncellenme: {format(new Date(viewingShipment.updatedAt), "dd.MM.yyyy HH:mm")}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Kapat
            </Button>
            <Button onClick={() => {
              setViewDialogOpen(false)
              if (viewingShipment) {
                handleEditShipment(viewingShipment)
              }
            }}>
              <Edit className="h-4 w-4 mr-2" />
              Düzenle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sevkiyatı Sil</DialogTitle>
            <DialogDescription>
              <Alert className="mt-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{shipmentToDelete?.shipmentNumber}</strong> numaralı sevkiyatı silmek istediğinizden emin misiniz?
                  Bu işlem geri alınamaz.
                </AlertDescription>
              </Alert>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setDeleteDialogOpen(false)
                setShipmentToDelete(null)
              }} 
              disabled={isSaving}
            >
              İptal
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteConfirm} 
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Siliniyor...
                </>
              ) : (
                "Sil"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
