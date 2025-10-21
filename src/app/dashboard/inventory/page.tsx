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
  Package, 
  Warehouse, 
  TrendingDown, 
  TrendingUp, 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  AlertTriangle,
  CheckCircle,
  Package2,
  BarChart3,
  Clock,
  Users,
  Truck,
  ArrowUpDown,
  Lock,
  Calendar,
  MapPin,
  Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

// Types
interface StockItem {
  id: string;
  productCode: string;
  productName: string;
  description?: string;
  category?: string;
  unit: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  reorderLevel: number;
  maxStockLevel?: number;
  location?: string;
  lastMovementDate?: string;
  totalValue: number;
  unitPrice: number;
  createdAt: string;
  updatedAt: string;
}

interface StockMovement {
  id: string;
  productCode: string;
  productName: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT' | 'RESERVED' | 'RELEASED';
  quantity: number;
  unit: string;
  reason?: string;
  notes?: string;
  shipmentCode?: string;
  performedBy?: string;
  timestamp: string;
  balanceAfter: number;
}

interface StockReservation {
  id: string;
  productCode: string;
  productName: string;
  quantity: number;
  unit: string;
  reservationType: 'SHIPMENT' | 'MANUAL' | 'ORDER';
  status: 'ACTIVE' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED';
  shipment?: {
    code: string;
    customerName: string;
    type: string;
  };
  reservedAt: string;
  expiresAt?: string;
  fulfilledAt?: string;
}

interface InventoryStatistics {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  reservedItems: number;
  recentMovements: number;
  topMovedItems: Array<{
    productCode: string;
    productName: string;
    totalMovement: number;
  }>;
}

const movementTypeColors = {
  IN: 'bg-green-100 text-green-800',
  OUT: 'bg-red-100 text-red-800',
  ADJUSTMENT: 'bg-yellow-100 text-yellow-800',
  RESERVED: 'bg-blue-100 text-blue-800',
  RELEASED: 'bg-purple-100 text-purple-800'
};

const movementTypeLabels = {
  IN: 'Giriş',
  OUT: 'Çıkış',
  ADJUSTMENT: 'Düzeltme',
  RESERVED: 'Rezerve',
  RELEASED: 'Serbest Bırakma'
};

const reservationStatusColors = {
  ACTIVE: 'bg-blue-100 text-blue-800',
  FULFILLED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800'
};

const reservationStatusLabels = {
  ACTIVE: 'Aktif',
  FULFILLED: 'Karşılandı',
  CANCELLED: 'İptal Edildi',
  EXPIRED: 'Süresi Doldu'
};

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState<'stock' | 'movements' | 'reservations'>('stock');
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [reservations, setReservations] = useState<StockReservation[]>([]);
  const [statistics, setStatistics] = useState<InventoryStatistics>({
    totalItems: 0,
    totalValue: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    reservedItems: 0,
    recentMovements: 0,
    topMovedItems: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isCreateStockModalOpen, setIsCreateStockModalOpen] = useState(false);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [newStockItem, setNewStockItem] = useState({
    productCode: '',
    productName: '',
    description: '',
    category: '',
    unit: 'KG',
    currentStock: 0,
    reorderLevel: 0,
    maxStockLevel: 0,
    location: '',
    unitPrice: 0
  });
  const [newMovement, setNewMovement] = useState({
    productCode: '',
    type: 'IN' as 'IN' | 'OUT' | 'ADJUSTMENT',
    quantity: 0,
    reason: '',
    notes: '',
    performedBy: ''
  });

  // Mock data - Replace with actual API calls
  const fetchInventoryData = async () => {
    try {
      setLoading(true);
      
      // Mock statistics
      setStatistics({
        totalItems: 1249,
        totalValue: 2456789.50,
        lowStockItems: 23,
        outOfStockItems: 5,
        reservedItems: 156,
        recentMovements: 89,
        topMovedItems: [
          { productCode: 'PRD001', productName: 'Çimento 50KG', totalMovement: 250 },
          { productCode: 'PRD002', productName: 'Demir 12mm', totalMovement: 180 },
          { productCode: 'PRD003', productName: 'İnşaat Kumu', totalMovement: 120 }
        ]
      });

      // Mock stock items
      setStockItems([
        {
          id: '1',
          productCode: 'PRD001',
          productName: 'Çimento 50KG Portland',
          description: 'Yüksek kalite çimento',
          category: 'İnşaat Malzemesi',
          unit: 'ADET',
          currentStock: 450,
          reservedStock: 50,
          availableStock: 400,
          reorderLevel: 100,
          maxStockLevel: 1000,
          location: 'Depo A-1',
          lastMovementDate: new Date().toISOString(),
          totalValue: 45000,
          unitPrice: 100,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          productCode: 'PRD002',
          productName: 'Demir 12mm',
          description: 'Nervürlü inşaat demiri',
          category: 'Metal',
          unit: 'TON',
          currentStock: 25.5,
          reservedStock: 5.2,
          availableStock: 20.3,
          reorderLevel: 10,
          maxStockLevel: 50,
          location: 'Depo B-2',
          lastMovementDate: new Date().toISOString(),
          totalValue: 765000,
          unitPrice: 30000,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);

      // Mock movements
      setMovements([
        {
          id: '1',
          productCode: 'PRD001',
          productName: 'Çimento 50KG Portland',
          type: 'IN',
          quantity: 100,
          unit: 'ADET',
          reason: 'Satın alma',
          notes: 'Tedarikçi: ABC Şirket',
          performedBy: 'Ahmet Yılmaz',
          timestamp: new Date().toISOString(),
          balanceAfter: 450
        },
        {
          id: '2',
          productCode: 'PRD002',
          productName: 'Demir 12mm',
          type: 'RESERVED',
          quantity: 5.2,
          unit: 'TON',
          reason: 'Sevkiyat rezervasyonu',
          shipmentCode: 'SHP-2024-001',
          performedBy: 'Sistem',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          balanceAfter: 20.3
        }
      ]);

      // Mock reservations
      setReservations([
        {
          id: '1',
          productCode: 'PRD002',
          productName: 'Demir 12mm',
          quantity: 5.2,
          unit: 'TON',
          reservationType: 'SHIPMENT',
          status: 'ACTIVE',
          shipment: {
            code: 'SHP-2024-001',
            customerName: 'Yapı A.Ş.',
            type: 'OUTGOING'
          },
          reservedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);
      
    } catch (error) {
      console.error('Error fetching inventory data:', error);
      toast.error('Envanter verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const handleCreateStockItem = async () => {
    try {
      if (!newStockItem.productCode || !newStockItem.productName || !newStockItem.unit) {
        toast.error('Ürün kodu, adı ve birim zorunludur');
        return;
      }

      // Mock API call - replace with actual API
      toast.success('Stok kalemi başarıyla oluşturuldu');
      setIsCreateStockModalOpen(false);
      setNewStockItem({
        productCode: '',
        productName: '',
        description: '',
        category: '',
        unit: 'KG',
        currentStock: 0,
        reorderLevel: 0,
        maxStockLevel: 0,
        location: '',
        unitPrice: 0
      });
      fetchInventoryData();
    } catch (error: any) {
      console.error('Error creating stock item:', error);
      toast.error(error.message || 'Stok kalemi oluşturulurken hata oluştu');
    }
  };

  const handleCreateMovement = async () => {
    try {
      if (!newMovement.productCode || !newMovement.quantity || !newMovement.type) {
        toast.error('Ürün kodu, miktar ve hareket tipi zorunludur');
        return;
      }

      // Mock API call - replace with actual API
      toast.success('Stok hareketi başarıyla kaydedildi');
      setIsMovementModalOpen(false);
      setNewMovement({
        productCode: '',
        type: 'IN',
        quantity: 0,
        reason: '',
        notes: '',
        performedBy: ''
      });
      fetchInventoryData();
    } catch (error: any) {
      console.error('Error creating movement:', error);
      toast.error(error.message || 'Stok hareketi kaydedilirken hata oluştu');
    }
  };

  const filteredStockItems = stockItems.filter(item => {
    const matchesSearch = item.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredMovements = movements.filter(movement => 
    movement.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    movement.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredReservations = reservations.filter(reservation => 
    reservation.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reservation.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Stok & Envanter Yönetimi</h2>
          <p className="text-muted-foreground">
            Stok seviyelerini takip edin ve sevkiyat entegrasyonu ile otomatik güncellemeleri yönetin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isCreateStockModalOpen} onOpenChange={setIsCreateStockModalOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Yeni Ürün
              </Button>
            </DialogTrigger>
          </Dialog>
          <Dialog open={isMovementModalOpen} onOpenChange={setIsMovementModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <ArrowUpDown className="h-4 w-4" />
                Stok Hareketi
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Ürün</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalItems.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Değer: ₺{statistics.totalValue.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Düşük Stok</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{statistics.lowStockItems}</div>
            <p className="text-xs text-muted-foreground">
              Kritik seviye altında
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rezerve Edilen</CardTitle>
            <Lock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{statistics.reservedItems}</div>
            <p className="text-xs text-muted-foreground">
              Sevkiyat için ayrıldı
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Son Hareketler</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.recentMovements}</div>
            <p className="text-xs text-muted-foreground">
              Son 7 gün
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Moved Items */}
      {statistics.topMovedItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              En Çok Hareket Eden Ürünler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {statistics.topMovedItems.map((item, index) => (
                <div key={item.productCode} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{item.productName}</div>
                    <div className="text-sm text-muted-foreground">{item.productCode}</div>
                  </div>
                  <div className="font-bold text-blue-600">{item.totalMovement}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        <Button
          variant={activeTab === 'stock' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('stock')}
        >
          <Package className="h-4 w-4 mr-2" />
          Stok Durumu
        </Button>
        <Button
          variant={activeTab === 'movements' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('movements')}
        >
          <ArrowUpDown className="h-4 w-4 mr-2" />
          Hareketler
        </Button>
        <Button
          variant={activeTab === 'reservations' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('reservations')}
        >
          <Lock className="h-4 w-4 mr-2" />
          Rezervasyonlar
        </Button>
      </div>

      {/* Content based on active tab */}
      <Card>
        <CardHeader>
          <CardTitle>
            {activeTab === 'stock' && 'Stok Durumu'}
            {activeTab === 'movements' && 'Stok Hareketleri'}
            {activeTab === 'reservations' && 'Stok Rezervasyonları'}
          </CardTitle>
          <CardDescription>
            {activeTab === 'stock' && 'Ürün stoklarını görüntüleyin ve yönetin'}
            {activeTab === 'movements' && 'Stok giriş, çıkış ve düzeltme hareketleri'}
            {activeTab === 'reservations' && 'Sevkiyat için rezerve edilen stoklar'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={
                    activeTab === 'stock' ? 'Ürün kodu veya adı ara...' :
                    activeTab === 'movements' ? 'Ürün veya hareket ara...' :
                    'Rezervasyon ara...'
                  }
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            {activeTab === 'stock' && (
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Kategoriler</SelectItem>
                  <SelectItem value="İnşaat Malzemesi">İnşaat Malzemesi</SelectItem>
                  <SelectItem value="Metal">Metal</SelectItem>
                  <SelectItem value="Kimyasal">Kimyasal</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  {activeTab === 'stock' && (
                    <>
                      <TableHead>Ürün</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Mevcut Stok</TableHead>
                      <TableHead>Rezerve</TableHead>
                      <TableHead>Kullanılabilir</TableHead>
                      <TableHead>Min. Seviye</TableHead>
                      <TableHead>Değer</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>İşlemler</TableHead>
                    </>
                  )}
                  {activeTab === 'movements' && (
                    <>
                      <TableHead>Ürün</TableHead>
                      <TableHead>Hareket</TableHead>
                      <TableHead>Miktar</TableHead>
                      <TableHead>Sebep</TableHead>
                      <TableHead>Sevkiyat</TableHead>
                      <TableHead>Yapan</TableHead>
                      <TableHead>Tarih</TableHead>
                      <TableHead>Kalan</TableHead>
                    </>
                  )}
                  {activeTab === 'reservations' && (
                    <>
                      <TableHead>Ürün</TableHead>
                      <TableHead>Miktar</TableHead>
                      <TableHead>Rezervasyon</TableHead>
                      <TableHead>Sevkiyat</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>Rezerve Tarihi</TableHead>
                      <TableHead>Bitiş</TableHead>
                      <TableHead>İşlemler</TableHead>
                    </>
                  )}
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
                ) : (
                  <>
                    {/* Stock Items */}
                    {activeTab === 'stock' && filteredStockItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.productName}</div>
                            <div className="text-sm text-muted-foreground">{item.productCode}</div>
                            {item.description && (
                              <div className="text-xs text-muted-foreground">{item.description}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.category || 'Kategorisiz'}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{item.currentStock.toLocaleString()} {item.unit}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-blue-600 font-medium">
                            {item.reservedStock.toLocaleString()} {item.unit}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{item.availableStock.toLocaleString()} {item.unit}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-orange-600">{item.reorderLevel.toLocaleString()} {item.unit}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">₺{item.totalValue.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">
                            ₺{item.unitPrice.toLocaleString()}/{item.unit}
                          </div>
                        </TableCell>
                        <TableCell>
                          {item.availableStock <= item.reorderLevel ? (
                            <Badge className="bg-red-100 text-red-800">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Düşük Stok
                            </Badge>
                          ) : item.availableStock === 0 ? (
                            <Badge className="bg-gray-100 text-gray-800">
                              Stokta Yok
                            </Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Normal
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}

                    {/* Movements */}
                    {activeTab === 'movements' && filteredMovements.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{movement.productName}</div>
                            <div className="text-sm text-muted-foreground">{movement.productCode}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={movementTypeColors[movement.type]}>
                            {movementTypeLabels[movement.type]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className={`font-medium ${
                            movement.type === 'OUT' ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {movement.type === 'OUT' ? '-' : '+'}{movement.quantity.toLocaleString()} {movement.unit}
                          </div>
                        </TableCell>
                        <TableCell>{movement.reason || '-'}</TableCell>
                        <TableCell>
                          {movement.shipmentCode ? (
                            <Badge variant="outline">{movement.shipmentCode}</Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>{movement.performedBy || 'Sistem'}</TableCell>
                        <TableCell>
                          {format(new Date(movement.timestamp), 'dd.MM.yyyy HH:mm', { locale: tr })}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{movement.balanceAfter.toLocaleString()} {movement.unit}</div>
                        </TableCell>
                      </TableRow>
                    ))}

                    {/* Reservations */}
                    {activeTab === 'reservations' && filteredReservations.map((reservation) => (
                      <TableRow key={reservation.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{reservation.productName}</div>
                            <div className="text-sm text-muted-foreground">{reservation.productCode}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-blue-600">
                            {reservation.quantity.toLocaleString()} {reservation.unit}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {reservation.reservationType.toLowerCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {reservation.shipment ? (
                            <div>
                              <div className="font-medium">{reservation.shipment.code}</div>
                              <div className="text-sm text-muted-foreground">
                                {reservation.shipment.customerName}
                              </div>
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={reservationStatusColors[reservation.status]}>
                            {reservationStatusLabels[reservation.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {format(new Date(reservation.reservedAt), 'dd.MM.yyyy HH:mm', { locale: tr })}
                        </TableCell>
                        <TableCell>
                          {reservation.expiresAt ? 
                            format(new Date(reservation.expiresAt), 'dd.MM.yyyy', { locale: tr }) : 
                            '-'
                          }
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            {reservation.status === 'ACTIVE' && (
                              <Button variant="outline" size="sm">
                                İptal
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                )}
                
                {/* Empty state */}
                {!loading && (
                  (activeTab === 'stock' && filteredStockItems.length === 0) ||
                  (activeTab === 'movements' && filteredMovements.length === 0) ||
                  (activeTab === 'reservations' && filteredReservations.length === 0)
                ) && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <Package2 className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Kayıt bulunmuyor</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Stock Item Modal */}
      <Dialog open={isCreateStockModalOpen} onOpenChange={setIsCreateStockModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Yeni Stok Kalemi Ekle</DialogTitle>
            <DialogDescription>
              Envantere yeni bir ürün ekleyin ve başlangıç stok bilgilerini girin
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="productCode">Ürün Kodu*</Label>
                <Input
                  id="productCode"
                  value={newStockItem.productCode}
                  onChange={(e) => setNewStockItem(prev => ({ ...prev, productCode: e.target.value }))}
                  placeholder="PRD001"
                />
              </div>
              <div>
                <Label htmlFor="unit">Birim*</Label>
                <Select
                  value={newStockItem.unit}
                  onValueChange={(value) => setNewStockItem(prev => ({ ...prev, unit: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADET">Adet</SelectItem>
                    <SelectItem value="KG">Kilogram</SelectItem>
                    <SelectItem value="TON">Ton</SelectItem>
                    <SelectItem value="LITRE">Litre</SelectItem>
                    <SelectItem value="M2">Metrekare</SelectItem>
                    <SelectItem value="M3">Metreküp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="productName">Ürün Adı*</Label>
              <Input
                id="productName"
                value={newStockItem.productName}
                onChange={(e) => setNewStockItem(prev => ({ ...prev, productName: e.target.value }))}
                placeholder="Ürün adını girin"
              />
            </div>
            <div>
              <Label htmlFor="description">Açıklama</Label>
              <Textarea
                id="description"
                value={newStockItem.description}
                onChange={(e) => setNewStockItem(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Ürün açıklaması"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Kategori</Label>
                <Input
                  id="category"
                  value={newStockItem.category}
                  onChange={(e) => setNewStockItem(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="İnşaat Malzemesi"
                />
              </div>
              <div>
                <Label htmlFor="location">Konum</Label>
                <Input
                  id="location"
                  value={newStockItem.location}
                  onChange={(e) => setNewStockItem(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Depo A-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="currentStock">Başlangıç Stok</Label>
                <Input
                  id="currentStock"
                  type="number"
                  value={newStockItem.currentStock}
                  onChange={(e) => setNewStockItem(prev => ({ ...prev, currentStock: parseFloat(e.target.value) || 0 }))}
                  step="0.1"
                  min="0"
                />
              </div>
              <div>
                <Label htmlFor="reorderLevel">Min. Seviye</Label>
                <Input
                  id="reorderLevel"
                  type="number"
                  value={newStockItem.reorderLevel}
                  onChange={(e) => setNewStockItem(prev => ({ ...prev, reorderLevel: parseFloat(e.target.value) || 0 }))}
                  step="0.1"
                  min="0"
                />
              </div>
              <div>
                <Label htmlFor="maxStockLevel">Maks. Seviye</Label>
                <Input
                  id="maxStockLevel"
                  type="number"
                  value={newStockItem.maxStockLevel}
                  onChange={(e) => setNewStockItem(prev => ({ ...prev, maxStockLevel: parseFloat(e.target.value) || 0 }))}
                  step="0.1"
                  min="0"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="unitPrice">Birim Fiyat (₺)</Label>
              <Input
                id="unitPrice"
                type="number"
                value={newStockItem.unitPrice}
                onChange={(e) => setNewStockItem(prev => ({ ...prev, unitPrice: parseFloat(e.target.value) || 0 }))}
                step="0.01"
                min="0"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsCreateStockModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleCreateStockItem}>
              Ürün Oluştur
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Movement Modal */}
      <Dialog open={isMovementModalOpen} onOpenChange={setIsMovementModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Yeni Stok Hareketi</DialogTitle>
            <DialogDescription>
              Manuel stok giriş, çıkış veya düzeltme işlemi yapın
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="movementProductCode">Ürün Kodu*</Label>
              <Input
                id="movementProductCode"
                value={newMovement.productCode}
                onChange={(e) => setNewMovement(prev => ({ ...prev, productCode: e.target.value }))}
                placeholder="PRD001"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="movementType">Hareket Tipi*</Label>
                <Select
                  value={newMovement.type}
                  onValueChange={(value) => setNewMovement(prev => ({ ...prev, type: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IN">Giriş</SelectItem>
                    <SelectItem value="OUT">Çıkış</SelectItem>
                    <SelectItem value="ADJUSTMENT">Düzeltme</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="movementQuantity">Miktar*</Label>
                <Input
                  id="movementQuantity"
                  type="number"
                  value={newMovement.quantity}
                  onChange={(e) => setNewMovement(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))}
                  step="0.1"
                  min="0"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="movementReason">Sebep</Label>
              <Input
                id="movementReason"
                value={newMovement.reason}
                onChange={(e) => setNewMovement(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Satın alma, satış, sayım farkı..."
              />
            </div>
            <div>
              <Label htmlFor="movementNotes">Notlar</Label>
              <Textarea
                id="movementNotes"
                value={newMovement.notes}
                onChange={(e) => setNewMovement(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Ek açıklamalar"
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="performedBy">İşlemi Yapan</Label>
              <Input
                id="performedBy"
                value={newMovement.performedBy}
                onChange={(e) => setNewMovement(prev => ({ ...prev, performedBy: e.target.value }))}
                placeholder="Ad Soyad"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsMovementModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleCreateMovement}>
              Hareket Kaydet
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
