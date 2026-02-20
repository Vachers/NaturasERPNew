'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ClipboardList, Search, RefreshCw, UserCheck, Clock, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function fmtDate(d: string) { return d ? new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; }

const statusLabels: Record<string, string> = { OPEN: 'Açık', IN_PROGRESS: 'Devam Ediyor', REVIEW: 'İnceleme', COMPLETED: 'Tamamlandı', CANCELLED: 'İptal' };
const statusColors: Record<string, string> = { OPEN: 'bg-blue-100 text-blue-700', IN_PROGRESS: 'bg-yellow-100 text-yellow-700', REVIEW: 'bg-purple-100 text-purple-700', COMPLETED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };
const priorityLabels: Record<string, string> = { LOW: 'Düşük', MEDIUM: 'Orta', HIGH: 'Yüksek', URGENT: 'Acil' };
const priorityColors: Record<string, string> = { LOW: 'bg-gray-100 text-gray-700', MEDIUM: 'bg-blue-100 text-blue-700', HIGH: 'bg-orange-100 text-orange-700', URGENT: 'bg-red-100 text-red-700' };

export default function TaskAssignmentsPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/tasks?limit=100');
      const json = await res.json();
      if (json.success) setTasks(json.data || []);
    } catch { toast({ title: 'Hata', description: 'Görevler yüklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = tasks.filter(t => t.assignedTo || t.assignedToUser?.name);
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(t => (t.title || '').toLowerCase().includes(s) || (t.assignedToUser?.name || '').toLowerCase().includes(s));
    }
    if (statusFilter !== 'all') list = list.filter(t => t.status === statusFilter);
    return list;
  }, [tasks, search, statusFilter]);

  const assignees = useMemo(() => {
    const map = new Map<string, { name: string; total: number; completed: number; inProgress: number }>();
    tasks.forEach(t => {
      const name = t.assignedToUser?.name || t.assignedTo || 'Atanmamış';
      if (!map.has(name)) map.set(name, { name, total: 0, completed: 0, inProgress: 0 });
      const a = map.get(name)!;
      a.total++;
      if (t.status === 'COMPLETED') a.completed++;
      if (t.status === 'IN_PROGRESS') a.inProgress++;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [tasks]);

  const stats = useMemo(() => ({
    total: tasks.length,
    assigned: tasks.filter(t => t.assignedTo).length,
    unassigned: tasks.filter(t => !t.assignedTo).length,
    overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED').length,
  }), [tasks]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Görev Atamaları</h1>
          <p className="text-sm text-muted-foreground">Görev atamalarını ve iş yükünü takip edin</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Görev</p><p className="text-2xl font-semibold">{stats.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Atanmış</p><p className="text-2xl font-semibold text-green-600">{stats.assigned}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-yellow-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Atanmamış</p><p className="text-2xl font-semibold text-yellow-600">{stats.unassigned}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Gecikmiş</p><p className="text-2xl font-semibold text-red-600">{stats.overdue}</p>
        </CardContent></Card>
      </div>

      {assignees.length > 0 && (
        <Card>
          <CardHeader className="pb-3"><p className="text-sm font-medium">Kişi Bazlı İş Yükü</p></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold uppercase">Kişi</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Toplam</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Devam Eden</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Tamamlanan</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Oran</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignees.map(a => (
                  <TableRow key={a.name} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{a.name}</TableCell>
                    <TableCell className="text-center">{a.total}</TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className="bg-yellow-100 text-yellow-700">{a.inProgress}</Badge></TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className="bg-green-100 text-green-700">{a.completed}</Badge></TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{ width: (a.total > 0 ? (a.completed / a.total) * 100 : 0) + '%' }} /></div>
                        <span className="text-xs">{a.total > 0 ? ((a.completed / a.total) * 100).toFixed(0) : 0}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Görev, kişi ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Durum" /></SelectTrigger>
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
                  <TableHead className="text-xs font-semibold uppercase">Görev</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Atanan Kişi</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Öncelik</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Son Tarih</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>{Array.from({length: 5}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-12"><UserCheck className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Atanmış görev bulunamadı</p></TableCell></TableRow>
                ) : filtered.map(t => (
                  <TableRow key={t.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <div><span className="font-medium">{t.title || '—'}</span></div>
                      <div className="text-xs text-muted-foreground max-w-[300px] truncate">{t.description || ''}</div>
                    </TableCell>
                    <TableCell className="font-medium">{t.assignedToUser?.name || t.assignedTo || '—'}</TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className={statusColors[t.status] || ''}>{statusLabels[t.status] || t.status || '—'}</Badge></TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className={priorityColors[t.priority] || ''}>{priorityLabels[t.priority] || t.priority || '—'}</Badge></TableCell>
                    <TableCell className="text-sm">{fmtDate(t.dueDate)}</TableCell>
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
