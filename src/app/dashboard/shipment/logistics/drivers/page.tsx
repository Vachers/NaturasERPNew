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
  Users, 
  User, 
  Building2, 
  Truck, 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Trash2,
  Phone,
  Mail,
  CreditCard,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Star,
  Package,
  Award,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Types
interface LogisticDriverStatistics {
  total: number;
  active: number;
  inactive: number;
  activeShipments: number;
  averageRating: number;
  byCompany: Array<{
    companyId: string;
    companyName: string;
    driverCount: number;
  }>;
}

interface LogisticDriver {
  id: string;
  licenseNumber: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  rating?: number;
  company: {
    id: string;
    name: string;
    code: string;
  };
  shipments: Array<{
    id: string;
    code: string;
    status: string;
  }>;
  trackings: Array<{
    id: string;
    status: string;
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

const statusColors = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800'
};

export default function LogisticDriversPage() {
  const [drivers, setDrivers] = useState<LogisticDriver[]>([]);
  const [companies, setCompanies] = useState<LogisticCompany[]>([]);
  const [statistics, setStatistics] = useState<LogisticDriverStatistics>({
    total: 0,
    active: 0,
    inactive: 0,
    activeShipments: 0,
    averageRating: 0,
    byCompany: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCompany, setFilterCompany] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<LogisticDriver | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [newDriver, setNewDriver] = useState({
    licenseNumber: '',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    companyId: '',
    rating: 5
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 0,
    totalCount: 0
  });

  // Fetch drivers
  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(filterStatus !== 'all' && { isActive: filterStatus === 'active' ? 'true' : 'false' }),
        ...(filterCompany !== 'all' && { companyId: filterCompany })
      });

      const response = await fetch(`/api/logistics/drivers?${params}`);
      if (!response.ok) throw new Error('Failed to fetch drivers');
      
      const data = await response.json();
      setDrivers(data.data || []);
      setStatistics(data.statistics || statistics);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error('Error fetching drivers:', error);
      toast.error('Şoför verileri yüklenirken hata oluştu');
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

  // Create driver
  const handleCreateDriver = async () => {
    try {
      if (!newDriver.licenseNumber || !newDriver.firstName || !newDriver.lastName || !newDriver.companyId) {
        toast.error('Ehliyet numarası, ad, soyad ve şirket seçimi zorunludur');
        return;
      }

      const response = await fetch('/api/logistics/drivers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newDriver,
          rating: Number(newDriver.rating)
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create driver');
      }

      toast.success('Şoför başarıyla oluşturuldu');
      setIsCreateModalOpen(false);
      setNewDriver({
        licenseNumber: '',
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        companyId: '',
        rating: 5
      });
      fetchDrivers();
    } catch (error: any) {
      console.error('Error creating driver:', error);
      toast.error(error.message || 'Şoför oluşturulurken hata oluştu');
    }
  };

  // Delete driver
  const handleDeleteDriver = async (id: string, name: string) => {
    if (!confirm(`"${name}" şoförünü silmek istediğinizden emin misiniz?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/logistics/drivers?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete driver');
      }

      toast.success('Şoför başarıyla silindi');
      fetchDrivers();
    } catch (error: any) {
      console.error('Error deleting driver:', error);
      toast.error(error.message || 'Şoför silinirken hata oluştu');
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    fetchDrivers();
  }, [pagination.page, searchTerm, filterStatus, filterCompany]);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const getDriverFullName = (driver: LogisticDriver) => {
    return `${driver.firstName} ${driver.lastName}`;
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lojistik Şoförler</h2>
          <p className="text-muted-foreground">
            Dış lojistik şirket şoförlerini yönetin ve takip edin
          </p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Yeni Şoför
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Şoför Ekle</DialogTitle>
              <DialogDescription>
                Lojistik şirket bünyesinde yeni bir şoför kaydı oluşturun
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="licenseNumber">Ehliyet Numarası*</Label>
                  <Input
                    id="licenseNumber"
                    value={newDriver.licenseNumber}
                    onChange={(e) => setNewDriver(prev => ({ ...prev, licenseNumber: e.target.value }))}
                    placeholder="12345678901"
                  />
                </div>
                <div>
                  <Label htmlFor="companyId">Lojistik Şirket*</Label>
                  <Select
                    value={newDriver.companyId}
                    onValueChange={(value) => setNewDriver(prev => ({ ...prev, companyId: value }))}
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Ad*</Label>
                  <Input
                    id="firstName"
                    value={newDriver.firstName}
                    onChange={(e) => setNewDriver(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Ahmet"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Soyad*</Label>
                  <Input
                    id="lastName"
                    value={newDriver.lastName}
                    onChange={(e) => setNewDriver(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Yılmaz"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    value={newDriver.phone}
                    onChange={(e) => setNewDriver(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+90 532 123 45 67"
                  />
                </div>
                <div>
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newDriver.email}
                    onChange={(e) => setNewDriver(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="ahmet.yilmaz@example.com"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="rating">Başlangıç Değerlendirmesi (1-10)</Label>
                <Select 
                  value={newDriver.rating.toString()} 
                  onValueChange={(value) => setNewDriver(prev => ({ ...prev, rating: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({length: 10}, (_, i) => i + 1).map(rating => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} / 10
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                İptal
              </Button>
              <Button onClick={handleCreateDriver}>
                Şoför Oluştur
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Şoför</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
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
            <CardTitle className="text-sm font-medium">Ortalama Puan</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statistics.averageRating > 0 ? statistics.averageRating.toFixed(1) : '-'}
            </div>
            <p className="text-xs text-muted-foreground">10 üzerinden</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Şirket Sayısı</CardTitle>
            <Building2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.byCompany.length}</div>
            <p className="text-xs text-muted-foreground">Kayıtlı şirket</p>
          </CardContent>
        </Card>
      </div>

      {/* Drivers List */}
      <Card>
        <CardHeader>
          <CardTitle>Şoför Listesi</CardTitle>
          <CardDescription>
            Lojistik şirket şoförlerini görüntüleyin ve yönetin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Şoför adı, ehliyet numarası veya telefon ara..."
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

          {/* Drivers Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Şoför</TableHead>
                  <TableHead>Ehliyet No</TableHead>
                  <TableHead>Şirket</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Sevkiyat</TableHead>
                  <TableHead>Değerlendirme</TableHead>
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
                ) : drivers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <User className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Henüz şoför kaydı bulunmuyor</p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setIsCreateModalOpen(true)}
                        >
                          İlk Şoförü Ekle
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  drivers.map((driver) => (
                    <TableRow key={driver.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">{getDriverFullName(driver)}</div>
                            <div className="text-sm text-muted-foreground">
                              Kayıt: {format(new Date(driver.createdAt), 'dd.MM.yyyy', { locale: tr })}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-muted-foreground" />
                          <span className="font-mono">{driver.licenseNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{driver.company.name}</div>
                          <div className="text-sm text-muted-foreground">{driver.company.code}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {driver.phone && (
                            <div className="flex items-center text-sm">
                              <Phone className="h-3 w-3 mr-2 text-muted-foreground" />
                              {driver.phone}
                            </div>
                          )}
                          {driver.email && (
                            <div className="flex items-center text-sm">
                              <Mail className="h-3 w-3 mr-2 text-muted-foreground" />
                              {driver.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">{driver.shipments?.length || 0}</span>
                          {driver.shipments?.some(s => s.status === 'IN_TRANSIT') && (
                            <Badge variant="outline" className="ml-1">
                              Aktif
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {driver.rating ? (
                          <div className="flex items-center gap-1">
                            {renderStars(driver.rating)}
                            <span className="text-sm ml-1">{driver.rating}/10</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[driver.isActive ? 'active' : 'inactive']}>
                          {driver.isActive ? (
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
                              setSelectedDriver(driver);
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
                            onClick={() => handleDeleteDriver(driver.id, getDriverFullName(driver))}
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

      {/* View Driver Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Şoför Detayları: {selectedDriver && getDriverFullName(selectedDriver)}</DialogTitle>
            <DialogDescription>
              Şoför bilgilerini ve performansını görüntüleyin
            </DialogDescription>
          </DialogHeader>
          {selectedDriver && (
            <div className="grid gap-6 py-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Kişisel Bilgiler</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Ad Soyad:</strong> {getDriverFullName(selectedDriver)}</div>
                    <div><strong>Ehliyet No:</strong> {selectedDriver.licenseNumber}</div>
                    <div><strong>Telefon:</strong> {selectedDriver.phone || '-'}</div>
                    <div><strong>E-posta:</strong> {selectedDriver.email || '-'}</div>
                    <div>
                      <strong>Durum:</strong> {
                        <Badge className={statusColors[selectedDriver.isActive ? 'active' : 'inactive']}>
                          {selectedDriver.isActive ? 'Aktif' : 'Pasif'}
                        </Badge>
                      }
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Şirket Bilgileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Şirket:</strong> {selectedDriver.company.name}</div>
                    <div><strong>Şirket Kodu:</strong> {selectedDriver.company.code}</div>
                    <div>
                      <strong>Değerlendirme:</strong> {
                        selectedDriver.rating ? (
                          <div className="flex items-center gap-1 mt-1">
                            {renderStars(selectedDriver.rating)}
                            <span className="ml-1">{selectedDriver.rating}/10</span>
                          </div>
                        ) : '-'
                      }
                    </div>
                    <div>
                      <strong>Kayıt Tarihi:</strong> {
                        format(new Date(selectedDriver.createdAt), 'dd.MM.yyyy HH:mm', { locale: tr })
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
                    <div className="text-2xl font-bold">{selectedDriver.shipments?.length || 0}</div>
                    <div className="space-y-1 mt-2">
                      {selectedDriver.shipments?.slice(0, 3).map(shipment => (
                        <div key={shipment.id} className="text-sm">
                          {shipment.code} - {shipment.status}
                        </div>
                      ))}
                      {selectedDriver.shipments && selectedDriver.shipments.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedDriver.shipments.length - 3} daha...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Takip Kayıtları
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedDriver.trackings?.length || 0}</div>
                    <div className="space-y-1 mt-2">
                      {selectedDriver.trackings?.slice(0, 3).map((tracking, index) => (
                        <div key={tracking.id || index} className="text-sm">
                          {tracking.status} - {format(new Date(tracking.timestamp), 'dd.MM HH:mm', { locale: tr })}
                        </div>
                      ))}
                      {selectedDriver.trackings && selectedDriver.trackings.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedDriver.trackings.length - 3} daha...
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
                        <span className="text-sm">Değerlendirme:</span>
                        <span className="text-sm font-medium">{selectedDriver.rating || 0}/10</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Aktif Sevkiyat:</span>
                        <span className="text-sm font-medium">
                          {selectedDriver.shipments?.filter(s => s.status === 'IN_TRANSIT').length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Son Güncelleme:</span>
                        <span className="text-sm font-medium">
                          {format(new Date(selectedDriver.updatedAt), 'dd.MM.yyyy', { locale: tr })}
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