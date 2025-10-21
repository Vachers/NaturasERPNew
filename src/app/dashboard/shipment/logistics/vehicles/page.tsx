'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Truck, 
  Car, 
  Building2, 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Trash2,
  Fuel,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Package,
  Gauge,
  Users,
  MapPin,
  Award,
  Shield
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Types
interface LogisticVehicleStatistics {
  total: number;
  active: number;
  inactive: number;
  activeShipments: number;
  averageCapacity: number;
  byCompany: Array<{
    companyId: string;
    companyName: string;
    vehicleCount: number;
  }>;
  byType: Array<{
    type: string;
    count: number;
  }>;
}

interface LogisticVehicle {
  id: string;
  plateNumber: string;
  type: 'TRUCK' | 'VAN' | 'PICKUP' | 'TRAILER';
  brand?: string;
  model?: string;
  year?: number;
  capacity?: number;
  isActive: boolean;
  company: {
    id: string;
    name: string;
    code: string;
  };
  driver?: {
    id: string;
    firstName: string;
    lastName: string;
    licenseNumber: string;
    isActive: boolean;
  };
  shipments: Array<{
    id: string;
    code: string;
    status: string;
  }>;
  trackings: Array<{
    id: string;
    status: string;
    location?: string;
    timestamp: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface LogisticCompany {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

interface LogisticDriver {
  id: string;
  firstName: string;
  lastName: string;
  licenseNumber: string;
  isActive: boolean;
}

const statusColors = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800'
};

const vehicleTypeLabels = {
  TRUCK: 'Kamyon',
  VAN: 'Minivan',
  PICKUP: 'Pickup',
  TRAILER: 'Treyler'
};

const vehicleTypeColors = {
  TRUCK: 'bg-blue-100 text-blue-800',
  VAN: 'bg-green-100 text-green-800',
  PICKUP: 'bg-yellow-100 text-yellow-800',
  TRAILER: 'bg-purple-100 text-purple-800'
};

export default function LogisticVehiclesPage() {
  const [vehicles, setVehicles] = useState<LogisticVehicle[]>([]);
  const [companies, setCompanies] = useState<LogisticCompany[]>([]);
  const [drivers, setDrivers] = useState<LogisticDriver[]>([]);
  const [statistics, setStatistics] = useState<LogisticVehicleStatistics>({
    total: 0,
    active: 0,
    inactive: 0,
    activeShipments: 0,
    averageCapacity: 0,
    byCompany: [],
    byType: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCompany, setFilterCompany] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<LogisticVehicle | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    plateNumber: '',
    type: 'TRUCK' as 'TRUCK' | 'VAN' | 'PICKUP' | 'TRAILER',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    capacity: 0,
    companyId: '',
    driverId: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 0,
    totalCount: 0
  });

  // Fetch vehicles
  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(filterStatus !== 'all' && { isActive: filterStatus === 'active' ? 'true' : 'false' }),
        ...(filterCompany !== 'all' && { companyId: filterCompany }),
        ...(filterType !== 'all' && { type: filterType })
      });

      const response = await fetch(`/api/logistics/vehicles?${params}`);
      if (!response.ok) throw new Error('Failed to fetch vehicles');
      
      const data = await response.json();
      setVehicles(data.data || []);
      setStatistics(data.statistics || statistics);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      toast.error('Araç verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Fetch companies for dropdown
  const fetchCompanies = async () => {
    try {
      const response = await fetch('/api/logistics/companies?limit=100');
      if (!response.ok) throw new Error('Failed to fetch companies');
      
      const data = await response.json();
      setCompanies(data.data?.filter((company: LogisticCompany) => company.isActive) || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  // Fetch drivers for dropdown
  const fetchDrivers = async () => {
    try {
      const response = await fetch('/api/logistics/drivers?limit=100');
      if (!response.ok) throw new Error('Failed to fetch drivers');
      
      const data = await response.json();
      setDrivers(data.data?.filter((driver: LogisticDriver) => driver.isActive) || []);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  // Create vehicle
  const handleCreateVehicle = async () => {
    try {
      if (!newVehicle.plateNumber || !newVehicle.companyId) {
        toast.error('Plaka numarası ve şirket seçimi zorunludur');
        return;
      }

      const response = await fetch('/api/logistics/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newVehicle,
          year: Number(newVehicle.year),
          capacity: Number(newVehicle.capacity),
          driverId: newVehicle.driverId || undefined
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create vehicle');
      }

      toast.success('Araç başarıyla oluşturuldu');
      setIsCreateModalOpen(false);
      setNewVehicle({
        plateNumber: '',
        type: 'TRUCK',
        brand: '',
        model: '',
        year: new Date().getFullYear(),
        capacity: 0,
        companyId: '',
        driverId: ''
      });
      fetchVehicles();
    } catch (error: any) {
      console.error('Error creating vehicle:', error);
      toast.error(error.message || 'Araç oluşturulurken hata oluştu');
    }
  };

  // Delete vehicle
  const handleDeleteVehicle = async (id: string, plateNumber: string) => {
    if (!confirm(`"${plateNumber}" plakalı aracı silmek istediğinizden emin misiniz?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/logistics/vehicles?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete vehicle');
      }

      toast.success('Araç başarıyla silindi');
      fetchVehicles();
    } catch (error: any) {
      console.error('Error deleting vehicle:', error);
      toast.error(error.message || 'Araç silinirken hata oluştu');
    }
  };

  useEffect(() => {
    fetchCompanies();
    fetchDrivers();
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [pagination.page, searchTerm, filterStatus, filterCompany, filterType]);

  const getDriverFullName = (driver: LogisticDriver) => {
    return `${driver.firstName} ${driver.lastName}`;
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lojistik Araçlar</h2>
          <p className="text-muted-foreground">
            Dış lojistik şirket araçlarını yönetin ve takip edin
          </p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Yeni Araç
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Araç Ekle</DialogTitle>
              <DialogDescription>
                Lojistik şirket filosuna yeni bir araç kaydı oluşturun
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="plateNumber">Plaka Numarası*</Label>
                  <Input
                    id="plateNumber"
                    value={newVehicle.plateNumber}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, plateNumber: e.target.value.toUpperCase() }))}
                    placeholder="34 ABC 123"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Araç Tipi*</Label>
                  <Select
                    value={newVehicle.type}
                    onValueChange={(value) => setNewVehicle(prev => ({ ...prev, type: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(vehicleTypeLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyId">Lojistik Şirket*</Label>
                  <Select
                    value={newVehicle.companyId}
                    onValueChange={(value) => setNewVehicle(prev => ({ ...prev, companyId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Şirket seçiniz" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map(company => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name} ({company.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="driverId">Şoför (Opsiyonel)</Label>
                  <Select
                    value={newVehicle.driverId}
                    onValueChange={(value) => setNewVehicle(prev => ({ ...prev, driverId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Şoför seçiniz" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Atanmamış</SelectItem>
                      {drivers.map(driver => (
                        <SelectItem key={driver.id} value={driver.id}>
                          {getDriverFullName(driver)} ({driver.licenseNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="brand">Marka</Label>
                  <Input
                    id="brand"
                    value={newVehicle.brand}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, brand: e.target.value }))}
                    placeholder="Mercedes, Volvo, Ford..."
                  />
                </div>
                <div>
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, model: e.target.value }))}
                    placeholder="Actros, FH, Transit..."
                  />
                </div>
                <div>
                  <Label htmlFor="year">Model Yılı</Label>
                  <Input
                    id="year"
                    type="number"
                    value={newVehicle.year}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                    min={1990}
                    max={new Date().getFullYear() + 1}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="capacity">Kapasite (Ton)</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={newVehicle.capacity}
                  onChange={(e) => setNewVehicle(prev => ({ ...prev, capacity: parseFloat(e.target.value) }))}
                  placeholder="15.5"
                  step="0.1"
                  min={0}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                İptal
              </Button>
              <Button onClick={handleCreateVehicle}>
                Araç Oluştur
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Araç</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              Aktif: {statistics.active}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Sevkiyat</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{statistics.activeShipments}</div>
            <p className="text-xs text-muted-foreground">Yolda olan</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Kapasite</CardTitle>
            <Gauge className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statistics.averageCapacity > 0 ? statistics.averageCapacity.toFixed(1) : '-'}
            </div>
            <p className="text-xs text-muted-foreground">Ton</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Şirket Sayısı</CardTitle>
            <Building2 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{statistics.byCompany.length}</div>
            <p className="text-xs text-muted-foreground">Kayıtlı şirket</p>
          </CardContent>
        </Card>
      </div>

      {/* Vehicle Type Statistics */}
      {statistics.byType.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Araç Tipi Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {statistics.byType.map((typeData) => (
                <div key={typeData.type} className="text-center">
                  <Badge className={vehicleTypeColors[typeData.type as keyof typeof vehicleTypeColors]}>
                    {vehicleTypeLabels[typeData.type as keyof typeof vehicleTypeLabels]}
                  </Badge>
                  <div className="text-2xl font-bold mt-2">{typeData.count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Vehicles List */}
      <Card>
        <CardHeader>
          <CardTitle>Araç Listesi</CardTitle>
          <CardDescription>
            Lojistik şirket araçlarını görüntüleyin ve yönetin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Plaka numarası, marka veya model ara..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                {Object.entries(vehicleTypeLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterCompany} onValueChange={setFilterCompany}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Şirket" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Şirketler</SelectItem>
                {companies.map(company => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Vehicles Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Araç</TableHead>
                  <TableHead>Plaka</TableHead>
                  <TableHead>Şirket</TableHead>
                  <TableHead>Şoför</TableHead>
                  <TableHead>Sevkiyat</TableHead>
                  <TableHead>Kapasite</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        <span className="ml-2">Yükleniyor...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : vehicles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <Truck className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Henüz araç kaydı bulunmuyor</p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setIsCreateModalOpen(true)}
                        >
                          İlk Aracı Ekle
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  vehicles.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Car className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">
                              {vehicle.brand && vehicle.model ? 
                                `${vehicle.brand} ${vehicle.model}` : 
                                vehicleTypeLabels[vehicle.type]
                              }
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {vehicle.year && `${vehicle.year} Model`}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={vehicleTypeColors[vehicle.type]}>
                            {vehicleTypeLabels[vehicle.type]}
                          </Badge>
                          <span className="font-mono font-medium">{vehicle.plateNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{vehicle.company.name}</div>
                          <div className="text-sm text-muted-foreground">{vehicle.company.code}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {vehicle.driver ? (
                          <div>
                            <div className="font-medium">
                              {getDriverFullName(vehicle.driver)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {vehicle.driver.licenseNumber}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">Atanmamış</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">{vehicle.shipments?.length || 0}</span>
                          {vehicle.shipments?.some(s => s.status === 'IN_TRANSIT') && (
                            <Badge variant="outline" className="ml-1">
                              Aktif
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {vehicle.capacity ? (
                          <div className="flex items-center gap-1">
                            <Gauge className="h-4 w-4 text-green-600" />
                            <span className="text-sm">{vehicle.capacity} T</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[vehicle.isActive ? 'active' : 'inactive']}>
                          {vehicle.isActive ? (
                            <>
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Aktif
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Pasif
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedVehicle(vehicle);
                              setIsViewModalOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteVehicle(vehicle.id, vehicle.plateNumber)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Toplam {pagination.totalCount} kayıt - Sayfa {pagination.page} / {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page <= 1}
                >
                  Önceki
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Sonraki
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Vehicle Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Araç Detayları: {selectedVehicle?.plateNumber}</DialogTitle>
            <DialogDescription>
              Araç bilgilerini ve performansını görüntüleyin
            </DialogDescription>
          </DialogHeader>
          {selectedVehicle && (
            <div className="grid gap-6 py-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Araç Bilgileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Plaka:</strong> {selectedVehicle.plateNumber}</div>
                    <div>
                      <strong>Tip:</strong> 
                      <Badge className={`ml-2 ${vehicleTypeColors[selectedVehicle.type]}`}>
                        {vehicleTypeLabels[selectedVehicle.type]}
                      </Badge>
                    </div>
                    <div><strong>Marka:</strong> {selectedVehicle.brand || '-'}</div>
                    <div><strong>Model:</strong> {selectedVehicle.model || '-'}</div>
                    <div><strong>Yıl:</strong> {selectedVehicle.year || '-'}</div>
                    <div><strong>Kapasite:</strong> {selectedVehicle.capacity ? `${selectedVehicle.capacity} Ton` : '-'}</div>
                    <div>
                      <strong>Durum:</strong> {
                        <Badge className={statusColors[selectedVehicle.isActive ? 'active' : 'inactive']}>
                          {selectedVehicle.isActive ? 'Aktif' : 'Pasif'}
                        </Badge>
                      }
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Şirket & Şoför</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Şirket:</strong> {selectedVehicle.company.name}</div>
                    <div><strong>Şirket Kodu:</strong> {selectedVehicle.company.code}</div>
                    <div>
                      <strong>Şoför:</strong> {
                        selectedVehicle.driver ? 
                        getDriverFullName(selectedVehicle.driver) : 
                        'Atanmamış'
                      }
                    </div>
                    {selectedVehicle.driver && (
                      <div><strong>Ehliyet:</strong> {selectedVehicle.driver.licenseNumber}</div>
                    )}
                    <div>
                      <strong>Kayıt Tarihi:</strong> {
                        format(new Date(selectedVehicle.createdAt), 'dd.MM.yyyy HH:mm', { locale: tr })
                      }
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Stats */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Sevkiyatlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedVehicle.shipments?.length || 0}</div>
                    <div className="space-y-1 mt-2">
                      {selectedVehicle.shipments?.slice(0, 3).map(shipment => (
                        <div key={shipment.id} className="text-sm">
                          {shipment.code} - {shipment.status}
                        </div>
                      ))}
                      {selectedVehicle.shipments && selectedVehicle.shipments.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedVehicle.shipments.length - 3} daha...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Takip Kayıtları
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedVehicle.trackings?.length || 0}</div>
                    <div className="space-y-1 mt-2">
                      {selectedVehicle.trackings?.slice(0, 3).map((tracking, index) => (
                        <div key={tracking.id || index} className="text-sm">
                          {tracking.status} - {format(new Date(tracking.timestamp), 'dd.MM HH:mm', { locale: tr })}
                          {tracking.location && (
                            <div className="text-xs text-muted-foreground">{tracking.location}</div>
                          )}
                        </div>
                      ))}
                      {selectedVehicle.trackings && selectedVehicle.trackings.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedVehicle.trackings.length - 3} daha...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Performans
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Aktif Sevkiyat:</span>
                        <span className="text-sm font-medium">
                          {selectedVehicle.shipments?.filter(s => s.status === 'IN_TRANSIT').length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Toplam Sevkiyat:</span>
                        <span className="text-sm font-medium">{selectedVehicle.shipments?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Son Güncelleme:</span>
                        <span className="text-sm font-medium">
                          {format(new Date(selectedVehicle.updatedAt), 'dd.MM.yyyy', { locale: tr })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}