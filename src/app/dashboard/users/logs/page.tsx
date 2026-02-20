'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, Search, RefreshCw, Clock, Users, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function fmtDate(d: string) { return d ? new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'; }

export default function UserLogsPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('sessions');
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users/logs');
      const json = await res.json();
      if (json.success) {
        setSessions(json.sessions || []);
        setActivities(json.activities || []);
      }
    } catch { toast({ title: 'Hata', description: 'Log verileri yüklenemedi', variant: 'destructive' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const filteredSessions = useMemo(() => {
    if (!search) return sessions;
    const s = search.toLowerCase();
    return sessions.filter(ss => (ss.username || '').toLowerCase().includes(s) || (ss.email || '').toLowerCase().includes(s));
  }, [sessions, search]);

  const filteredActivities = useMemo(() => {
    if (!search) return activities;
    const s = search.toLowerCase();
    return activities.filter(a => (a.action || '').toLowerCase().includes(s) || (a.description || '').toLowerCase().includes(s) || (a.performedBy || '').toLowerCase().includes(s));
  }, [activities, search]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Aktivite Logları</h1>
          <p className="text-sm text-muted-foreground">Sistem oturumları ve aktivite kayıtları</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Toplam Oturum</p><p className="text-2xl font-semibold">{sessions.length}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Aktivite Kaydı</p><p className="text-2xl font-semibold">{activities.length}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Benzersiz Kullanıcı</p><p className="text-2xl font-semibold">{new Set(sessions.map(s => s.userId)).size}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-orange-500"><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Bugünkü Oturum</p><p className="text-2xl font-semibold">{sessions.filter(s => new Date(s.createdAt).toDateString() === new Date().toDateString()).length}</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Kullanıcı, işlem ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="sessions">Oturumlar ({filteredSessions.length})</TabsTrigger>
              <TabsTrigger value="activities">Aktiviteler ({filteredActivities.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="sessions">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs font-semibold uppercase">Kullanıcı</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">E-posta</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Rol</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Oturum Başlangıcı</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Bitiş</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? Array.from({length: 5}).map((_, i) => (
                      <TableRow key={i}>{Array.from({length: 5}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                    )) : filteredSessions.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-12"><Activity className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Oturum kaydı bulunamadı</p></TableCell></TableRow>
                    ) : filteredSessions.map(s => (
                      <TableRow key={s.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{s.username || (s.firstName ? s.firstName + ' ' + s.lastName : '—')}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{s.email || '—'}</TableCell>
                        <TableCell><Badge variant="secondary" className="text-xs">{s.role || '—'}</Badge></TableCell>
                        <TableCell className="text-sm">{fmtDate(s.createdAt)}</TableCell>
                        <TableCell className="text-sm">{fmtDate(s.expiresAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="activities">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs font-semibold uppercase">İşlem</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Açıklama</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Yapan</TableHead>
                      <TableHead className="text-xs font-semibold uppercase">Tarih</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? Array.from({length: 5}).map((_, i) => (
                      <TableRow key={i}>{Array.from({length: 4}).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                    )) : filteredActivities.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-12"><Clock className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" /><p className="text-muted-foreground">Aktivite kaydı bulunamadı</p></TableCell></TableRow>
                    ) : filteredActivities.map(a => (
                      <TableRow key={a.id} className="hover:bg-muted/50">
                        <TableCell><Badge variant="outline" className="text-xs">{a.action || '—'}</Badge></TableCell>
                        <TableCell className="text-sm max-w-[300px] truncate">{a.description || '—'}</TableCell>
                        <TableCell className="text-sm">{a.performedBy || '—'}</TableCell>
                        <TableCell className="text-sm">{fmtDate(a.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
