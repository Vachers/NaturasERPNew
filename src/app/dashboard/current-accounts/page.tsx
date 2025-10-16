'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, TrendingDown, AlertTriangle, Users } from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, AccountStatistics } from '@/types/current-accounts';
import { calculateAccountStatistics, formatCurrency } from '@/lib/current-accounts-utils';
import { AccountsOverview } from '@/components/current-accounts/accounts-overview';
import { QuickStats } from '@/components/current-accounts/quick-stats';
import { RecentActivities } from '@/components/current-accounts/recent-activities';
import { AlertsPanel } from '@/components/current-accounts/alerts-panel';

export default function CurrentAccountsPage() {
  const [accounts, setAccounts] = useState<CurrentAccount[]>([]);
  const [statistics, setStatistics] = useState<AccountStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        const response = await fetch('/api/current-accounts');
        if (response.ok) {
          const data = await response.json();
          setAccounts(data.accounts || []);
          setStatistics(calculateAccountStatistics(data.accounts || []));
        } else {
          console.error('Failed to fetch current accounts:', response.statusText);
          // Set empty data on API failure
          setAccounts([]);
          setStatistics({
            totalAccounts: 0,
            activeAccounts: 0,
            inactiveAccounts: 0,
            customerCount: 0,
            supplierCount: 0,
            totalBalance: 0,
            totalCreditBalance: 0,
            totalDebitBalance: 0,
            averageBalance: 0,
            overdueAccountCount: 0,
            riskyAccountCount: 0
          });
        }
      } catch (error) {
        console.error('Error loading current accounts:', error);
        // Set empty data on error
        setAccounts([]);
        setStatistics({
          totalAccounts: 0,
          activeAccounts: 0,
          inactiveAccounts: 0,
          customerCount: 0,
          supplierCount: 0,
          totalBalance: 0,
          totalCreditBalance: 0,
          totalDebitBalance: 0,
          averageBalance: 0,
          overdueAccountCount: 0,
          riskyAccountCount: 0
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cari İşlemler</h1>
            <p className="text-muted-foreground">
              Müşteri ve tedarikçi hesaplarınızı yönetin
            </p>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-20 bg-muted animate-pulse rounded"></div>
                <div className="h-4 w-4 bg-muted animate-pulse rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 w-24 bg-muted animate-pulse rounded mb-2"></div>
                <div className="h-3 w-32 bg-muted animate-pulse rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari İşlemler</h1>
          <p className="text-muted-foreground">
            Müşteri ve tedarikçi hesaplarınızı yönetin
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button asChild>
            <Link href="/dashboard/current-accounts/cards/new">
              <Plus className="mr-2 h-4 w-4" />
              Yeni Cari Hesap
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      {statistics && <QuickStats statistics={statistics} />}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Accounts Overview */}
          <AccountsOverview accounts={accounts} />
          
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Hızlı İşlemler</CardTitle>
              <CardDescription>
                Sık kullanılan işlemlere hızlı erişim
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Button variant="outline" size="lg" asChild className="h-auto p-4">
                  <Link href="/dashboard/current-accounts/cards" className="flex flex-col items-start space-y-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    <div className="text-left">
                      <div className="font-semibold">Cari Kartlar</div>
                      <div className="text-sm text-muted-foreground">
                        Tüm müşteri ve tedarikçi kartlarını görüntüle
                      </div>
                    </div>
                  </Link>
                </Button>
                
                <Button variant="outline" size="lg" asChild className="h-auto p-4">
                  <Link href="/dashboard/current-accounts/movements" className="flex flex-col items-start space-y-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <div className="text-left">
                      <div className="font-semibold">Cari Hareketler</div>
                      <div className="text-sm text-muted-foreground">
                        Hesap hareketlerini ve bakiyeleri incele
                      </div>
                    </div>
                  </Link>
                </Button>
                
                <Button variant="outline" size="lg" asChild className="h-auto p-4">
                  <Link href="/dashboard/current-accounts/reports" className="flex flex-col items-start space-y-2">
                    <TrendingDown className="h-5 w-5 text-purple-600" />
                    <div className="text-left">
                      <div className="font-semibold">Raporlar</div>
                      <div className="text-sm text-muted-foreground">
                        Detaylı analiz ve raporlar
                      </div>
                    </div>
                  </Link>
                </Button>
                
                <Button variant="outline" size="lg" asChild className="h-auto p-4">
                  <Link href="/dashboard/current-accounts/cards/new" className="flex flex-col items-start space-y-2">
                    <Plus className="h-5 w-5 text-orange-600" />
                    <div className="text-left">
                      <div className="font-semibold">Yeni Hesap</div>
                      <div className="text-sm text-muted-foreground">
                        Hızlıca yeni cari hesap oluştur
                      </div>
                    </div>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Alerts Panel */}
          <AlertsPanel accounts={accounts} />
          
          {/* Recent Activities */}
          <RecentActivities />
          
          {/* Summary Stats */}
          {statistics && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Özet Bilgiler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Toplam Bakiye</span>
                  <span className={`font-medium ${
                    statistics.totalBalance >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(statistics.totalBalance)}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Alacak Toplamı</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(statistics.totalCreditBalance)}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Borç Toplamı</span>
                  <span className="font-medium text-red-600">
                    {formatCurrency(statistics.totalDebitBalance)}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Riskli Hesaplar</span>
                  <span className="font-medium text-orange-600">
                    {statistics.riskyAccountCount}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}