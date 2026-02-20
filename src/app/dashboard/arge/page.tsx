'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Lightbulb, Microscope, Search, RefreshCw, DollarSign, CheckCircle, Clock, Activity } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function fmtDate(d: string) { return d ? new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; }
function fmtMoney(n: number) { return n ? (n / 1000000 >= 1 ? (n / 1000000).toFixed(1) + 'M₺' : (n / 1000).toFixed(0) + 'K₺') : '0'; }

const statusLabels: Record<string, string> = { active: 'Aktif', completed: 'Tamamlandı', planning: 'Planlama', testing: 'Test', review: 'İnceleme', on_hold: 'Beklemede', cancelled: 'İptal' };
const statusColors: Record<string, string> = { active: 'bg-blue-100 text-blue-700', completed: 'bg-green-100 text-green-700', planning: 'bg-gray-100 text-gray-700', testing: 'bg-purple-100 text-purple-700', review: 'bg-orange-100 text-orange-700', on_hold: 'bg-yellow-100 text-yellow-700', cancelled: 'bg-red-100 text-red-700' };
const categoryLabels: Record<string, string> = { product_development: 'Ürün Geliştirme', process_improvement: 'Süreç İyileştirme', material_research: 'Malzeme Araştırması', sustainability: 'Sürdürülebilirlik', innovation: 'İnovasyon' };
const priorityLabels: Record<string, string> = { strategic: 'Stratejik', high: 'Yüksek', medium: 'Orta', low: 'Düşük' };
const priorityColors: Record<string, string> = { strategic: 'bg-yellow-100 text-yellow-700', high: 'bg-red-100 text-red-700', medium: 'bg-blue-100 text-blue-700', low: 'bg-gray-100 text-gray-700' };

export default function RDPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/arge');
      const json = await res.json();
      if (json.success) {
        setProjects(json.data || []);
        setStats(json.stats || {});
      }
    } catch { toast({ title: 'Hata', description: 'Ar-Ge verileri yüklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = [...projects];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(p => (p.title || '').toLowerCase().includes(s) || (p.description || '').toLowerCase().includes(s));
    }
    if (statusFilter !== 'all') list = list.filter(p => p.status === statusFilter);
    if (categoryFilter !== 'all') list = list.filter(p => p.category === categoryFilter);
    return list;
  }, [projects, search, statusFilter, categoryFilter]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ar-Ge Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Araştırma geliştirme projeleri</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Proje</p><p className="text-2xl font-semibold">{stats.total || 0}</p>
          <p className="text-xs text-muted-foreground mt-1">{stats.active || 0} aktif</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Tamamlanan</p><p className="text-2xl font-semibold text-green-600">{stats.completed || 0}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Ar-Ge Bütçesi</p><p className="text-2xl font-semibold">{fmtMoney(parseFloat(stats.totalBudget || 0))}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-orange-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Harcanan</p><p className="text-2xl font-semibold text-orange-600">{fmtMoney(parseFloat(stats.totalSpent || 0))}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Proje adı, açıklama ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                {Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={v => setCategoryFilter(v)}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Kategori" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                {Object.entries(categoryLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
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
                  <TableHead className="text-xs font-semibold uppercase">Proje</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Kategori</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Öncelik</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">İlerleme</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-right">Bütçe</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-right">Harcanan</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Başlangıç</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Hedef Bitiş</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>{Array.from({length: 9}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-12"><Microscope className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Ar-Ge projesi bulunamadı</p></TableCell></TableRow>
                ) : filtered.map(p => (
                  <TableRow key={p.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <div><span className="font-medium">{p.title || '—'}</span></div>
                      <div className="text-xs text-muted-foreground max-w-[250px] truncate">{p.description || ''}</div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{categoryLabels[p.category] || p.category || '—'}</Badge></TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className={statusColors[p.status] || ''}>{statusLabels[p.status] || p.status || '—'}</Badge></TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className={priorityColors[p.priority] || ''}>{priorityLabels[p.priority] || p.priority || '—'}</Badge></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 min-w-[100px]">
                        <Progress value={p.progress || 0} className="h-2 flex-1" />
                        <span className="text-xs text-muted-foreground">{p.progress || 0}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm">{fmtMoney(p.budget || 0)}</TableCell>
                    <TableCell className="text-right text-sm">{fmtMoney(p.spent || 0)}</TableCell>
                    <TableCell className="text-sm">{fmtDate(p.startDate)}</TableCell>
                    <TableCell className="text-sm">{fmtDate(p.expectedEndDate)}</TableCell>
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
