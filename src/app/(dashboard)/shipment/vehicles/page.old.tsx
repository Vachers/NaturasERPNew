"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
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
  Car
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

export default function AraclarPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [vehicles, setVehicles] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<any>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] = useState<any>(null)
  
  const [formData, setFormData] = useState({
    plate: "",
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    capacity: 0,
    driverName: "",
    driverPhone: "",
    isActive: true
  })

  // Sample data - will be replaced with API
  const sampleVehicles = [
    {
      id: "1",
      plate: "34 ABC 123",
      brand: "Mercedes",
      model: "Actros",
      year: 2020,
      capacity: 25000,
      driverName: "Ahmet Yılmaz",
      driverPhone: "+90 555 123 4567",
      isActive: true,
      currentStatus: "available",
      lastDelivery: "2024-03-15",
      totalDeliveries: 145,
      totalDistance: 45230
    },
    {
      id: "2", 
      plate: "34 XYZ 789",
      brand: "Ford",
      model: "Transit",
      year: 2021,
      capacity: 3500,
      driverName: "Mehmet Demir",
      driverPhone: "+90 555 234 5678",
      isActive: true,
      currentStatus: "in_transit",
      lastDelivery: "2024-03-18",
      totalDeliveries: 89,
      totalDistance: 12500
    },
    {
      id: "3",
      plate: "34 DEF 456",
      brand: "Iveco",
      model: "Daily",
      year: 2019,
      capacity: 5000,
      driverName: "Ali Kaya",
      driverPhone: "+90 555 345 6789",
      isActive: false,
      currentStatus: "maintenance",
      lastDelivery: "2024-03-10",
      totalDeliveries: 67,
      totalDistance: 8900
    }
  ]

  useEffect(() => {
    setVehicles(sampleVehicles as any)
  }, [])

  const getStatusBadge = (status: string, isActive: boolean) => {
    if (!isActive) {
      return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Pasif</Badge>
    }
    
    switch(status) {
      case "available":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Müsait</Badge>
      case "in_transit":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Yolda</Badge>
      case "maintenance":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Bakımda</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const handleAddVehicle = () => {
    setEditingVehicle(null)
    setFormData({
      plate: "",
      brand: "",
      model: "",
      year: new Date().getFullYear(),
      capacity: 0,
      driverName: "",
      driverPhone: "",
      isActive: true
    })
    setAddDialogOpen(true)
  }

  const handleEditVehicle = (vehicle: any) => {
    setEditingVehicle(vehicle)
    setFormData({
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      capacity: vehicle.capacity,
      driverName: vehicle.driverName,
      driverPhone: vehicle.driverPhone,
      isActive: vehicle.isActive
    })
    setAddDialogOpen(true)
  }

  const handleSaveVehicle = () => {
    // API call will be here
    console.log("Saving vehicle:", formData)
    setAddDialogOpen(false)
  }

  const handleDeleteVehicle = (vehicle: any) => {
    setVehicleToDelete(vehicle)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    // API call will be here
    console.log("Deleting vehicle:", vehicleToDelete)
    setDeleteDialogOpen(false)
    setVehicleToDelete(null)
  }

  const filteredVehicles = vehicles.filter((vehicle: any) => 
    vehicle.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.driverName.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
        <Button onClick={handleAddVehicle}>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Araç Ekle
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Araç</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehicles.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {vehicles.filter((v: any) => v.isActive).length} aktif
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Müsait Araçlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {vehicles.filter((v: any) => v.currentStatus === "available").length}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <CheckCircle className="h-3 w-3 mr-1" />
              <span>Hemen kullanılabilir</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Yoldaki Araçlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {vehicles.filter((v: any) => v.currentStatus === "in_transit").length}
            </div>
            <div className="flex items-center text-xs text-blue-600 mt-1">
              <Truck className="h-3 w-3 mr-1" />
              <span>Teslimat yapıyor</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Kapasite</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {vehicles.length > 0 
                ? Math.round(vehicles.reduce((sum: number, v: any) => sum + v.capacity, 0) / vehicles.length)
                : 0} kg
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Araç başına
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Araç Listesi</CardTitle>
          <div className="flex items-center gap-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Plaka, marka, model veya sürücü adı ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plaka</TableHead>
                  <TableHead>Araç Bilgisi</TableHead>
                  <TableHead>Sürücü</TableHead>
                  <TableHead>Kapasite</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>İstatistikler</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVehicles.map((vehicle: any) => (
                  <TableRow key={vehicle.id}>
                    <TableCell>
                      <div className="font-mono font-bold">{vehicle.plate}</div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{vehicle.brand} {vehicle.model}</div>
                        <div className="text-sm text-muted-foreground">{vehicle.year}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <User className="h-3 w-3 mr-1 text-muted-foreground" />
                          {vehicle.driverName}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Phone className="h-3 w-3 mr-1" />
                          {vehicle.driverPhone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Package className="h-4 w-4 mr-1 text-muted-foreground" />
                        {vehicle.capacity.toLocaleString("tr-TR")} kg
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(vehicle.currentStatus, vehicle.isActive)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Activity className="h-3 w-3 text-muted-foreground" />
                          <span>{vehicle.totalDeliveries} teslimat</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span>{vehicle.totalDistance.toLocaleString("tr-TR")} km</span>
                        </div>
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
                          <DropdownMenuItem onClick={() => handleEditVehicle(vehicle)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Düzenle
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/sevkiyat/araclar/${vehicle.id}/hareketler`}>
                              <Calendar className="h-4 w-4 mr-2" />
                              Teslimat Geçmişi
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
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Vehicle Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingVehicle ? "Aracı Düzenle" : "Yeni Araç Ekle"}
            </DialogTitle>
            <DialogDescription>
              Araç ve sürücü bilgilerini girin
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="plate">Plaka</Label>
              <Input
                id="plate"
                value={formData.plate}
                onChange={(e) => setFormData({...formData, plate: e.target.value})}
                placeholder="34 ABC 123"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="brand">Marka</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({...formData, brand: e.target.value})}
                  placeholder="Mercedes"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => setFormData({...formData, model: e.target.value})}
                  placeholder="Actros"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="year">Yıl</Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                  placeholder="2020"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="capacity">Kapasite (kg)</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({...formData, capacity: parseFloat(e.target.value)})}
                  placeholder="25000"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="driverName">Sürücü Adı</Label>
              <Input
                id="driverName"
                value={formData.driverName}
                onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                placeholder="Ahmet Yılmaz"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="driverPhone">Sürücü Telefonu</Label>
              <Input
                id="driverPhone"
                value={formData.driverPhone}
                onChange={(e) => setFormData({...formData, driverPhone: e.target.value})}
                placeholder="+90 555 123 4567"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label>Aktif Durum</Label>
                <p className="text-sm text-muted-foreground">
                  Araç aktif olarak kullanılabilir mi?
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({...formData, isActive: checked})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSaveVehicle}>
              {editingVehicle ? "Güncelle" : "Ekle"}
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
              <strong>{vehicleToDelete?.plate}</strong> plakalı aracı silmek istediğinizden emin misiniz?
              Bu işlem geri alınamaz.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              İptal
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Sil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
