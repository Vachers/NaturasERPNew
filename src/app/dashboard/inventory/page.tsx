'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Package, TrendingDown, TrendingUp, Plus, Search, AlertTriangle,
  ArrowUpDown, ArrowUp, ArrowDown, RefreshCw, MoreHorizontal,
  Warehouse as WarehouseIcon, Box, Lock, Eye,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

type TabType = 'stock' | 'movements' | 'reservations';
type SortField = 'productName' | 'warehouseName' | 'quantity' | 'updatedAt';
type SortDir = 'asc' | 'desc';

interface StockRow {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  minLevel: number | null;
  maxLevel: number | null;
  unit: string;
  location: string | null;
  createdAt: string;
  updatedAt: string;
  product: { code: string; name: string; category: string | null; unit: string; price: number | null };
  warehouse: { code: string; name: string };
}

interface MovementRow {
  id: string;
  stockId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reference: string | null;
  description: string;
  createdAt: string;
  productCode: string;
  productName: string;
  productUnit: string;
  warehouseCode: string;
  warehouseName: string;
  currentQuantity: number;
}

interface ReservationRow {
  id: string;
  shipmentId: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  unit: string;
  reservationType: string;
  status: string;
  reservedAt: string;
  expiredAt: string | null;
  releasedAt: string | null;
  productCode: string;
  productName: string;
  warehouseCode: string;
  warehouseName: string;
  shipmentCode: string;
  cariName: string;
}

const movementTypeLabel: Record<string, string> = {
  IN: 'Giriş', OUT: 'Çıkış', ADJUSTMENT: 'Düzeltme',
};
const movementTypeColor: Record<string, string> = {
  IN: 'bg-green-100 text-green-700', OUT: 'bg-red-100 text-red-700', ADJUSTMENT: 'bg-amber-100 text-amber-700',
};
const reservationStatusLabel: Record<string, string> = {
  RESERVED: 'Aktif', FULFILLED: 'Karşılandı', CANCELLED: 'İptal', EXPIRED: 'Süresi Doldu',
};
const reservationStatusColor: Record<string, string> = {
  RESERVED: 'bg-blue-100 text-blue-700', FULFILLED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700', EXPIRED: 'bg-gray-100 text-gray-700',
};

function formatNum(n: number): string {
  return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);
}
function formatTL(n: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(n);
}
function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function InventoryPage() {
  const [tab, setTab] = useState<TabType>('stock');
  const [stocks, setStocks] = useState<StockRow[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [movementTypeFilter, setMovementTypeFilter] = useState('ALL');
  const [reservationStatusFilter, setReservationStatusFilter] = useState('ALL');
  const [sortField, setSortField] = useState<SortField>('productName');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const [stats, setStats] = useState({ totalRecords: 0, totalQuantity: 0, averageQuantity: 0, lowStockCount: 0 });
  const [warehouses, setWarehouses] = useState<{ id: string; code: string; name: string }[]>([]);
  const [products, setProducts] = useState<{ id: string; code: string; name: string; unit: string }[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [addForm, setAddForm] = useState({ productId: '', warehouseId: '', quantity: '', minLevel: '', maxLevel: '', location: '' });
  const [movementForm, setMovementForm] = useState({ productId: '', warehouseId: '', type: 'IN', quantity: '', description: '' });
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const loadWarehouses = useCallback(async () => {
    try {
      const res = await fetch('/api/definitions/warehouses');
      const data = await res.json();
      if (data.success) setWarehouses(data.data || []);
    } catch { /* ignore */ }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products?pageSize=500');
      const data = await res.json();
      if (data.success) setProducts(data.data || []);
    } catch { /* ignore */ }
  }, []);

  const loadStocks = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (search) params.set('search', search);
      if (warehouseFilter !== 'ALL') params.set('warehouseId', warehouseFilter);
      const res = await fetch('/api/inventory?' + params.toString());
      const data = await res.json();
      if (data.success) {
        setStocks(data.data || []);
        setStats(data.stats || { totalRecords: 0, totalQuantity: 0, averageQuantity: 0, lowStockCount: 0 });
      }
    } catch {
      toast({ title: 'Hata', description: 'Stok verileri yüklenemedi', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [page, search, warehouseFilter, toast]);

  const loadMovements = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (search) params.set('search', search);
      if (movementTypeFilter !== 'ALL') params.set('type', movementTypeFilter);
      const res = await fetch('/api/inventory/movements?' + params.toString());
      const data = await res.json();
      if (data.success) setMovements(data.data || []);
    } catch {
      toast({ title: 'Hata', description: 'Hareketler yüklenemedi', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [page, search, movementTypeFilter, toast]);

  const loadReservations = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (search) params.set('search', search);
      if (reservationStatusFilter !== 'ALL') params.set('status', reservationStatusFilter);
      const res = await fetch('/api/inventory/reservations?' + params.toString());
      const data = await res.json();
      if (data.success) setReservations(data.data || []);
    } catch {
      toast({ title: 'Hata', description: 'Rezervasyonlar yüklenemedi', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [page, search, reservationStatusFilter, toast]);

  useEffect(() => { loadWarehouses(); loadProducts(); }, [loadWarehouses, loadProducts]);

  useEffect(() => {
    setPage(1);
  }, [tab, search, warehouseFilter, movementTypeFilter, reservationStatusFilter]);

  useEffect(() => {
    if (tab === 'stock') loadStocks();
    else if (tab === 'movements') loadMovements();
    else loadReservations();
  }, [tab, loadStocks, loadMovements, loadReservations]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };
  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    return sortDir === 'asc' ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const sortedStocks = useMemo(() => {
    const list = [...stocks];
    list.sort((a, b) => {
      let av: any, bv: any;
      if (sortField === 'productName') { av = a.product?.name || ''; bv = b.product?.name || ''; }
      else if (sortField === 'warehouseName') { av = a.warehouse?.name || ''; bv = b.warehouse?.name || ''; }
      else if (sortField === 'quantity') { av = a.quantity; bv = b.quantity; }
      else { av = a.updatedAt; bv = b.updatedAt; }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [stocks, sortField, sortDir]);

  const handleAddStock = async () => {
    if (!addForm.productId || !addForm.warehouseId || !addForm.quantity) {
      toast({ title: 'Hata', description: 'Ürün, depo ve miktar zorunludur', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: addForm.productId,
          warehouseId: addForm.warehouseId,
          quantity: parseFloat(addForm.quantity),
          minLevel: addForm.minLevel ? parseFloat(addForm.minLevel) : null,
          maxLevel: addForm.maxLevel ? parseFloat(addForm.maxLevel) : null,
          location: addForm.location || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Başarılı', description: 'Stok kaydedildi' });
        setShowAddModal(false);
        setAddForm({ productId: '', warehouseId: '', quantity: '', minLevel: '', maxLevel: '', location: '' });
        loadStocks();
      } else {
        toast({ title: 'Hata', description: data.error || 'Kayıt başarısız', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Hata', description: 'Bağlantı hatası', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddMovement = async () => {
    if (!movementForm.productId || !movementForm.warehouseId || !movementForm.quantity) {
      toast({ title: 'Hata', description: 'Ürün, depo ve miktar zorunludur', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: movementForm.productId,
          warehouseId: movementForm.warehouseId,
          quantity: movementForm.type === 'OUT'
            ? -parseFloat(movementForm.quantity)
            : parseFloat(movementForm.quantity),
          adjustmentReason: movementForm.description || 'Manuel hareket',
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Başarılı', description: 'Stok hareketi kaydedildi' });
        setShowMovementModal(false);
        setMovementForm({ productId: '', warehouseId: '', type: 'IN', quantity: '', description: '' });
        if (tab === 'stock') loadStocks();
        else loadMovements();
      } else {
        toast({ title: 'Hata', description: data.error || 'Kayıt başarısız', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Hata', description: 'Bağlantı hatası', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const totalValue = useMemo(() => {
    return stocks.reduce((sum, s) => sum + (s.quantity * (s.product?.price || 0)), 0);
  }, [stocks]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stok & Envanter</h1>
          <p className="text-sm text-muted-foreground">Stok seviyelerini, hareketleri ve rezervasyonları yönetin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => { if (tab === 'stock') loadStocks(); else if (tab === 'movements') loadMovements(); else loadReservations(); }} disabled={loading}>
            <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} />
            Yenile
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowMovementModal(true)}>
            <ArrowUpDown className="h-4 w-4 mr-1" />
            Stok Hareketi
          </Button>
          <Button size="sm" onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-1" />
            Stok Ekle
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Kalem</p>
                <p className="text-2xl font-semibold">{stats.totalRecords}</p>
              </div>
              <Package className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Miktar</p>
                <p className="text-2xl font-semibold">{formatNum(stats.totalQuantity)}</p>
              </div>
              <Box className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Değer</p>
                <p className="text-lg font-semibold text-purple-600">{formatTL(totalValue)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Düşük Stok</p>
                <p className="text-2xl font-semibold text-red-600">{stats.lowStockCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Depo Sayısı</p>
                <p className="text-2xl font-semibold">{warehouses.length}</p>
              </div>
              <WarehouseIcon className="h-8 w-8 text-indigo-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        {([
          { key: 'stock' as TabType, label: 'Stok Durumu', icon: Package },
          { key: 'movements' as TabType, label: 'Hareketler', icon: ArrowUpDown },
          { key: 'reservations' as TabType, label: 'Rezervasyonlar', icon: Lock },
        ]).map(t => (
          <Button key={t.key} variant={tab === t.key ? 'default' : 'ghost'} size="sm" onClick={() => setTab(t.key)}>
            <t.icon className="h-4 w-4 mr-1.5" />
            {t.label}
          </Button>
        ))}
      </div>

      {/* Content */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Ürün kodu veya adı ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            {tab === 'stock' && (
              <Select value={warehouseFilter} onValueChange={v => setWarehouseFilter(v)}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Depo" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tüm Depolar</SelectItem>
                  {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {tab === 'movements' && (
              <Select value={movementTypeFilter} onValueChange={v => setMovementTypeFilter(v)}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Tür" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tüm Türler</SelectItem>
                  <SelectItem value="IN">Giriş</SelectItem>
                  <SelectItem value="OUT">Çıkış</SelectItem>
                  <SelectItem value="ADJUSTMENT">Düzeltme</SelectItem>
                </SelectContent>
              </Select>
            )}
            {tab === 'reservations' && (
              <Select value={reservationStatusFilter} onValueChange={v => setReservationStatusFilter(v)}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Durum" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                  <SelectItem value="RESERVED">Aktif</SelectItem>
                  <SelectItem value="FULFILLED">Karşılandı</SelectItem>
                  <SelectItem value="CANCELLED">İptal</SelectItem>
                  <SelectItem value="EXPIRED">Süresi Doldu</SelectItem>
                </SelectContent>
              </Select>
            )}
            <div className="ml-auto text-sm text-muted-foreground">
              {tab === 'stock' ? stocks.length : tab === 'movements' ? movements.length : reservations.length} sonuç
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            {tab === 'stock' && (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[100px]"><span className="font-semibold text-xs uppercase tracking-wider">Ürün Kodu</span></TableHead>
                    <TableHead>
                      <button onClick={() => handleSort('productName')} className="flex items-center font-semibold text-xs uppercase tracking-wider hover:text-foreground">
                        Ürün Adı <SortIcon field="productName" />
                      </button>
                    </TableHead>
                    <TableHead>
                      <button onClick={() => handleSort('warehouseName')} className="flex items-center font-semibold text-xs uppercase tracking-wider hover:text-foreground">
                        Depo <SortIcon field="warehouseName" />
                      </button>
                    </TableHead>
                    <TableHead className="text-right">
                      <button onClick={() => handleSort('quantity')} className="flex items-center justify-end w-full font-semibold text-xs uppercase tracking-wider hover:text-foreground">
                        Miktar <SortIcon field="quantity" />
                      </button>
                    </TableHead>
                    <TableHead className="text-right"><span className="font-semibold text-xs uppercase tracking-wider">Min</span></TableHead>
                    <TableHead className="text-right"><span className="font-semibold text-xs uppercase tracking-wider">Maks</span></TableHead>
                    <TableHead className="text-center"><span className="font-semibold text-xs uppercase tracking-wider">Konum</span></TableHead>
                    <TableHead className="text-center"><span className="font-semibold text-xs uppercase tracking-wider">Durum</span></TableHead>
                    <TableHead className="text-right"><span className="font-semibold text-xs uppercase tracking-wider">Değer</span></TableHead>
                    <TableHead className="w-[50px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>{Array.from({ length: 10 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                    ))
                  ) : sortedStocks.length === 0 ? (
                    <TableRow><TableCell colSpan={10} className="text-center py-12"><Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Stok kaydı bulunamadı</p></TableCell></TableRow>
                  ) : sortedStocks.map(s => {
                    const isLow = s.minLevel != null && s.quantity <= s.minLevel;
                    const value = s.quantity * (s.product?.price || 0);
                    return (
                      <TableRow key={s.id} className="group hover:bg-muted/50 transition-colors">
                        <TableCell><span className="font-mono text-sm font-medium text-primary">{s.product?.code || '—'}</span></TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{s.product?.name || '—'}</p>
                            {s.product?.category && <p className="text-xs text-muted-foreground">{s.product.category}</p>}
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline">{s.warehouse?.name || '—'}</Badge></TableCell>
                        <TableCell className="text-right"><span className={'font-semibold tabular-nums ' + (isLow ? 'text-red-600' : '')}>{formatNum(s.quantity)} {s.unit}</span></TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">{s.minLevel != null ? formatNum(s.minLevel) : '—'}</TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">{s.maxLevel != null ? formatNum(s.maxLevel) : '—'}</TableCell>
                        <TableCell className="text-center text-sm">{s.location || '—'}</TableCell>
                        <TableCell className="text-center">
                          {s.quantity === 0 ? (
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700 text-xs">Stokta Yok</Badge>
                          ) : isLow ? (
                            <Badge variant="secondary" className="bg-red-100 text-red-700 text-xs"><AlertTriangle className="h-3 w-3 mr-1" />Düşük</Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">Normal</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right"><span className="font-semibold tabular-nums">{formatTL(value)}</span></TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => { setMovementForm({ productId: s.productId, warehouseId: s.warehouseId, type: 'IN', quantity: '', description: '' }); setShowMovementModal(true); }}>
                                <TrendingUp className="h-4 w-4 mr-2" /> Giriş Yap
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setMovementForm({ productId: s.productId, warehouseId: s.warehouseId, type: 'OUT', quantity: '', description: '' }); setShowMovementModal(true); }}>
                                <TrendingDown className="h-4 w-4 mr-2" /> Çıkış Yap
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}

            {tab === 'movements' && (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Ürün</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Depo</span></TableHead>
                    <TableHead className="text-center"><span className="font-semibold text-xs uppercase tracking-wider">Tür</span></TableHead>
                    <TableHead className="text-right"><span className="font-semibold text-xs uppercase tracking-wider">Miktar</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Açıklama</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Referans</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Tarih</span></TableHead>
                    <TableHead className="text-right"><span className="font-semibold text-xs uppercase tracking-wider">Mevcut</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                    ))
                  ) : movements.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-12"><ArrowUpDown className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Stok hareketi bulunamadı</p></TableCell></TableRow>
                  ) : movements.map(m => (
                    <TableRow key={m.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-medium">{m.productName || '—'}</p>
                          <p className="text-xs text-muted-foreground font-mono">{m.productCode || ''}</p>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{m.warehouseName || '—'}</Badge></TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className={movementTypeColor[m.type] || 'bg-gray-100 text-gray-700'}>
                          {movementTypeLabel[m.type] || m.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={'font-semibold tabular-nums ' + (m.type === 'OUT' ? 'text-red-600' : m.type === 'IN' ? 'text-green-600' : 'text-amber-600')}>
                          {m.type === 'OUT' ? '-' : m.type === 'IN' ? '+' : ''}{formatNum(m.quantity)} {m.productUnit || ''}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm">{m.description || '—'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{m.reference || '—'}</TableCell>
                      <TableCell className="text-sm">{formatDate(m.createdAt)}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{m.currentQuantity != null ? formatNum(m.currentQuantity) : '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            {tab === 'reservations' && (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Ürün</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Depo</span></TableHead>
                    <TableHead className="text-right"><span className="font-semibold text-xs uppercase tracking-wider">Miktar</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Sevkiyat</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Cari</span></TableHead>
                    <TableHead className="text-center"><span className="font-semibold text-xs uppercase tracking-wider">Durum</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Rezerve Tarihi</span></TableHead>
                    <TableHead><span className="font-semibold text-xs uppercase tracking-wider">Bitiş</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                    ))
                  ) : reservations.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-12"><Lock className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Rezervasyon bulunamadı</p></TableCell></TableRow>
                  ) : reservations.map(r => (
                    <TableRow key={r.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-medium">{r.productName || '—'}</p>
                          <p className="text-xs text-muted-foreground font-mono">{r.productCode || ''}</p>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{r.warehouseName || '—'}</Badge></TableCell>
                      <TableCell className="text-right"><span className="font-semibold tabular-nums text-blue-600">{formatNum(r.quantity)} {r.unit}</span></TableCell>
                      <TableCell><span className="font-mono text-sm">{r.shipmentCode || '—'}</span></TableCell>
                      <TableCell className="text-sm">{r.cariName || '—'}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className={reservationStatusColor[r.status] || 'bg-gray-100 text-gray-700'}>
                          {reservationStatusLabel[r.status] || r.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{formatDate(r.reservedAt)}</TableCell>
                      <TableCell className="text-sm">{r.expiredAt ? formatDate(r.expiredAt) : '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add Stock Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Stok Ekle / Güncelle</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Ürün</Label>
              <Select value={addForm.productId} onValueChange={v => setAddForm(f => ({ ...f, productId: v }))}>
                <SelectTrigger><SelectValue placeholder="Ürün seçin" /></SelectTrigger>
                <SelectContent>
                  {products.map(p => <SelectItem key={p.id} value={p.id}>{p.code} - {p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Depo</Label>
              <Select value={addForm.warehouseId} onValueChange={v => setAddForm(f => ({ ...f, warehouseId: v }))}>
                <SelectTrigger><SelectValue placeholder="Depo seçin" /></SelectTrigger>
                <SelectContent>
                  {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.code} - {w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-2">
                <Label>Miktar</Label>
                <Input type="number" value={addForm.quantity} onChange={e => setAddForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" />
              </div>
              <div className="grid gap-2">
                <Label>Min Seviye</Label>
                <Input type="number" value={addForm.minLevel} onChange={e => setAddForm(f => ({ ...f, minLevel: e.target.value }))} placeholder="—" />
              </div>
              <div className="grid gap-2">
                <Label>Maks Seviye</Label>
                <Input type="number" value={addForm.maxLevel} onChange={e => setAddForm(f => ({ ...f, maxLevel: e.target.value }))} placeholder="—" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Konum</Label>
              <Input value={addForm.location} onChange={e => setAddForm(f => ({ ...f, location: e.target.value }))} placeholder="Ör: Raf A-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>İptal</Button>
            <Button onClick={handleAddStock} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Movement Modal */}
      <Dialog open={showMovementModal} onOpenChange={setShowMovementModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Stok Hareketi</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Hareket Türü</Label>
              <Select value={movementForm.type} onValueChange={v => setMovementForm(f => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN">Giriş (Stok Artışı)</SelectItem>
                  <SelectItem value="OUT">Çıkış (Stok Azalışı)</SelectItem>
                  <SelectItem value="ADJUSTMENT">Düzeltme (Sayım Farkı)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Ürün</Label>
              <Select value={movementForm.productId} onValueChange={v => setMovementForm(f => ({ ...f, productId: v }))}>
                <SelectTrigger><SelectValue placeholder="Ürün seçin" /></SelectTrigger>
                <SelectContent>
                  {products.map(p => <SelectItem key={p.id} value={p.id}>{p.code} - {p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Depo</Label>
              <Select value={movementForm.warehouseId} onValueChange={v => setMovementForm(f => ({ ...f, warehouseId: v }))}>
                <SelectTrigger><SelectValue placeholder="Depo seçin" /></SelectTrigger>
                <SelectContent>
                  {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.code} - {w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Miktar</Label>
              <Input type="number" value={movementForm.quantity} onChange={e => setMovementForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" />
            </div>
            <div className="grid gap-2">
              <Label>Açıklama</Label>
              <Textarea value={movementForm.description} onChange={e => setMovementForm(f => ({ ...f, description: e.target.value }))} placeholder="Hareket açıklaması..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMovementModal(false)}>İptal</Button>
            <Button onClick={handleAddMovement} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
