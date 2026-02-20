'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield, Users, RefreshCw, Crown, Eye, UserCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const roleLabels: Record<string, string> = {
  super_admin: 'Süper Yönetici', admin: 'Yönetici', manager: 'Müdür', employee: 'Çalışan', viewer: 'Görüntüleyici'
};
const roleDesc: Record<string, string> = {
  super_admin: 'Tüm sistem yetkilerine sahip', admin: 'Yönetim paneli erişimi', manager: 'Departman yönetimi', employee: 'Standart kullanıcı', viewer: 'Sadece görüntüleme'
};
const roleIcons: Record<string, any> = { super_admin: Crown, admin: Shield, manager: UserCheck, employee: Users, viewer: Eye };
const roleColors: Record<string, string> = { super_admin: 'bg-yellow-100 text-yellow-700', admin: 'bg-red-100 text-red-700', manager: 'bg-purple-100 text-purple-700', employee: 'bg-blue-100 text-blue-700', viewer: 'bg-gray-100 text-gray-700' };

export default function RolesPage() {
  const [roleStats, setRoleStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users');
      const json = await res.json();
      if (json.success) {
        const users = json.data || [];
        const counts: Record<string, number> = {};
        users.forEach((u: any) => { counts[u.role] = (counts[u.role] || 0) + 1; });
        const stats = Object.entries(counts).map(([role, count]) => ({ role, count, label: roleLabels[role] || role, desc: roleDesc[role] || '', color: roleColors[role] || '' }));
        stats.sort((a, b) => b.count - a.count);
        setRoleStats(stats);
      }
    } catch { toast({ title: 'Hata', description: 'Veriler yüklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const totalUsers = roleStats.reduce((s, r) => s + r.count, 0);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Roller ve Yetkiler</h1>
          <p className="text-sm text-muted-foreground">Sistem rollerini ve kullanıcı dağılımını görüntüleyin</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Kullanıcı</p><p className="text-2xl font-semibold">{totalUsers}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Tanımlı Rol</p><p className="text-2xl font-semibold">{roleStats.length}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">En Yaygın Rol</p><p className="text-2xl font-semibold">{roleStats[0]?.label || '—'}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><p className="text-sm font-medium">Rol Dağılımı</p></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-semibold uppercase">Rol</TableHead>
                <TableHead className="text-xs font-semibold uppercase">Açıklama</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-center">Kullanıcı Sayısı</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-center">Oran</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? Array.from({length: 4}).map((_, i) => (
                <TableRow key={i}>{Array.from({length: 4}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
              )) : roleStats.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-12"><Shield className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Rol bulunamadı</p></TableCell></TableRow>
              ) : roleStats.map(r => {
                const Icon = roleIcons[r.role] || Users;
                return (
                  <TableRow key={r.role} className="hover:bg-muted/50">
                    <TableCell><div className="flex items-center gap-2"><Icon className="h-4 w-4" /><Badge variant="secondary" className={r.color}>{r.label}</Badge></div></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.desc}</TableCell>
                    <TableCell className="text-center font-semibold">{r.count}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{ width: `${totalUsers > 0 ? (r.count / totalUsers) * 100 : 0}%` }} /></div>
                        <span className="text-xs text-muted-foreground">{totalUsers > 0 ? ((r.count / totalUsers) * 100).toFixed(0) : 0}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
