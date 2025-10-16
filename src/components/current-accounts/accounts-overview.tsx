'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Building2,
  Phone,
  Mail
} from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, CurrentAccountType, RiskLevel } from '@/types/current-accounts';
import { formatCurrency, formatDate, formatAccountType, getRiskLevelColor } from '@/lib/current-accounts-utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface AccountsOverviewProps {
  accounts: CurrentAccount[];
}

export function AccountsOverview({ accounts }: AccountsOverviewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<CurrentAccountType | 'ALL'>('ALL');

  // Filter and search accounts
  const filteredAccounts = useMemo(() => {
    let filtered = accounts;

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(account =>
        account.name.toLowerCase().includes(searchLower) ||
        account.code.toLowerCase().includes(searchLower) ||
        account.contactInfo.email?.toLowerCase().includes(searchLower) ||
        account.taxInfo.taxNumber?.includes(searchTerm)
      );
    }

    // Type filter
    if (selectedType !== 'ALL') {
      filtered = filtered.filter(account => account.type === selectedType);
    }

    return filtered;
  }, [accounts, searchTerm, selectedType]);

  // Get top accounts by balance
  const topAccounts = useMemo(() => {
    return [...filteredAccounts]
      .sort((a, b) => Math.abs(b.currentBalance) - Math.abs(a.currentBalance))
      .slice(0, 10);
  }, [filteredAccounts]);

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

  const getBalanceIcon = (balance: number) => {
    if (balance > 0) {
      return <TrendingUp className="h-4 w-4 text-green-600" />;
    } else if (balance < 0) {
      return <TrendingDown className="h-4 w-4 text-red-600" />;
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Cari Hesap Özeti</CardTitle>
            <CardDescription>
              En yüksek bakiyeli hesaplar ve genel durum
            </CardDescription>
          </div>
          <Button asChild>
            <Link href="/dashboard/current-accounts/cards">
              Tümünü Görüntüle
            </Link>
          </Button>
        </div>
        
        {/* Search and Filter */}
        <div className="flex space-x-2 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Hesap ara (ad, kod, vergi no...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                {selectedType === 'ALL' ? 'Tüm Türler' : formatAccountType(selectedType)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSelectedType('ALL')}>
                Tüm Türler
              </DropdownMenuItem>
              {Object.values(CurrentAccountType).map((type) => (
                <DropdownMenuItem key={type} onClick={() => setSelectedType(type)}>
                  {formatAccountType(type)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {topAccounts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Arama kriterlerine uygun hesap bulunamadı</p>
            </div>
          ) : (
            topAccounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-blue-600" />
                    </div>
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="text-sm font-semibold truncate">
                        {account.name}
                      </h4>
                      <Badge variant="secondary" className="text-xs">
                        {account.code}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {formatAccountType(account.type)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      {account.contactInfo.phone && (
                        <div className="flex items-center space-x-1">
                          <Phone className="h-3 w-3" />
                          <span>{account.contactInfo.phone}</span>
                        </div>
                      )}
                      {account.contactInfo.email && (
                        <div className="flex items-center space-x-1">
                          <Mail className="h-3 w-3" />
                          <span>{account.contactInfo.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="flex items-center space-x-1 mb-1">
                      {getBalanceIcon(account.currentBalance)}
                      <span className={`text-sm font-semibold ${
                        account.currentBalance >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatCurrency(account.currentBalance)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getRiskBadge(account.riskLevel)}
                      {account.overdueAmount && account.overdueAmount > 0 && (
                        <div title="Vadesi geçen ödemeler var">
                          <AlertTriangle className="h-3 w-3 text-orange-500" />
                        </div>
                      )}
                    </div>
                  </div>
                  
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
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/current-accounts/cards/${account.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Düzenle
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))
          )}
        </div>
        
        {topAccounts.length > 0 && (
          <div className="mt-6 pt-4 border-t text-center">
            <Button variant="outline" asChild>
              <Link href="/dashboard/current-accounts/cards">
                Tüm Hesapları Görüntüle ({filteredAccounts.length})
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}