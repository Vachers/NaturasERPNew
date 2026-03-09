'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Search, Clock, RefreshCw, CreditCard, Upload, Download, Trash2,
  Mail, User, Edit, CheckCircle, XCircle, AlertCircle, MessageSquare,
  ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { formatCurrency } from '@/lib/current-accounts-utils';
import { CurrentAccount } from '@/types/current-accounts';

interface ActivityRecord {
  id: string;
  accountId: string;
  type: string;
  category: string;
  title: string;
  description?: string;
  amount?: number;
  currency?: string;
  documentNumber?: string;
  status: string;
  priority: string;
  userName: string;
  userRole?: string;
  createdAt: Date;
  metadata?: Record<string, any>;
  tags?: string[];
}

interface ActivityHistoryProps {
  account: CurrentAccount;
  onCountChange?: (count: number) => void;
  className?: string;
}


const CATEGORY_LABELS: Record<string, string> = {
  MALI: 'Mali', BELGE: 'Belge', ILETISIM: 'Iletisim',
  SISTEM: 'Sistem', KULLANICI_EYLEMI: 'Kullanici', GUVENLIK: 'Guvenlik',
};

const STATUS_LABELS: Record<string, string> = {
  BASARILI: 'Basarili', BEKLEMEDE: 'Beklemede', BASARISIZ: 'Basarisiz', IPTAL_EDILDI: 'Iptal',
};

const PRIORITY_LABELS: Record<string, string> = {
  DUSUK: 'Dusuk', ORTA: 'Orta', YUKSEK: 'Yuksek', KRITIK: 'Kritik',
};

const statusColor: Record<string, string> = {
  BASARILI: 'bg-green-100 text-green-700', BEKLEMEDE: 'bg-yellow-100 text-yellow-700',
  BASARISIZ: 'bg-red-100 text-red-700', IPTAL_EDILDI: 'bg-gray-100 text-gray-600',
};

const priorityColor: Record<string, string> = {
  DUSUK: 'bg-blue-50 text-blue-600', ORTA: 'bg-yellow-50 text-yellow-600',
  YUKSEK: 'bg-orange-50 text-orange-600', KRITIK: 'bg-red-50 text-red-600',
};

const categoryColor: Record<string, string> = {
  MALI: 'bg-emerald-50 text-emerald-700', BELGE: 'bg-blue-50 text-blue-700',
  ILETISIM: 'bg-purple-50 text-purple-700', SISTEM: 'bg-gray-50 text-gray-700',
  KULLANICI_EYLEMI: 'bg-indigo-50 text-indigo-700', GUVENLIK: 'bg-red-50 text-red-700',
};

function getIcon(type: string) {
  if (type.includes('ODEME_ALINDI')) return ArrowDownRight;
  if (type.includes('ODEME_YAPILDI')) return ArrowUpRight;
  if (type.includes('HAREKET')) return CreditCard;
  if (type.includes('BELGE_YUKLENDI')) return Upload;
  if (type.includes('BELGE_INDIRILDI')) return Download;
  if (type.includes('BELGE_SILINDI')) return Trash2;
  if (type.includes('ILETISIM')) return Mail;
  if (type.includes('KISI')) return User;
  if (type.includes('HESAP_GUNCELLENDI') || type.includes('HESAP_OLUSTURULDU')) return Edit;
  if (type.includes('AKTIF')) return CheckCircle;
  if (type.includes('PASIF')) return XCircle;
  if (type.includes('UYARI') || type.includes('KREDI')) return AlertCircle;
  if (type.includes('NOT')) return MessageSquare;
  return Clock;
}


export default function ActivityHistory({ account, onCountChange, className }: ActivityHistoryProps) {
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState('all');

  const fetchActivities = async () => {
    if (!account.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/current-accounts/' + account.id + '/activities');
      if (!res.ok) throw new Error('API hatasi: ' + res.status);
      const json = await res.json();
      const items = Array.isArray(json) ? json : (json.data || []);
      const mapped: ActivityRecord[] = items.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt),
      }));
      setActivities(mapped);
      if (onCountChange) onCountChange(mapped.length);
    } catch (err: any) {
      console.error('Activities fetch error:', err);
      setError(err.message);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchActivities(); }, [account.id]);

  const filtered = activities.filter(a => {
    if (search) {
      const s = search.toLowerCase();
      const match = a.title.toLowerCase().includes(s) || (a.description || '').toLowerCase().includes(s) || (a.userName || '').toLowerCase().includes(s);
      if (!match) return false;
    }
    if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (dateRange !== 'all') {
      const now = new Date();
      if (dateRange === 'today') {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        if (a.createdAt < today) return false;
      } else if (dateRange === 'week') {
        if (a.createdAt < new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)) return false;
      } else if (dateRange === 'month') {
        if (a.createdAt < new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)) return false;
      }
    }
    return true;
  });

  const stats = {
    total: activities.length,
    success: activities.filter(a => a.status === 'BASARILI').length,
    pending: activities.filter(a => a.status === 'BEKLEMEDE').length,
    failed: activities.filter(a => a.status === 'BASARISIZ').length,
    financial: activities.filter(a => a.category === 'MALI').length,
  };

  return (
    <div className={className}>
      {/* Stats row */}
      <div className="grid grid-cols-5 gap-3 mb-4">
        <div className="text-center p-2 rounded-lg bg-muted/50">
          <div className="text-xl font-bold">{stats.total}</div>
          <div className="text-[11px] text-muted-foreground">Toplam</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-green-50">
          <div className="text-xl font-bold text-green-600">{stats.success}</div>
          <div className="text-[11px] text-muted-foreground">Basarili</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-yellow-50">
          <div className="text-xl font-bold text-yellow-600">{stats.pending}</div>
          <div className="text-[11px] text-muted-foreground">Beklemede</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-red-50">
          <div className="text-xl font-bold text-red-600">{stats.failed}</div>
          <div className="text-[11px] text-muted-foreground">Basarisiz</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-emerald-50">
          <div className="text-xl font-bold text-emerald-600">{stats.financial}</div>
          <div className="text-[11px] text-muted-foreground">Mali</div>
        </div>
      </div>


      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[180px] max-w-[260px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Ara..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-8 text-sm" />
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tumu</SelectItem>
            <SelectItem value="today">Bugun</SelectItem>
            <SelectItem value="week">Son 7 Gun</SelectItem>
            <SelectItem value="month">Son 30 Gun</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[130px] h-8 text-xs"><SelectValue placeholder="Kategori" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tum Kategoriler</SelectItem>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue placeholder="Durum" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tum Durumlar</SelectItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" className="h-8 ml-auto" onClick={fetchActivities} disabled={loading}>
          <RefreshCw className={'h-3.5 w-3.5 mr-1' + (loading ? ' animate-spin' : '')} />
          Yenile
        </Button>
      </div>


      {/* Content */}
      {error ? (
        <div className="text-center py-8 text-sm text-red-500">
          <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-60" />
          <p>Aktiviteler yuklenirken hata: {error}</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={fetchActivities}>Tekrar Dene</Button>
        </div>
      ) : loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-muted animate-pulse rounded" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <Clock className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {activities.length === 0 ? 'Henuz aktivite kaydi bulunmuyor' : 'Filtrelere uygun aktivite bulunamadi'}
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[40px]"></TableHead>
                <TableHead className="text-xs font-semibold">Aktivite</TableHead>
                <TableHead className="text-xs font-semibold w-[100px]">Kategori</TableHead>
                <TableHead className="text-xs font-semibold w-[90px]">Durum</TableHead>
                <TableHead className="text-xs font-semibold w-[80px]">Oncelik</TableHead>
                <TableHead className="text-xs font-semibold w-[120px]">Kullanici</TableHead>
                <TableHead className="text-xs font-semibold w-[100px] text-right">Tutar</TableHead>
                <TableHead className="text-xs font-semibold w-[130px]">Tarih</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(activity => {
                const Icon = getIcon(activity.type);
                return (
                  <TableRow key={activity.id} className="hover:bg-muted/30">
                    <TableCell className="py-2">
                      <div className={'p-1.5 rounded-full w-fit ' + (statusColor[activity.status] || 'bg-gray-100 text-gray-600')}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <div>
                        <p className="text-sm font-medium">{activity.title}</p>
                        {activity.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{activity.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge variant="secondary" className={'text-[10px] ' + (categoryColor[activity.category] || '')}>
                        {CATEGORY_LABELS[activity.category] || activity.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge variant="secondary" className={'text-[10px] ' + (statusColor[activity.status] || '')}>
                        {STATUS_LABELS[activity.status] || activity.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge variant="outline" className={'text-[10px] ' + (priorityColor[activity.priority] || '')}>
                        {PRIORITY_LABELS[activity.priority] || activity.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2">
                      <span className="text-xs">{activity.userName || '\u2014'}</span>
                    </TableCell>
                    <TableCell className="py-2 text-right">
                      {activity.amount ? (
                        <span className="text-sm font-medium tabular-nums">{formatCurrency(activity.amount)}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">\u2014</span>
                      )}
                    </TableCell>
                    <TableCell className="py-2">
                      <span className="text-xs text-muted-foreground">
                        {activity.createdAt.toLocaleDateString('tr-TR')} {activity.createdAt.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="mt-2 text-xs text-muted-foreground text-right">
        {filtered.length} / {activities.length} kayit
      </div>
    </div>
  );
}
