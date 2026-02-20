'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus, Search, MoreHorizontal, Eye, Edit, Trash2, Download,
  Building2, Users, Truck, AlertTriangle, TrendingUp, TrendingDown,
  Phone, Mail, ArrowUpDown, ArrowUp, ArrowDown, RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface CariAccount {
  id: string;
  code: string;
  name: string;
  type: string;
  phone?: string;
  email?: string;
  billingCity?: string;
  taxNumber?: string;
  currentBalance: number;
  creditLimit?: number;
  riskLevel?: string;
  isActive: boolean;
  createdAt?: string;
  movementCount?: number;
}

type SortField = 'code' | 'name' | 'type' | 'currentBalance' | 'createdAt';
type SortDir = 'asc' | 'desc';

const typeLabel: Record<string, string> = {
  MUSTERI: 'Müşteri', TEDARIKCI: 'Tedarikçi', PERSONEL: 'Personel',
  DIGER: 'Diğer', CUSTOMER: 'Müşteri', SUPPLIER: 'Tedarikçi',
  EMPLOYEE: 'Personel', OTHER: 'Diğer', BOTH: 'Müşteri/Tedarikçi',
  MUSTERI_TEDARIKCI: 'Müşteri/Tedarikçi', BANKA: 'Banka',
};

const typeColor: Record<string, string> = {
  MUSTERI: 'bg-blue-100 text-blue-700', TEDARIKCI: 'bg-purple-100 text-purple-700',
  PERSONEL: 'bg-emerald-100 text-emerald-700', DIGER: 'bg-gray-100 text-gray-700',
  CUSTOMER: 'bg-blue-100 text-blue-700', SUPPLIER: 'bg-purple-100 text-purple-700',
  EMPLOYEE: 'bg-emerald-100 text-emerald-700', OTHER: 'bg-gray-100 text-gray-700',
  BOTH: 'bg-indigo-100 text-indigo-700', MUSTERI_TEDARIKCI: 'bg-indigo-100 text-indigo-700',
  BANKA: 'bg-amber-100 text-amber-700',
};

function formatTL(amount: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(amount);
}

export default function CariKartlarPage() {
  const [accounts, setAccounts] = useState<CariAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const router = useRouter();
  const { toast } = useToast();

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/current-accounts');
      const data = await res.json();
      if (data.success && data.data) {
        setAccounts(data.data);
      } else {
        toast({ title: 'Hata', description: data.error || 'Veriler yüklenemedi', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Bağlantı Hatası', description: 'Sunucuya bağlanılamadı', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAccounts(); }, []);

  const filtered = useMemo(() => {
    let list = [...accounts];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(a =>
        a.name.toLowerCase().includes(s) ||
        a.code.toLowerCase().includes(s) ||
        a.phone?.includes(s) ||
        a.email?.toLowerCase().includes(s) ||
        a.taxNumber?.includes(s)
      );
    }
    if (typeFilter !== 'ALL') list = list.filter(a => a.type === typeFilter);
    if (statusFilter !== 'ALL') list = list.filter(a => statusFilter === 'ACTIVE' ? a.isActive : !a.isActive);

    list.sort((a, b) => {
      let av: any = a[sortField];
      let bv: any = b[sortField];
      if (sortField === 'currentBalance') { av = a.currentBalance || 0; bv = b.currentBalance || 0; }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [accounts, search, typeFilter, statusFilter, sortField, sortDir]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    return sortDir === 'asc' ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" hesabını silmek istediğinize emin misiniz?`)) return;
    try {
      const res = await fetch('/api/current-accounts/' + id, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setAccounts(prev => prev.filter(a => a.id !== id));
        toast({ title: 'Silindi', description: name + ' hesabı silindi' });
      } else {
        toast({ title: 'Hata', description: data.error || 'Silinemedi', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Hata', description: 'Silme işlemi başarısız', variant: 'destructive' });
    }
  };

  // Stats
  const stats = useMemo(() => {
    const total = accounts.length;
    const customers = accounts.filter(a => a.type === 'MUSTERI' || a.type === 'CUSTOMER').length;
    const suppliers = accounts.filter(a => a.type === 'TEDARIKCI' || a.type === 'SUPPLIER').length;
    const totalBalance = accounts.reduce((sum, a) => sum + (a.currentBalance || 0), 0);
    const receivable = accounts.filter(a => (a.currentBalance || 0) > 0).reduce((s, a) => s + a.currentBalance, 0);
    const payable = accounts.filter(a => (a.currentBalance || 0) < 0).reduce((s, a) => s + Math.abs(a.currentBalance), 0);
    const active = accounts.filter(a => a.isActive).length;
    return { total, customers, suppliers, totalBalance, receivable, payable, active };
  }, [accounts]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cari Kartlar</h1>
          <p className="text-sm text-muted-foreground">Müşteri ve tedarikçi hesaplarını yönetin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadAccounts} disabled={loading}>
            <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} />
            Yenile
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard/current-accounts/cards/new">
              <Plus className="h-4 w-4 mr-1" />
              Yeni Cari
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Hesap</p>
                <p className="text-2xl font-semibold">{stats.total}</p>
              </div>
              <Building2 className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Müşteri</p>
                <p className="text-2xl font-semibold">{stats.customers}</p>
              </div>
              <Users className="h-8 w-8 text-indigo-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Tedarikçi</p>
                <p className="text-2xl font-semibold">{stats.suppliers}</p>
              </div>
              <Truck className="h-8 w-8 text-purple-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Alacak</p>
                <p className="text-lg font-semibold text-green-600">{formatTL(stats.receivable)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Borç</p>
                <p className="text-lg font-semibold text-red-600">{formatTL(stats.payable)}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net Bakiye</p>
                <p className={'text-lg font-semibold ' + (stats.totalBalance >= 0 ? 'text-emerald-600' : 'text-red-600')}>
                  {formatTL(stats.totalBalance)}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-emerald-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Kod, ad, telefon, e-posta ara..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={v => { setTypeFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Tür" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Türler</SelectItem>
                <SelectItem value="MUSTERI">Müşteri</SelectItem>
                <SelectItem value="TEDARIKCI">Tedarikçi</SelectItem>
                <SelectItem value="MUSTERI_TEDARIKCI">Müşteri/Tedarikçi</SelectItem>
                <SelectItem value="PERSONEL">Personel</SelectItem>
                <SelectItem value="BANKA">Banka</SelectItem>
                <SelectItem value="DIGER">Diğer</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                <SelectItem value="ACTIVE">Aktif</SelectItem>
                <SelectItem value="INACTIVE">Pasif</SelectItem>
              </SelectContent>
            </Select>
            <div className="ml-auto text-sm text-muted-foreground">
              {filtered.length} sonuç
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[120px]">
                    <button onClick={() => handleSort('code')} className="flex items-center font-semibold text-xs uppercase tracking-wider hover:text-foreground transition-colors">
                      Kod <SortIcon field="code" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort('name')} className="flex items-center font-semibold text-xs uppercase tracking-wider hover:text-foreground transition-colors">
                      Hesap Adı <SortIcon field="name" />
                    </button>
                  </TableHead>
                  <TableHead className="w-[120px]">
                    <button onClick={() => handleSort('type')} className="flex items-center font-semibold text-xs uppercase tracking-wider hover:text-foreground transition-colors">
                      Tür <SortIcon field="type" />
                    </button>
                  </TableHead>
                  <TableHead className="w-[200px]">
                    <span className="font-semibold text-xs uppercase tracking-wider">İletişim</span>
                  </TableHead>
                  <TableHead className="w-[100px] text-center">
                    <span className="font-semibold text-xs uppercase tracking-wider">Şehir</span>
                  </TableHead>
                  <TableHead className="w-[150px] text-right">
                    <button onClick={() => handleSort('currentBalance')} className="flex items-center justify-end w-full font-semibold text-xs uppercase tracking-wider hover:text-foreground transition-colors">
                      Bakiye <SortIcon field="currentBalance" />
                    </button>
                  </TableHead>
                  <TableHead className="w-[80px] text-center">
                    <span className="font-semibold text-xs uppercase tracking-wider">Durum</span>
                  </TableHead>
                  <TableHead className="w-[50px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : paginated.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <Building2 className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
                      <p className="text-muted-foreground">Hesap bulunamadı</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginated.map(account => (
                    <TableRow
                      key={account.id}
                      className="group cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => router.push('/dashboard/current-accounts/cards/' + account.id)}
                    >
                      <TableCell>
                        <span className="font-mono text-sm font-medium text-primary hover:underline">
                          {account.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{account.name}</p>
                          {account.taxNumber && (
                            <p className="text-xs text-muted-foreground">VN: {account.taxNumber}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={'text-xs ' + (typeColor[account.type] || 'bg-gray-100 text-gray-700')}>
                          {typeLabel[account.type] || account.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          {account.phone && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="h-3 w-3 shrink-0" />
                              <span className="truncate">{account.phone}</span>
                            </div>
                          )}
                          {account.email && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Mail className="h-3 w-3 shrink-0" />
                              <span className="truncate max-w-[160px]">{account.email}</span>
                            </div>
                          )}
                          {!account.phone && !account.email && (
                            <span className="text-xs text-muted-foreground/50">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-sm">{account.billingCity || '—'}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={'font-semibold tabular-nums ' + ((account.currentBalance || 0) >= 0 ? 'text-green-600' : 'text-red-600')}>
                          {formatTL(account.currentBalance || 0)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={account.isActive ? 'default' : 'secondary'} className="text-xs">
                          {account.isActive ? 'Aktif' : 'Pasif'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={e => e.stopPropagation()}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => router.push('/dashboard/current-accounts/cards/' + account.id)}>
                              <Eye className="h-4 w-4 mr-2" /> Görüntüle
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={(e) => { e.stopPropagation(); handleDelete(account.id, account.name); }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" /> Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-sm text-muted-foreground">
                {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, filtered.length)} / {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                  Önceki
                </Button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = page <= 3 ? i + 1 : Math.min(page - 2 + i, totalPages);
                  if (p < 1 || p > totalPages) return null;
                  return (
                    <Button key={p} variant={page === p ? 'default' : 'outline'} size="sm" className="w-8 h-8" onClick={() => setPage(p)}>
                      {p}
                    </Button>
                  );
                })}
                <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
                  Sonraki
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
