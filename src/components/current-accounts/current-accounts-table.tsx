'use client';

import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Building2,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, CurrentAccountType, CurrentAccountCategory, RiskLevel, AccountStatus } from '@/types/current-accounts';
import { formatCurrency, formatDate, formatAccountType, getRiskLevelColor } from '@/lib/current-accounts-utils';
import { ExportOptions } from './export-options';

interface CurrentAccountsTableProps {
  accounts: CurrentAccount[];
  loading?: boolean;
  onEdit?: (account: CurrentAccount) => void;
  onDelete?: (accountId: string) => void;
  onExport?: (accountIds: string[]) => void;
}

type SortField = keyof CurrentAccount | 'balance' | 'riskLevel' | 'type';
type SortDirection = 'asc' | 'desc';

export function CurrentAccountsTable({
  accounts,
  loading = false,
  onEdit,
  onDelete,
  onExport
}: CurrentAccountsTableProps) {
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<CurrentAccountType | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'ALL'>('ALL');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'ALL'>('ALL');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter and sort accounts
  const filteredAndSortedAccounts = useMemo(() => {
    let filtered = accounts;

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(account =>
        account.name.toLowerCase().includes(searchLower) ||
        account.code.toLowerCase().includes(searchLower) ||
        account.contactInfo.email?.toLowerCase().includes(searchLower) ||
        account.taxInfo.taxNumber?.includes(searchTerm) ||
        account.contactInfo.phone?.includes(searchTerm)
      );
    }

    // Type filter
    if (typeFilter !== 'ALL') {
      filtered = filtered.filter(account => account.type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(account => account.status === statusFilter);
    }

    // Risk filter
    if (riskFilter !== 'ALL') {
      filtered = filtered.filter(account => account.riskLevel === riskFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any = a[sortField as keyof CurrentAccount];
      let bValue: any = b[sortField as keyof CurrentAccount];

      // Handle special fields
      if (sortField === 'balance') {
        aValue = a.currentBalance;
        bValue = b.currentBalance;
      } else if (sortField === 'riskLevel') {
        const riskOrder = { [RiskLevel.LOW]: 1, [RiskLevel.MEDIUM]: 2, [RiskLevel.HIGH]: 3, [RiskLevel.CRITICAL]: 4 };
        aValue = riskOrder[a.riskLevel];
        bValue = riskOrder[b.riskLevel];
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [accounts, searchTerm, typeFilter, statusFilter, riskFilter, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedAccounts.length / pageSize);
  const paginatedAccounts = filteredAndSortedAccounts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = () => {
    if (selectedAccounts.length === paginatedAccounts.length) {
      setSelectedAccounts([]);
    } else {
      setSelectedAccounts(paginatedAccounts.map(account => account.id));
    }
  };

  const handleSelectAccount = (accountId: string) => {
    setSelectedAccounts(prev =>
      prev.includes(accountId)
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    );
  };

  const getRiskBadge = (riskLevel: RiskLevel) => {
    const colorMap = {
      [RiskLevel.LOW]: 'bg-green-100 text-green-800 border-green-200',
      [RiskLevel.MEDIUM]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      [RiskLevel.HIGH]: 'bg-orange-100 text-orange-800 border-orange-200',
      [RiskLevel.CRITICAL]: 'bg-red-100 text-red-800 border-red-200'
    };

    const labelMap = {
      [RiskLevel.LOW]: 'Düşük',
      [RiskLevel.MEDIUM]: 'Orta',
      [RiskLevel.HIGH]: 'Yüksek',
      [RiskLevel.CRITICAL]: 'Kritik'
    };

    return (
      <Badge variant="outline" className={colorMap[riskLevel]}>
        {labelMap[riskLevel]}
      </Badge>
    );
  };

  const getStatusBadge = (status: AccountStatus) => {
    const colorMap = {
      [AccountStatus.ACTIVE]: 'bg-green-100 text-green-800 border-green-200',
      [AccountStatus.INACTIVE]: 'bg-gray-100 text-gray-800 border-gray-200',
      [AccountStatus.SUSPENDED]: 'bg-orange-100 text-orange-800 border-orange-200',
      [AccountStatus.CLOSED]: 'bg-red-100 text-red-800 border-red-200'
    };

    const labelMap = {
      [AccountStatus.ACTIVE]: 'Aktif',
      [AccountStatus.INACTIVE]: 'Pasif',
      [AccountStatus.SUSPENDED]: 'Askıda',
      [AccountStatus.CLOSED]: 'Kapalı'
    };

    return (
      <Badge variant="outline" className={colorMap[status]}>
        {labelMap[status]}
      </Badge>
    );
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === 'asc' ? 
      <ArrowUp className="ml-2 h-4 w-4" /> : 
      <ArrowDown className="ml-2 h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="w-64 h-10 bg-muted animate-pulse rounded"></div>
          <div className="flex space-x-2">
            <div className="w-24 h-10 bg-muted animate-pulse rounded"></div>
            <div className="w-24 h-10 bg-muted animate-pulse rounded"></div>
          </div>
        </div>
        
        <div className="border rounded-lg">
          <div className="h-12 bg-muted animate-pulse"></div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 border-t bg-muted/50 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Hesap ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 pl-8"
            />
          </div>
          
          <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as CurrentAccountType | 'ALL')}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Tür" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Türler</SelectItem>
              {Object.values(CurrentAccountType).map((type) => (
                <SelectItem key={type} value={type}>
                  {formatAccountType(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as AccountStatus | 'ALL')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Durum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Durumlar</SelectItem>
              <SelectItem value={AccountStatus.ACTIVE}>Aktif</SelectItem>
              <SelectItem value={AccountStatus.INACTIVE}>Pasif</SelectItem>
              <SelectItem value={AccountStatus.SUSPENDED}>Askıda</SelectItem>
              <SelectItem value={AccountStatus.CLOSED}>Kapalı</SelectItem>
            </SelectContent>
          </Select>

          <Select value={riskFilter} onValueChange={(value) => setRiskFilter(value as RiskLevel | 'ALL')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Risk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Riskler</SelectItem>
              <SelectItem value={RiskLevel.LOW}>Düşük</SelectItem>
              <SelectItem value={RiskLevel.MEDIUM}>Orta</SelectItem>
              <SelectItem value={RiskLevel.HIGH}>Yüksek</SelectItem>
              <SelectItem value={RiskLevel.CRITICAL}>Kritik</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <ExportOptions
            data={filteredAndSortedAccounts.filter(acc => selectedAccounts.includes(acc.id))}
            dataType="accounts"
            fileName="cari_hesaplar"
            disabled={selectedAccounts.length === 0}
          />
          {selectedAccounts.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedAccounts([])}
            >
              Seçimi Temizle
            </Button>
          )}
          
          <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedAccounts.length === paginatedAccounts.length && paginatedAccounts.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('code')}
                  className="h-auto p-0 font-semibold"
                >
                  Kod
                  {getSortIcon('code')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('name')}
                  className="h-auto p-0 font-semibold"
                >
                  Hesap Adı
                  {getSortIcon('name')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('type')}
                  className="h-auto p-0 font-semibold"
                >
                  Tür
                  {getSortIcon('type')}
                </Button>
              </TableHead>
              <TableHead>İletişim</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('balance')}
                  className="h-auto p-0 font-semibold"
                >
                  Bakiye
                  {getSortIcon('balance')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('riskLevel')}
                  className="h-auto p-0 font-semibold"
                >
                  Risk
                  {getSortIcon('riskLevel')}
                </Button>
              </TableHead>
              <TableHead>Durum</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedAccounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8">
                  <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">Hesap bulunamadı</p>
                </TableCell>
              </TableRow>
            ) : (
              paginatedAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedAccounts.includes(account.id)}
                      onCheckedChange={() => handleSelectAccount(account.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{account.code}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{account.name}</div>
                      {account.taxInfo.taxNumber && (
                        <div className="text-sm text-muted-foreground">
                          VN: {account.taxInfo.taxNumber}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {formatAccountType(account.type)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {account.contactInfo.phone && (
                        <div className="flex items-center text-sm">
                          <Phone className="h-3 w-3 mr-1" />
                          {account.contactInfo.phone}
                        </div>
                      )}
                      {account.contactInfo.email && (
                        <div className="flex items-center text-sm">
                          <Mail className="h-3 w-3 mr-1" />
                          {account.contactInfo.email}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className={`font-medium ${
                        account.currentBalance >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatCurrency(account.currentBalance)}
                      </div>
                      {account.overdueAmount && account.overdueAmount > 0 && (
                        <div className="flex items-center text-orange-600 text-sm">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Vade: {formatCurrency(account.overdueAmount)}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getRiskBadge(account.riskLevel)}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(account.status)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/current-accounts/cards/${account.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            Görüntüle
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit?.(account)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Düzenle
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => onDelete?.(account.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Sil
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
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Toplam {filteredAndSortedAccounts.length} hesaptan {((currentPage - 1) * pageSize) + 1}-
            {Math.min(currentPage * pageSize, filteredAndSortedAccounts.length)} arası gösteriliyor
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Önceki
            </Button>
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = currentPage <= 3 ? i + 1 : currentPage - 2 + i;
                if (page > totalPages) return null;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8"
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Sonraki
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}