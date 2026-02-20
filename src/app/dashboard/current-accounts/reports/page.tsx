'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, TrendingUp, TrendingDown, RefreshCw, DollarSign, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const monthNames: Record<string,string> = { '01':'Oca','02':'Sub','03':'Mar','04':'Nis','05':'May','06':'Haz','07':'Tem','08':'Agu','09':'Eyl','10':'Eki','11':'Kas','12':'Ara' };
const typeLabel: Record<string,string> = { MUSTERI:'Musteri',TEDARIKCI:'Tedarikci',PERSONEL:'Personel',DIGER:'Diger',MUSTERI_TEDARIKCI:'Mus/Ted',BANKA:'Banka' };
function formatTL(n: number) { return new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',minimumFractionDigits:0}).format(n); }
function shortMonth(m: string) { const p = m.split('-'); return monthNames[p[1]] || p[1]; }

export default function CariReportsPage() {
  const [dashData, setDashData] = useState<any>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [dashRes, detailRes] = await Promise.all([
        fetch('/api/reports/dashboard'),
        fetch('/api/reports/detailed?type=cari'),
      ]);
      const dj = await dashRes.json();
      const dej = await detailRes.json();
      if (dj.success) setDashData(dj.data);
      if (dej.success) setDetailData(dej.data);
    } catch { toast({ title: 'Hata', description: 'Veri yuklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  if (loading) return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="h-8 w-48 bg-muted animate-pulse rounded" />
      <div className="grid gap-4 md:grid-cols-4">{Array.from({length:4}).map((_,i)=><div key={i} className="h-24 bg-muted animate-pulse rounded-lg"/>)}</div>
    </div>
  );

  const cari = dashData?.cari;
  const detail = detailData?.cari;
  const chartData = (detail?.monthlyMovements || []).map((m: any) => ({
    name: shortMonth(m.month), borc: parseFloat(m.debit), alacak: parseFloat(m.credit), hareket: parseInt(m.count),
  }));

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cari Hesap Raporlari</h1>
          <p className="text-sm text-muted-foreground">Borc-alacak analizi ve hesap raporlari</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={cn('h-4 w-4 mr-1', loading && 'animate-spin')} /> Yenile
        </Button>
      </div>

      {/* KPI */}
      {cari && (
        <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Toplam Hesap</p>
            <p className="text-2xl font-semibold">{cari.totalAccounts}</p>
            <p className="text-xs text-muted-foreground">{cari.customerCount} musteri · {cari.supplierCount} tedarikci</p>
          </CardContent></Card>
          <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Toplam Alacak</p>
            <p className="text-xl font-semibold text-green-600">{formatTL(cari.totalReceivable)}</p>
          </CardContent></Card>
          <Card className="border-l-4 border-l-red-500"><CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Toplam Borc</p>
            <p className="text-xl font-semibold text-red-600">{formatTL(cari.totalPayable)}</p>
          </CardContent></Card>
          <Card className="border-l-4 border-l-purple-500"><CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Net Bakiye</p>
            <p className={'text-xl font-semibold ' + (cari.netBalance >= 0 ? 'text-green-600' : 'text-red-600')}>{formatTL(cari.netBalance)}</p>
          </CardContent></Card>
        </div>
      )}

      {/* Chart */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Aylik Borc-Alacak Hareketleri (12 Ay)</CardTitle></CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} tickFormatter={(v: number) => v>=1000?(v/1000).toFixed(0)+'K':String(v)} />
                <Tooltip formatter={(v: number) => formatTL(v)} />
                <Bar dataKey="borc" name="Borc" fill="#ef4444" radius={[2,2,0,0]} />
                <Bar dataKey="alacak" name="Alacak" fill="#22c55e" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">Henuz hareket verisi yok</div>}
        </CardContent>
      </Card>

      {/* Tables */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-green-500" /> En Yuksek Alacaklar</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs">Kod</TableHead><TableHead className="text-xs">Ad</TableHead><TableHead className="text-xs text-right">Bakiye</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {(detail?.topDebtors || []).length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-6 text-muted-foreground">Veri yok</TableCell></TableRow>
                ) : (detail?.topDebtors || []).map((a: any) => (
                  <TableRow key={a.id}><TableCell className="font-mono text-sm">{a.code}</TableCell><TableCell className="text-sm">{a.name}</TableCell>
                  <TableCell className="text-right font-semibold text-green-600">{formatTL(parseFloat(a.currentBalance))}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><TrendingDown className="h-4 w-4 text-red-500" /> En Yuksek Borclar</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs">Kod</TableHead><TableHead className="text-xs">Ad</TableHead><TableHead className="text-xs text-right">Bakiye</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {(detail?.topCreditors || []).length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-6 text-muted-foreground">Veri yok</TableCell></TableRow>
                ) : (detail?.topCreditors || []).map((a: any) => (
                  <TableRow key={a.id}><TableCell className="font-mono text-sm">{a.code}</TableCell><TableCell className="text-sm">{a.name}</TableCell>
                  <TableCell className="text-right font-semibold text-red-600">{formatTL(parseFloat(a.currentBalance))}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
