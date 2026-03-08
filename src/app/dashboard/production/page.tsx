'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Factory, Plus, Search, RefreshCw, Eye } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Production } from '@/types/production';

const statusLabel: Record<string,string> = { 
  PLANNED:'Planlandı', 
  IN_PROGRESS:'Üretimde', 
  COMPLETED:'Tamamlandı', 
  CANCELLED:'İptal' 
};

const statusColor: Record<string,string> = { 
  PLANNED:'bg-blue-100 text-blue-700', 
  IN_PROGRESS:'bg-amber-100 text-amber-700', 
  COMPLETED:'bg-green-100 text-green-700', 
  CANCELLED:'bg-red-100 text-red-700' 
};

function formatDate(d: string | Date) { 
  return new Date(d).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}); 
}

function formatNum(n: number) { 
  return new Intl.NumberFormat('tr-TR').format(n); 
}

export default function ProductionPage() {
  const [productions, setProductions] = useState<Production[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { toast } = useToast();
  const router = useRouter();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/production');
      const json = await res.json();
      if (json.success) setProductions(json.data || []);
    } catch { 
      toast({ title: 'Hata', description: 'Veri yüklenemedi', variant: 'destructive' }); 
    }
    finally { setLoading(false); }
  };
  
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = [...productions];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(p => 
        (p.code||'').toLowerCase().includes(s) || 
        (p.outputProductName||'').toLowerCase().includes(s)
      );
    }
    if (statusFilter !== 'ALL') list = list.filter(p => p.status === statusFilter);
    return list;
  }, [productions, search, statusFilter]);

  const stats = useMemo(() => ({
    total: productions.length,
    planned: productions.filter(p => p.status === 'PLANNED').length,
    inProgress: productions.filter(p => p.status === 'IN_PROGRESS').length,
    completed: productions.filter(p => p.status === 'COMPLETED').length,
  }), [productions]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Üretim</h1>
          <p className="text-sm text-muted-foreground">Üretim emirlerini yönetin ve takip edin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
            <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard/production/new">
              <Plus className="h-4 w-4 mr-1" /> Yeni Üretim
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Toplam</p>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Planlanan</p>
            <p className="text-2xl font-semibold">{stats.planned}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Devam Eden</p>
            <p className="text-2xl font-semibold text-indigo-600">{stats.inProgress}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Tamamlanan</p>
            <p className="text-2xl font-semibold text-green-600">{stats.completed}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Kod veya ürün ara..." 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                className="pl-9" 
              />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="IN_PROGRESS">Üretimde</SelectItem>
                <SelectItem value="COMPLETED">Tamamlandı</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-sm text-muted-foreground">{filtered.length} sonuç</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold uppercase">Kod</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Çıktı Ürün</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-right">Planlanan</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-right">Gerçekleşen</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Tarih</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">İşlem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length:5}).map((_,i) => (
                  <TableRow key={i}>
                    {Array.from({length:7}).map((_,j)=>
                      <TableCell key={j}>
                        <div className="h-4 bg-muted animate-pulse rounded w-full"/>
                      </TableCell>
                    )}
                  </TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <Factory className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40"/>
                      <p className="text-muted-foreground">Üretim emri bulunamadı</p>
                    </TableCell>
                  </TableRow>
                ) : filtered.map(p => (
                  <TableRow key={p.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-mono text-sm font-medium text-primary">
                      {p.code}
                    </TableCell>
                    <TableCell className="font-medium">
                      {p.outputProductName || '—'}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {p.plannedOutputQuantity ? formatNum(p.plannedOutputQuantity) + ' kg' : '—'}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {p.actualOutputQuantity ? formatNum(p.actualOutputQuantity) + ' kg' : '—'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(p.plannedDate)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge 
                        variant="secondary" 
                        className={statusColor[p.status] || 'bg-gray-100 text-gray-700'}
                      >
                        {statusLabel[p.status] || p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/dashboard/production/${p.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
