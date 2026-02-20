'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Shield, Users, RefreshCw, Crown, Eye, UserCheck, Settings } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

const roleDefs: Record<string, { label: string; desc: string; icon: any; color: string; perms: string[] }> = {
  ADMIN: {
    label: 'Y\u00f6netici', desc: 'T\u00fcm sistem yetkilerine sahip, kullan\u0131c\u0131 y\u00f6netimi yapabilir',
    icon: Crown, color: 'bg-red-100 text-red-700 border-red-200',
    perms: ['T\u00fcm mod\u00fcller', 'Kullan\u0131c\u0131 y\u00f6netimi', 'Sistem ayarlar\u0131', 'Raporlar', 'Veri silme']
  },
  MANAGER: {
    label: 'M\u00fcd\u00fcr', desc: 'Departman y\u00f6netimi ve raporlama yetkisi',
    icon: UserCheck, color: 'bg-purple-100 text-purple-700 border-purple-200',
    perms: ['Departman mod\u00fclleri', 'Raporlar', 'Veri ekleme/d\u00fczenleme', 'Onay i\u015flemleri']
  },
  USER: {
    label: 'Kullan\u0131c\u0131', desc: 'Standart kullan\u0131c\u0131, g\u00fcnl\u00fck i\u015flemler',
    icon: Users, color: 'bg-blue-100 text-blue-700 border-blue-200',
    perms: ['Veri g\u00f6r\u00fcnt\u00fcleme', 'Veri ekleme', 'Kendi profilini d\u00fczenleme']
  },
  VIEWER: {
    label: 'G\u00f6r\u00fcnt\u00fcleyici', desc: 'Sadece g\u00f6r\u00fcnt\u00fcleme yetkisi',
    icon: Eye, color: 'bg-gray-100 text-gray-600 border-gray-200',
    perms: ['Veri g\u00f6r\u00fcnt\u00fcleme', 'Raporlar\u0131 g\u00f6r\u00fcnt\u00fcleme']
  },
}

export default function RolesPage() {
  const [roleStats, setRoleStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/users')
      const json = await res.json()
      if (json.success) {
        const stats = (json.roleStats || []).map((rs: any) => ({
          ...rs,
          ...roleDefs[rs.role] || { label: rs.role, desc: '', icon: Users, color: 'bg-gray-100 text-gray-600', perms: [] }
        }))
        stats.sort((a: any, b: any) => parseInt(b.count) - parseInt(a.count))
        setRoleStats(stats)
      }
    } catch {
      toast({ title: 'Hata', description: 'Veriler y\u00fcklenemedi', variant: 'destructive' })
    } finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const totalUsers = roleStats.reduce((s, r) => s + parseInt(r.count), 0)

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Roller ve Yetkiler</h1>
          <p className="text-sm text-muted-foreground">Sistem rollerini ve yetki da\u011f\u0131l\u0131m\u0131n\u0131 g\u00f6r\u00fcnt\u00fcleyin</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={'h-3.5 w-3.5 mr-1' + (loading ? ' animate-spin' : '')} /> Yenile
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Toplam Kullan\u0131c\u0131</p><p className="text-xl font-bold">{totalUsers}</p></CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Tan\u0131ml\u0131 Rol</p><p className="text-xl font-bold">{Object.keys(roleDefs).length}</p></CardContent></Card>
        <Card className="border-l-4 border-l-green-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">En Yayg\u0131n</p><p className="text-xl font-bold">{roleStats[0]?.label || '\u2014'}</p></CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Y\u00f6netici Say\u0131s\u0131</p><p className="text-xl font-bold text-red-600">{roleStats.find(r => r.role === 'ADMIN')?.count || 0}</p></CardContent></Card>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(roleDefs).map(([key, def]) => {
          const stat = roleStats.find(r => r.role === key)
          const count = stat ? parseInt(stat.count) : 0
          const activeCount = stat ? parseInt(stat.active) : 0
          const Icon = def.icon
          const pct = totalUsers > 0 ? ((count / totalUsers) * 100).toFixed(0) : '0'

          return (
            <Card key={key} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ' + def.color}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="outline" className={'text-xs font-medium ' + def.color}>{def.label}</Badge>
                      <span className="text-lg font-bold">{count}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">{def.desc}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: pct + '%' }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{pct}%</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {def.perms.map((p, i) => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 bg-muted rounded text-muted-foreground">{p}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Summary Table */}
      <Card>
        <CardHeader className="pb-3"><p className="text-sm font-medium">Rol Da\u011f\u0131l\u0131m Tablosu</p></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-semibold">Rol</TableHead>
                <TableHead className="text-xs font-semibold">A\u00e7\u0131klama</TableHead>
                <TableHead className="text-xs font-semibold text-center">Toplam</TableHead>
                <TableHead className="text-xs font-semibold text-center">Aktif</TableHead>
                <TableHead className="text-xs font-semibold text-center">Oran</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>)}</TableRow>
              )) : Object.entries(roleDefs).map(([key, def]) => {
                const stat = roleStats.find(r => r.role === key)
                const count = stat ? parseInt(stat.count) : 0
                const activeCount = stat ? parseInt(stat.active) : 0
                const pct = totalUsers > 0 ? ((count / totalUsers) * 100).toFixed(0) : '0'
                const Icon = def.icon
                return (
                  <TableRow key={key} className="hover:bg-muted/50">
                    <TableCell><div className="flex items-center gap-2"><Icon className="h-4 w-4 text-muted-foreground" /><Badge variant="outline" className={'text-xs ' + def.color}>{def.label}</Badge></div></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{def.desc}</TableCell>
                    <TableCell className="text-center font-semibold">{count}</TableCell>
                    <TableCell className="text-center text-green-600">{activeCount}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{ width: pct + '%' }} /></div>
                        <span className="text-xs text-muted-foreground">{pct}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
