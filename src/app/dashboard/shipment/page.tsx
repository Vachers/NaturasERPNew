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
  Truck, 
  Package, 
  Clock, 
  MapPin, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2,
  Building2,
  User,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Types
interface ShipmentStatistics {
  total: number;
  totalCost: number;
  totalWeight: number;
  totalVolume: number;
  todayCount: number;
  planned: number;
  inTransit: number;
  delivered: number;
  cancelled: number;
  outgoing: number;
  incoming: number;
}

interface Shipment {
  id: string;
  code: string;
  type: 'GIDEN' | 'GELEN';
  status: 'PLANNED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
  origin: string;
  destination: string;
  departureDate: string;
  arrivalDate?: string;
  weight?: number;
  volume?: number;
  cost?: number;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT' | 'CRITICAL';
  urgencyLevel: 'STANDARD' | 'EXPRESS' | 'SAME_DAY' | 'IMMEDIATE';
  cariler: {
    name: string;
    code: string;
  };
  logisticCompany?: {
    name: string;
    code: string;
  };
  notes?: string;
  createdAt: string;
}

const statusColors = {
  PLANNED: 'bg-blue-100 text-blue-800',
  IN_TRANSIT: 'bg-yellow-100 text-yellow-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800'
};

const statusLabels = {
  PLANNED: 'Planlandı',
  IN_TRANSIT: 'Yolda',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi'
};

const priorityColors = {
  LOW: 'bg-gray-100 text-gray-800',
  NORMAL: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  URGENT: 'bg-red-100 text-red-800',
  CRITICAL: 'bg-red-200 text-red-900'
};

const priorityLabels = {
  LOW: 'Düşük',
  NORMAL: 'Normal',
  HIGH: 'Yüksek',
  URGENT: 'Acil',
  CRITICAL: 'Kritik'
};

export default function ShipmentPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [statistics, setStatistics] = useState<ShipmentStatistics>({
    total: 0,
    totalCost: 0,
    totalWeight: 0,
    totalVolume: 0,
    todayCount: 0,
    planned: 0,
    inTransit: 0,
    delivered: 0,
    cancelled: 0,
    outgoing: 0,
    incoming: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 0,
    totalCount: 0
  });

  // Fetch shipments
  const fetchShipments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(filterStatus !== 'all' && { status: filterStatus }),
        ...(filterType !== 'all' && { type: filterType })
      });

      const response = await fetch(`/api/shipments?${params}`);
      if (!response.ok) throw new Error('Failed to fetch shipments');
      
      const data = await response.json();
      setShipments(data.data || []);
      setStatistics(data.statistics || statistics);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error('Error fetching shipments:', error);
      toast.error('Sevkiyat verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, [pagination.page, searchTerm, filterStatus, filterType]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PLANNED': return <Clock className="h-4 w-4" />;
      case 'IN_TRANSIT': return <Truck className="h-4 w-4" />;
      case 'DELIVERED': return <CheckCircle className="h-4 w-4" />;
      case 'CANCELLED': return <XCircle className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const formatWeight = (weight: number) => {
    return `${weight.toLocaleString('tr-TR')} kg`;
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sevkiyat Yönetimi</h2>
          <p className="text-muted-foreground">
            Sevkiyat işlemlerini takip edin ve yönetin
          </p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Yeni Sevkiyat
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Sevkiyat Oluştur</DialogTitle>
              <DialogDescription>
                Yeni bir sevkiyat kaydı oluşturun
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="code">Sevkiyat Kodu*</Label>
                  <Input id="code" placeholder="SVK-001" />
                </div>
                <div>
                  <Label htmlFor="type">Sevkiyat Tipi*</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Seçiniz" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GIDEN">Giden Sevkiyat</SelectItem>
                      <SelectItem value="GELEN">Gelen Sevkiyat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="origin">Çıkış Yeri*</Label>
                  <Input id="origin" placeholder="İstanbul Depo" />
                </div>
                <div>
                  <Label htmlFor="destination">Varış Yeri*</Label>
                  <Input id="destination" placeholder="Ankara Müşteri" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="departureDate">Çıkış Tarihi*</Label>
                  <Input id="departureDate" type="datetime-local" />
                </div>
                <div>
                  <Label htmlFor="arrivalDate">Varış Tarihi</Label>
                  <Input id="arrivalDate" type="datetime-local" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="weight">Ağırlık (kg)</Label>
                  <Input id="weight" type="number" placeholder="1000" />
                </div>
                <div>
                  <Label htmlFor="volume">Hacim (m³)</Label>
                  <Input id="volume" type="number" step="0.1" placeholder="2.5" />
                </div>
                <div>
                  <Label htmlFor="cost">Maliyet (₺)</Label>
                  <Input id="cost" type="number" step="0.01" placeholder="1500.00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="priority">Öncelik</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Normal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Düşük</SelectItem>
                      <SelectItem value="NORMAL">Normal</SelectItem>
                      <SelectItem value="HIGH">Yüksek</SelectItem>
                      <SelectItem value="URGENT">Acil</SelectItem>
                      <SelectItem value="CRITICAL">Kritik</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="urgencyLevel">Aciliyet</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Standart" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STANDARD">Standart</SelectItem>
                      <SelectItem value="EXPRESS">Ekspres</SelectItem>
                      <SelectItem value="SAME_DAY">Aynı Gün</SelectItem>
                      <SelectItem value="IMMEDIATE">Acil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notlar</Label>
                <Textarea id="notes" placeholder="Özel talimatlar veya notlar" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                İptal
              </Button>
              <Button>
                Sevkiyat Oluştur
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Sevkiyat</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              Bugün: {statistics.todayCount}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yolda</CardTitle>
            <MapPin className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{statistics.inTransit}</div>
            <p className="text-xs text-muted-foreground">Aktif sevkiyat</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Beklemede</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{statistics.planned}</div>
            <p className="text-xs text-muted-foreground">Planlama aşamasında</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tamamlanan</CardTitle>
            <Package className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.delivered}</div>
            <p className="text-xs text-muted-foreground">
              Toplam Maliyet: {formatCurrency(statistics.totalCost)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Sevkiyat Listesi</CardTitle>
          <CardDescription>
            Tüm sevkiyat işlemlerini görüntüleyin ve yönetin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Sevkiyat kodu, müşteri veya lokasyon ara..."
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
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                <SelectItem value="CANCELLED">İptal Edildi</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                <SelectItem value="GIDEN">Giden</SelectItem>
                <SelectItem value="GELEN">Gelen</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Shipments Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sevkiyat Kodu</TableHead>
                  <TableHead>Müşteri</TableHead>
                  <TableHead>Rota</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Öncelik</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Maliyet</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        <span className="ml-2">Yükleniyor...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : shipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <Package className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Henüz sevkiyat kaydı bulunmuyor</p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setIsCreateModalOpen(true)}
                        >
                          İlk Sevkiyatı Oluştur
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  shipments.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-medium">{shipment.code}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{shipment.cariler.name}</div>
                          <div className="text-sm text-muted-foreground">{shipment.cariler.code}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{shipment.origin}</div>
                          <div className="text-muted-foreground">→ {shipment.destination}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={shipment.type === 'GIDEN' ? 'default' : 'secondary'}>
                          {shipment.type === 'GIDEN' ? 'Giden' : 'Gelen'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[shipment.status]}>
                          {getStatusIcon(shipment.status)}
                          <span className="ml-1">{statusLabels[shipment.status]}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={priorityColors[shipment.priority]}>
                          {priorityLabels[shipment.priority]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(shipment.departureDate), 'dd.MM.yyyy HH:mm', { locale: tr })}
                      </TableCell>
                      <TableCell>
                        {shipment.cost ? formatCurrency(shipment.cost) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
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
    </div>
  );
}
