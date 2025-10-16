'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, AlertTriangle, Users, Banknote, Clock } from 'lucide-react';
import { AccountStatistics } from '@/types/current-accounts';
import { formatCurrency } from '@/lib/current-accounts-utils';

interface QuickStatsProps {
  statistics: AccountStatistics;
}

export function QuickStats({ statistics }: QuickStatsProps) {
  const stats = [
    {
      title: 'Toplam Hesap',
      value: statistics.totalAccounts.toString(),
      icon: Users,
      description: `${statistics.activeAccounts} aktif hesap`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: '+12%',
      isPositive: true
    },
    {
      title: 'Net Bakiye',
      value: formatCurrency(statistics.totalBalance),
      icon: Banknote,
      description: statistics.totalBalance >= 0 ? 'Pozitif bakiye' : 'Negatif bakiye',
      color: statistics.totalBalance >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: statistics.totalBalance >= 0 ? 'bg-green-50' : 'bg-red-50',
      change: '+8.2%',
      isPositive: statistics.totalBalance >= 0
    },
    {
      title: 'Toplam Alacak',
      value: formatCurrency(statistics.totalCreditBalance),
      icon: TrendingUp,
      description: 'Müşteri alacakları',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: '+15.3%',
      isPositive: true
    },
    {
      title: 'Toplam Borç',
      value: formatCurrency(statistics.totalDebitBalance),
      icon: TrendingDown,
      description: 'Tedarikçi borçları',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      change: '+3.1%',
      isPositive: false
    },
    {
      title: 'Riskli Hesaplar',
      value: statistics.riskyAccountCount.toString(),
      icon: AlertTriangle,
      description: `${Math.round((statistics.riskyAccountCount / statistics.totalAccounts) * 100)}% risk oranı`,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      change: '-2.4%',
      isPositive: false
    },
    {
      title: 'Vadesi Geçen',
      value: statistics.overdueAccountCount.toString(),
      icon: Clock,
      description: 'Vadesi geçen hesaplar',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: '+5.7%',
      isPositive: false
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-md ${stat.bgColor}`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color} mb-1`}>
                {stat.value}
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                {stat.description}
              </p>
              <div className="flex items-center text-xs">
                <span className={`font-medium ${
                  stat.isPositive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-muted-foreground ml-1">son aydan</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}