'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CreditCard,
  DollarSign,
  Target,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { CurrentAccount, RiskLevel } from '@/types/current-accounts';
import { cn } from '@/lib/utils';

interface AccountFinancialSummaryProps {
  account: CurrentAccount;
}

export default function AccountFinancialSummary({ account }: AccountFinancialSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return 'text-green-600';
    if (balance < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getBalanceIcon = (balance: number) => {
    if (balance > 0) return <TrendingUp className="h-5 w-5" />;
    if (balance < 0) return <TrendingDown className="h-5 w-5" />;
    return <DollarSign className="h-5 w-5" />;
  };

  const getRiskLevelColor = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.LOW:
        return 'bg-green-500';
      case RiskLevel.MEDIUM:
        return 'bg-yellow-500';
      case RiskLevel.HIGH:
        return 'bg-orange-500';
      case RiskLevel.CRITICAL:
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRiskLevelLabel = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.LOW:
        return 'Düşük';
      case RiskLevel.MEDIUM:
        return 'Orta';
      case RiskLevel.HIGH:
        return 'Yüksek';
      case RiskLevel.CRITICAL:
        return 'Kritik';
      default:
        return 'Bilinmeyen';
    }
  };

  const getRiskIcon = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.LOW:
        return <CheckCircle className="h-4 w-4" />;
      case RiskLevel.MEDIUM:
        return <AlertCircle className="h-4 w-4" />;
      case RiskLevel.HIGH:
      case RiskLevel.CRITICAL:
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const creditLimit = account.financialLimits?.creditLimit || 0;
  const currentBalance = Math.abs(account.currentBalance);
  const availableLimit = Math.max(0, creditLimit - currentBalance);
  const utilizationPercentage = creditLimit > 0 ? (currentBalance / creditLimit) * 100 : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Güncel Bakiye */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Güncel Bakiye</CardTitle>
          <div className={cn("text-sm", getBalanceColor(account.currentBalance))}>
            {getBalanceIcon(account.currentBalance)}
          </div>
        </CardHeader>
        <CardContent>
          <div className={cn("text-2xl font-bold", getBalanceColor(account.currentBalance))}>
            {formatCurrency(account.currentBalance)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {account.currentBalance >= 0 ? 'Alacak Durumu' : 'Borç Durumu'}
          </p>
        </CardContent>
      </Card>

      {/* Toplam Borç/Alacak */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Borç/Alacak Toplamı</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-red-600">Borç:</span>
              <span className="font-medium text-red-600">
                {formatCurrency(account.totalDebitAmount || 0)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-green-600">Alacak:</span>
              <span className="font-medium text-green-600">
                {formatCurrency(account.totalCreditAmount || 0)}
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {account.movementCount || 0} hareket
          </p>
        </CardContent>
      </Card>

      {/* Risk Skoru */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Risk Değerlendirmesi</CardTitle>
          {getRiskIcon(account.riskLevel)}
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <div className="text-2xl font-bold">
              {Math.round(account.riskScore || 0)}
            </div>
            <Badge 
              variant="secondary" 
              className={cn("text-white", getRiskLevelColor(account.riskLevel))}
            >
              {getRiskLevelLabel(account.riskLevel)}
            </Badge>
          </div>
          <Progress 
            value={account.riskScore || 0} 
            className="mt-2"
            // Apply color to the progress bar based on risk level
          />
          <p className="text-xs text-muted-foreground mt-1">
            Risk skoru (0-100)
          </p>
        </CardContent>
      </Card>

      {/* Kredi Limiti */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Kredi Limiti</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(creditLimit)}
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span>Kullanılan:</span>
              <span>{formatCurrency(currentBalance)}</span>
            </div>
            <div className="flex justify-between text-xs text-green-600">
              <span>Kalan Limit:</span>
              <span className="font-medium">{formatCurrency(availableLimit)}</span>
            </div>
          </div>
          <Progress 
            value={utilizationPercentage} 
            className="mt-2" 
          />
          <p className="text-xs text-muted-foreground mt-1">
            %{Math.round(utilizationPercentage)} kullanım oranı
          </p>
        </CardContent>
      </Card>
    </div>
  );
}