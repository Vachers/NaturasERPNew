'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Activity,
  TrendingUp, 
  TrendingDown, 
  UserPlus, 
  Edit, 
  AlertTriangle,
  CheckCircle,
  Clock,
  MoreHorizontal
} from 'lucide-react';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/current-accounts-utils';

// Mock recent activities data
const recentActivities = [
  {
    id: '1',
    type: 'MOVEMENT_CREATED',
    title: 'Yeni hareket oluşturuldu',
    description: 'Anadolu Ticaret A.Ş. - 25.000 ₺ alacak',
    amount: 25000,
    accountName: 'Anadolu Ticaret A.Ş.',
    accountCode: 'CRI0001',
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  },
  {
    id: '2',
    type: 'ACCOUNT_CREATED',
    title: 'Yeni cari hesap eklendi',
    description: 'İstanbul Pazarlama Ltd. hesabı oluşturuldu',
    accountName: 'İstanbul Pazarlama Ltd.',
    accountCode: 'CRI0045',
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    icon: UserPlus,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  {
    id: '3',
    type: 'PAYMENT_RECEIVED',
    title: 'Ödeme alındı',
    description: 'Ege Tekstil A.Ş. - 15.750 ₺ tahsilat',
    amount: 15750,
    accountName: 'Ege Tekstil A.Ş.',
    accountCode: 'CRI0003',
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  },
  {
    id: '4',
    type: 'OVERDUE_PAYMENT',
    title: 'Vadesi geçen ödeme',
    description: 'Marmara İnşaat Ltd. - 8.500 ₺ gecikme',
    amount: 8500,
    accountName: 'Marmara İnşaat Ltd.',
    accountCode: 'CRI0005',
    timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
    icon: AlertTriangle,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50'
  },
  {
    id: '5',
    type: 'ACCOUNT_UPDATED',
    title: 'Hesap bilgileri güncellendi',
    description: 'Karadeniz Gıda A.Ş. iletişim bilgileri değişti',
    accountName: 'Karadeniz Gıda A.Ş.',
    accountCode: 'CRI0006',
    timestamp: new Date(Date.now() - 1000 * 60 * 75), // 1.25 hours ago
    icon: Edit,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  {
    id: '6',
    type: 'MOVEMENT_CREATED',
    title: 'Yeni hareket oluşturuldu',
    description: 'Akdeniz Turizm A.Ş. - 12.300 ₺ borç',
    amount: -12300,
    accountName: 'Akdeniz Turizm A.Ş.',
    accountCode: 'CRI0007',
    timestamp: new Date(Date.now() - 1000 * 60 * 90), // 1.5 hours ago
    icon: TrendingDown,
    color: 'text-red-600',
    bgColor: 'bg-red-50'
  },
  {
    id: '7',
    type: 'RISK_ALERT',
    title: 'Risk uyarısı',
    description: 'Doğu Anadolu Madencilik - Risk seviyesi yükseldi',
    accountName: 'Doğu Anadolu Madencilik Ltd.',
    accountCode: 'CRI0008',
    timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50'
  },
  {
    id: '8',
    type: 'PAYMENT_RECEIVED',
    title: 'Ödeme alındı',
    description: 'Güneydoğu Tarım A.Ş. - 18.900 ₺ tahsilat',
    amount: 18900,
    accountName: 'Güneydoğu Tarım A.Ş.',
    accountCode: 'CRI0009',
    timestamp: new Date(Date.now() - 1000 * 60 * 150), // 2.5 hours ago
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  }
];

export function RecentActivities() {
  const getRelativeTime = (timestamp: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Az önce';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} dakika önce`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} saat önce`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} gün önce`;
    }
  };

  const getActivityBadge = (type: string) => {
    const badgeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      'MOVEMENT_CREATED': { label: 'Hareket', variant: 'default' },
      'ACCOUNT_CREATED': { label: 'Yeni Hesap', variant: 'secondary' },
      'PAYMENT_RECEIVED': { label: 'Tahsilat', variant: 'default' },
      'OVERDUE_PAYMENT': { label: 'Gecikme', variant: 'destructive' },
      'ACCOUNT_UPDATED': { label: 'Güncelleme', variant: 'outline' },
      'RISK_ALERT': { label: 'Risk', variant: 'destructive' }
    };

    const badge = badgeMap[type] || { label: 'Diğer', variant: 'outline' as const };
    return <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Son Aktiviteler</span>
            </CardTitle>
            <CardDescription>
              Cari hesaplardaki son işlemler
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/current-accounts/activities">
              Tümü
            </Link>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {recentActivities.map((activity) => {
            const Icon = activity.icon;
            return (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className={`p-2 rounded-full ${activity.bgColor} flex-shrink-0`}>
                  <Icon className={`h-4 w-4 ${activity.color}`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium truncate">
                      {activity.title}
                    </p>
                    {getActivityBadge(activity.type)}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-2">
                    {activity.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {activity.accountCode}
                      </Badge>
                      <span className="text-muted-foreground">
                        {getRelativeTime(activity.timestamp)}
                      </span>
                    </div>
                    
                    {activity.amount && (
                      <span className={`font-medium ${
                        activity.amount > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {activity.amount > 0 ? '+' : ''}{formatCurrency(activity.amount)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t text-center">
          <Button variant="outline" size="sm" asChild className="w-full">
            <Link href="/dashboard/current-accounts/activities">
              Tüm Aktiviteleri Görüntüle
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}