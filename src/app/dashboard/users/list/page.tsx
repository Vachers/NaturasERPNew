'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Search, RefreshCw, Shield, UserCheck, Activity, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function fmtDate(d: string) { return d ? new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; }

const roleLabels: Record<string, string> = {
  super_admin: 'Süper Yönetici', admin: 'Yönetici', manager: 'Müdür', employee: 'Çalışan', viewer: 'Görüntüleyici'
};
const roleBadge = (r: string) => {
  const cls: Record<string, string> = { super_admin: 'bg-yellow-100 text-yellow-700', admin: 'bg-red-100 text-red-700', manager: 'bg-purple-100 text-purple-700', employee: 'bg-blue-100 text-blue-700', viewer: 'bg-gray-100 text-gray-700' };
  return <Badge variant="secondary" className={cls[r] || ''}>{roleLabels[r] || r}</Badge>;
};

export default function UsersListPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users');
      const json = await res.json();
      if (json.success) setUsers(json.data || []);
    } catch { toast({ title: 'Hata', description: 'Kullanıcılar yüklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = [...users];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(u => (u.username || '').toLowerCase().includes(s) || (u.email || '').toLowerCase().includes(s) || (u.firstName || '').toLowerCase().includes(s) || (u.lastName || '').toLowerCase().includes(s));
    }
    if (roleFilter !== 'all') list = list.filter(u => u.role === roleFilter);
    if (statusFilter !== 'all') list = list.filter(u => statusFilter === 'active' ? u.isActive : !u.isActive);
    return list;
  }, [users, search, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => u.isActive).length,
    admins: users.filter(u => u.role === 'admin' || u.role === 'super_admin').length,
    sessions: users.reduce((s, u) => s + parseInt(u.sessionCount || 0), 0),
  }), [users]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Kullanıcı Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Sistem kullanıcılarını yönetin</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Kullanıcı</p><p className="text-2xl font-semibold">{stats.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Aktif</p><p className="text-2xl font-semibold text-green-600">{stats.active}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Yönetici</p><p className="text-2xl font-semibold text-red-600">{stats.admins}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-indigo-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Aktif Oturum</p><p className="text-2xl font-semibold">{stats.sessions}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Kullanıcı adı, e-posta ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={roleFilter} onValueChange={v => setRoleFilter(v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Rol" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Roller</SelectItem>
                <SelectItem value="super_admin">Süper Yönetici</SelectItem>
                <SelectItem value="admin">Yönetici</SelectItem>
                <SelectItem value="manager">Müdür</SelectItem>
                <SelectItem value="employee">Çalışan</SelectItem>
                <SelectItem value="viewer">Görüntüleyici</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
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
                  <TableHead className="text-xs font-semibold uppercase">Kullanıcı Adı</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Ad Soyad</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">E-posta</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Telefon</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Rol</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Son Giriş</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Kayıt Tarihi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>{Array.from({length: 8}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-12"><Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Kullanıcı bulunamadı</p></TableCell></TableRow>
                ) : filtered.map(u => (
                  <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-mono text-sm font-medium">{u.username || '—'}</TableCell>
                    <TableCell className="font-medium">{(u.firstName || '') + ' ' + (u.lastName || '')}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{u.email || '—'}</TableCell>
                    <TableCell className="text-sm">{u.phone || '—'}</TableCell>
                    <TableCell>{roleBadge(u.role)}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                        {u.isActive ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{u.lastLogin ? fmtDate(u.lastLogin) : '—'}</TableCell>
                    <TableCell className="text-sm">{fmtDate(u.createdAt)}</TableCell>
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
