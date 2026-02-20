'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Search, RefreshCw, CheckCircle, Clock, XCircle, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function fmtDate(d: string) { return d ? new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; }
function fmtCurrency(n: number) { return n ? n.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) : '0'; }

const typeLabels: Record<string, string> = { teklif: 'Teklif', proforma: 'Proforma', loi: 'LOI', sozlesme: 'Sözleşme', fatura: 'Fatura', irsaliye: 'İrsaliye', diger: 'Diğer' };
const statusLabels: Record<string, string> = { draft: 'Taslak', pending: 'Beklemede', approved: 'Onaylandı', rejected: 'Reddedildi', active: 'Aktif' };
const statusColors: Record<string, string> = { draft: 'bg-gray-100 text-gray-700', pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700', active: 'bg-blue-100 text-blue-700' };

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/documents');
      const json = await res.json();
      if (json.success) setDocuments(json.data || []);
      else setDocuments([]);
    } catch { toast({ title: 'Hata', description: 'Belgeler yüklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = [...documents];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(d => (d.title || '').toLowerCase().includes(s) || (d.documentNumber || '').toLowerCase().includes(s) || (d.description || '').toLowerCase().includes(s));
    }
    if (typeFilter !== 'all') list = list.filter(d => d.type === typeFilter);
    if (statusFilter !== 'all') list = list.filter(d => d.status === statusFilter);
    return list;
  }, [documents, search, typeFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: documents.length,
    approved: documents.filter(d => d.status === 'approved').length,
    pending: documents.filter(d => d.status === 'pending').length,
    draft: documents.filter(d => d.status === 'draft').length,
  }), [documents]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Belgeler</h1>
          <p className="text-sm text-muted-foreground">İş belgelerinizi yönetin ve takip edin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
            <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Belge</p><p className="text-2xl font-semibold">{stats.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Onaylandı</p><p className="text-2xl font-semibold text-green-600">{stats.approved}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-yellow-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Beklemede</p><p className="text-2xl font-semibold text-yellow-600">{stats.pending}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-gray-400"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Taslak</p><p className="text-2xl font-semibold text-gray-600">{stats.draft}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Belge adı, numara ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={typeFilter} onValueChange={v => setTypeFilter(v)}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Tür" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                {Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                {Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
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
                  <TableHead className="text-xs font-semibold uppercase">Belge No</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Başlık</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Tür</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Açıklama</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Tarih</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>{Array.from({length: 6}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12"><FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Belge bulunamadı</p></TableCell></TableRow>
                ) : filtered.map(d => (
                  <TableRow key={d.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-mono text-sm font-medium">{d.documentNumber || d.id?.substring(0, 8) || '—'}</TableCell>
                    <TableCell className="font-medium">{d.title || '—'}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{typeLabels[d.type] || d.type || '—'}</Badge></TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={statusColors[d.status] || ''}>
                        {statusLabels[d.status] || d.status || '—'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{d.description || '—'}</TableCell>
                    <TableCell className="text-sm">{fmtDate(d.createdAt)}</TableCell>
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
