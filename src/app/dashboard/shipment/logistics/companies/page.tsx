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
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { 
  Building2, 
  Users, 
  Truck, 
  MapPin, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2,
  Phone,
  Mail,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Star,
  Package,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Types
interface LogisticCompanyStatistics {
  total: number;
  active: number;
  inactive: number;
  totalDrivers: number;
  totalVehicles: number;
  activeShipments: number;
}

interface LogisticCompany {
  id: string;
  code: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxNumber?: string;
  contractStart?: string;
  contractEnd?: string;
  isActive: boolean;
  rating?: number;
  drivers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }>;
  vehicles: Array<{
    id: string;
    plate: string;
    brand?: string;
    model?: string;
    vehicleType: string;
  }>;
  shipments: Array<{
    id: string;
    code: string;
    status: string;
  }>;
  _count: {
    drivers: number;
    vehicles: number;
    shipments: number;
  };
  createdAt: string;
  updatedAt: string;
}

const statusColors = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800'
};

export default function LogisticCompaniesPage() {
  const [companies, setCompanies] = useState<LogisticCompany[]>([]);
  const [statistics, setStatistics] = useState<LogisticCompanyStatistics>({
    total: 0,
    active: 0,
    inactive: 0,
    totalDrivers: 0,
    totalVehicles: 0,
    activeShipments: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<LogisticCompany | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [newCompany, setNewCompany] = useState({
    code: '',
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    taxNumber: '',
    contractStart: '',
    contractEnd: '',
    rating: 5
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 0,
    totalCount: 0
  });

  // Fetch companies
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(filterStatus !== 'all' && { isActive: filterStatus === 'active' ? 'true' : 'false' })
      });

      const response = await fetch(`/api/logistics/companies?${params}`);
      if (!response.ok) throw new Error('Failed to fetch companies');
      
      const data = await response.json();
      setCompanies(data.data || []);
      setStatistics(data.statistics || statistics);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast.error('Lojistik şirket verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Create company
  const handleCreateCompany = async () => {
    try {
      if (!newCompany.code || !newCompany.name) {
        toast.error('Şirket kodu ve adı zorunludur');
        return;
      }

      const response = await fetch('/api/logistics/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newCompany,
          contractStart: newCompany.contractStart || null,
          contractEnd: newCompany.contractEnd || null,
          rating: Number(newCompany.rating)
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create company');
      }

      toast.success('Lojistik şirket başarıyla oluşturuldu');
      setIsCreateModalOpen(false);
      setNewCompany({
        code: '',
        name: '',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        taxNumber: '',
        contractStart: '',
        contractEnd: '',
        rating: 5
      });
      fetchCompanies();
    } catch (error: any) {
      console.error('Error creating company:', error);
      toast.error(error.message || 'Şirket oluşturulurken hata oluştu');
    }
  };

  // Delete company
  const handleDeleteCompany = async (id: string, name: string) => {
    if (!confirm(`"${name}" şirketini silmek istediğinizden emin misiniz?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/logistics/companies?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete company');
      }

      toast.success('Lojistik şirket başarıyla silindi');
      fetchCompanies();
    } catch (error: any) {
      console.error('Error deleting company:', error);
      toast.error(error.message || 'Şirket silinirken hata oluştu');
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [pagination.page, searchTerm, filterStatus]);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const getContractStatus = (contractEnd?: string) => {
    if (!contractEnd) return { label: 'Belirtilmemiş', color: 'bg-gray-100 text-gray-800' };
    
    const endDate = new Date(contractEnd);
    const now = new Date();
    const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) {
      return { label: 'Süresi Dolmuş', color: 'bg-red-100 text-red-800' };
    } else if (daysLeft < 30) {
      return { label: `${daysLeft} gün kaldı`, color: 'bg-yellow-100 text-yellow-800' };
    } else {
      return { label: 'Aktif', color: 'bg-green-100 text-green-800' };
    }
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lojistik Şirketler</h2>
          <p className="text-muted-foreground">
            Dış lojistik şirketlerini yönetin ve takip edin
          </p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Yeni Şirket
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Lojistik Şirket Ekle</DialogTitle>
              <DialogDescription>
                Yeni bir dış lojistik şirket kaydı oluşturun
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="code">Şirket Kodu*</Label>
                  <Input
                    id="code"
                    value={newCompany.code}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, code: e.target.value }))}
                    placeholder="LOJ-001"
                  />
                </div>
                <div>
                  <Label htmlFor="name">Şirket Adı*</Label>
                  <Input
                    id="name"
                    value={newCompany.name}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="ABC Lojistik Ltd. Şti."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contactPerson">İletişim Kişisi</Label>
                  <Input
                    id="contactPerson"
                    value={newCompany.contactPerson}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, contactPerson: e.target.value }))}
                    placeholder="Ahmet Yılmaz"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    value={newCompany.phone}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+90 532 123 45 67"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newCompany.email}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="info@abclojistik.com"
                  />
                </div>
                <div>
                  <Label htmlFor="taxNumber">Vergi Numarası</Label>
                  <Input
                    id="taxNumber"
                    value={newCompany.taxNumber}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, taxNumber: e.target.value }))}
                    placeholder="1234567890"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Adres</Label>
                <Textarea
                  id="address"
                  value={newCompany.address}
                  onChange={(e) => setNewCompany(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Tam adres bilgisi"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="contractStart">Sözleşme Başlangıç</Label>
                  <Input
                    id="contractStart"
                    type="date"
                    value={newCompany.contractStart}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, contractStart: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="contractEnd">Sözleşme Bitiş</Label>
                  <Input
                    id="contractEnd"
                    type="date"
                    value={newCompany.contractEnd}
                    onChange={(e) => setNewCompany(prev => ({ ...prev, contractEnd: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="rating">Değerlendirme (1-10)</Label>
                  <Select value={newCompany.rating.toString()} onValueChange={(value) => setNewCompany(prev => ({ ...prev, rating: parseInt(value) }))}>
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
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                İptal
              </Button>
              <Button onClick={handleCreateCompany}>
                Şirket Oluştur
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Şirket</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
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
            <CardTitle className="text-sm font-medium">Toplam Şoför</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{statistics.totalDrivers}</div>
            <p className="text-xs text-muted-foreground">Tüm şirketler</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Araç</CardTitle>
            <Truck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.totalVehicles}</div>
            <p className="text-xs text-muted-foreground">Aktif filo</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Sevkiyat</CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{statistics.activeShipments}</div>
            <p className="text-xs text-muted-foreground">Devam eden</p>
          </CardContent>
        </Card>
      </div>

      {/* Companies List */}
      <Card>
        <CardHeader>
          <CardTitle>Lojistik Şirket Listesi</CardTitle>
          <CardDescription>
            Kayıtlı dış lojistik şirketlerini görüntüleyin ve yönetin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Şirket adı, kodu veya iletişim bilgisi ara..."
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
          </div>

          {/* Companies Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Şirket</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Sözleşme Durumu</TableHead>
                  <TableHead>Filo Bilgileri</TableHead>
                  <TableHead>Değerlendirme</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        <span className="ml-2">Yükleniyor...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : companies.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Henüz lojistik şirket kaydı bulunmuyor</p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setIsCreateModalOpen(true)}
                        >
                          İlk Şirketi Ekle
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  companies.map((company) => {
                    const contractStatus = getContractStatus(company.contractEnd);
                    
                    return (
                      <TableRow key={company.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{company.name}</div>
                            <div className="text-sm text-muted-foreground">{company.code}</div>
                            {company.contactPerson && (
                              <div className="text-sm text-muted-foreground">{company.contactPerson}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {company.phone && (
                              <div className="flex items-center text-sm">
                                <Phone className="h-3 w-3 mr-2 text-muted-foreground" />
                                {company.phone}
                              </div>
                            )}
                            {company.email && (
                              <div className="flex items-center text-sm">
                                <Mail className="h-3 w-3 mr-2 text-muted-foreground" />
                                {company.email}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={contractStatus.color}>
                            {contractStatus.label}
                          </Badge>
                          {company.contractEnd && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Bitiş: {format(new Date(company.contractEnd), 'dd.MM.yyyy', { locale: tr })}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Users className="h-3 w-3 mr-2 text-blue-600" />
                              {company._count.drivers} şoför
                            </div>
                            <div className="flex items-center text-sm">
                              <Truck className="h-3 w-3 mr-2 text-green-600" />
                              {company._count.vehicles} araç
                            </div>
                            <div className="flex items-center text-sm">
                              <Package className="h-3 w-3 mr-2 text-orange-600" />
                              {company._count.shipments} sevkiyat
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {company.rating ? (
                            <div className="flex items-center gap-1">
                              {renderStars(company.rating)}
                              <span className="text-sm ml-1">{company.rating}/10</span>
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[company.isActive ? 'active' : 'inactive']}>
                            {company.isActive ? (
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
                                setSelectedCompany(company);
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
                              onClick={() => handleDeleteCompany(company.id, company.name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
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

      {/* View Company Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Şirket Detayları: {selectedCompany?.name}</DialogTitle>
            <DialogDescription>
              Lojistik şirket bilgilerini görüntüleyin
            </DialogDescription>
          </DialogHeader>
          {selectedCompany && (
            <div className="grid gap-6 py-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Temel Bilgiler</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Kod:</strong> {selectedCompany.code}</div>
                    <div><strong>Şirket Adı:</strong> {selectedCompany.name}</div>
                    <div><strong>İletişim Kişisi:</strong> {selectedCompany.contactPerson || '-'}</div>
                    <div><strong>Telefon:</strong> {selectedCompany.phone || '-'}</div>
                    <div><strong>E-posta:</strong> {selectedCompany.email || '-'}</div>
                    <div><strong>Vergi No:</strong> {selectedCompany.taxNumber || '-'}</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Sözleşme Bilgileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <strong>Başlangıç:</strong> {
                        selectedCompany.contractStart 
                          ? format(new Date(selectedCompany.contractStart), 'dd.MM.yyyy', { locale: tr })
                          : '-'
                      }
                    </div>
                    <div>
                      <strong>Bitiş:</strong> {
                        selectedCompany.contractEnd 
                          ? format(new Date(selectedCompany.contractEnd), 'dd.MM.yyyy', { locale: tr })
                          : '-'
                      }
                    </div>
                    <div>
                      <strong>Durum:</strong> {
                        selectedCompany.contractEnd ? (
                          <Badge className={getContractStatus(selectedCompany.contractEnd).color}>
                            {getContractStatus(selectedCompany.contractEnd).label}
                          </Badge>
                        ) : 'Belirtilmemiş'
                      }
                    </div>
                    <div>
                      <strong>Değerlendirme:</strong> {
                        selectedCompany.rating ? (
                          <div className="flex items-center gap-1">
                            {renderStars(selectedCompany.rating)}
                            <span className="ml-1">{selectedCompany.rating}/10</span>
                          </div>
                        ) : '-'
                      }
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Address */}
              {selectedCompany.address && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Adres</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />
                      <p>{selectedCompany.address}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Fleet Summary */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Şoförler
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedCompany._count.drivers}</div>
                    <div className="space-y-1 mt-2">
                      {selectedCompany.drivers.slice(0, 3).map(driver => (
                        <div key={driver.id} className="text-sm">
                          {driver.firstName} {driver.lastName}
                        </div>
                      ))}
                      {selectedCompany.drivers.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedCompany.drivers.length - 3} daha...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Araçlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedCompany._count.vehicles}</div>
                    <div className="space-y-1 mt-2">
                      {selectedCompany.vehicles.slice(0, 3).map(vehicle => (
                        <div key={vehicle.id} className="text-sm">
                          {vehicle.plate} - {vehicle.brand} {vehicle.model}
                        </div>
                      ))}
                      {selectedCompany.vehicles.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedCompany.vehicles.length - 3} daha...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Sevkiyatlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedCompany._count.shipments}</div>
                    <div className="space-y-1 mt-2">
                      {selectedCompany.shipments.slice(0, 3).map(shipment => (
                        <div key={shipment.id} className="text-sm">
                          {shipment.code} - {shipment.status}
                        </div>
                      ))}
                      {selectedCompany.shipments.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{selectedCompany.shipments.length - 3} daha...
                        </div>
                      )}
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