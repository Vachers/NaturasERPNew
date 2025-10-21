'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  MapPin, 
  Navigation, 
  Clock, 
  Package, 
  Truck, 
  Search, 
  Eye, 
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Route,
  Gauge,
  Calendar,
  Building2,
  User,
  Play,
  Pause,
  Activity,
  BarChart3,
  TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Types
interface ShipmentTrackingData {
  id: string;
  shipment: {
    id: string;
    code: string;
    status: 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
    type: 'INCOMING' | 'OUTGOING';
    estimatedDelivery?: string;
    actualDelivery?: string;
    customer: {
      name: string;
      code: string;
    };
    fromAddress: {
      fullAddress: string;
      latitude?: number;
      longitude?: number;
    };
    toAddress: {
      fullAddress: string;
      latitude?: number;
      longitude?: number;
    };
  };
  vehicle?: {
    plateNumber: string;
    type: string;
    driver?: {
      firstName: string;
      lastName: string;
    };
  };
  company: {
    name: string;
    code: string;
  };
  trackings: Array<{
    id: string;
    status: string;
    location?: string;
    latitude?: number;
    longitude?: number;
    notes?: string;
    timestamp: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface TrackingStatistics {
  total: number;
  inTransit: number;
  delivered: number;
  delayed: number;
  averageDeliveryTime: number;
  byStatus: Array<{
    status: string;
    count: number;
  }>;
}

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  IN_TRANSIT: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800'
};

const statusLabels = {
  PENDING: 'Beklemede',
  IN_TRANSIT: 'Yolda',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi'
};

const typeLabels = {
  INCOMING: 'Gelen',
  OUTGOING: 'Giden'
};

export default function ShipmentTrackingPage() {
  const [trackingData, setTrackingData] = useState<ShipmentTrackingData[]>([]);
  const [statistics, setStatistics] = useState<TrackingStatistics>({
    total: 0,
    inTransit: 0,
    delivered: 0,
    delayed: 0,
    averageDeliveryTime: 0,
    byStatus: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedTracking, setSelectedTracking] = useState<ShipmentTrackingData | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 0,
    totalCount: 0
  });

  // Fetch tracking data
  const fetchTrackingData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(filterStatus !== 'all' && { status: filterStatus }),
        ...(filterType !== 'all' && { type: filterType })
      });

      const response = await fetch(`/api/shipments/tracking?${params}`);
      if (!response.ok) throw new Error('Failed to fetch tracking data');
      
      const data = await response.json();
      setTrackingData(data.data || []);
      setStatistics(data.statistics || statistics);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error('Error fetching tracking data:', error);
      toast.error('Takip verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Auto refresh for real-time updates
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (realTimeUpdates) {
      interval = setInterval(() => {
        fetchTrackingData();
      }, 30000); // 30 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [realTimeUpdates]);

  useEffect(() => {
    fetchTrackingData();
  }, [pagination.page, searchTerm, filterStatus, filterType]);

  const getDriverFullName = (driver?: { firstName: string; lastName: string }) => {
    return driver ? `${driver.firstName} ${driver.lastName}` : 'Belirtilmemiş';
  };

  const getLatestTracking = (trackings: ShipmentTrackingData['trackings']) => {
    return trackings.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  };

  const isDelayed = (estimatedDelivery?: string) => {
    if (!estimatedDelivery) return false;
    return new Date(estimatedDelivery) < new Date();
  };

  const calculateDeliveryTime = (createdAt: string, actualDelivery?: string) => {
    if (!actualDelivery) return 0;
    const start = new Date(createdAt);
    const end = new Date(actualDelivery);
    return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60)); // hours
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">GPS Sevkiyat Takip</h2>
          <p className="text-muted-foreground">
            Sevkiyatları gerçek zamanlı olarak takip edin ve izleyin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={realTimeUpdates ? "default" : "outline"}
            size="sm"
            onClick={() => setRealTimeUpdates(!realTimeUpdates)}
            className="gap-2"
          >
            {realTimeUpdates ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {realTimeUpdates ? 'Canlı Takip Durdur' : 'Canlı Takip Başlat'}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchTrackingData} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Yenile
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Sevkiyat</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              Aktif takipte
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yolda</CardTitle>
            <Truck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{statistics.inTransit}</div>
            <p className="text-xs text-muted-foreground">Şu anda taşınmakta</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teslim Edildi</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.delivered}</div>
            <p className="text-xs text-muted-foreground">Başarıyla tamamlandı</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gecikmiş</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{statistics.delayed}</div>
            <p className="text-xs text-muted-foreground">Dikkat gerektirir</p>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Status */}
      {realTimeUpdates && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="flex items-center gap-2 pt-6">
            <Activity className="h-4 w-4 text-green-600 animate-pulse" />
            <span className="text-sm font-medium text-green-800">
              Canlı takip aktif - Veriler 30 saniyede bir güncelleniyor
            </span>
          </CardContent>
        </Card>
      )}

      {/* Tracking Data List */}
      <Card>
        <CardHeader>
          <CardTitle>Sevkiyat Takip Listesi</CardTitle>
          <CardDescription>
            GPS konumları ile gerçek zamanlı sevkiyat durumunu görüntüleyin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Sevkiyat kodu, müşteri veya konum ara..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                {Object.entries(statusLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                {Object.entries(typeLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tracking Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sevkiyat</TableHead>
                  <TableHead>Müşteri</TableHead>
                  <TableHead>Güzergah</TableHead>
                  <TableHead>Araç & Şoför</TableHead>
                  <TableHead>Son Konum</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Teslimat</TableHead>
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
                ) : trackingData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Takip verisi bulunmuyor</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  trackingData.map((tracking) => {
                    const latestLocation = getLatestTracking(tracking.trackings);
                    const isShipmentDelayed = tracking.shipment.status === 'IN_TRANSIT' && 
                      isDelayed(tracking.shipment.estimatedDelivery);

                    return (
                      <TableRow key={tracking.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <Package className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium">{tracking.shipment.code}</div>
                              <div className="text-sm text-muted-foreground">
                                {typeLabels[tracking.shipment.type]}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{tracking.shipment.customer.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {tracking.shipment.customer.code}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Navigation className="h-3 w-3 mr-1 text-green-600" />
                              <span className="truncate max-w-[150px]">
                                {tracking.shipment.fromAddress.fullAddress}
                              </span>
                            </div>
                            <div className="flex items-center text-sm">
                              <MapPin className="h-3 w-3 mr-1 text-red-600" />
                              <span className="truncate max-w-[150px]">
                                {tracking.shipment.toAddress.fullAddress}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {tracking.vehicle?.plateNumber || 'Atanmamış'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {tracking.vehicle?.driver ? 
                                getDriverFullName(tracking.vehicle.driver) : 
                                'Şoför belirtilmemiş'
                              }
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {tracking.company.name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {latestLocation ? (
                            <div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-blue-600" />
                                <span className="text-sm font-medium">{latestLocation.status}</span>
                              </div>
                              {latestLocation.location && (
                                <div className="text-xs text-muted-foreground truncate max-w-[120px]">
                                  {latestLocation.location}
                                </div>
                              )}
                              <div className="text-xs text-muted-foreground">
                                {format(new Date(latestLocation.timestamp), 'dd.MM HH:mm', { locale: tr })}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">Konum bilgisi yok</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Badge className={statusColors[tracking.shipment.status]}>
                              {statusLabels[tracking.shipment.status]}
                            </Badge>
                            {isShipmentDelayed && (
                              <Badge variant="destructive" className="text-xs">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Gecikme
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {tracking.shipment.estimatedDelivery && (
                              <div className="text-sm">
                                <Clock className="h-3 w-3 inline mr-1" />
                                Tahmini: {format(new Date(tracking.shipment.estimatedDelivery), 'dd.MM.yyyy', { locale: tr })}
                              </div>
                            )}
                            {tracking.shipment.actualDelivery && (
                              <div className="text-sm text-green-600">
                                <CheckCircle className="h-3 w-3 inline mr-1" />
                                Gerçek: {format(new Date(tracking.shipment.actualDelivery), 'dd.MM.yyyy', { locale: tr })}
                              </div>
                            )}
                            {tracking.shipment.status === 'DELIVERED' && tracking.shipment.actualDelivery && (
                              <div className="text-xs text-muted-foreground">
                                {calculateDeliveryTime(tracking.createdAt, tracking.shipment.actualDelivery)} saat
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedTracking(tracking);
                                setIsViewModalOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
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

      {/* View Tracking Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>GPS Takip Detayları: {selectedTracking?.shipment.code}</DialogTitle>
            <DialogDescription>
              Sevkiyat rotası ve anlık konum bilgilerini görüntüleyin
            </DialogDescription>
          </DialogHeader>
          {selectedTracking && (
            <div className="grid gap-6 py-4">
              {/* Shipment Info */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Sevkiyat Bilgileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Kod:</strong> {selectedTracking.shipment.code}</div>
                    <div>
                      <strong>Durum:</strong> 
                      <Badge className={`ml-2 ${statusColors[selectedTracking.shipment.status]}`}>
                        {statusLabels[selectedTracking.shipment.status]}
                      </Badge>
                    </div>
                    <div><strong>Tip:</strong> {typeLabels[selectedTracking.shipment.type]}</div>
                    <div><strong>Müşteri:</strong> {selectedTracking.shipment.customer.name}</div>
                    {selectedTracking.shipment.estimatedDelivery && (
                      <div><strong>Tahmini Teslimat:</strong> {
                        format(new Date(selectedTracking.shipment.estimatedDelivery), 'dd.MM.yyyy HH:mm', { locale: tr })
                      }</div>
                    )}
                    {selectedTracking.shipment.actualDelivery && (
                      <div><strong>Gerçek Teslimat:</strong> {
                        format(new Date(selectedTracking.shipment.actualDelivery), 'dd.MM.yyyy HH:mm', { locale: tr })
                      }</div>
                    )}
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Araç & Lojistik</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div><strong>Plaka:</strong> {selectedTracking.vehicle?.plateNumber || 'Atanmamış'}</div>
                    <div><strong>Araç Tipi:</strong> {selectedTracking.vehicle?.type || '-'}</div>
                    <div>
                      <strong>Şoför:</strong> {
                        selectedTracking.vehicle?.driver ? 
                        getDriverFullName(selectedTracking.vehicle.driver) : 
                        'Atanmamış'
                      }
                    </div>
                    <div><strong>Lojistik Şirket:</strong> {selectedTracking.company.name}</div>
                    <div><strong>Şirket Kodu:</strong> {selectedTracking.company.code}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Route Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Route className="h-5 w-5" />
                    Güzergah Bilgileri
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Navigation className="h-4 w-4 text-green-600" />
                      <strong>Çıkış Noktası</strong>
                    </div>
                    <p className="text-sm">{selectedTracking.shipment.fromAddress.fullAddress}</p>
                    {selectedTracking.shipment.fromAddress.latitude && selectedTracking.shipment.fromAddress.longitude && (
                      <p className="text-xs text-muted-foreground">
                        GPS: {selectedTracking.shipment.fromAddress.latitude}, {selectedTracking.shipment.fromAddress.longitude}
                      </p>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-red-600" />
                      <strong>Varış Noktası</strong>
                    </div>
                    <p className="text-sm">{selectedTracking.shipment.toAddress.fullAddress}</p>
                    {selectedTracking.shipment.toAddress.latitude && selectedTracking.shipment.toAddress.longitude && (
                      <p className="text-xs text-muted-foreground">
                        GPS: {selectedTracking.shipment.toAddress.latitude}, {selectedTracking.shipment.toAddress.longitude}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Tracking History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Takip Geçmişi ({selectedTracking.trackings.length} kayıt)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedTracking.trackings
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                      .map((track, index) => (
                      <div key={track.id || index} className="flex items-start gap-3 p-3 border rounded-lg">
                        <div className={`h-3 w-3 rounded-full mt-2 ${
                          index === 0 ? 'bg-blue-600' : 'bg-gray-400'
                        }`}></div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{track.status}</span>
                            {index === 0 && (
                              <Badge variant="outline" className="text-xs">Son Konum</Badge>
                            )}
                          </div>
                          {track.location && (
                            <p className="text-sm text-muted-foreground">{track.location}</p>
                          )}
                          {track.latitude && track.longitude && (
                            <p className="text-xs text-muted-foreground">
                              GPS: {track.latitude}, {track.longitude}
                            </p>
                          )}
                          {track.notes && (
                            <p className="text-sm">{track.notes}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(track.timestamp), 'dd.MM.yyyy HH:mm:ss', { locale: tr })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}