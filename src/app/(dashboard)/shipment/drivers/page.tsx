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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Phone,
  User,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle,
  Shield,
  CreditCard,
  Users,
  Car,
  RefreshCw,
  Download,
  Upload,
  Eye,
  AlertTriangle,
  UserCheck,
  UserX,
  Droplets,
  PhoneCall,
  IdCard,
  Truck,
  Package,
  Clock
} from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { tr } from "date-fns/locale"

// Types
interface Driver {
  id: string
  name: string
  phone: string
  email?: string | null
  licenseNumber: string
  licenseType: string
  licenseExpiry?: string | null
  nationalId?: string | null
  address?: string | null
  emergencyContact?: string | null
  emergencyPhone?: string | null
  bloodType?: string | null
  status: "active" | "inactive" | "on_leave"
  available: boolean
  joinedDate?: string | null
  notes?: string | null
  vehicle?: {
    id: string
    plate: string
    brand: string
    model: string
    type: string
  } | null
  vehicleId?: string | null
  shipments?: Array<{
    id: string
    status: string
  }>
  _count?: {
    shipments: number
  }
  createdAt: string
  updatedAt: string
}

interface DriverStatistics {
  total: number
  active: number
  inactive: number
  onLeave: number
  available: number
}

interface Vehicle {
  id: string
  plate: string
  brand: string
  model: string
  type: string
  driverId?: string | null
}

// API Functions
const fetchDrivers = async (params: any = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString()
    const response = await fetch(`/api/drivers${queryParams ? `?${queryParams}` : ''}`)
    if (!response.ok) throw new Error('Failed to fetch drivers')
    return await response.json()
  } catch (error) {
    console.error('Error fetching drivers:', error)
    throw error
  }
}

const fetchAvailableVehicles = async () => {
  try {
    const response = await fetch('/api/vehicles?available=true&status=active')
    if (!response.ok) throw new Error('Failed to fetch vehicles')
    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching vehicles:', error)
    return []
  }
}

const createDriver = async (data: any) => {
  try {
    const response = await fetch('/api/drivers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create driver')
    return await response.json()
  } catch (error) {
    console.error('Error creating driver:', error)
    throw error
  }
}

const updateDriver = async (id: string, data: any) => {
  try {
    const response = await fetch('/api/drivers', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
    if (!response.ok) throw new Error('Failed to update driver')
    return await response.json()
  } catch (error) {
    console.error('Error updating driver:', error)
    throw error
  }
}

const deleteDriver = async (id: string) => {
  try {
    const response = await fetch(`/api/drivers?id=${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete driver')
    return await response.json()
  } catch (error) {
    console.error('Error deleting driver:', error)
    throw error
  }
}

export default function DriversPage() {
  const { toast } = useToast()
  
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([])
  const [statistics, setStatistics] = useState<DriverStatistics>({
    total: 0,
    active: 0,
    inactive: 0,
    onLeave: 0,
    available: 0
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [availableFilter, setAvailableFilter] = useState("all")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingDriver, setViewingDriver] = useState<Driver | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const initialFormData = {
    name: "",
    phone: "",
    email: "",
    licenseNumber: "",
    licenseType: "B",
    licenseExpiry: "",
    nationalId: "",
    address: "",
    emergencyContact: "",
    emergencyPhone: "",
    bloodType: "",
    status: "active" as const,
    available: true,
    joinedDate: format(new Date(), "yyyy-MM-dd"),
    notes: "",
    vehicleId: ""
  }

  const [formData, setFormData] = useState(initialFormData)

  // Load drivers
  const loadDrivers = useCallback(async () => {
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
      if (availableFilter !== "all") params.available = availableFilter === "available"
      
      const result = await fetchDrivers(params)
      
      if (result.success) {
        setDrivers(result.data || [])
        setStatistics(result.statistics || {
          total: 0,
          active: 0,
          inactive: 0,
          onLeave: 0,
          available: 0
        })
        setTotalPages(result.pagination?.totalPages || 1)
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sürücüler yüklenirken bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, searchTerm, statusFilter, availableFilter, sortBy, sortOrder, toast])

  // Load available vehicles
  const loadAvailableVehicles = useCallback(async () => {
    const vehicles = await fetchAvailableVehicles()
    setAvailableVehicles(vehicles.filter((v: Vehicle) => !v.driverId))
  }, [])

  useEffect(() => {
    loadDrivers()
  }, [loadDrivers])

  useEffect(() => {
    if (addDialogOpen) {
      loadAvailableVehicles()
    }
  }, [addDialogOpen, loadAvailableVehicles])

  // Handle add/edit driver
  const handleAddDriver = () => {
    setEditingDriver(null)
    setFormData(initialFormData)
    setAddDialogOpen(true)
  }

  const handleEditDriver = (driver: Driver) => {
    setEditingDriver(driver)
    setFormData({
      name: driver.name,
      phone: driver.phone,
      email: driver.email || "",
      licenseNumber: driver.licenseNumber,
      licenseType: driver.licenseType,
      licenseExpiry: driver.licenseExpiry ? format(new Date(driver.licenseExpiry), "yyyy-MM-dd") : "",
      nationalId: driver.nationalId || "",
      address: driver.address || "",
      emergencyContact: driver.emergencyContact || "",
      emergencyPhone: driver.emergencyPhone || "",
      bloodType: driver.bloodType || "",
      status: driver.status,
      available: driver.available,
      joinedDate: driver.joinedDate ? format(new Date(driver.joinedDate), "yyyy-MM-dd") : "",
      notes: driver.notes || "",
      vehicleId: driver.vehicleId || ""
    })
    setAddDialogOpen(true)
  }

  const handleSaveDriver = async () => {
    setIsSaving(true)
    try {
      const dataToSend = {
        ...formData,
        email: formData.email || null,
        licenseExpiry: formData.licenseExpiry ? new Date(formData.licenseExpiry).toISOString() : null,
        nationalId: formData.nationalId || null,
        address: formData.address || null,
        emergencyContact: formData.emergencyContact || null,
        emergencyPhone: formData.emergencyPhone || null,
        bloodType: formData.bloodType || null,
        joinedDate: formData.joinedDate ? new Date(formData.joinedDate).toISOString() : null,
        notes: formData.notes || null,
        vehicleId: formData.vehicleId || null
      }

      const result = editingDriver
        ? await updateDriver(editingDriver.id, dataToSend)
        : await createDriver(dataToSend)
      
      if (result.success) {
        toast({
          title: "Başarılı",
          description: editingDriver ? "Sürücü güncellendi" : "Sürücü eklendi"
        })
        setAddDialogOpen(false)
        loadDrivers()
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

  const handleDeleteDriver = (driver: Driver) => {
    setDriverToDelete(driver)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!driverToDelete) return
    
    setIsSaving(true)
    try {
      const result = await deleteDriver(driverToDelete.id)
      
      if (result.success) {
        toast({
          title: "Başarılı",
          description: "Sürücü silindi"
        })
        setDeleteDialogOpen(false)
        setDriverToDelete(null)
        loadDrivers()
      } else {
        throw new Error(result.error)
      }
    } catch (error: any) {
      toast({
        title: "Hata",
        description: error.message || "Sürücü silinirken bir hata oluştu",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleViewDriver = (driver: Driver) => {
    setViewingDriver(driver)
    setViewDialogOpen(true)
  }

  // Helper functions
  const getStatusBadge = (status: string, available: boolean) => {
    if (!available) {
      return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Müsait Değil</Badge>
    }
    
    switch(status) {
      case "active":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Aktif</Badge>
      case "inactive":
        return <Badge className="bg-red-100 text-red-700 border-red-200">Pasif</Badge>
      case "on_leave":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">İzinli</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getLicenseTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      "A": "bg-purple-100 text-purple-700 border-purple-200",
      "A1": "bg-purple-100 text-purple-700 border-purple-200",
      "A2": "bg-purple-100 text-purple-700 border-purple-200",
      "B": "bg-blue-100 text-blue-700 border-blue-200",
      "C": "bg-green-100 text-green-700 border-green-200",
      "D": "bg-orange-100 text-orange-700 border-orange-200",
      "E": "bg-red-100 text-red-700 border-red-200",
      "F": "bg-gray-100 text-gray-700 border-gray-200",
      "G": "bg-indigo-100 text-indigo-700 border-indigo-200"
    }
    return <Badge className={colors[type] || "bg-gray-100 text-gray-700 border-gray-200"}>{type}</Badge>
  }

  const getExpiryStatus = (date: string | undefined | null) => {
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

  const getDriverInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sürücü Yönetimi</h1>
          <p className="text-muted-foreground">
            Sürücülerinizi ve atamalarını yönetin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadDrivers}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button onClick={handleAddDriver}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Sürücü
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Sürücü</CardTitle>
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
            <CardTitle className="text-sm font-medium">Müsait</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statistics.available}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <UserCheck className="h-3 w-3 mr-1" />
              <span>Hazır</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">İzinli</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statistics.onLeave}
            </div>
            <div className="flex items-center text-xs text-yellow-600 mt-1">
              <Clock className="h-3 w-3 mr-1" />
              <span>İzinde</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pasif</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {statistics.inactive}
            </div>
            <div className="flex items-center text-xs text-red-600 mt-1">
              <UserX className="h-3 w-3 mr-1" />
              <span>Devre dışı</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Müsaitlik Oranı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.total > 0 
                ? Math.round((statistics.available / statistics.total) * 100)
                : 0}%
            </div>
            <Progress 
              value={statistics.total > 0 
                ? (statistics.available / statistics.total) * 100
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
            <CardTitle className="text-base">Sürücü Listesi</CardTitle>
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
                placeholder="İsim, telefon, ehliyet no veya TC kimlik no ile ara..."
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
                <SelectItem value="inactive">Pasif</SelectItem>
                <SelectItem value="on_leave">İzinli</SelectItem>
              </SelectContent>
            </Select>

            <Select value={availableFilter} onValueChange={setAvailableFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Müsaitlik" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="available">Müsait</SelectItem>
                <SelectItem value="unavailable">Meşgul</SelectItem>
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
                    <TableHead>Sürücü</TableHead>
                    <TableHead>İletişim</TableHead>
                    <TableHead>Ehliyet</TableHead>
                    <TableHead>Araç</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Sevkiyatlar</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drivers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="h-12 w-12 text-muted-foreground" />
                          <p className="text-muted-foreground">Henüz sürücü eklenmemiş</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    drivers.map((driver) => (
                      <TableRow key={driver.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>{getDriverInitials(driver.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{driver.name}</div>
                              {driver.nationalId && (
                                <div className="text-xs text-muted-foreground">
                                  TC: {driver.nationalId}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Phone className="h-3 w-3 mr-1 text-muted-foreground" />
                              {driver.phone}
                            </div>
                            {driver.email && (
                              <div className="flex items-center text-xs text-muted-foreground">
                                <Mail className="h-3 w-3 mr-1" />
                                {driver.email}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              {getLicenseTypeBadge(driver.licenseType)}
                              <span className="text-sm font-mono">{driver.licenseNumber}</span>
                            </div>
                            {driver.licenseExpiry && (
                              <div className="flex items-center gap-1">
                                <CreditCard className="h-3 w-3 text-muted-foreground" />
                                {getExpiryStatus(driver.licenseExpiry)}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {driver.vehicle ? (
                            <div className="space-y-1">
                              <div className="flex items-center text-sm">
                                <Truck className="h-3 w-3 mr-1 text-muted-foreground" />
                                <span className="font-mono">{driver.vehicle.plate}</span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {driver.vehicle.brand} {driver.vehicle.model}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(driver.status, driver.available)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{driver._count?.shipments || 0}</span>
                            {driver.shipments && driver.shipments.length > 0 && (
                              <Badge variant="outline" className="text-xs">Aktif</Badge>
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
                              <DropdownMenuItem onClick={() => handleViewDriver(driver)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Detayları Gör
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditDriver(driver)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Düzenle
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteDriver(driver)}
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
              {editingDriver ? "Sürücüyü Düzenle" : "Yeni Sürücü Ekle"}
            </DialogTitle>
            <DialogDescription>
              Sürücü bilgilerini eksiksiz olarak girin
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="personal" className="mt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="personal">Kişisel Bilgiler</TabsTrigger>
              <TabsTrigger value="license">Ehliyet & Belgeler</TabsTrigger>
              <TabsTrigger value="contact">İletişim & Acil</TabsTrigger>
            </TabsList>
            
            <TabsContent value="personal" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Ad Soyad *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Ahmet Yılmaz"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nationalId">TC Kimlik No</Label>
                    <Input
                      id="nationalId"
                      value={formData.nationalId}
                      onChange={(e) => setFormData({...formData, nationalId: e.target.value})}
                      placeholder="12345678901"
                      maxLength={11}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon *</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="0532 123 45 67"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-posta</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="ahmet@example.com"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bloodType">Kan Grubu</Label>
                    <Select
                      value={formData.bloodType}
                      onValueChange={(value) => setFormData({...formData, bloodType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seçiniz" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A+">A Rh+</SelectItem>
                        <SelectItem value="A-">A Rh-</SelectItem>
                        <SelectItem value="B+">B Rh+</SelectItem>
                        <SelectItem value="B-">B Rh-</SelectItem>
                        <SelectItem value="AB+">AB Rh+</SelectItem>
                        <SelectItem value="AB-">AB Rh-</SelectItem>
                        <SelectItem value="0+">0 Rh+</SelectItem>
                        <SelectItem value="0-">0 Rh-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="joinedDate">İşe Başlama Tarihi</Label>
                    <Input
                      id="joinedDate"
                      type="date"
                      value={formData.joinedDate}
                      onChange={(e) => setFormData({...formData, joinedDate: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="address">Adres</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="Ev adresi..."
                    rows={2}
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="license" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">Ehliyet No *</Label>
                    <Input
                      id="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={(e) => setFormData({...formData, licenseNumber: e.target.value})}
                      placeholder="123456"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="licenseType">Ehliyet Sınıfı *</Label>
                    <Select
                      value={formData.licenseType}
                      onValueChange={(value) => setFormData({...formData, licenseType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">A - Motosiklet</SelectItem>
                        <SelectItem value="A1">A1 - 125cc Motosiklet</SelectItem>
                        <SelectItem value="A2">A2 - Motosiklet</SelectItem>
                        <SelectItem value="B">B - Otomobil</SelectItem>
                        <SelectItem value="C">C - Kamyon</SelectItem>
                        <SelectItem value="D">D - Otobüs</SelectItem>
                        <SelectItem value="E">E - Çekici/Römork</SelectItem>
                        <SelectItem value="F">F - Traktör</SelectItem>
                        <SelectItem value="G">G - İş Makinesi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="licenseExpiry">Ehliyet Bitiş Tarihi</Label>
                  <Input
                    id="licenseExpiry"
                    type="date"
                    value={formData.licenseExpiry}
                    onChange={(e) => setFormData({...formData, licenseExpiry: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="vehicleId">Atanmış Araç</Label>
                  <Select
                    value={formData.vehicleId}
                    onValueChange={(value) => setFormData({...formData, vehicleId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Araç seçiniz (Opsiyonel)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Araç Yok</SelectItem>
                      {availableVehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.plate} - {vehicle.brand} {vehicle.model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="contact" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Acil Durum İletişim</Label>
                    <Input
                      id="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                      placeholder="Yakını adı"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyPhone">Acil Durum Telefon</Label>
                    <Input
                      id="emergencyPhone"
                      value={formData.emergencyPhone}
                      onChange={(e) => setFormData({...formData, emergencyPhone: e.target.value})}
                      placeholder="0532 123 45 67"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Notlar</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Sürücü hakkında notlar..."
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <Separator className="my-4" />
          
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label>Sürücü Durumu</Label>
              <p className="text-sm text-muted-foreground">
                Sürücü aktif olarak çalışıyor mu?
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
                  <SelectItem value="inactive">Pasif</SelectItem>
                  <SelectItem value="on_leave">İzinli</SelectItem>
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
            <Button onClick={handleSaveDriver} disabled={isSaving}>
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                editingDriver ? "Güncelle" : "Ekle"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Sürücü Detayları</DialogTitle>
          </DialogHeader>
          {viewingDriver && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {getDriverInitials(viewingDriver.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-2xl font-bold">{viewingDriver.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {getStatusBadge(viewingDriver.status, viewingDriver.available)}
                    {getLicenseTypeBadge(viewingDriver.licenseType)}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-semibold">İletişim Bilgileri</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{viewingDriver.phone}</span>
                    </div>
                    {viewingDriver.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{viewingDriver.email}</span>
                      </div>
                    )}
                    {viewingDriver.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <span className="text-muted-foreground">{viewingDriver.address}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">Ehliyet Bilgileri</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ehliyet No:</span>
                      <span className="font-mono">{viewingDriver.licenseNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sınıf:</span>
                      {getLicenseTypeBadge(viewingDriver.licenseType)}
                    </div>
                    {viewingDriver.licenseExpiry && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bitiş:</span>
                        <div className="flex items-center gap-1">
                          {format(new Date(viewingDriver.licenseExpiry), "dd.MM.yyyy")}
                          {getExpiryStatus(viewingDriver.licenseExpiry)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-semibold">Kişisel Bilgiler</h4>
                  <div className="space-y-2 text-sm">
                    {viewingDriver.nationalId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">TC No:</span>
                        <span>{viewingDriver.nationalId}</span>
                      </div>
                    )}
                    {viewingDriver.bloodType && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Kan Grubu:</span>
                        <Badge variant="outline" className="text-xs">
                          <Droplets className="h-3 w-3 mr-1" />
                          {viewingDriver.bloodType}
                        </Badge>
                      </div>
                    )}
                    {viewingDriver.joinedDate && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">İşe Başlama:</span>
                        <span>{format(new Date(viewingDriver.joinedDate), "dd.MM.yyyy")}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">Acil Durum</h4>
                  <div className="space-y-2 text-sm">
                    {viewingDriver.emergencyContact ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Kişi:</span>
                          <span>{viewingDriver.emergencyContact}</span>
                        </div>
                        {viewingDriver.emergencyPhone && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Telefon:</span>
                            <span>{viewingDriver.emergencyPhone}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-muted-foreground">Bilgi yok</p>
                    )}
                  </div>
                </div>
              </div>
              
              {viewingDriver.vehicle && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold">Atanmış Araç</h4>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Car className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <p className="font-mono font-bold">{viewingDriver.vehicle.plate}</p>
                          <p className="text-sm text-muted-foreground">
                            {viewingDriver.vehicle.brand} {viewingDriver.vehicle.model}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">{viewingDriver.vehicle.type}</Badge>
                    </div>
                  </div>
                </>
              )}
              
              {viewingDriver.notes && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold">Notlar</h4>
                    <p className="text-sm text-muted-foreground">{viewingDriver.notes}</p>
                  </div>
                </>
              )}
              
              <Separator />
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Oluşturulma: {format(new Date(viewingDriver.createdAt), "dd.MM.yyyy HH:mm")}</span>
                <span>Güncellenme: {format(new Date(viewingDriver.updatedAt), "dd.MM.yyyy HH:mm")}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Kapat
            </Button>
            <Button onClick={() => {
              setViewDialogOpen(false)
              if (viewingDriver) {
                handleEditDriver(viewingDriver)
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
            <DialogTitle>Sürücüyü Sil</DialogTitle>
            <DialogDescription>
              <Alert className="mt-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{driverToDelete?.name}</strong> adlı sürücüyü silmek istediğinizden emin misiniz?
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
                setDriverToDelete(null)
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
