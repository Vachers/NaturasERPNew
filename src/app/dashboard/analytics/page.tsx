'use client';

import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Users, Package, Truck, Factory, RefreshCw, TrendingUp, TrendingDown,
  BarChart3, AlertCircle, Warehouse, ArrowRight, Loader2,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const monthNames: Record<string, string> = {
  '01': 'Oca', '02': 'Şub', '03': 'Mar', '04': 'Nis', '05': 'May', '06': 'Haz',
  '07': 'Tem', '08': 'Ağu', '09': 'Eyl', '10': 'Eki', '11': 'Kas', '12': 'Ara',
};
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];
const typeLabel: Record<string, string> = {
  MUSTERI: 'Müşteri', TEDARIKCI: 'Tedarikçi', PERSONEL: 'Personel',
  DIGER: 'Diğer', MUSTERI_TEDARIKCI: 'Müş/Ted', BANKA: 'Banka',
};

function formatTL(n: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0 }).format(n);
}
function shortMonth(m: string) { const p = m.split('-'); return monthNames[p[1]] || p[1]; }

const tooltipStyle = { borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' };

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [detailed, setDetailed] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [dashRes, detailRes] = await Promise.all([
        fetch('/api/reports/dashboard'),
        fetch('/api/reports/detailed?type=overview'),
      ]);
      const dashJson = await dashRes.json();
      const detailJson = await detailRes.json();
      if (dashJson.success) setDashboard(dashJson.data);
      if (detailJson.success) setDetailed(detailJson.data);
    } catch {
      toast({ title: 'Hata', description: 'Veri yüklenemedi', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  if (loading) return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="h-7 w-40 bg-gray-200 animate-pulse rounded" />
      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[88px] bg-gray-200 animate-pulse rounded-xl" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-72 bg-gray-200 animate-pulse rounded-xl" />)}
      </div>
    </div>
  );

  if (!dashboard) return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[400px] text-gray-500">
      <AlertCircle className="h-10 w-10 mb-3 text-gray-300" />
      <p>Veri yüklenemedi</p>
      <button onClick={loadData} className="mt-3 text-sm text-green-600 hover:underline">Tekrar dene</button>
    </div>
  );

  const trendData = (dashboard.movementTrend || []).map((m: any) => ({
    name: shortMonth(m.month), borc: parseFloat(m.totalDebit), alacak: parseFloat(m.totalCredit),
  }));
  const cariTypeData = (dashboard.cari.byType || []).map((t: any, i: number) => ({
    name: typeLabel[t.type] || t.type, value: parseInt(t.count), color: COLORS[i % COLORS.length],
  }));
  const categoryData = (dashboard.stock.byCategory || []).slice(0, 8).map((c: any, i: number) => ({
    name: c.category, value: parseFloat(c.totalValue), color: COLORS[i % COLORS.length],
  }));
  const stockMovementData = (detailed?.stock?.monthlyStockMovements || []).map((m: any) => ({
    name: shortMonth(m.month), giris: parseFloat(m.totalIn), cikis: parseFloat(m.totalOut),
  }));
  const shipmentData = (detailed?.shipment?.monthlyShipments || []).map((m: any) => ({
    name: shortMonth(m.month), giden: parseInt(m.outgoing), gelen: parseInt(m.incoming),
  }));
  const productionData = (detailed?.production?.monthlyProduction || []).map((m: any) => ({
    name: shortMonth(m.month), uretim: parseInt(m.count), miktar: parseFloat(m.completedQty),
  }));

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Analitik</h1>
          <p className="text-xs text-gray-500 mt-0.5">İşletme performans analizi ve trendler</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} /> Yenile
        </button>
      </div>

      {/* Metro KPI Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-xl border border-gray-100 p-3.5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Alacak</span>
            <TrendingUp className="h-3.5 w-3.5 text-green-500" />
          </div>
          <p className="text-base sm:text-lg font-bold text-green-600">{formatTL(dashboard.cari.totalReceivable)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3.5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Borç</span>
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          </div>
          <p className="text-base sm:text-lg font-bold text-red-600">{formatTL(dashboard.cari.totalPayable)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3.5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Cari Hesap</span>
            <Users className="h-3.5 w-3.5 text-blue-500" />
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900">{dashboard.cari.totalAccounts}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3.5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Stok Değeri</span>
            <Package className="h-3.5 w-3.5 text-purple-500" />
          </div>
          <p className="text-base sm:text-lg font-bold text-purple-600">{formatTL(dashboard.stock.totalValue)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3.5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Sevkiyat</span>
            <Truck className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900">{dashboard.shipment.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3.5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Üretim</span>
            <Factory className="h-3.5 w-3.5 text-indigo-500" />
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900">{dashboard.production.total}</p>
        </div>
      </div>

      {/* Charts Row 1: Cari Trend + Cari Dağılım */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Cari Hareket Trendi</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Son 6 aylık borç-alacak akışı</p>
            </div>
            <Link href="/dashboard/current-accounts/movements" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Detay <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="aBorc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aAlacak" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v: number) => v >= 1000 ? (v / 1000).toFixed(0) + 'K' : String(v)} />
                <Tooltip formatter={(v: number) => formatTL(v)} contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="borc" name="Borç" stroke="#ef4444" strokeWidth={2} fill="url(#aBorc)" />
                <Area type="monotone" dataKey="alacak" name="Alacak" stroke="#22c55e" strokeWidth={2} fill="url(#aAlacak)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Cari Dağılım</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Hesap türlerine göre</p>
            </div>
          </div>
          {cariTypeData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={cariTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                    {cariTypeData.map((e: any, i: number) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {cariTypeData.map((c: any) => (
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
          ) : <EmptyChart />}
        </div>
      </div>

      {/* Charts Row 2: Stok Giriş/Çıkış + Stok Kategori */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Stok Giriş/Çıkış Trendi</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Aylık stok hareketleri</p>
            </div>
            <Link href="/dashboard/inventory" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Stok <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {stockMovementData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stockMovementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="giris" name="Giriş" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cikis" name="Çıkış" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Stok Kategori Dağılımı</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Değer bazlı kategori analizi</p>
            </div>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis type="number" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v: number) => v >= 1000 ? (v / 1000).toFixed(0) + 'K' : String(v)} />
                <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} width={90} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v: number) => formatTL(v)} contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Değer" radius={[0, 6, 6, 0]}>
                  {categoryData.map((e: any, i: number) => <Cell key={i} fill={e.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>
      </div>

      {/* Charts Row 3: Sevkiyat + Üretim */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Sevkiyat Trendi</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Gelen/giden sevkiyat analizi</p>
            </div>
            <Link href="/dashboard/shipment" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Sevkiyat <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {shipmentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={shipmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="giden" name="Giden" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gelen" name="Gelen" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Üretim Trendi</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Aylık üretim performansı</p>
            </div>
            <Link href="/dashboard/automation" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Üretim <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {productionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={productionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="uretim" name="Üretim Sayısı" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3, fill: '#8b5cf6' }} />
                <Line type="monotone" dataKey="miktar" name="Tamamlanan" stroke="#22c55e" strokeWidth={2} dot={{ r: 3, fill: '#22c55e' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>
      </div>

      {/* Detail Tables */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* En Çok Hareket Gören Ürünler */}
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
                {(dashboard.stock.topMovedProducts || []).length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-400 text-sm">Veri yok</TableCell></TableRow>
                ) : (dashboard.stock.topMovedProducts || []).map((p: any, i: number) => (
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

        {/* En Çok Üretilen Ürünler */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">En Çok Üretilen Ürünler</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead className="text-[11px] font-medium w-8">#</TableHead>
                  <TableHead className="text-[11px] font-medium">Ürün</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Üretim</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Miktar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(detailed?.production?.topProducts || []).length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8 text-gray-400 text-sm">Veri yok</TableCell></TableRow>
                ) : (detailed?.production?.topProducts || []).map((p: any, i: number) => (
                  <TableRow key={p.code || i} className="hover:bg-gray-50/50">
                    <TableCell><span className="text-xs font-semibold text-gray-400">{i + 1}</span></TableCell>
                    <TableCell>
                      <p className="text-xs font-medium text-gray-900">{p.name || '—'}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{p.code}</p>
                    </TableCell>
                    <TableCell className="text-right text-xs">{parseInt(p.productionCount)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold">{parseFloat(p.totalQuantity).toLocaleString('tr-TR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Depo Özeti */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Depo Özeti</h3>
            <Link href="/dashboard/definitions/warehouses" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Depolar <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead className="text-[11px] font-medium">Depo</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Kalem</TableHead>
                  <TableHead className="text-[11px] font-medium text-right hidden sm:table-cell">Miktar</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Değer</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(detailed?.stock?.warehouseSummary || []).length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8 text-gray-400 text-sm">Veri yok</TableCell></TableRow>
                ) : (detailed?.stock?.warehouseSummary || []).map((w: any) => (
                  <TableRow key={w.id} className="hover:bg-gray-50/50">
                    <TableCell className="text-xs font-medium text-gray-900">{w.name}</TableCell>
                    <TableCell className="text-right text-xs">{parseInt(w.itemCount)}</TableCell>
                    <TableCell className="text-right text-xs hidden sm:table-cell">{parseFloat(w.totalQuantity).toLocaleString('tr-TR')}</TableCell>
                    <TableCell className="text-right text-xs font-semibold">{formatTL(parseFloat(w.totalValue))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* En Çok Sevkiyat Yapılan Yerler */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">En Çok Sevkiyat Yapılan Yerler</h3>
            <Link href="/dashboard/shipment" className="text-[11px] text-green-600 hover:underline flex items-center gap-1">
              Sevkiyat <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead className="text-[11px] font-medium w-8">#</TableHead>
                  <TableHead className="text-[11px] font-medium">Hedef</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Sevkiyat</TableHead>
                  <TableHead className="text-[11px] font-medium text-right">Maliyet</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(detailed?.shipment?.topDestinations || []).length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8 text-gray-400 text-sm">Veri yok</TableCell></TableRow>
                ) : (detailed?.shipment?.topDestinations || []).map((d: any, i: number) => (
                  <TableRow key={d.destination || i} className="hover:bg-gray-50/50">
                    <TableCell><span className="text-xs font-semibold text-gray-400">{i + 1}</span></TableCell>
                    <TableCell className="text-xs font-medium text-gray-900">{d.destination || '—'}</TableCell>
                    <TableCell className="text-right text-xs">{parseInt(d.count)}</TableCell>
                    <TableCell className="text-right text-xs font-semibold">{formatTL(parseFloat(d.totalCost))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-[240px] flex items-center justify-center text-gray-400 text-sm">
      Henüz veri yok
    </div>
  );
}
