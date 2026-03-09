'use client';

import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Users, Package, Truck, RefreshCw, AlertCircle,
  TrendingUp, TrendingDown, Factory, Plus, BarChart3,
  ArrowRight, Warehouse, FlaskConical, FileText, Scale,
  Activity, Loader2,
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
    byCategory: { category: string; count: string; totalQuantity: string }[];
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
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

function formatTL(n: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
}
function formatNum(n: number): string {
  return new Intl.NumberFormat('tr-TR').format(n);
}
const monthNames: Record<string, string> = {
  '01': 'Oca', '02': 'Şub', '03': 'Mar', '04': 'Nis', '05': 'May', '06': 'Haz',
  '07': 'Tem', '08': 'Ağu', '09': 'Eyl', '10': 'Eki', '11': 'Kas', '12': 'Ara',
};

const quickActions = [
  { label: 'Yeni Cari', desc: 'Hesap oluştur', href: '/dashboard/current-accounts/cards/new', icon: Plus, color: 'bg-blue-500', hoverColor: 'hover:bg-blue-600' },
  { label: 'Sevkiyat Planla', desc: 'Teslimat oluştur', href: '/dashboard/shipment/new', icon: Truck, color: 'bg-purple-500', hoverColor: 'hover:bg-purple-600' },
  { label: 'Stok Yönetimi', desc: 'Stok durumu', href: '/dashboard/inventory', icon: Package, color: 'bg-emerald-500', hoverColor: 'hover:bg-emerald-600' },
  { label: 'Üretim Kaydı', desc: 'Yeni üretim', href: '/dashboard/automation/production/new', icon: Factory, color: 'bg-orange-500', hoverColor: 'hover:bg-orange-600' },
  { label: 'Raporlar', desc: 'Detaylı analiz', href: '/dashboard/reports', icon: BarChart3, color: 'bg-rose-500', hoverColor: 'hover:bg-rose-600' },
  { label: 'Laboratuvar', desc: 'Analiz sonuçları', href: '/dashboard/laboratory', icon: FlaskConical, color: 'bg-cyan-500', hoverColor: 'hover:bg-cyan-600' },
  { label: 'Dozajlama', desc: 'Karışım hesapla', href: '/dashboard/dosage', icon: Scale, color: 'bg-amber-500', hoverColor: 'hover:bg-amber-600' },
  { label: 'Belgeler', desc: 'Doküman yönetimi', href: '/dashboard/documents', icon: FileText, color: 'bg-indigo-500', hoverColor: 'hover:bg-indigo-600' },
];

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
    return { name: monthNames[parts[1]] || parts[1], borc: parseFloat(m.totalDebit), alacak: parseFloat(m.totalCredit) };
  });

  const categoryData = (data?.stock.byCategory || []).slice(0, 6).map((c, i) => ({
    name: c.category, value: parseFloat(c.totalQuantity), color: COLORS[i % COLORS.length],
  }));

  const cariTypeData = (data?.cari.byType || []).map((t, i) => ({
    name: typeLabel[t.type] || t.type, value: parseInt(t.count), color: COLORS[i % COLORS.length],
  }));

  const shipmentStatusLabel: Record<string, string> = { PLANNED: 'Planlandı', IN_TRANSIT: 'Yolda', DELIVERED: 'Teslim', CANCELLED: 'İptal' };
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
      <div className="p-4 md:p-6 space-y-4">
        <div className="h-8 w-48 bg-gray-200 animate-pulse rounded" />
        <div className="grid gap-3 grid-cols-4 sm:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-20 bg-gray-200 animate-pulse rounded-xl" />)}
        </div>
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!data) return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[400px] text-gray-500">
      <AlertCircle className="h-10 w-10 mb-3 text-gray-300" />
      <p>Veri yüklenemedi</p>
      <button onClick={loadData} className="mt-3 text-sm text-green-600 hover:underline">Tekrar dene</button>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-xs text-gray-500 mt-0.5">İşletmenizin genel durumu</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} /> Yenile
        </button>
      </div>

      {/* Quick Actions - Metro Style */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-3">
        {quickActions.map(action => (
          <Link
            key={action.href}
            href={action.href}
            className={cn(
              'group flex flex-col items-center gap-1.5 rounded-xl p-3 text-white transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.03]',
              action.color, action.hoverColor
            )}
          >
            <action.icon className="h-5 w-5 opacity-90" />
            <span className="text-[10px] sm:text-xs font-medium text-center leading-tight">{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Metro KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Alacak */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Toplam Alacak</span>
            <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-green-600">{formatTL(data.cari.totalReceivable)}</p>
          <p className="text-[11px] text-gray-400 mt-1">{data.cari.customerCount} müşteriden</p>
        </div>

        {/* Borç */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Toplam Borç</span>
            <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center">
              <TrendingDown className="h-4 w-4 text-red-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-red-600">{formatTL(data.cari.totalPayable)}</p>
          <p className="text-[11px] text-gray-400 mt-1">{data.cari.supplierCount} tedarikçiye</p>
        </div>

        {/* Cari Hesaplar */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Cari Hesaplar</span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Users className="h-4 w-4 text-blue-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-gray-900">{data.cari.totalAccounts}</p>
          <p className="text-[11px] text-gray-400 mt-1">{data.cari.activeAccounts} aktif hesap</p>
        </div>

        {/* Stok Değeri */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Stok Değeri</span>
            <div className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center">
              <Package className="h-4 w-4 text-purple-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-purple-600">{formatTL(data.stock.totalValue)}</p>
          <p className="text-[11px] text-gray-400 mt-1">{data.stock.totalItems} kalem ürün</p>
        </div>

        {/* Sevkiyat */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sevkiyatlar</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Truck className="h-4 w-4 text-amber-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-gray-900">{data.shipment.total}</p>
          <div className="flex gap-2 mt-1">
            <span className="text-[11px] text-purple-600">{data.shipment.inTransit} yolda</span>
            <span className="text-[11px] text-gray-300">·</span>
            <span className="text-[11px] text-blue-600">{data.shipment.planned} planlı</span>
          </div>
        </div>

        {/* Üretim */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Üretim</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Factory className="h-4 w-4 text-indigo-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-gray-900">{data.production.total}</p>
          <div className="flex gap-2 mt-1">
            <span className="text-[11px] text-orange-600">{data.production.inProgress} devam</span>
            <span className="text-[11px] text-gray-300">·</span>
            <span className="text-[11px] text-green-600">{data.production.completed} tamamlandı</span>
          </div>
        </div>

        {/* Düşük Stok */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Düşük Stok</span>
            <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center">
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </div>
          </div>
          <p className={cn("text-lg sm:text-xl font-bold", data.stock.lowStockCount > 0 ? "text-orange-600" : "text-gray-900")}>{data.stock.lowStockCount}</p>
          <p className="text-[11px] text-gray-400 mt-1">{data.stock.outOfStockCount} stokta yok</p>
        </div>

        {/* Personel */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Personel</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 flex items-center justify-center">
              <Activity className="h-4 w-4 text-teal-600" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-bold text-gray-900">{data.personnel.activeEmployees}</p>
          <p className="text-[11px] text-gray-400 mt-1">{data.personnel.departmentCount} departman</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Cari Hareket Trendi */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Cari Hareket Trendi</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Son 6 aylık borç-alacak</p>
            </div>
            <Link href="/dashboard/current-accounts/movements" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Detay <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="gBorc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gAlacak" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v: number) => v >= 1000 ? (v / 1000).toFixed(0) + 'K' : String(v)} />
                <Tooltip formatter={(value: number) => formatTL(value)} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                <Area type="monotone" dataKey="borc" name="Borç" stroke="#ef4444" strokeWidth={2} fill="url(#gBorc)" />
                <Area type="monotone" dataKey="alacak" name="Alacak" stroke="#22c55e" strokeWidth={2} fill="url(#gAlacak)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-gray-400 text-sm">Henüz hareket verisi yok</div>
          )}
        </div>

        {/* Cari Tür Dağılımı */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Cari Dağılım</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Hesap türlerine göre</p>
            </div>
            <Link href="/dashboard/current-accounts/cards" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Tümü <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {cariTypeData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={cariTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                    {cariTypeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {cariTypeData.map(c => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                      <span className="text-gray-600">{c.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{c.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-gray-400 text-sm">Veri yok</div>
          )}
        </div>
      </div>

      {/* Stok Kategori Bar Chart */}
      {categoryData.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Stok Kategori Dağılımı</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Değer bazlı kategori analizi</p>
            </div>
            <Link href="/dashboard/inventory" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Stok Yönetimi <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v: number) => v >= 1000 ? (v / 1000).toFixed(0) + 'K' : String(v)} />
              <Tooltip formatter={(value: number) => formatTL(value)} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
              <Bar dataKey="value" name="Değer" radius={[6, 6, 0, 0]}>
                {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tables Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Son Sevkiyatlar */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Son Sevkiyat Hareketleri</h3>
            <Link href="/dashboard/shipment" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Tümü <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead className="text-[11px] font-medium">Kod</TableHead>
                  <TableHead className="text-[11px] font-medium">Tür</TableHead>
                  <TableHead className="text-[11px] font-medium">Cari</TableHead>
                  <TableHead className="text-[11px] font-medium hidden md:table-cell">Güzergah</TableHead>
                  <TableHead className="text-[11px] font-medium text-center">Durum</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">İşlem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentShipments.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-gray-400 text-sm">Henüz sevkiyat kaydı bulunmuyor</TableCell></TableRow>
                ) : data.recentShipments.map((s: any) => (
                  <TableRow key={s.id} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell>
                      <Link href={`/dashboard/shipment/${s.id}`} className="font-mono text-xs text-blue-600 hover:underline">
                        {s.code}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0.5', s.type === 'GELEN' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200')}>
                        {s.type === 'GELEN' ? 'Gelen' : 'Giden'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium">{s.cariName || s.cariId || '—'}</TableCell>
                    <TableCell className="text-[11px] text-gray-500 hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <span className="truncate max-w-[80px]">{s.origin}</span>
                        <ArrowRight className="h-3 w-3 text-gray-400 flex-shrink-0" />
                        <span className="truncate max-w-[80px]">{s.destination}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0.5', shipmentStatusColor[s.status] || 'bg-gray-100 text-gray-700')}>
                        {shipmentStatusLabel[s.status] || s.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link 
                        href={`/dashboard/shipment/${s.id}`}
                        className="inline-flex items-center gap-1 text-[11px] text-gray-600 hover:text-green-600 transition-colors"
                      >
                        Detay <ArrowRight className="h-3 w-3" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Son Stok Hareketleri */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Son Stok Hareketleri</h3>
            <Link href="/dashboard/inventory" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Tümü <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead className="text-[11px] font-medium">Ürün</TableHead>
                  <TableHead className="text-[11px] font-medium hidden sm:table-cell">Depo</TableHead>
                  <TableHead className="text-[11px] font-medium text-center">Tür</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Miktar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentMovements.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8 text-gray-400 text-sm">Hareket yok</TableCell></TableRow>
                ) : data.recentMovements.map((m: any) => (
                  <TableRow key={m.id} className="hover:bg-gray-50/50">
                    <TableCell>
                      <p className="text-xs font-medium text-gray-900">{m.productName || '—'}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{m.productCode}</p>
                    </TableCell>
                    <TableCell className="text-xs text-gray-600 hidden sm:table-cell">{m.warehouseName || '—'}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0.5', movementTypeColor[m.type] || '')}>
                        {movementTypeLabel[m.type] || m.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={cn('font-semibold text-xs tabular-nums', m.type === 'OUT' ? 'text-red-600' : m.type === 'IN' ? 'text-green-600' : 'text-amber-600')}>
                        {m.type === 'OUT' ? '-' : m.type === 'IN' ? '+' : ''}{parseFloat(m.quantity).toLocaleString('tr-TR')}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* En Çok Hareket Gören Ürünler */}
      {data.stock.topMovedProducts.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">En Çok Hareket Gören Ürünler</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead className="text-[11px] font-medium w-8">#</TableHead>
                  <TableHead className="text-[11px] font-medium">Ürün</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Hareket</TableHead>
                  <TableHead className="text-[11px] font-medium text-right hidden sm:table-cell">Giriş</TableHead>
                  <TableHead className="text-[11px] font-medium text-right hidden sm:table-cell">Çıkış</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.stock.topMovedProducts.map((p, i) => (
                  <TableRow key={p.code || i} className="hover:bg-gray-50/50">
                    <TableCell><span className="text-xs font-semibold text-gray-400">{i + 1}</span></TableCell>
                    <TableCell>
                      <p className="text-xs font-medium text-gray-900">{p.name || '—'}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{p.code}</p>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-xs">{parseInt(p.movementCount)}</TableCell>
                    <TableCell className="text-right text-xs text-green-600 hidden sm:table-cell">+{parseFloat(p.totalIn).toLocaleString('tr-TR')}</TableCell>
                    <TableCell className="text-right text-xs text-red-600 hidden sm:table-cell">-{parseFloat(p.totalOut).toLocaleString('tr-TR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
