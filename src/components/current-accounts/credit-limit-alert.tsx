'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import {
  AlertTriangle,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  DollarSign,
  User,
  Calendar,
  FileText,
  Send,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Bell,
  Settings,
  BarChart3,
  Target,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { CurrentAccount, RiskLevel } from '@/types/current-accounts';
import { formatCurrency, formatDate } from '@/lib/current-accounts-utils';

export interface CreditLimitAlert {
  id: string;
  accountId: string;
  type: AlertType;
  severity: AlertSeverity;
  currentLimit: number;
  currentUsage: number;
  proposedAmount: number;
  message: string;
  status: AlertStatus;
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  approvalRequired: boolean;
  approvals: LimitApproval[];
  riskAssessment?: RiskAssessment;
}

export interface LimitApproval {
  id: string;
  approverUserId: string;
  approverName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  comments?: string;
  approvedAt?: Date;
  approvedLimit?: number;
}

export interface RiskAssessment {
  score: number; // 0-100
  factors: RiskFactor[];
  recommendation: 'APPROVE' | 'REJECT' | 'REVIEW';
  confidence: number; // 0-1
  calculatedAt: Date;
}

export interface RiskFactor {
  type: string;
  description: string;
  impact: number; // -10 to +10
  weight: number; // 0-1
}

export enum AlertType {
  LIMIT_EXCEEDED = 'LIMIT_ASILDI',
  APPROACHING_LIMIT = 'LIMITE_YAKLASMA',
  LIMIT_INCREASE_REQUEST = 'LIMIT_ARTIRMA_TALEBI',
  OVERDUE_PAYMENT = 'GECIKEN_ODEME',
  RISK_SCORE_CHANGE = 'RISK_SKORU_DEGISIMI',
}

export enum AlertSeverity {
  LOW = 'DUSUK',
  MEDIUM = 'ORTA',
  HIGH = 'YUKSEK',
  CRITICAL = 'KRITIK',
}

export enum AlertStatus {
  ACTIVE = 'AKTIF',
  RESOLVED = 'COZULDU',
  DISMISSED = 'YOKSAYILDI',
  PENDING_APPROVAL = 'ONAY_BEKLIYOR',
}

interface CreditLimitAlertProps {
  account: CurrentAccount;
  alerts: CreditLimitAlert[];
  onApproveLimit: (alertId: string, approvedLimit: number, comments?: string) => void;
  onRejectLimit: (alertId: string, comments: string) => void;
  onDismissAlert: (alertId: string) => void;
  className?: string;
}

// Mock data for demonstration
const MOCK_ALERTS: CreditLimitAlert[] = [
  {
    id: 'alert-1',
    accountId: 'acc-001',
    type: AlertType.LIMIT_EXCEEDED,
    severity: AlertSeverity.CRITICAL,
    currentLimit: 100000,
    currentUsage: 125000,
    proposedAmount: 150000,
    message: 'Kredi limiti %25 aşıldı. Acil aksiyon gerekli.',
    status: AlertStatus.ACTIVE,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    approvalRequired: true,
    approvals: [
      {
        id: 'approval-1',
        approverUserId: 'user-1',
        approverName: 'Mehmet Yılmaz',
        status: 'PENDING',
      },
    ],
    riskAssessment: {
      score: 75,
      factors: [
        {
          type: 'payment_history',
          description: 'Ödeme geçmişi',
          impact: -2,
          weight: 0.3,
        },
        {
          type: 'current_balance',
          description: 'Mevcut bakiye',
          impact: 5,
          weight: 0.4,
        },
      ],
      recommendation: 'REVIEW',
      confidence: 0.8,
      calculatedAt: new Date(),
    },
  },
  {
    id: 'alert-2',
    accountId: 'acc-002',
    type: AlertType.APPROACHING_LIMIT,
    severity: AlertSeverity.HIGH,
    currentLimit: 50000,
    currentUsage: 47500,
    proposedAmount: 75000,
    message: 'Kredi limitinin %95\'ine ulaşıldı.',
    status: AlertStatus.ACTIVE,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    approvalRequired: false,
    approvals: [],
  },
];

const ALERT_TYPE_LABELS = {
  [AlertType.LIMIT_EXCEEDED]: 'Limit Aşıldı',
  [AlertType.APPROACHING_LIMIT]: 'Limite Yaklaşma',
  [AlertType.LIMIT_INCREASE_REQUEST]: 'Limit Artırma Talebi',
  [AlertType.OVERDUE_PAYMENT]: 'Geciken Ödeme',
  [AlertType.RISK_SCORE_CHANGE]: 'Risk Skoru Değişimi',
};

const ALERT_SEVERITY_COLORS = {
  [AlertSeverity.LOW]: 'bg-blue-100 text-blue-800 border-blue-200',
  [AlertSeverity.MEDIUM]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [AlertSeverity.HIGH]: 'bg-orange-100 text-orange-800 border-orange-200',
  [AlertSeverity.CRITICAL]: 'bg-red-100 text-red-800 border-red-200',
};

const ALERT_SEVERITY_ICONS = {
  [AlertSeverity.LOW]: Bell,
  [AlertSeverity.MEDIUM]: AlertTriangle,
  [AlertSeverity.HIGH]: AlertTriangle,
  [AlertSeverity.CRITICAL]: XCircle,
};

export function CreditLimitAlert({
  account,
  alerts = MOCK_ALERTS,
  onApproveLimit,
  onRejectLimit,
  onDismissAlert,
  className,
}: CreditLimitAlertProps) {
  const [selectedAlert, setSelectedAlert] = useState<CreditLimitAlert | null>(null);
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [approvalComments, setApprovalComments] = useState('');
  const [proposedLimit, setProposedLimit] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  
  // Alert settings
  const [autoApprovalEnabled, setAutoApprovalEnabled] = useState(false);
  const [autoApprovalThreshold, setAutoApprovalThreshold] = useState(10); // %
  const [notificationEnabled, setNotificationEnabled] = useState(true);

  // Filter active alerts
  const activeAlerts = useMemo(() => {
    return alerts.filter(alert => alert.status === AlertStatus.ACTIVE);
  }, [alerts]);

  // Calculate usage percentage
  const calculateUsagePercentage = (usage: number, limit: number): number => {
    if (limit === 0) return 0;
    return Math.round((usage / limit) * 100);
  };

  // Get alert severity color
  const getAlertSeverityColor = (severity: AlertSeverity): string => {
    return ALERT_SEVERITY_COLORS[severity];
  };

  // Get alert icon
  const getAlertIcon = (severity: AlertSeverity) => {
    return ALERT_SEVERITY_ICONS[severity];
  };

  // Calculate automatic risk score
  const calculateRiskScore = (account: CurrentAccount): number => {
    let score = 50; // Base score

    // Payment history impact
    if (account.overdueAmount && account.overdueAmount > 0) {
      score += Math.min(30, (account.overdueAmount / account.financialLimits.creditLimit!) * 100);
    }

    // Current balance impact
    const balanceRatio = account.currentBalance / (account.financialLimits.creditLimit || 1);
    score += balanceRatio * 20;

    // Risk level impact
    switch (account.riskLevel) {
      case RiskLevel.LOW:
        score -= 10;
        break;
      case RiskLevel.MEDIUM:
        score += 0;
        break;
      case RiskLevel.HIGH:
        score += 15;
        break;
      case RiskLevel.CRITICAL:
        score += 30;
        break;
    }

    return Math.max(0, Math.min(100, score));
  };

  const handleApproveLimit = () => {
    if (!selectedAlert) return;

    onApproveLimit(selectedAlert.id, proposedLimit, approvalComments);
    setIsApprovalDialogOpen(false);
    setApprovalComments('');
    setSelectedAlert(null);
    
    toast({
      title: 'Onaylandı',
      description: 'Kredi limiti onaylandı.',
    });
  };

  const handleRejectLimit = () => {
    if (!selectedAlert || !approvalComments.trim()) {
      toast({
        title: 'Hata',
        description: 'Red gerekçesi zorunludur.',
        variant: 'destructive',
      });
      return;
    }

    onRejectLimit(selectedAlert.id, approvalComments);
    setIsApprovalDialogOpen(false);
    setApprovalComments('');
    setSelectedAlert(null);
    
    toast({
      title: 'Reddedildi',
      description: 'Kredi limiti talebi reddedildi.',
    });
  };

  const openApprovalDialog = (alert: CreditLimitAlert) => {
    setSelectedAlert(alert);
    setProposedLimit(alert.proposedAmount);
    setIsApprovalDialogOpen(true);
  };

  // Risk score for the account
  const currentRiskScore = useMemo(() => calculateRiskScore(account), [account]);

  if (activeAlerts.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      {activeAlerts.map((alert) => {
        const Icon = getAlertIcon(alert.severity);
        const usagePercentage = calculateUsagePercentage(alert.currentUsage, alert.currentLimit);
        
        return (
          <Alert key={alert.id} className={`mb-4 ${getAlertSeverityColor(alert.severity)}`}>
            <Icon className="h-4 w-4" />
            <AlertTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span>{ALERT_TYPE_LABELS[alert.type]}</span>
                <Badge variant="outline">
                  {alert.severity === AlertSeverity.CRITICAL && 'Kritik'}
                  {alert.severity === AlertSeverity.HIGH && 'Yüksek'}
                  {alert.severity === AlertSeverity.MEDIUM && 'Orta'}
                  {alert.severity === AlertSeverity.LOW && 'Düşük'}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                {alert.approvalRequired && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openApprovalDialog(alert)}
                  >
                    <Shield className="h-4 w-4 mr-1" />
                    Onayla
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDismissAlert(alert.id)}
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            </AlertTitle>
            
            <AlertDescription className="mt-3">
              <div className="space-y-3">
                <p>{alert.message}</p>
                
                {/* Usage Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Kullanım Oranı</span>
                    <span className="font-medium">{usagePercentage}%</span>
                  </div>
                  <Progress 
                    value={usagePercentage} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Mevcut: {formatCurrency(alert.currentUsage)}</span>
                    <span>Limit: {formatCurrency(alert.currentLimit)}</span>
                  </div>
                </div>
                
                {/* Risk Assessment */}
                {alert.riskAssessment && (
                  <Card className="bg-background/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center space-x-2">
                        <BarChart3 className="h-4 w-4" />
                        <span>Risk Değerlendirmesi</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Risk Skoru</span>
                          <div className="flex items-center space-x-2">
                            <Progress 
                              value={alert.riskAssessment.score} 
                              className="w-20 h-2"
                            />
                            <span className="font-medium text-sm">
                              {alert.riskAssessment.score}/100
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Öneri</span>
                          <Badge variant={
                            alert.riskAssessment.recommendation === 'APPROVE' ? 'default' :
                            alert.riskAssessment.recommendation === 'REJECT' ? 'destructive' : 'secondary'
                          }>
                            {alert.riskAssessment.recommendation === 'APPROVE' && 'Onayla'}
                            {alert.riskAssessment.recommendation === 'REJECT' && 'Reddet'}
                            {alert.riskAssessment.recommendation === 'REVIEW' && 'İncele'}
                          </Badge>
                        </div>
                        
                        <div className="text-xs text-muted-foreground">
                          Güven: %{Math.round(alert.riskAssessment.confidence * 100)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {/* Pending Approvals */}
                {alert.approvals.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Bekleyen Onaylar</h4>
                    <div className="space-y-1">
                      {alert.approvals.map((approval) => (
                        <div key={approval.id} className="flex items-center justify-between text-sm p-2 border rounded">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4" />
                            <span>{approval.approverName}</span>
                          </div>
                          <Badge variant={
                            approval.status === 'APPROVED' ? 'default' :
                            approval.status === 'REJECTED' ? 'destructive' : 'secondary'
                          }>
                            {approval.status === 'PENDING' && 'Bekliyor'}
                            {approval.status === 'APPROVED' && 'Onaylandı'}
                            {approval.status === 'REJECTED' && 'Reddedildi'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Oluşturulma: {formatDate(alert.createdAt)}</span>
                  {alert.proposedAmount > 0 && (
                    <span>Önerilen Limit: {formatCurrency(alert.proposedAmount)}</span>
                  )}
                </div>
              </div>
            </AlertDescription>
          </Alert>
        );
      })}

      {/* Approval Dialog */}
      <Dialog open={isApprovalDialogOpen} onOpenChange={setIsApprovalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kredi Limiti Onayı</DialogTitle>
            <DialogDescription>
              Kredi limiti değişikliğini inceleyin ve onaylayın.
            </DialogDescription>
          </DialogHeader>
          
          {selectedAlert && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label>Mevcut Limit</Label>
                  <div className="font-medium">{formatCurrency(selectedAlert.currentLimit)}</div>
                </div>
                <div>
                  <Label>Önerilen Limit</Label>
                  <div className="font-medium">{formatCurrency(selectedAlert.proposedAmount)}</div>
                </div>
                <div>
                  <Label>Mevcut Kullanım</Label>
                  <div className="font-medium">{formatCurrency(selectedAlert.currentUsage)}</div>
                </div>
                <div>
                  <Label>Kullanım Oranı</Label>
                  <div className="font-medium">
                    %{calculateUsagePercentage(selectedAlert.currentUsage, selectedAlert.currentLimit)}
                  </div>
                </div>
              </div>
              
              <div>
                <Label htmlFor="proposed-limit">Onaylanacak Limit</Label>
                <Input
                  id="proposed-limit"
                  type="number"
                  value={proposedLimit}
                  onChange={(e) => setProposedLimit(parseFloat(e.target.value) || 0)}
                />
              </div>
              
              <div>
                <Label htmlFor="approval-comments">Yorumlar</Label>
                <Textarea
                  id="approval-comments"
                  value={approvalComments}
                  onChange={(e) => setApprovalComments(e.target.value)}
                  placeholder="Onay/red gerekçenizi yazın..."
                  rows={3}
                />
              </div>
              
              {selectedAlert.riskAssessment && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Risk Analizi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Risk Skoru:</span>
                        <span className="font-medium">{selectedAlert.riskAssessment.score}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Sistem Önerisi:</span>
                        <Badge variant="outline">
                          {selectedAlert.riskAssessment.recommendation === 'APPROVE' && 'Onayla'}
                          {selectedAlert.riskAssessment.recommendation === 'REJECT' && 'Reddet'}
                          {selectedAlert.riskAssessment.recommendation === 'REVIEW' && 'İncele'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
          
          <DialogFooter className="flex items-center justify-between">
            <Button variant="outline" onClick={() => setIsApprovalDialogOpen(false)}>
              İptal
            </Button>
            <div className="flex items-center space-x-2">
              <Button variant="destructive" onClick={handleRejectLimit}>
                <ThumbsDown className="h-4 w-4 mr-2" />
                Reddet
              </Button>
              <Button onClick={handleApproveLimit}>
                <ThumbsUp className="h-4 w-4 mr-2" />
                Onayla
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Hook for managing credit limit alerts
export function useCreditLimitAlerts(accountId: string) {
  const [alerts, setAlerts] = useState<CreditLimitAlert[]>([]);
  const [loading, setLoading] = useState(false);

  // Simulate fetching alerts
  useEffect(() => {
    setLoading(true);
    // In real app, fetch from API
    setTimeout(() => {
      setAlerts(MOCK_ALERTS.filter(alert => alert.accountId === accountId));
      setLoading(false);
    }, 500);
  }, [accountId]);

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, status: AlertStatus.DISMISSED, resolvedAt: new Date() }
          : alert
      )
    );
  };

  const approveLimit = (alertId: string, approvedLimit: number, comments?: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId
          ? {
              ...alert,
              status: AlertStatus.RESOLVED,
              resolvedAt: new Date(),
              approvals: alert.approvals.map(approval =>
                approval.status === 'PENDING'
                  ? {
                      ...approval,
                      status: 'APPROVED' as const,
                      approvedAt: new Date(),
                      approvedLimit,
                      comments,
                    }
                  : approval
              ),
            }
          : alert
      )
    );
  };

  const rejectLimit = (alertId: string, comments: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId
          ? {
              ...alert,
              status: AlertStatus.RESOLVED,
              resolvedAt: new Date(),
              approvals: alert.approvals.map(approval =>
                approval.status === 'PENDING'
                  ? {
                      ...approval,
                      status: 'REJECTED' as const,
                      approvedAt: new Date(),
                      comments,
                    }
                  : approval
              ),
            }
          : alert
      )
    );
  };

  return {
    alerts,
    loading,
    dismissAlert,
    approveLimit,
    rejectLimit,
  };
}