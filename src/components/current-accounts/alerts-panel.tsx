'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  Clock, 
  TrendingDown, 
  Shield, 
  Bell, 
  X,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, RiskLevel } from '@/types/current-accounts';
import { formatCurrency, formatDate } from '@/lib/current-accounts-utils';

interface AlertsPanelProps {
  accounts: CurrentAccount[];
}

interface Alert {
  id: string;
  type: 'OVERDUE' | 'RISK' | 'LIMIT' | 'INACTIVE';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  accountId: string;
  accountName: string;
  accountCode: string;
  amount?: number;
  daysOverdue?: number;
  actionUrl?: string;
  createdAt: Date;
}

export function AlertsPanel({ accounts }: AlertsPanelProps) {
  const alerts = useMemo(() => {
    const alertList: Alert[] = [];
    
    accounts.forEach((account) => {
      // Overdue payment alerts
      if (account.overdueAmount && account.overdueAmount > 0) {
        alertList.push({
          id: `overdue-${account.id}`,
          type: 'OVERDUE',
          severity: account.overdueAmount > 50000 ? 'high' : account.overdueAmount > 10000 ? 'medium' : 'low',
          title: 'Vadesi Geçen Ödeme',
          description: `${formatCurrency(account.overdueAmount)} tutarında vadesi geçen ödeme`,
          accountId: account.id,
          accountName: account.name,
          accountCode: account.code,
          amount: account.overdueAmount,
          daysOverdue: Math.floor((new Date().getTime() - (account.lastMovementDate ? new Date(account.lastMovementDate).getTime() : 0)) / (1000 * 60 * 60 * 24)),
          actionUrl: `/dashboard/current-accounts/cards/${account.id}`,
          createdAt: new Date()
        });
      }
      
      // Risk level alerts
      if (account.riskLevel === RiskLevel.CRITICAL || account.riskLevel === RiskLevel.HIGH) {
        alertList.push({
          id: `risk-${account.id}`,
          type: 'RISK',
          severity: account.riskLevel === RiskLevel.CRITICAL ? 'high' : 'medium',
          title: account.riskLevel === RiskLevel.CRITICAL ? 'Kritik Risk' : 'Yüksek Risk',
          description: `Risk seviyesi ${account.riskLevel === RiskLevel.CRITICAL ? 'kritik' : 'yüksek'} seviyede`,
          accountId: account.id,
          accountName: account.name,
          accountCode: account.code,
          actionUrl: `/dashboard/current-accounts/cards/${account.id}`,
          createdAt: new Date()
        });
      }
      
      // Credit limit alerts
      const creditLimit = account.creditLimit || 0;
      if (creditLimit > 0 && Math.abs(account.currentBalance) > creditLimit * 0.9) {
        alertList.push({
          id: `limit-${account.id}`,
          type: 'LIMIT',
          severity: Math.abs(account.currentBalance) > creditLimit ? 'high' : 'medium',
          title: 'Kredi Limiti',
          description: Math.abs(account.currentBalance) > creditLimit ? 
            'Kredi limiti aşıldı' : 'Kredi limitinin %90\'ına ulaşıldı',
          accountId: account.id,
          accountName: account.name,
          accountCode: account.code,
          amount: account.currentBalance,
          actionUrl: `/dashboard/current-accounts/cards/${account.id}/edit`,
          createdAt: new Date()
        });
      }
      
      // Inactive account alerts
      const daysSinceLastMovement = account.lastMovementDate ?
        Math.floor((new Date().getTime() - new Date(account.lastMovementDate).getTime()) / (1000 * 60 * 60 * 24)) : 365;
      
      if (account.isActive && daysSinceLastMovement > 90 && Math.abs(account.currentBalance) > 1000) {
        alertList.push({
          id: `inactive-${account.id}`,
          type: 'INACTIVE',
          severity: 'low',
          title: 'Uzun Süreli İnaktif',
          description: `${daysSinceLastMovement} gündür hareket yok`,
          accountId: account.id,
          accountName: account.name,
          accountCode: account.code,
          actionUrl: `/dashboard/current-accounts/cards/${account.id}`,
          createdAt: new Date()
        });
      }
    });
    
    // Sort by severity and creation date
    return alertList.sort((a, b) => {
      const severityOrder = { high: 3, medium: 2, low: 1 };
      if (severityOrder[a.severity] !== severityOrder[b.severity]) {
        return severityOrder[b.severity] - severityOrder[a.severity];
      }
      return b.createdAt.getTime() - a.createdAt.getTime();
    }).slice(0, 8); // Show only top 8 alerts
  }, [accounts]);

  const getAlertIcon = (type: Alert['type']) => {
    const iconMap = {
      OVERDUE: Clock,
      RISK: AlertTriangle,
      LIMIT: TrendingDown,
      INACTIVE: Shield
    };
    return iconMap[type];
  };

  const getAlertColor = (severity: Alert['severity']) => {
    const colorMap = {
      high: {
        bg: 'bg-red-50',
        text: 'text-red-600',
        border: 'border-red-200'
      },
      medium: {
        bg: 'bg-orange-50',
        text: 'text-orange-600',
        border: 'border-orange-200'
      },
      low: {
        bg: 'bg-yellow-50',
        text: 'text-yellow-600',
        border: 'border-yellow-200'
      }
    };
    return colorMap[severity];
  };

  const getSeverityBadge = (severity: Alert['severity']) => {
    const badgeMap = {
      high: { label: 'Yüksek', variant: 'destructive' as const },
      medium: { label: 'Orta', variant: 'secondary' as const },
      low: { label: 'Düşük', variant: 'outline' as const }
    };
    const badge = badgeMap[severity];
    return <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>;
  };

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Uyarılar</span>
              </CardTitle>
              <CardDescription>
                Dikkat gereken durumlar
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Shield className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />
            <p className="text-sm text-muted-foreground">
              Şu anda herhangi bir uyarı yok
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Uyarılar</span>
              <Badge variant="destructive" className="ml-2">
                {alerts.filter(a => a.severity === 'high').length}
              </Badge>
            </CardTitle>
            <CardDescription>
              Dikkat gereken durumlar
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/current-accounts/alerts">
              Tümü
            </Link>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {alerts.map((alert) => {
            const Icon = getAlertIcon(alert.type);
            const colors = getAlertColor(alert.severity);
            
            return (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border transition-colors hover:bg-muted/30 ${colors.bg} ${colors.border}`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-1.5 rounded-full bg-white border ${colors.border} flex-shrink-0`}>
                    <Icon className={`h-3 w-3 ${colors.text}`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium truncate">
                        {alert.title}
                      </h4>
                      {getSeverityBadge(alert.severity)}
                    </div>
                    
                    <p className="text-xs text-muted-foreground mb-2">
                      {alert.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {alert.accountCode}
                        </Badge>
                        <span className="text-xs text-muted-foreground truncate">
                          {alert.accountName.length > 20 ? 
                            `${alert.accountName.substring(0, 20)}...` : 
                            alert.accountName
                          }
                        </span>
                      </div>
                      
                      {alert.actionUrl && (
                        <Button size="sm" variant="ghost" className="h-6 px-2" asChild>
                          <Link href={alert.actionUrl}>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </Button>
                      )}
                    </div>
                    
                    {alert.amount && (
                      <div className="mt-2 pt-2 border-t border-current/10">
                        <span className={`text-sm font-medium ${colors.text}`}>
                          {formatCurrency(alert.amount)}
                        </span>
                        {alert.daysOverdue && (
                          <span className="text-xs text-muted-foreground ml-2">
                            ({alert.daysOverdue} gün)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {alerts.length > 0 && (
          <div className="mt-4 pt-4 border-t text-center">
            <Button variant="outline" size="sm" asChild className="w-full">
              <Link href="/dashboard/current-accounts/alerts">
                Tüm Uyarıları Görüntüle ({alerts.length})
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}