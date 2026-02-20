'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Package, Truck, Factory, RefreshCw, TrendingUp, TrendingDown, DollarSign, BarChart3, AlertCircle, Warehouse } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const monthNames: Record<string, string> = { '01':'Oca','02':'Sub','03':'Mar','04':'Nis','05':'May','06':'Haz','07':'Tem','08':'Agu','09':'Eyl','10':'Eki','11':'Kas','12':'Ara' };
const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899','#84cc16'];
const typeLabel: Record<string,string> = { MUSTERI:'Musteri',TEDARIKCI:'Tedarikci',PERSONEL:'Personel',DIGER:'Diger',MUSTERI_TEDARIKCI:'Mus/Ted',BANKA:'Banka' };
function formatTL(n: number) { return new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',minimumFractionDigits:0}).format(n); }
function shortMonth(m: string) { const p = m.split('-'); return monthNames[p[1]] || p[1]; }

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
    } catch { toast({ title: 'Hata', description: 'Veri yuklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  if (loading) return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="h-8 w-48 bg-muted animate-pulse rounded" />
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">{Array.from({length:6}).map((_,i)=><div key={i} className="h-24 bg-muted animate-pulse rounded-lg"/>)}</div>
      <div className="grid gap-4 md:grid-cols-2">{Array.from({length:4}).map((_,i)=><div key={i} className="h-72 bg-muted animate-pulse rounded-lg"/>)}</div>
    </div>
  );

  if (!dashboard) return <div className="p-6 text-center text-muted-foreground">Veri yuklenemedi</div>;

  const trendData = (dashboard.movementTrend || []).map((m: any) => ({
    name: shortMonth(m.month), borc: parseFloat(m.totalDebit), alacak: parseFloat(m.totalCredit), hareket: parseInt(m.movementCount),
  }));
  const cariTypeData = (dashboard.cari.byType || []).map((t: any, i: number) => ({
    name: typeLabel[t.type] || t.type, value: parseInt(t.count), color: COLORS[i % COLORS.length],
  }));
  const categoryData = (dashboard.stock.byCategory || []).slice(0,8).map((c: any, i: number) => ({
    name: c.category, value: parseFloat(c.totalValue), qty: parseFloat(c.totalQuantity), color: COLORS[i % COLORS.length],
  }));
  const stockMovementData = (detailed?.stock?.monthlyStockMovements || []).map((m: any) => ({
    name: shortMonth(m.month), giris: parseFloat(m.totalIn), cikis: parseFloat(m.totalOut),
  }));
  const shipmentData = (detailed?.shipment?.monthlyShipments || []).map((m: any) => ({
    name: shortMonth(m.month), giden: parseInt(m.outgoing), gelen: parseInt(m.incoming), maliyet: parseFloat(m.totalCost),
  }));
  const productionData = (detailed?.production?.monthlyProduction || []).map((m: any) => ({
    name: shortMonth(m.month), uretim: parseInt(m.count), miktar: parseFloat(m.completedQty),
  }));

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analitik</h1>
          <p className="text-sm text-muted-foreground">Isletme performans analizi ve trendler</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={cn('h-4 w-4 mr-1', loading && 'animate-spin')} /> Yenile
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-3">
          <p className="text-xs text-muted-foreground">Alacak</p>
          <p className="text-lg font-semibold text-green-600">{formatTL(dashboard.cari.totalReceivable)}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-3">
          <p className="text-xs text-muted-foreground">Borc</p>
          <p className="text-lg font-semibold text-red-600">{formatTL(dashboard.cari.totalPayable)}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-3">
          <p className="text-xs text-muted-foreground">Cari Hesap</p>
          <p className="text-lg font-semibold">{dashboard.cari.totalAccounts}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-3">
          <p className="text-xs text-muted-foreground">Stok Degeri</p>
          <p className="text-lg font-semibold text-purple-600">{formatTL(dashboard.stock.totalValue)}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-3">
          <p className="text-xs text-muted-foreground">Sevkiyat</p>
          <p className="text-lg font-semibold">{dashboard.shipment.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-indigo-500"><CardContent className="p-3">
          <p className="text-xs text-muted-foreground">Uretim</p>
          <p className="text-lg font-semibold">{dashboard.production.total}</p>
        </CardContent></Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Cari Hareket Trendi */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Cari Hareket Trendi (6 Ay)</CardTitle></CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="cBorc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                    <linearGradient id="cAlacak" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} tickFormatter={(v: number) => v>=1000?(v/1000).toFixed(0)+'K':String(v)} />
                  <Tooltip formatter={(v: number) => formatTL(v)} />
                  <Area type="monotone" dataKey="borc" name="Borc" stroke="#ef4444" strokeWidth={2} fill="url(#cBorc)" />
                  <Area type="monotone" dataKey="alacak" name="Alacak" stroke="#22c55e" strokeWidth={2} fill="url(#cAlacak)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="h-[260px] flex items-center justify-center text-muted-foreground">Veri yok</div>}
          </CardContent>
        </Card>

        {/* Cari Tur Dagilimi */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Cari Hesap Dagilimi</CardTitle></CardHeader>
          <CardContent>
            {cariTypeData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart><Pie data={cariTypeData} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={({name,value}: any) => name+' ('+value+')'} labelLine={false}>
                    {cariTypeData.map((e: any,i: number) => <Cell key={i} fill={e.color}/>)}
                  </Pie><Tooltip/></PieChart>
                </ResponsiveContainer>
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {cariTypeData.map((c: any) => (
                    <div key={c.name} className="flex items-center gap-2 text-sm">
                      <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:c.color}}/><span>{c.name}: {c.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="h-[260px] flex items-center justify-center text-muted-foreground">Veri yok</div>}
          </CardContent>
        </Card>

        {/* Stok Hareketleri */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Stok Giris/Cikis Trendi</CardTitle></CardHeader>
          <CardContent>
            {stockMovementData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={stockMovementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} />
                  <Tooltip /><Legend />
                  <Bar dataKey="giris" name="Giris" fill="#22c55e" radius={[2,2,0,0]} />
                  <Bar dataKey="cikis" name="Cikis" fill="#ef4444" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-[260px] flex items-center justify-center text-muted-foreground">Veri yok</div>}
          </CardContent>
        </Card>

        {/* Stok Kategori Dagilimi */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Stok Kategori Dagilimi</CardTitle></CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" fontSize={12} tickFormatter={(v: number) => v>=1000?(v/1000).toFixed(0)+'K':String(v)} />
                  <YAxis type="category" dataKey="name" fontSize={11} width={100} />
                  <Tooltip formatter={(v: number) => formatTL(v)} />
                  <Bar dataKey="value" name="Deger" radius={[0,4,4,0]}>
                    {categoryData.map((e: any,i: number) => <Cell key={i} fill={e.color}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-[260px] flex items-center justify-center text-muted-foreground">Veri yok</div>}
          </CardContent>
        </Card>

        {/* Sevkiyat Trendi */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Sevkiyat Trendi</CardTitle></CardHeader>
          <CardContent>
            {shipmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={shipmentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} />
                  <Tooltip /><Legend />
                  <Bar dataKey="giden" name="Giden" fill="#8b5cf6" radius={[2,2,0,0]} />
                  <Bar dataKey="gelen" name="Gelen" fill="#3b82f6" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-[260px] flex items-center justify-center text-muted-foreground">Veri yok</div>}
          </CardContent>
        </Card>

        {/* Uretim Trendi */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Uretim Trendi</CardTitle></CardHeader>
          <CardContent>
            {productionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={productionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} />
                  <Tooltip /><Legend />
                  <Line type="monotone" dataKey="uretim" name="Uretim Sayisi" stroke="#8b5cf6" strokeWidth={2} dot={{r:3}} />
                  <Line type="monotone" dataKey="miktar" name="Tamamlanan" stroke="#22c55e" strokeWidth={2} dot={{r:3}} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="h-[260px] flex items-center justify-center text-muted-foreground">Veri yok</div>}
          </CardContent>
        </Card>
      </div>

      {/* Detail Tables */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* En Cok Hareket Goren Urunler */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">En Cok Hareket Goren Urunler</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs">#</TableHead><TableHead className="text-xs">Urun</TableHead>
                <TableHead className="text-xs text-right">Hareket</TableHead><TableHead className="text-xs text-right">Giris</TableHead><TableHead className="text-xs text-right">Cikis</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {(dashboard.stock.topMovedProducts || []).map((p: any, i: number) => (
                  <TableRow key={p.code || i}>
                    <TableCell className="text-muted-foreground font-semibold">{i+1}</TableCell>
                    <TableCell><div><p className="text-sm font-medium">{p.name||'—'}</p><p className="text-xs text-muted-foreground font-mono">{p.code}</p></div></TableCell>
                    <TableCell className="text-right font-semibold">{parseInt(p.movementCount)}</TableCell>
                    <TableCell className="text-right text-green-600">{parseFloat(p.totalIn).toLocaleString('tr-TR')}</TableCell>
                    <TableCell className="text-right text-red-600">{parseFloat(p.totalOut).toLocaleString('tr-TR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* En Cok Uretilen Urunler */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">En Cok Uretilen Urunler</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs">#</TableHead><TableHead className="text-xs">Urun</TableHead>
                <TableHead className="text-xs text-right">Uretim</TableHead><TableHead className="text-xs text-right">Miktar</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {(detailed?.production?.topProducts || []).map((p: any, i: number) => (
                  <TableRow key={p.code || i}>
                    <TableCell className="text-muted-foreground font-semibold">{i+1}</TableCell>
                    <TableCell><div><p className="text-sm font-medium">{p.name||'—'}</p><p className="text-xs text-muted-foreground font-mono">{p.code}</p></div></TableCell>
                    <TableCell className="text-right">{parseInt(p.productionCount)}</TableCell>
                    <TableCell className="text-right font-semibold">{parseFloat(p.totalQuantity).toLocaleString('tr-TR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Depo Ozeti */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Depo Ozeti</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs">Depo</TableHead><TableHead className="text-xs text-right">Kalem</TableHead>
                <TableHead className="text-xs text-right">Miktar</TableHead><TableHead className="text-xs text-right">Deger</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {(detailed?.stock?.warehouseSummary || []).map((w: any) => (
                  <TableRow key={w.id}>
                    <TableCell className="text-sm font-medium">{w.name}</TableCell>
                    <TableCell className="text-right">{parseInt(w.itemCount)}</TableCell>
                    <TableCell className="text-right">{parseFloat(w.totalQuantity).toLocaleString('tr-TR')}</TableCell>
                    <TableCell className="text-right font-semibold">{formatTL(parseFloat(w.totalValue))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* En Cok Sevkiyat Yapilan Yerler */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">En Cok Sevkiyat Yapilan Yerler</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs">#</TableHead><TableHead className="text-xs">Hedef</TableHead>
                <TableHead className="text-xs text-right">Sevkiyat</TableHead><TableHead className="text-xs text-right">Maliyet</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {(detailed?.shipment?.topDestinations || []).map((d: any, i: number) => (
                  <TableRow key={d.destination || i}>
                    <TableCell className="text-muted-foreground font-semibold">{i+1}</TableCell>
                    <TableCell className="text-sm font-medium">{d.destination || '—'}</TableCell>
                    <TableCell className="text-right">{parseInt(d.count)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatTL(parseFloat(d.totalCost))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
