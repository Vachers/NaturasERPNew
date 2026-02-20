'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ClipboardList, Search, RefreshCw, CheckCircle, Clock, AlertTriangle, Bug, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function fmtDate(d: string) { return d ? new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; }

const statusLabels: Record<string, string> = { OPEN: 'Açık', IN_PROGRESS: 'Devam Ediyor', REVIEW: 'İnceleme', COMPLETED: 'Tamamlandı', CANCELLED: 'İptal' };
const statusColors: Record<string, string> = { OPEN: 'bg-blue-100 text-blue-700', IN_PROGRESS: 'bg-yellow-100 text-yellow-700', REVIEW: 'bg-purple-100 text-purple-700', COMPLETED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };
const priorityLabels: Record<string, string> = { LOW: 'Düşük', MEDIUM: 'Orta', HIGH: 'Yüksek', URGENT: 'Acil' };
const priorityColors: Record<string, string> = { LOW: 'bg-gray-100 text-gray-700', MEDIUM: 'bg-blue-100 text-blue-700', HIGH: 'bg-orange-100 text-orange-700', URGENT: 'bg-red-100 text-red-700' };
const typeLabels: Record<string, string> = { TASK: 'Görev', BUG: 'Hata', FEATURE: 'Özellik' };
const typeIcons: Record<string, any> = { TASK: ClipboardList, BUG: Bug, FEATURE: Zap };

export default function TasksProjectsPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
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
    let list = [...tasks];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(t => (t.title || '').toLowerCase().includes(s) || (t.description || '').toLowerCase().includes(s));
    }
    if (statusFilter !== 'all') list = list.filter(t => t.status === statusFilter);
    if (priorityFilter !== 'all') list = list.filter(t => t.priority === priorityFilter);
    return list;
  }, [tasks, search, statusFilter, priorityFilter]);

  const stats = useMemo(() => ({
    total: tasks.length,
    open: tasks.filter(t => t.status === 'OPEN').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    completed: tasks.filter(t => t.status === 'COMPLETED').length,
  }), [tasks]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Görev Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Proje görevlerini takip edin</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Görev</p><p className="text-2xl font-semibold">{stats.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-yellow-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Açık</p><p className="text-2xl font-semibold text-yellow-600">{stats.open}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-orange-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Devam Eden</p><p className="text-2xl font-semibold text-orange-600">{stats.inProgress}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Tamamlanan</p><p className="text-2xl font-semibold text-green-600">{stats.completed}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Görev adı, açıklama ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                {Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={v => setPriorityFilter(v)}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Öncelik" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Öncelikler</SelectItem>
                {Object.entries(priorityLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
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
                  <TableHead className="text-xs font-semibold uppercase">Tür</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Öncelik</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Atanan</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Son Tarih</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Oluşturulma</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>{Array.from({length: 7}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-12"><ClipboardList className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Görev bulunamadı</p></TableCell></TableRow>
                ) : filtered.map(t => {
                  const TypeIcon = typeIcons[t.type] || ClipboardList;
                  return (
                    <TableRow key={t.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <div><span className="font-medium">{t.title || '—'}</span></div>
                        <div className="text-xs text-muted-foreground max-w-[300px] truncate">{t.description || ''}</div>
                      </TableCell>
                      <TableCell><div className="flex items-center gap-1"><TypeIcon className="h-3 w-3" /><span className="text-xs">{typeLabels[t.type] || t.type || '—'}</span></div></TableCell>
                      <TableCell className="text-center"><Badge variant="secondary" className={statusColors[t.status] || ''}>{statusLabels[t.status] || t.status || '—'}</Badge></TableCell>
                      <TableCell className="text-center"><Badge variant="secondary" className={priorityColors[t.priority] || ''}>{priorityLabels[t.priority] || t.priority || '—'}</Badge></TableCell>
                      <TableCell className="text-sm">{t.assignedToUser?.name || t.assignedTo || '—'}</TableCell>
                      <TableCell className="text-sm">{fmtDate(t.dueDate)}</TableCell>
                      <TableCell className="text-sm">{fmtDate(t.createdAt)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
