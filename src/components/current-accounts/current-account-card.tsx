'use client';

import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Calendar,
  User
} from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, RiskLevel, AccountStatus, CurrentAccountType } from '@/types/current-accounts';
import { formatCurrency, formatDate, formatAccountType } from '@/lib/current-accounts-utils';

interface CurrentAccountCardProps {
  account: CurrentAccount;
  onEdit?: (account: CurrentAccount) => void;
  onDelete?: (accountId: string) => void;
  compact?: boolean;
  showActions?: boolean;
}

export function CurrentAccountCard({
  account,
  onEdit,
  onDelete,
  compact = false,
  showActions = true
}: CurrentAccountCardProps) {
  const getRiskColor = (riskLevel: RiskLevel) => {
    const colorMap = {
      [RiskLevel.LOW]: 'bg-green-100 text-green-800 border-green-200',
      [RiskLevel.MEDIUM]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      [RiskLevel.HIGH]: 'bg-orange-100 text-orange-800 border-orange-200',
      [RiskLevel.CRITICAL]: 'bg-red-100 text-red-800 border-red-200'
    };
    return colorMap[riskLevel];
  };

  const getRiskLabel = (riskLevel: RiskLevel) => {
    const labelMap = {
      [RiskLevel.LOW]: 'Düşük Risk',
      [RiskLevel.MEDIUM]: 'Orta Risk',
      [RiskLevel.HIGH]: 'Yüksek Risk',
      [RiskLevel.CRITICAL]: 'Kritik Risk'
    };
    return labelMap[riskLevel];
  };

  const getStatusColor = (status: AccountStatus) => {
    const colorMap = {
      [AccountStatus.ACTIVE]: 'bg-green-100 text-green-800 border-green-200',
      [AccountStatus.INACTIVE]: 'bg-gray-100 text-gray-800 border-gray-200',
      [AccountStatus.SUSPENDED]: 'bg-orange-100 text-orange-800 border-orange-200',
      [AccountStatus.CLOSED]: 'bg-red-100 text-red-800 border-red-200'
    };
    return colorMap[status];
  };

  const getStatusLabel = (status: AccountStatus) => {
    const labelMap = {
      [AccountStatus.ACTIVE]: 'Aktif',
      [AccountStatus.INACTIVE]: 'Pasif',
      [AccountStatus.SUSPENDED]: 'Askıda',
      [AccountStatus.CLOSED]: 'Kapalı'
    };
    return labelMap[status];
  };

  const getTypeIcon = (type: CurrentAccountType) => {
    switch (type) {
      case CurrentAccountType.CUSTOMER:
        return <User className="h-4 w-4" />;
      case CurrentAccountType.SUPPLIER:
        return <Building2 className="h-4 w-4" />;
      case CurrentAccountType.BANK:
        return <CreditCard className="h-4 w-4" />;
      default:
        return <Building2 className="h-4 w-4" />;
    }
  };

  return (
    <Card className={`hover:shadow-md transition-shadow ${compact ? '' : 'h-full'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-100">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-sm truncate">
                  {account.name}
                </h3>
                <Badge variant="secondary" className="text-xs">
                  {account.code}
                </Badge>
              </div>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                {getTypeIcon(account.type)}
                <span>{formatAccountType(account.type)}</span>
              </div>
            </div>
          </div>
          
          {showActions && (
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
          )}
        </div>
        
        <div className="flex items-center justify-between mt-2">
          <Badge variant="outline" className={getRiskColor(account.riskLevel)}>
            {getRiskLabel(account.riskLevel)}
          </Badge>
          <Badge variant="outline" className={getStatusColor(account.status)}>
            {getStatusLabel(account.status)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Balance Information */}
        <div className="p-3 rounded-lg bg-gray-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Güncel Bakiye</span>
            {account.currentBalance > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </div>
          <div className={`text-lg font-bold ${
            account.currentBalance >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {formatCurrency(account.currentBalance)}
          </div>
          
          {account.overdueAmount && account.overdueAmount > 0 && (
            <div className="flex items-center mt-2 text-orange-600">
              <AlertTriangle className="h-3 w-3 mr-1" />
              <span className="text-xs">
                Vade: {formatCurrency(account.overdueAmount)}
              </span>
            </div>
          )}
        </div>

        {!compact && (
          <>
            {/* Contact Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">İletişim</h4>
              <div className="space-y-1">
                {account.phone && (
                  <div className="flex items-center text-sm">
                    <Phone className="h-3 w-3 mr-2 text-muted-foreground" />
                    <span>{account.phone}</span>
                  </div>
                )}
                {account.email && (
                  <div className="flex items-center text-sm">
                    <Mail className="h-3 w-3 mr-2 text-muted-foreground" />
                    <span className="truncate">{account.email}</span>
                  </div>
                )}
                {account.billingCity && (
                  <div className="flex items-center text-sm">
                    <MapPin className="h-3 w-3 mr-2 text-muted-foreground" />
                    <span>{account.billingCity}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Financial Information */}
            {account.creditLimit && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Mali Bilgiler</h4>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Kredi Limiti</span>
                    <span className="font-medium">
                      {formatCurrency(account.creditLimit)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Kullanım Oranı</span>
                    <span className="font-medium">
                      {Math.round((Math.abs(account.currentBalance) / account.creditLimit) * 100)}%
                    </span>
                  </div>
                  {account.paymentTermDays && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ödeme Vadesi</span>
                      <span className="font-medium">
                        {account.paymentTermDays} gün
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Additional Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">Ek Bilgiler</h4>
              <div className="space-y-1">
                {account.taxNumber && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Vergi No</span>
                    <span className="font-medium">{account.taxNumber}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Oluşturma</span>
                  <span className="font-medium">{formatDate(account.createdAt)}</span>
                </div>
                {account.lastMovementDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Son Hareket</span>
                    <span className="font-medium">{formatDate(account.lastMovementDate)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {account.tags && (typeof account.tags === 'string' ? account.tags.split(',').length > 0 : account.tags.length > 0) && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Etiketler</h4>
                <div className="flex flex-wrap gap-1">
                  {typeof account.tags === 'string'
                    ? account.tags.split(',').map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag.trim()}
                        </Badge>
                      ))
                    : account.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))
                  }
                </div>
              </div>
            )}
          </>
        )}

        {/* Action Button */}
        {!showActions && (
          <Button asChild className="w-full" size="sm">
            <Link href={`/dashboard/current-accounts/cards/${account.id}`}>
              <Eye className="h-4 w-4 mr-2" />
              Detayları Görüntüle
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}