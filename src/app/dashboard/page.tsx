'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  ArrowUp, ArrowDown, DollarSign, Users, Package, Truck,
  Activity, BarChart3, RefreshCw, AlertCircle, Clock,
  TrendingUp, TrendingDown, Factory, Warehouse, Plus,
} from 'lucide-react';
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface DashboardData {
  cari: {
    totalAccounts: number; activeAccounts: number; customerCount: number; supplierCount: number;
    totalReceivable: number; totalPayable: number; netBalance: number;
    byType: { type: string; count: string; totalBalance: string }[];
  };
  stock: {
    totalItems: number; totalQuantity: number; lowStockCount: number; outOfStockCount: number;
    totalValue: number; warehouseCount: number; productCount: number;
    byCategory: { category: string; count: string; totalQuantity: string; totalValue: string }[];
    topMovedProducts: { code: string; name: string; movementCount: string; totalIn: string; totalOut: string }[];
  };
  shipment: { total: number; planned: number; inTransit: number; delivered: number; cancelled: number; outgoing: number; incoming: number };
  production: { total: number; planned: number; inProgress: number; completed: number; totalProduced: number };
  personnel: { totalEmployees: number; activeEmployees: number; departmentCount: number };
  recentShipments: any[];
  recentMovements: any[];
  movementTrend: { month: string; totalDebit: string; totalCredit: string; movementCount: string }[];
}

const typeLabel: Record<string, string> = {
  MUSTERI: 'Müşteri', TEDARIKCI: 'Tedarikçi', PERSONEL: 'Personel',
  DIGER: 'Diğer', MUSTERI_TEDARIKCI: 'Müş/Ted', BANKA: 'Banka',
};
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];

function formatTL(n: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
}
function formatNum(n: number): string {
  return new Intl.NumberFormat('tr-TR').format(n);
}
function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
const monthNames: Record<string, string> = {
  '01': 'Oca', '02': 'Şub', '03': 'Mar', '04': 'Nis', '05': 'May', '06': 'Haz',
  '07': 'Tem', '08': 'Ağu', '09': 'Eyl', '10': 'Eki', '11': 'Kas', '12': 'Ara',
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/reports/dashboard');
      const json = await res.json();
      if (json.success) setData(json.data);
      else toast({ title: 'Hata', description: json.error || 'Veri yüklenemedi', variant: 'destructive' });
    } catch {
      toast({ title: 'Bağlantı Hatası', description: 'Sunucuya bağlanılamadı', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const trendData = (data?.movementTrend || []).map(m => {
    const parts = m.month.split('-');
    return {
      name: monthNames[parts[1]] || parts[1],
      borc: parseFloat(m.totalDebit),
      alacak: parseFloat(m.totalCredit),
      hareket: parseInt(m.movementCount),
    };
  });

  const categoryData = (data?.stock.byCategory || []).slice(0, 6).map((c, i) => ({
    name: c.category, value: parseFloat(c.totalValue), color: COLORS[i % COLORS.length],
  }));

  const cariTypeData = (data?.cari.byType || []).map((t, i) => ({
    name: typeLabel[t.type] || t.type, value: parseInt(t.count), color: COLORS[i % COLORS.length],
  }));

  const shipmentStatusLabel: Record<string, string> = {
    PLANNED: 'Planlandı', IN_TRANSIT: 'Yolda', DELIVERED: 'Teslim', CANCELLED: 'İptal',
  };
  const shipmentStatusColor: Record<string, string> = {
    PLANNED: 'bg-blue-100 text-blue-700', IN_TRANSIT: 'bg-purple-100 text-purple-700',
    DELIVERED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700',
  };
  const movementTypeLabel: Record<string, string> = { IN: 'Giriş', OUT: 'Çıkış', ADJUSTMENT: 'Düzeltme' };
  const movementTypeColor: Record<string, string> = {
    IN: 'bg-green-100 text-green-700', OUT: 'bg-red-100 text-red-700', ADJUSTMENT: 'bg-amber-100 text-amber-700',
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div><div className="h-8 w-48 bg-muted animate-pulse rounded" /><div className="h-4 w-72 bg-muted animate-pulse rounded mt-2" /></div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />)}</div>
        <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-80 bg-muted animate-pulse rounded-lg" />)}</div>
      </div>
    );
  }

  if (!data) return <div className="p-6 text-center text-muted-foreground">Veri yüklenemedi</div>;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">İşletmenizin genel durumu</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={cn('h-4 w-4 mr-1', loading && 'animate-spin')} /> Yenile
        </Button>
      </div>

      {/* KPI Cards - Row 1 */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Alacak</p>
                <p className="text-xl font-semibold text-green-600">{formatTL(data.cari.totalReceivable)}</p>
              </div>
              <TrendingUp className="h-7 w-7 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Borç</p>
                <p className="text-xl font-semibold text-red-600">{formatTL(data.cari.totalPayable)}</p>
              </div>
              <TrendingDown className="h-7 w-7 text-red-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Cari Hesaplar</p>
                <p className="text-xl font-semibold">{data.cari.totalAccounts}</p>
                <p className="text-xs text-muted-foreground">{data.cari.customerCount} müşteri · {data.cari.supplierCount} tedarikçi</p>
              </div>
              <Users className="h-7 w-7 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Stok Değeri</p>
                <p className="text-xl font-semibold text-purple-600">{formatTL(data.stock.totalValue)}</p>
                <p className="text-xs text-muted-foreground">{data.stock.totalItems} kalem</p>
              </div>
              <Package className="h-7 w-7 text-purple-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards - Row 2 */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Sevkiyatlar</p>
                <p className="text-xl font-semibold">{data.shipment.total}</p>
                <p className="text-xs text-muted-foreground">{data.shipment.inTransit} yolda · {data.shipment.planned} planlı</p>
              </div>
              <Truck className="h-7 w-7 text-amber-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Üretim</p>
                <p className="text-xl font-semibold">{data.production.total}</p>
                <p className="text-xs text-muted-foreground">{data.production.inProgress} devam · {data.production.completed} tamamlandı</p>
              </div>
              <Factory className="h-7 w-7 text-indigo-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Düşük Stok</p>
                <p className="text-xl font-semibold text-orange-600">{data.stock.lowStockCount}</p>
                <p className="text-xs text-muted-foreground">{data.stock.outOfStockCount} stokta yok</p>
              </div>
              <AlertCircle className="h-7 w-7 text-orange-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-teal-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Personel</p>
                <p className="text-xl font-semibold">{data.personnel.activeEmployees}</p>
                <p className="text-xs text-muted-foreground">{data.personnel.departmentCount} departman</p>
              </div>
              <Activity className="h-7 w-7 text-teal-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-7">
        {/* Cari Hareket Trendi */}
        <Card className="col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Cari Hareket Trendi</CardTitle>
            <CardDescription>Son 6 aylık borç-alacak hareketleri</CardDescription>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorBorc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAlacak" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v: number) => (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : String(v))} />
                  <Tooltip formatter={(value: number) => formatTL(value)} />
                  <Area type="monotone" dataKey="borc" name="Borç" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorBorc)" />
                  <Area type="monotone" dataKey="alacak" name="Alacak" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorAlacak)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-muted-foreground">Henüz hareket verisi yok</div>
            )}
          </CardContent>
        </Card>

        {/* Cari Tür Dağılımı */}
        <Card className="col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Cari Hesap Dağılımı</CardTitle>
            <CardDescription>Hesap türlerine göre dağılım</CardDescription>
          </CardHeader>
          <CardContent>
            {cariTypeData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={cariTypeData} cx="50%" cy="50%" outerRadius={70} dataKey="value"
                      label={({ name, value }) => name + ' (' + value + ')'} labelLine={false}>
                      {cariTypeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 space-y-1.5">
                  {cariTypeData.map(c => (
                    <div key={c.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                        <span>{c.name}</span>
                      </div>
                      <span className="font-medium">{c.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-muted-foreground">Veri yok</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stok Kategori Dağılımı */}
      {categoryData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Stok Kategori Dağılımı (Değer Bazlı)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v: number) => (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : String(v))} />
                <Tooltip formatter={(value: number) => formatTL(value)} />
                <Bar dataKey="value" name="Değer" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Tables Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Son Sevkiyatlar */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Son Sevkiyatlar</CardTitle>
              <Button variant="outline" size="sm" asChild><Link href="/dashboard/shipment">Tümü</Link></Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs">Kod</TableHead>
                  <TableHead className="text-xs">Cari</TableHead>
                  <TableHead className="text-xs">Güzergah</TableHead>
                  <TableHead className="text-xs text-center">Durum</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentShipments.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-6 text-muted-foreground">Sevkiyat yok</TableCell></TableRow>
                ) : data.recentShipments.map((s: any) => (
                  <TableRow key={s.id} className="hover:bg-muted/50">
                    <TableCell className="font-mono text-sm">{s.code}</TableCell>
                    <TableCell className="text-sm">{s.cariName || '—'}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{s.origin} → {s.destination}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={shipmentStatusColor[s.status] || 'bg-gray-100 text-gray-700'}>
                        {shipmentStatusLabel[s.status] || s.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Son Stok Hareketleri */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Son Stok Hareketleri</CardTitle>
              <Button variant="outline" size="sm" asChild><Link href="/dashboard/inventory">Tümü</Link></Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs">Ürün</TableHead>
                  <TableHead className="text-xs">Depo</TableHead>
                  <TableHead className="text-xs text-center">Tür</TableHead>
                  <TableHead className="text-xs text-right">Miktar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentMovements.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-6 text-muted-foreground">Hareket yok</TableCell></TableRow>
                ) : data.recentMovements.map((m: any) => (
                  <TableRow key={m.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div><p className="text-sm font-medium">{m.productName || '—'}</p><p className="text-xs text-muted-foreground font-mono">{m.productCode}</p></div>
                    </TableCell>
                    <TableCell className="text-sm">{m.warehouseName || '—'}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={movementTypeColor[m.type] || ''}>
                        {movementTypeLabel[m.type] || m.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={'font-semibold tabular-nums ' + (m.type === 'OUT' ? 'text-red-600' : m.type === 'IN' ? 'text-green-600' : 'text-amber-600')}>
                        {m.type === 'OUT' ? '-' : m.type === 'IN' ? '+' : ''}{parseFloat(m.quantity).toLocaleString('tr-TR')}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* En Çok Hareket Gören Ürünler */}
      {data.stock.topMovedProducts.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">En Çok Hareket Gören Ürünler</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs">#</TableHead>
                  <TableHead className="text-xs">Ürün Kodu</TableHead>
                  <TableHead className="text-xs">Ürün Adı</TableHead>
                  <TableHead className="text-xs text-right">Toplam Hareket</TableHead>
                  <TableHead className="text-xs text-right">Giriş</TableHead>
                  <TableHead className="text-xs text-right">Çıkış</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.stock.topMovedProducts.map((p, i) => (
                  <TableRow key={p.code || i} className="hover:bg-muted/50">
                    <TableCell><span className="font-semibold text-muted-foreground">{i + 1}</span></TableCell>
                    <TableCell className="font-mono text-sm">{p.code || '—'}</TableCell>
                    <TableCell className="font-medium">{p.name || '—'}</TableCell>
                    <TableCell className="text-right font-semibold">{parseInt(p.movementCount)}</TableCell>
                    <TableCell className="text-right text-green-600">{parseFloat(p.totalIn).toLocaleString('tr-TR')}</TableCell>
                    <TableCell className="text-right text-red-600">{parseFloat(p.totalOut).toLocaleString('tr-TR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Hızlı İşlemler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
            <Button variant="outline" className="justify-start h-auto p-3" asChild>
              <Link href="/dashboard/current-accounts/cards/new">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0"><Plus className="h-4 w-4 text-blue-600" /></div>
                  <div className="text-left"><p className="font-medium text-sm">Yeni Cari</p><p className="text-xs text-muted-foreground">Hesap oluştur</p></div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-3" asChild>
              <Link href="/dashboard/shipment/new">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-purple-100 flex items-center justify-center shrink-0"><Truck className="h-4 w-4 text-purple-600" /></div>
                  <div className="text-left"><p className="font-medium text-sm">Sevkiyat Planla</p><p className="text-xs text-muted-foreground">Teslimat oluştur</p></div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-3" asChild>
              <Link href="/dashboard/inventory">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-green-100 flex items-center justify-center shrink-0"><Package className="h-4 w-4 text-green-600" /></div>
                  <div className="text-left"><p className="font-medium text-sm">Stok Yönetimi</p><p className="text-xs text-muted-foreground">Stok durumu</p></div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-3" asChild>
              <Link href="/dashboard/reports">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-orange-100 flex items-center justify-center shrink-0"><BarChart3 className="h-4 w-4 text-orange-600" /></div>
                  <div className="text-left"><p className="font-medium text-sm">Raporlar</p><p className="text-xs text-muted-foreground">Detaylı raporlama</p></div>
                </div>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
