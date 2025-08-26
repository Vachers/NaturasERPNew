"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  Plus,
  Truck,
  Edit,
  Trash2,
  MoreHorizontal,
  Phone,
  User,
  Package,
  Calendar,
  AlertCircle,
  CheckCircle,
  MapPin,
  Fuel,
  Activity,
  Wrench,
  Shield,
  FileText,
  Hash,
  Palette,
  Gauge,
  Settings,
  Download,
  Upload,
  Filter,
  RefreshCw,
  Eye,
  Clock,
  Tool,
  AlertTriangle,
  Info,
  Car,
  XCircle,
  CheckCircle2,
  Timer,
  Building,
  Users
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format, differenceInDays, addDays } from "date-fns"
import { tr } from "date-fns/locale"

// Types
interface Vehicle {
  id: string
  plate: string
  brand: string
  model: string
  type: string
  year: number
  color?: string
  capacity: number
  capacityUnit: string
  fuelType?: string
  registrationNumber?: string
  chassisNumber?: string
  engineNumber?: string
  registrationDate?: string
  insuranceExpiry?: string
  inspectionExpiry?: string
  status: "active" | "in_service" | "maintenance" | "inactive"
  available: boolean
  kmReading?: number
  lastServiceKm?: number
  nextServiceKm?: number
  lastServiceDate?: string
  nextServiceDate?: string
  notes?: string
  driver?: {
    id: string
    name: string
    phone: string
  }
  shipments?: any[]
  _count?: {
    shipments: number
    maintenances: number
  }
  createdAt: string
  updatedAt: string
}

interface VehicleStatistics {
  total: number
  active: number
  inService: number
  maintenance: number
  totalCapacity: number
}

// API Functions
const fetchVehicles = async (params: any = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString()
    const response = await fetch(`/api/vehicles${queryParams ? `?${queryParams}` : ''}`)
    if (!response.ok) throw new Error('Failed to fetch vehicles')
    return await response.json()
  } catch (error) {
    console.error('Error fetching vehicles:', error)
    throw error
  }
}

const createVehicle = async (data: any) => {
  try {
    const response = await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create vehicle')
    return await response.json()
  } catch (error) {
    console.error('Error creating vehicle:', error)
    throw error
  }
}

const updateVehicle = async (id: string, data: any) => {
  try {
    const response = await fetch('/api/vehicles', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
    if (!response.ok) throw new Error('Failed to update vehicle')
    return await response.json()
  } catch (error) {
    console.error('Error updating vehicle:', error)
    throw error
  }
}

const deleteVehicle = async (id: string) => {
  try {
    const response = await fetch(`/api/vehicles?id=${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete vehicle')
    return await response.json()
  } catch (error) {
    console.error('Error deleting vehicle:', error)
    throw error
  }
}

export default function VehiclesPage() {
  const router = useRouter()
  const { toast } = useToast()
  
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [statistics, setStatistics] = useState<VehicleStatistics>({
    total: 0,
    active: 0,
    inService: 0,
    maintenance: 0,
    totalCapacity: 0
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingVehicle, setViewingVehicle] = useState<Vehicle | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const initialFormData = {
    plate: "",
    brand: "",
    model: "",
    type: "truck",
    year: new Date().getFullYear(),
    color: "",
    capacity: 0,
    capacityUnit: "ton",
    fuelType: "diesel",
    registrationNumber: "",
    chassisNumber: "",
    engineNumber: "",
    registrationDate: "",
    insuranceExpiry: "",
    inspectionExpiry: "",
    status: "active" as const,
    available: true,
    kmReading: 0,
    lastServiceKm: 0,
    nextServiceKm: 0,
    lastServiceDate: "",
    nextServiceDate: "",
    notes: "",
    driverId: ""
  }

  const [formData, setFormData] = useState(initialFormData)

  // Load vehicles
  const loadVehicles = useCallback(async () => {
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
      if (typeFilter !== "all") params.type = typeFilter
      
      const result = await fetchVehicles(params)
      
      if (result.success) {
        setVehicles(result.data || [])
        setStatistics(result.statistics || {
          total: 0,
          active: 0,
          inService: 0,
          maintenance: 0,
          totalCapacity: 0
        })
        setTotalPages(result.pagination?.totalPages || 1)
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Araçlar yüklenirken bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, searchTerm, statusFilter, typeFilter, sortBy, sortOrder, toast])

  useEffect(() => {
    loadVehicles()
  }, [loadVehicles])

  // Handle add/edit vehicle
  const handleAddVehicle = () => {
    setEditingVehicle(null)
    setFormData(initialFormData)
    setAddDialogOpen(true)
  }

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setFormData({
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
      type: vehicle.type,
      year: vehicle.year,
      color: vehicle.color || "",
      capacity: vehicle.capacity,
      capacityUnit: vehicle.capacityUnit,
      fuelType: vehicle.fuelType || "diesel",
      registrationNumber: vehicle.registrationNumber || "",
      chassisNumber: vehicle.chassisNumber || "",
      engineNumber: vehicle.engineNumber || "",
      registrationDate: vehicle.registrationDate ? format(new Date(vehicle.registrationDate), "yyyy-MM-dd") : "",
      insuranceExpiry: vehicle.insuranceExpiry ? format(new Date(vehicle.insuranceExpiry), "yyyy-MM-dd") : "",
      inspectionExpiry: vehicle.inspectionExpiry ? format(new Date(vehicle.inspectionExpiry), "yyyy-MM-dd") : "",
      status: vehicle.status,
      available: vehicle.available,
      kmReading: vehicle.kmReading || 0,
      lastServiceKm: vehicle.lastServiceKm || 0,
      nextServiceKm: vehicle.nextServiceKm || 0,
      lastServiceDate: vehicle.lastServiceDate ? format(new Date(vehicle.lastServiceDate), "yyyy-MM-dd") : "",
      nextServiceDate: vehicle.nextServiceDate ? format(new Date(vehicle.nextServiceDate), "yyyy-MM-dd") : "",
      notes: vehicle.notes || "",
      driverId: vehicle.driver?.id || ""
    })
    setAddDialogOpen(true)
  }

  const handleSaveVehicle = async () => {
    setIsSaving(true)
    try {
      const result = editingVehicle
        ? await updateVehicle(editingVehicle.id, formData)
        : await createVehicle(formData)
      
      if (result.success) {
        toast({
          title: "Başarılı",
          description: editingVehicle ? "Araç güncellendi" : "Araç eklendi"
        })
        setAddDialogOpen(false)
        loadVehicles()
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

  const handleDeleteVehicle = (vehicle: Vehicle) => {
    setVehicleToDelete(vehicle)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!vehicleToDelete) return
    
    setIsSaving(true)
    try {
      const result = await deleteVehicle(vehicleToDelete.id)
      
      if (result.success) {
        toast({
          title: "Başarılı",
          description: "Araç silindi"
        })
        setDeleteDialogOpen(false)
        setVehicleToDelete(null)
        loadVehicles()
      } else {
        throw new Error(result.error)
      }
    } catch (error: any) {
      toast({
        title: "Hata",
        description: error.message || "Araç silinirken bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleViewVehicle = (vehicle: Vehicle) => {
    setViewingVehicle(vehicle)
    setViewDialogOpen(true)
  }

  // Helper functions
  const getStatusBadge = (status: string, available: boolean) => {
    if (!available) {
      return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Kullanım Dışı</Badge>
    }
    
    switch(status) {
      case "active":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Aktif</Badge>
      case "in_service":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Serviste</Badge>
      case "maintenance":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Bakımda</Badge>
      case "inactive":
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Pasif</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getVehicleTypeName = (type: string) => {
    const types: Record<string, string> = {
      truck: "Kamyon",
      van: "Kamyonet",
      pickup: "Pikap",
      trailer: "Tır",
      other: "Diğer"
    }
    return types[type] || type
  }

  const getFuelTypeName = (type: string) => {
    const types: Record<string, string> = {
      diesel: "Dizel",
      gasoline: "Benzin",
      lpg: "LPG",
      electric: "Elektrik",
      hybrid: "Hibrit"
    }
    return types[type] || type
  }

  const getExpiryStatus = (date: string | undefined) => {
    if (!date) return null
    
    const daysUntil = differenceInDays(new Date(date), new Date())
    
    if (daysUntil < 0) {
      return <Badge className="bg-red-100 text-red-700 border-red-200">Süresi Dolmuş</Badge>
    } else if (daysUntil <= 30) {
      return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Yaklaşıyor ({daysUntil} gün)</Badge>
    } else {
      return <Badge className="bg-green-100 text-green-700 border-green-200">Geçerli</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Araç Yönetimi</h1>
          <p className="text-muted-foreground">
            Sevkiyat araçlarınızı ve sürücülerinizi yönetin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadVehicles}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button onClick={handleAddVehicle}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Araç
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Araç</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {statistics.active} aktif
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Serviste</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {statistics.inService}
            </div>
            <div className="flex items-center text-xs text-blue-600 mt-1">
              <Truck className="h-3 w-3 mr-1" />
              <span>Yolda</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Bakımda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statistics.maintenance}
            </div>
            <div className="flex items-center text-xs text-yellow-600 mt-1">
              <Wrench className="h-3 w-3 mr-1" />
              <span>Servis</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Kapasite</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(statistics.totalCapacity || 0).toLocaleString("tr-TR")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">ton</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Kullanım Oranı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.total > 0 
                ? Math.round((statistics.inService / statistics.total) * 100)
                : 0}%
            </div>
            <Progress 
              value={statistics.total > 0 
                ? (statistics.inService / statistics.total) * 100
                : 0} 
              className="h-1 mt-2" 
            />
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Araç Listesi</CardTitle>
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
                placeholder="Plaka, marka, model veya tescil no ile ara..."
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
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="in_service">Serviste</SelectItem>
                <SelectItem value="maintenance">Bakımda</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Araç Tipi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="truck">Kamyon</SelectItem>
                <SelectItem value="van">Kamyonet</SelectItem>
                <SelectItem value="pickup">Pikap</SelectItem>
                <SelectItem value="trailer">Tır</SelectItem>
                <SelectItem value="other">Diğer</SelectItem>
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
                    <TableHead>Plaka</TableHead>
                    <TableHead>Araç</TableHead>
                    <TableHead>Tip</TableHead>
                    <TableHead>Sürücü</TableHead>
                    <TableHead>Kapasite</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Belgeler</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehicles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Car className="h-12 w-12 text-muted-foreground" />
                          <p className="text-muted-foreground">Henüz araç eklenmemiş</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    vehicles.map((vehicle) => (
                      <TableRow key={vehicle.id}>
                        <TableCell>
                          <div>
                            <div className="font-mono font-bold">{vehicle.plate}</div>
                            {vehicle.registrationNumber && (
                              <div className="text-xs text-muted-foreground">
                                {vehicle.registrationNumber}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {vehicle.brand} {vehicle.model}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {vehicle.year} {vehicle.color && `• ${vehicle.color}`}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getVehicleTypeName(vehicle.type)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {vehicle.driver ? (
                            <div className="space-y-1">
                              <div className="flex items-center text-sm">
                                <User className="h-3 w-3 mr-1 text-muted-foreground" />
                                {vehicle.driver.name}
                              </div>
                              <div className="flex items-center text-xs text-muted-foreground">
                                <Phone className="h-3 w-3 mr-1" />
                                {vehicle.driver.phone}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Package className="h-4 w-4 mr-1 text-muted-foreground" />
                            {vehicle.capacity} {vehicle.capacityUnit}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(vehicle.status, vehicle.available)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {vehicle.insuranceExpiry && (
                              <div className="flex items-center gap-1">
                                <Shield className="h-3 w-3 text-muted-foreground" />
                                {getExpiryStatus(vehicle.insuranceExpiry)}
                              </div>
                            )}
                            {vehicle.inspectionExpiry && (
                              <div className="flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-muted-foreground" />
                                {getExpiryStatus(vehicle.inspectionExpiry)}
                              </div>
                            )}
                          </div>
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
                              <DropdownMenuItem onClick={() => handleViewVehicle(vehicle)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Detayları Gör
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditVehicle(vehicle)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Düzenle
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/shipment/vehicles/${vehicle.id}/maintenance`}>
                                  <Wrench className="h-4 w-4 mr-2" />
                                  Bakım Geçmişi
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteVehicle(vehicle)}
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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingVehicle ? "Aracı Düzenle" : "Yeni Araç Ekle"}
            </DialogTitle>
            <DialogDescription>
              Araç bilgilerini eksiksiz olarak girin
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="general" className="mt-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">Genel</TabsTrigger>
              <TabsTrigger value="technical">Teknik</TabsTrigger>
              <TabsTrigger value="documents">Belgeler</TabsTrigger>
              <TabsTrigger value="maintenance">Bakım</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="plate">Plaka *</Label>
                    <Input
                      id="plate"
                      value={formData.plate}
                      onChange={(e) => setFormData({...formData, plate: e.target.value})}
                      placeholder="34 ABC 123"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Araç Tipi *</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({...formData, type: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="truck">Kamyon</SelectItem>
                        <SelectItem value="van">Kamyonet</SelectItem>
                        <SelectItem value="pickup">Pikap</SelectItem>
                        <SelectItem value="trailer">Tır</SelectItem>
                        <SelectItem value="other">Diğer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="brand">Marka *</Label>
                    <Input
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => setFormData({...formData, brand: e.target.value})}
                      placeholder="Mercedes"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="model">Model *</Label>
                    <Input
                      id="model"
                      value={formData.model}
                      onChange={(e) => setFormData({...formData, model: e.target.value})}
                      placeholder="Actros"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">Yıl *</Label>
                    <Input
                      id="year"
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                      placeholder="2020"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="color">Renk</Label>
                    <Input
                      id="color"
                      value={formData.color}
                      onChange={(e) => setFormData({...formData, color: e.target.value})}
                      placeholder="Beyaz"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fuelType">Yakıt Tipi</Label>
                    <Select
                      value={formData.fuelType}
                      onValueChange={(value) => setFormData({...formData, fuelType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="diesel">Dizel</SelectItem>
                        <SelectItem value="gasoline">Benzin</SelectItem>
                        <SelectItem value="lpg">LPG</SelectItem>
                        <SelectItem value="electric">Elektrik</SelectItem>
                        <SelectItem value="hybrid">Hibrit</SelectItem>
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
                    placeholder="Araç hakkında notlar..."
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="technical" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="capacity">Kapasite *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="capacity"
                        type="number"
                        value={formData.capacity}
                        onChange={(e) => setFormData({...formData, capacity: parseFloat(e.target.value)})}
                        placeholder="25"
                        required
                      />
                      <Select
                        value={formData.capacityUnit}
                        onValueChange={(value) => setFormData({...formData, capacityUnit: value})}
                      >
                        <SelectTrigger className="w-[100px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ton">Ton</SelectItem>
                          <SelectItem value="kg">Kg</SelectItem>
                          <SelectItem value="m3">m³</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="kmReading">Kilometre</Label>
                    <Input
                      id="kmReading"
                      type="number"
                      value={formData.kmReading}
                      onChange={(e) => setFormData({...formData, kmReading: parseInt(e.target.value)})}
                      placeholder="125000"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="chassisNumber">Şasi No</Label>
                    <Input
                      id="chassisNumber"
                      value={formData.chassisNumber}
                      onChange={(e) => setFormData({...formData, chassisNumber: e.target.value})}
                      placeholder="WDB..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="engineNumber">Motor No</Label>
                    <Input
                      id="engineNumber"
                      value={formData.engineNumber}
                      onChange={(e) => setFormData({...formData, engineNumber: e.target.value})}
                      placeholder="123456..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="registrationNumber">Tescil No</Label>
                    <Input
                      id="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={(e) => setFormData({...formData, registrationNumber: e.target.value})}
                      placeholder="TR..."
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="documents" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="registrationDate">Tescil Tarihi</Label>
                    <Input
                      id="registrationDate"
                      type="date"
                      value={formData.registrationDate}
                      onChange={(e) => setFormData({...formData, registrationDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="insuranceExpiry">Sigorta Bitiş Tarihi</Label>
                    <Input
                      id="insuranceExpiry"
                      type="date"
                      value={formData.insuranceExpiry}
                      onChange={(e) => setFormData({...formData, insuranceExpiry: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="inspectionExpiry">Muayene Bitiş Tarihi</Label>
                  <Input
                    id="inspectionExpiry"
                    type="date"
                    value={formData.inspectionExpiry}
                    onChange={(e) => setFormData({...formData, inspectionExpiry: e.target.value})}
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="maintenance" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lastServiceKm">Son Bakım KM</Label>
                    <Input
                      id="lastServiceKm"
                      type="number"
                      value={formData.lastServiceKm}
                      onChange={(e) => setFormData({...formData, lastServiceKm: parseInt(e.target.value)})}
                      placeholder="100000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nextServiceKm">Sonraki Bakım KM</Label>
                    <Input
                      id="nextServiceKm"
                      type="number"
                      value={formData.nextServiceKm}
                      onChange={(e) => setFormData({...formData, nextServiceKm: parseInt(e.target.value)})}
                      placeholder="125000"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lastServiceDate">Son Bakım Tarihi</Label>
                    <Input
                      id="lastServiceDate"
                      type="date"
                      value={formData.lastServiceDate}
                      onChange={(e) => setFormData({...formData, lastServiceDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nextServiceDate">Sonraki Bakım Tarihi</Label>
                    <Input
                      id="nextServiceDate"
                      type="date"
                      value={formData.nextServiceDate}
                      onChange={(e) => setFormData({...formData, nextServiceDate: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <Separator className="my-4" />
          
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label>Araç Durumu</Label>
              <p className="text-sm text-muted-foreground">
                Araç aktif olarak kullanılabilir mi?
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({...formData, status: value})}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="in_service">Serviste</SelectItem>
                  <SelectItem value="maintenance">Bakımda</SelectItem>
                  <SelectItem value="inactive">Pasif</SelectItem>
                </SelectContent>
              </Select>
              <Switch
                checked={formData.available}
                onCheckedChange={(checked) => setFormData({...formData, available: checked})}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)} disabled={isSaving}>
              İptal
            </Button>
            <Button onClick={handleSaveVehicle} disabled={isSaving}>
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                editingVehicle ? "Güncelle" : "Ekle"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Araç Detayları</DialogTitle>
          </DialogHeader>
          {viewingVehicle && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{viewingVehicle.plate}</h3>
                  <p className="text-muted-foreground">
                    {viewingVehicle.brand} {viewingVehicle.model} • {viewingVehicle.year}
                  </p>
                </div>
                {getStatusBadge(viewingVehicle.status, viewingVehicle.available)}
              </div>
              
              <Separator />
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-semibold">Genel Bilgiler</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tip:</span>
                      <span>{getVehicleTypeName(viewingVehicle.type)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Renk:</span>
                      <span>{viewingVehicle.color || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Yakıt:</span>
                      <span>{getFuelTypeName(viewingVehicle.fuelType || "")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kapasite:</span>
                      <span>{viewingVehicle.capacity} {viewingVehicle.capacityUnit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">KM:</span>
                      <span>{viewingVehicle.kmReading?.toLocaleString("tr-TR") || "-"}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">Teknik Bilgiler</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tescil No:</span>
                      <span className="font-mono">{viewingVehicle.registrationNumber || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Şasi No:</span>
                      <span className="font-mono text-xs">{viewingVehicle.chassisNumber || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Motor No:</span>
                      <span className="font-mono text-xs">{viewingVehicle.engineNumber || "-"}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <h4 className="font-semibold">Belgeler ve Tarihler</h4>
                <div className="grid gap-3 md:grid-cols-3">
                  {viewingVehicle.registrationDate && (
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Tescil Tarihi</p>
                        <p>{format(new Date(viewingVehicle.registrationDate), "dd.MM.yyyy")}</p>
                      </div>
                    </div>
                  )}
                  {viewingVehicle.insuranceExpiry && (
                    <div className="flex items-center gap-2 text-sm">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Sigorta Bitiş</p>
                        <p>{format(new Date(viewingVehicle.insuranceExpiry), "dd.MM.yyyy")}</p>
                      </div>
                    </div>
                  )}
                  {viewingVehicle.inspectionExpiry && (
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Muayene Bitiş</p>
                        <p>{format(new Date(viewingVehicle.inspectionExpiry), "dd.MM.yyyy")}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {viewingVehicle.driver && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold">Sürücü Bilgileri</h4>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{viewingVehicle.driver.name}</p>
                        <p className="text-sm text-muted-foreground">{viewingVehicle.driver.phone}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
              
              {viewingVehicle.notes && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold">Notlar</h4>
                    <p className="text-sm text-muted-foreground">{viewingVehicle.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Kapat
            </Button>
            <Button onClick={() => {
              setViewDialogOpen(false)
              if (viewingVehicle) {
                handleEditVehicle(viewingVehicle)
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
            <DialogTitle>Aracı Sil</DialogTitle>
            <DialogDescription>
              <Alert className="mt-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{vehicleToDelete?.plate}</strong> plakalı aracı silmek istediğinizden emin misiniz?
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
                setVehicleToDelete(null)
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
