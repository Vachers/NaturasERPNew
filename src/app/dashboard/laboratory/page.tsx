'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FlaskConical, Search, RefreshCw, CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const statusLabel: Record<string,string> = { PENDING:'Bekliyor', PASSED:'Gecti', FAILED:'Kaldi' };
const statusColor: Record<string,string> = { PENDING:'bg-amber-100 text-amber-700', PASSED:'bg-green-100 text-green-700', FAILED:'bg-red-100 text-red-700' };
function formatDate(d: string) { return new Date(d).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}); }

export default function LaboratoryPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/laboratory');
      const json = await res.json();
      if (json.success) setResults(json.data || []);
    } catch { toast({ title: 'Hata', description: 'Veri yuklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = [...results];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(r => (r.sampleCode||'').toLowerCase().includes(s) || (r.product?.name||'').toLowerCase().includes(s) || (r.production?.code||'').toLowerCase().includes(s));
    }
    if (statusFilter !== 'ALL') list = list.filter(r => r.status === statusFilter);
    return list;
  }, [results, search, statusFilter]);

  const stats = useMemo(() => ({
    total: results.length,
    pending: results.filter(r => r.status === 'PENDING').length,
    passed: results.filter(r => r.status === 'PASSED').length,
    failed: results.filter(r => r.status === 'FAILED').length,
  }), [results]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Laboratuvar</h1>
          <p className="text-sm text-muted-foreground">Analiz sonuclarini goruntuleyin ve yonetin</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Analiz</p><p className="text-2xl font-semibold">{stats.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Bekleyen</p><p className="text-2xl font-semibold text-amber-600">{stats.pending}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Gecen</p><p className="text-2xl font-semibold text-green-600">{stats.passed}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Kalan</p><p className="text-2xl font-semibold text-red-600">{stats.failed}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Numune kodu, urun veya uretim kodu ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tum Durumlar</SelectItem>
                <SelectItem value="PENDING">Bekliyor</SelectItem>
                <SelectItem value="PASSED">Gecti</SelectItem>
                <SelectItem value="FAILED">Kaldi</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-sm text-muted-foreground">{filtered.length} sonuc</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold uppercase">Numune Kodu</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Urun</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Uretim Kodu</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Test Tarihi</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Notlar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length:5}).map((_,i) => (
                  <TableRow key={i}>{Array.from({length:6}).map((_,j)=><TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full"/></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12"><FlaskConical className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40"/><p className="text-muted-foreground">Analiz sonucu bulunamadi</p></TableCell></TableRow>
                ) : filtered.map(r => (
                  <TableRow key={r.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-mono text-sm font-medium">{r.sampleCode || '—'}</TableCell>
                    <TableCell className="font-medium">{r.product?.name || '—'}</TableCell>
                    <TableCell className="font-mono text-sm">{r.production?.code || '—'}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={statusColor[r.status] || 'bg-gray-100 text-gray-700'}>{statusLabel[r.status] || r.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{r.testDate ? formatDate(r.testDate) : r.createdAt ? formatDate(r.createdAt) : '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{r.notes || '—'}</TableCell>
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
