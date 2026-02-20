'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Search, RefreshCw, Building2, UserCheck, UserX, Plus } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

function formatDate(d: string) { return new Date(d).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}); }

export default function PersonnelPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [empRes, deptRes] = await Promise.all([
        fetch('/api/personnel'),
        fetch('/api/personnel/departments').catch(() => null),
      ]);
      const empJson = await empRes.json();
      if (empJson.success) setEmployees(empJson.data || []);

      if (deptRes) {
        const deptJson = await deptRes.json();
        if (deptJson.success) setDepartments(deptJson.data || []);
      }
    } catch { toast({ title: 'Hata', description: 'Veri yuklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let list = [...employees];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(e =>
        (e.firstName||'').toLowerCase().includes(s) ||
        (e.lastName||'').toLowerCase().includes(s) ||
        (e.email||'').toLowerCase().includes(s) ||
        (e.employeeCode||'').toLowerCase().includes(s)
      );
    }
    if (deptFilter !== 'ALL') list = list.filter(e => e.departmentId === deptFilter);
    if (statusFilter !== 'ALL') list = list.filter(e => statusFilter === 'ACTIVE' ? e.isActive : !e.isActive);
    return list;
  }, [employees, search, deptFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter(e => e.isActive).length,
    inactive: employees.filter(e => !e.isActive).length,
    deptCount: new Set(employees.map(e => e.departmentId).filter(Boolean)).size,
  }), [employees]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Personel</h1>
          <p className="text-sm text-muted-foreground">Calisan bilgilerini yonetin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
            <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
          </Button>
          <Button size="sm" asChild><Link href="/dashboard/personnel/employees/new"><Plus className="h-4 w-4 mr-1" /> Yeni Personel</Link></Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Personel</p><p className="text-2xl font-semibold">{stats.total}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Aktif</p><p className="text-2xl font-semibold text-green-600">{stats.active}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Pasif</p><p className="text-2xl font-semibold text-red-600">{stats.inactive}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-indigo-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Departman</p><p className="text-2xl font-semibold">{stats.deptCount}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Ad, soyad, e-posta veya sicil no ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            {departments.length > 0 && (
              <Select value={deptFilter} onValueChange={v => setDeptFilter(v)}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Departman" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tum Departmanlar</SelectItem>
                  {departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tum Durumlar</SelectItem>
                <SelectItem value="ACTIVE">Aktif</SelectItem>
                <SelectItem value="INACTIVE">Pasif</SelectItem>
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
                  <TableHead className="text-xs font-semibold uppercase">Sicil No</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Ad Soyad</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">E-posta</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Telefon</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Departman</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Pozisyon</TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold uppercase">Baslangic</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({length:5}).map((_,i) => (
                  <TableRow key={i}>{Array.from({length:8}).map((_,j)=><TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full"/></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-12"><Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40"/><p className="text-muted-foreground">Personel bulunamadi</p></TableCell></TableRow>
                ) : filtered.map(e => (
                  <TableRow key={e.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-mono text-sm font-medium">{e.employeeCode || '—'}</TableCell>
                    <TableCell className="font-medium">{(e.firstName || '') + ' ' + (e.lastName || '')}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.email || '—'}</TableCell>
                    <TableCell className="text-sm">{e.phone || '—'}</TableCell>
                    <TableCell className="text-sm">{e.department?.name || '—'}</TableCell>
                    <TableCell className="text-sm">{e.position?.name || e.position || '—'}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className={e.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                        {e.isActive ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{e.startDate ? formatDate(e.startDate) : e.createdAt ? formatDate(e.createdAt) : '—'}</TableCell>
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
