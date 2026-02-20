'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Activity, Search, RefreshCw, Clock, Users, Shield, CheckCircle, XCircle, AlertTriangle, Lock } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

function fmtDate(d: string | null) {
  if (!d) return '\u2014'
  return new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function fmtRelative(d: string | null) {
  if (!d) return '\u2014'
  const diff = Date.now() - new Date(d).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Az \u00f6nce'
  if (mins < 60) return mins + ' dk \u00f6nce'
  const hours = Math.floor(mins / 60)
  if (hours < 24) return hours + ' saat \u00f6nce'
  const days = Math.floor(hours / 24)
  if (days < 7) return days + ' g\u00fcn \u00f6nce'
  return fmtDate(d)
}

export default function UserLogsPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [tab, setTab] = useState('all')
  const { toast } = useToast()

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/users/logs')
      const json = await res.json()
      if (json.success) {
        setSessions(json.sessions || [])
        setStats(json.stats || {})
      }
    } catch {
      toast({ title: 'Hata', description: 'Log verileri y\u00fcklenemedi', variant: 'destructive' })
    } finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const filtered = useMemo(() => {
    let list = [...sessions]
    if (tab === 'success') list = list.filter(s => s.type === 'success')
    else if (tab === 'failed') list = list.filter(s => s.type === 'failed')
    if (search) {
      const s = search.toLowerCase()
      list = list.filter(ss => (ss.name || '').toLowerCase().includes(s) || (ss.email || '').toLowerCase().includes(s))
    }
    return list
  }, [sessions, search, tab])

  const successCount = sessions.filter(s => s.type === 'success').length
  const failedCount = sessions.filter(s => s.type === 'failed').length

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Aktivite Loglar\u0131</h1>
          <p className="text-sm text-muted-foreground">Oturum ge\u00e7mi\u015fi ve g\u00fcvenlik kay\u0131tlar\u0131</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-3.5 w-3.5 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Toplam Oturum</p><p className="text-xl font-bold">{stats.totalSessions || 0}</p></CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Ba\u015far\u0131l\u0131</p><p className="text-xl font-bold text-green-600">{stats.successfulLogins || 0}</p></CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Ba\u015far\u0131s\u0131z</p><p className="text-xl font-bold text-red-600">{stats.failedLogins || 0}</p></CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Benzersiz</p><p className="text-xl font-bold">{stats.uniqueUsers || 0}</p></CardContent></Card>
        <Card className="border-l-4 border-l-orange-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Bug\u00fcn</p><p className="text-xl font-bold">{stats.todaySessions || 0}</p></CardContent></Card>
        <Card className="border-l-4 border-l-emerald-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Aktif Kullan\u0131c\u0131</p><p className="text-xl font-bold text-emerald-600">{stats.activeUsers || 0}</p></CardContent></Card>
        <Card className="border-l-4 border-l-rose-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Kilitli Hesap</p><p className="text-xl font-bold text-rose-600">{stats.lockedUsers || 0}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Kullan\u0131c\u0131, email ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9" />
            </div>
            <Tabs value={tab} onValueChange={setTab} className="ml-auto">
              <TabsList className="h-9">
                <TabsTrigger value="all" className="text-xs h-7">T\u00fcm\u00fc ({sessions.length})</TabsTrigger>
                <TabsTrigger value="success" className="text-xs h-7">Ba\u015far\u0131l\u0131 ({successCount})</TabsTrigger>
                <TabsTrigger value="failed" className="text-xs h-7">Ba\u015far\u0131s\u0131z ({failedCount})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold w-8"></TableHead>
                  <TableHead className="text-xs font-semibold">Kullan\u0131c\u0131</TableHead>
                  <TableHead className="text-xs font-semibold">Email</TableHead>
                  <TableHead className="text-xs font-semibold">Rol</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Durum</TableHead>
                  <TableHead className="text-xs font-semibold">IP Adresi</TableHead>
                  <TableHead className="text-xs font-semibold">Tarih</TableHead>
                  <TableHead className="text-xs font-semibold">Oturum S\u00fcresi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
                )) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-12"><Activity className="h-10 w-10 mx-auto mb-2 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">Kay\u0131t bulunamad\u0131</p></TableCell></TableRow>
                ) : filtered.map(s => {
                  const isFailed = s.type === 'failed'
                  const expiresAt = s.expiresAt ? new Date(s.expiresAt) : null
                  const createdAt = s.createdAt ? new Date(s.createdAt) : null
                  let duration = '\u2014'
                  if (expiresAt && createdAt && !isFailed) {
                    const diffDays = Math.floor((expiresAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24))
                    duration = diffDays + ' g\u00fcn'
                  }
                  return (
                    <TableRow key={s.id} className={'hover:bg-muted/50 transition-colors' + (isFailed ? ' bg-red-50/50' : '')}>
                      <TableCell className="text-center">
                        {isFailed ? <XCircle className="h-4 w-4 text-red-500" /> : <CheckCircle className="h-4 w-4 text-green-500" />}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={'h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold ' + (isFailed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                            {(s.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-sm">{s.name || '\u2014'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.email || '\u2014'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{s.role || '\u2014'}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={isFailed ? 'bg-red-50 text-red-600 border-red-200 text-xs' : 'bg-green-50 text-green-600 border-green-200 text-xs'}>
                          {isFailed ? 'Ba\u015far\u0131s\u0131z' : 'Ba\u015far\u0131l\u0131'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">{s.ip || '\u2014'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{fmtRelative(s.createdAt)}</TableCell>
                      <TableCell className="text-xs">{isFailed ? '\u2014' : duration}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
