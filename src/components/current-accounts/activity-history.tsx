'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Calendar,
  Filter,
  Search,
  Clock,
  User,
  FileText,
  CreditCard,
  Phone,
  Mail,
  Upload,
  Edit,
  Trash2,
  Plus,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  Download,
} from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/current-accounts-utils';
import { CurrentAccount } from '@/types/current-accounts';

export interface ActivityRecord {
  id: string;
  accountId: string;
  type: ActivityType;
  category: ActivityCategory;
  title: string;
  description?: string;
  amount?: number;
  currency?: string;
  
  // References
  referenceId?: string;
  referenceType?: string;
  documentNumber?: string;
  
  // Status
  status: ActivityStatus;
  priority: ActivityPriority;
  
  // User Info
  userId: string;
  userName: string;
  userRole: string;
  
  // Timestamps
  createdAt: Date;
  completedAt?: Date;
  
  // Metadata
  metadata?: Record<string, any>;
  tags?: string[];
  
  // Relations
  relatedActivities?: string[];
  parentActivityId?: string;
  
  // System Info
  ipAddress?: string;
  userAgent?: string;
  deviceInfo?: string;
}

export enum ActivityType {
  MOVEMENT_CREATED = 'HAREKET_OLUSTURULDU',
  MOVEMENT_UPDATED = 'HAREKET_GUNCELLENDI',
  MOVEMENT_DELETED = 'HAREKET_SILINDI',
  PAYMENT_RECEIVED = 'ODEME_ALINDI',
  PAYMENT_MADE = 'ODEME_YAPILDI',
  DOCUMENT_UPLOADED = 'BELGE_YUKLENDI',
  DOCUMENT_DOWNLOADED = 'BELGE_INDIRILDI',
  DOCUMENT_DELETED = 'BELGE_SILINDI',
  COMMUNICATION_SENT = 'ILETISIM_GONDERILDI',
  COMMUNICATION_RECEIVED = 'ILETISIM_ALINDI',
  CONTACT_ADDED = 'KISI_EKLENDI',
  CONTACT_UPDATED = 'KISI_GUNCELLENDI',
  CONTACT_DELETED = 'KISI_SILINDI',
  ACCOUNT_CREATED = 'HESAP_OLUSTURULDU',
  ACCOUNT_UPDATED = 'HESAP_GUNCELLENDI',
  ACCOUNT_DEACTIVATED = 'HESAP_PASIF_EDILDI',
  ACCOUNT_ACTIVATED = 'HESAP_AKTIF_EDILDI',
  CREDIT_LIMIT_CHANGED = 'KREDI_LIMITI_DEGISTI',
  ALERT_TRIGGERED = 'UYARI_TETIKLENDI',
  NOTE_ADDED = 'NOT_EKLENDI',
  SYSTEM_ACTION = 'SISTEM_EYLEMI',
}

export enum ActivityCategory {
  FINANCIAL = 'MALI',
  DOCUMENT = 'BELGE',
  COMMUNICATION = 'ILETISIM',
  SYSTEM = 'SISTEM',
  USER_ACTION = 'KULLANICI_EYLEMI',
  SECURITY = 'GUVENLIK',
}

export enum ActivityStatus {
  SUCCESS = 'BASARILI',
  PENDING = 'BEKLEMEDE',
  FAILED = 'BASARISIZ',
  CANCELLED = 'IPTAL_EDILDI',
}

export enum ActivityPriority {
  LOW = 'DUSUK',
  MEDIUM = 'ORTA',
  HIGH = 'YUKSEK',
  CRITICAL = 'KRITIK',
}

interface ActivityHistoryProps {
  account: CurrentAccount;
  activities?: ActivityRecord[];
  onRefresh?: () => void;
  onCountChange?: (count: number) => void;
  className?: string;
}

const ACTIVITY_TYPE_LABELS = {
  [ActivityType.MOVEMENT_CREATED]: 'Hareket Oluşturuldu',
  [ActivityType.MOVEMENT_UPDATED]: 'Hareket Güncellendi',
  [ActivityType.MOVEMENT_DELETED]: 'Hareket Silindi',
  [ActivityType.PAYMENT_RECEIVED]: 'Ödeme Alındı',
  [ActivityType.PAYMENT_MADE]: 'Ödeme Yapıldı',
  [ActivityType.DOCUMENT_UPLOADED]: 'Belge Yüklendi',
  [ActivityType.DOCUMENT_DOWNLOADED]: 'Belge İndirildi',
  [ActivityType.DOCUMENT_DELETED]: 'Belge Silindi',
  [ActivityType.COMMUNICATION_SENT]: 'İletişim Gönderildi',
  [ActivityType.COMMUNICATION_RECEIVED]: 'İletişim Alındı',
  [ActivityType.CONTACT_ADDED]: 'Kişi Eklendi',
  [ActivityType.CONTACT_UPDATED]: 'Kişi Güncellendi',
  [ActivityType.CONTACT_DELETED]: 'Kişi Silindi',
  [ActivityType.ACCOUNT_CREATED]: 'Hesap Oluşturuldu',
  [ActivityType.ACCOUNT_UPDATED]: 'Hesap Güncellendi',
  [ActivityType.ACCOUNT_DEACTIVATED]: 'Hesap Pasif Edildi',
  [ActivityType.ACCOUNT_ACTIVATED]: 'Hesap Aktif Edildi',
  [ActivityType.CREDIT_LIMIT_CHANGED]: 'Kredi Limiti Değişti',
  [ActivityType.ALERT_TRIGGERED]: 'Uyarı Tetiklendi',
  [ActivityType.NOTE_ADDED]: 'Not Eklendi',
  [ActivityType.SYSTEM_ACTION]: 'Sistem Eylemi',
};

const ACTIVITY_CATEGORY_LABELS = {
  [ActivityCategory.FINANCIAL]: 'Mali',
  [ActivityCategory.DOCUMENT]: 'Belge',
  [ActivityCategory.COMMUNICATION]: 'İletişim',
  [ActivityCategory.SYSTEM]: 'Sistem',
  [ActivityCategory.USER_ACTION]: 'Kullanıcı',
  [ActivityCategory.SECURITY]: 'Güvenlik',
};

const ACTIVITY_STATUS_LABELS = {
  [ActivityStatus.SUCCESS]: 'Başarılı',
  [ActivityStatus.PENDING]: 'Beklemede',
  [ActivityStatus.FAILED]: 'Başarısız',
  [ActivityStatus.CANCELLED]: 'İptal Edildi',
};

const ACTIVITY_PRIORITY_LABELS = {
  [ActivityPriority.LOW]: 'Düşük',
  [ActivityPriority.MEDIUM]: 'Orta',
  [ActivityPriority.HIGH]: 'Yüksek',
  [ActivityPriority.CRITICAL]: 'Kritik',
};

// Mock data
const MOCK_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act-1',
    accountId: 'acc-001',
    type: ActivityType.PAYMENT_RECEIVED,
    category: ActivityCategory.FINANCIAL,
    title: 'Ödeme Alındı',
    description: 'Fatura #FT-2024-001 için ödeme alındı',
    amount: 15000,
    currency: 'TRY',
    referenceId: 'payment-123',
    referenceType: 'PAYMENT',
    documentNumber: 'FT-2024-001',
    status: ActivityStatus.SUCCESS,
    priority: ActivityPriority.MEDIUM,
    userId: 'user-1',
    userName: 'Mehmet Öztürk',
    userRole: 'Muhasebe Uzmanı',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    metadata: {
      paymentMethod: 'Banka Havalesi',
      bankAccount: 'TR12 3456 7890 1234 5678',
    },
    tags: ['ödeme', 'fatura'],
  },
  {
    id: 'act-2',
    accountId: 'acc-001',
    type: ActivityType.DOCUMENT_UPLOADED,
    category: ActivityCategory.DOCUMENT,
    title: 'Belge Yüklendi',
    description: 'İmzalı sözleşme belgesi yüklendi',
    referenceId: 'doc-456',
    referenceType: 'DOCUMENT',
    status: ActivityStatus.SUCCESS,
    priority: ActivityPriority.LOW,
    userId: 'user-2',
    userName: 'Ayşe Kaya',
    userRole: 'Satış Uzmanı',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    metadata: {
      fileName: 'sozlesme-imzali.pdf',
      fileSize: 2048576,
      documentType: 'Sözleşme',
    },
    tags: ['belge', 'sözleşme'],
  },
  {
    id: 'act-3',
    accountId: 'acc-001',
    type: ActivityType.COMMUNICATION_SENT,
    category: ActivityCategory.COMMUNICATION,
    title: 'E-posta Gönderildi',
    description: 'Aylık hesap özeti e-posta ile gönderildi',
    referenceId: 'email-789',
    referenceType: 'EMAIL',
    status: ActivityStatus.SUCCESS,
    priority: ActivityPriority.LOW,
    userId: 'system',
    userName: 'Sistem',
    userRole: 'Otomatik',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    metadata: {
      to: 'info@abctekstil.com.tr',
      subject: 'Aylık Hesap Özeti - Mart 2024',
      emailType: 'Rapor',
    },
    tags: ['e-posta', 'rapor'],
  },
  {
    id: 'act-4',
    accountId: 'acc-001',
    type: ActivityType.CONTACT_ADDED,
    category: ActivityCategory.USER_ACTION,
    title: 'Yeni Kişi Eklendi',
    description: 'Ahmet Yılmaz (Genel Müdür) kişi listesine eklendi',
    referenceId: 'contact-123',
    referenceType: 'CONTACT',
    status: ActivityStatus.SUCCESS,
    priority: ActivityPriority.LOW,
    userId: 'user-1',
    userName: 'Mehmet Öztürk',
    userRole: 'Muhasebe Uzmanı',
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    metadata: {
      contactName: 'Ahmet Yılmaz',
      contactTitle: 'Genel Müdür',
      contactRole: 'PRIMARY',
    },
    tags: ['kişi', 'yönetici'],
  },
  {
    id: 'act-5',
    accountId: 'acc-001',
    type: ActivityType.ALERT_TRIGGERED,
    category: ActivityCategory.SYSTEM,
    title: 'Kredi Limiti Uyarısı',
    description: 'Hesap kredi limitinin %90\'ına ulaştı',
    status: ActivityStatus.PENDING,
    priority: ActivityPriority.HIGH,
    userId: 'system',
    userName: 'Sistem',
    userRole: 'Otomatik',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    metadata: {
      currentDebt: 90000,
      creditLimit: 100000,
      percentage: 90,
      alertType: 'CREDIT_LIMIT_WARNING',
    },
    tags: ['uyarı', 'kredi-limiti'],
  },
];

const getActivityIcon = (type: ActivityType) => {
  switch (type) {
    case ActivityType.MOVEMENT_CREATED:
    case ActivityType.MOVEMENT_UPDATED:
    case ActivityType.MOVEMENT_DELETED:
      return CreditCard;
    case ActivityType.PAYMENT_RECEIVED:
      return ArrowDownRight;
    case ActivityType.PAYMENT_MADE:
      return ArrowUpRight;
    case ActivityType.DOCUMENT_UPLOADED:
      return Upload;
    case ActivityType.DOCUMENT_DOWNLOADED:
      return Download;
    case ActivityType.DOCUMENT_DELETED:
      return Trash2;
    case ActivityType.COMMUNICATION_SENT:
    case ActivityType.COMMUNICATION_RECEIVED:
      return Mail;
    case ActivityType.CONTACT_ADDED:
    case ActivityType.CONTACT_UPDATED:
    case ActivityType.CONTACT_DELETED:
      return User;
    case ActivityType.ACCOUNT_CREATED:
    case ActivityType.ACCOUNT_UPDATED:
      return Edit;
    case ActivityType.ACCOUNT_DEACTIVATED:
      return XCircle;
    case ActivityType.ACCOUNT_ACTIVATED:
      return CheckCircle;
    case ActivityType.CREDIT_LIMIT_CHANGED:
      return CreditCard;
    case ActivityType.ALERT_TRIGGERED:
      return AlertCircle;
    case ActivityType.NOTE_ADDED:
      return MessageSquare;
    case ActivityType.SYSTEM_ACTION:
    default:
      return Clock;
  }
};

const getStatusColor = (status: ActivityStatus) => {
  switch (status) {
    case ActivityStatus.SUCCESS:
      return 'text-green-600 bg-green-50 border-green-200';
    case ActivityStatus.PENDING:
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case ActivityStatus.FAILED:
      return 'text-red-600 bg-red-50 border-red-200';
    case ActivityStatus.CANCELLED:
      return 'text-gray-600 bg-gray-50 border-gray-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

const getPriorityColor = (priority: ActivityPriority) => {
  switch (priority) {
    case ActivityPriority.LOW:
      return 'text-blue-600 bg-blue-50';
    case ActivityPriority.MEDIUM:
      return 'text-yellow-600 bg-yellow-50';
    case ActivityPriority.HIGH:
      return 'text-orange-600 bg-orange-50';
    case ActivityPriority.CRITICAL:
      return 'text-red-600 bg-red-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

export default function ActivityHistory({
  account,
  onRefresh,
  onCountChange,
  className,
}: ActivityHistoryProps) {
  
  // Use real API hook
  const {
    activities,
    loading,
    error,
    refresh,
    addActivity
  } = useActivityHistory(account.id);

  // Notify parent about activities count changes
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(activities.length);
    }
  }, [activities.length, onCountChange]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<ActivityType | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<ActivityCategory | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | 'ALL'>('ALL');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('all');
  const [selectedActivity, setSelectedActivity] = useState<ActivityRecord | null>(null);

  // Filter activities
  const filteredActivities = activities.filter(activity => {
    const matchesSearch = !searchTerm || 
      activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'ALL' || activity.type === typeFilter;
    const matchesCategory = categoryFilter === 'ALL' || activity.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || activity.status === statusFilter;
    
    const now = new Date();
    let matchesDate = true;
    
    if (dateRange === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      matchesDate = activity.createdAt >= today;
    } else if (dateRange === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = activity.createdAt >= weekAgo;
    } else if (dateRange === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      matchesDate = activity.createdAt >= monthAgo;
    }
    
    return matchesSearch && matchesType && matchesCategory && matchesStatus && matchesDate;
  });

  // Group activities by date
  const groupedActivities = filteredActivities.reduce((groups, activity) => {
    const date = activity.createdAt.toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {} as Record<string, ActivityRecord[]>);

  const ActivityItem = ({ activity }: { activity: ActivityRecord }) => {
    const Icon = getActivityIcon(activity.type);
    const statusColor = getStatusColor(activity.status);
    const priorityColor = getPriorityColor(activity.priority);

    return (
      <div 
        className="flex items-start space-x-3 p-3 hover:bg-muted/50 rounded-lg cursor-pointer transition-colors"
        onClick={() => setSelectedActivity(activity)}
      >
        <div className={`p-2 rounded-full ${statusColor}`}>
          <Icon className="h-4 w-4" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-medium text-sm truncate">
              {activity.title}
            </h4>
            <div className="flex items-center space-x-1">
              <Badge className={`text-xs ${priorityColor}`} variant="outline">
                {ACTIVITY_PRIORITY_LABELS[activity.priority]}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {activity.createdAt.toLocaleTimeString('tr-TR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
          </div>
          
          {activity.description && (
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
              {activity.description}
            </p>
          )}
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {activity.userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">
                {activity.userName}
              </span>
              <Badge variant="outline" className="text-xs">
                {ACTIVITY_CATEGORY_LABELS[activity.category]}
              </Badge>
            </div>
            
            {activity.amount && (
              <div className="text-sm font-medium">
                {formatCurrency(activity.amount)}
              </div>
            )}
          </div>
          
          {activity.tags && activity.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {activity.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Aktivite Geçmişi</span>
              </CardTitle>
              <CardDescription>
                {account.name} hesabına ait tüm aktiviteler
              </CardDescription>
            </div>
            
            {onRefresh && (
              <Button variant="outline" size="sm" onClick={onRefresh}>
                Yenile
              </Button>
            )}
          </div>
          
          {/* Summary */}
          <div className="grid grid-cols-5 gap-4 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{activities.length}</div>
              <div className="text-xs text-muted-foreground">Toplam</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {activities.filter(a => a.status === ActivityStatus.SUCCESS).length}
              </div>
              <div className="text-xs text-muted-foreground">Başarılı</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {activities.filter(a => a.status === ActivityStatus.PENDING).length}
              </div>
              <div className="text-xs text-muted-foreground">Beklemede</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {activities.filter(a => a.status === ActivityStatus.FAILED).length}
              </div>
              <div className="text-xs text-muted-foreground">Başarısız</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {activities.filter(a => a.category === ActivityCategory.FINANCIAL).length}
              </div>
              <div className="text-xs text-muted-foreground">Mali</div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Aktivite ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-8"
              />
            </div>
            
            <Select value={dateRange} onValueChange={(value) => setDateRange(value as any)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="today">Bugün</SelectItem>
                <SelectItem value="week">Son 7 Gün</SelectItem>
                <SelectItem value="month">Son 30 Gün</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value as ActivityCategory | 'ALL')}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Kategoriler</SelectItem>
                {Object.entries(ACTIVITY_CATEGORY_LABELS).map(([category, label]) => (
                  <SelectItem key={category} value={category}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ActivityStatus | 'ALL')}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                {Object.entries(ACTIVITY_STATUS_LABELS).map(([status, label]) => (
                  <SelectItem key={status} value={status}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Activities Timeline */}
          {Object.keys(groupedActivities).length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                {searchTerm || typeFilter !== 'ALL' || categoryFilter !== 'ALL' || statusFilter !== 'ALL'
                  ? 'Kriterlere uygun aktivite bulunamadı' 
                  : 'Henüz aktivite kaydı bulunmuyor'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedActivities)
                .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
                .map(([date, dayActivities]) => (
                <div key={date}>
                  <h3 className="text-sm font-medium text-muted-foreground mb-3 sticky top-0 bg-background py-1">
                    {formatDate(new Date(date))}
                  </h3>
                  <div className="space-y-1 border-l-2 border-muted ml-4 pl-4">
                    {dayActivities
                      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                      .map((activity) => (
                        <ActivityItem key={activity.id} activity={activity} />
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedActivity(null)}
        >
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4" onClick={e => e.stopPropagation()}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  {React.createElement(getActivityIcon(selectedActivity.type), { className: "h-5 w-5" })}
                  <span>{selectedActivity.title}</span>
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setSelectedActivity(null)}>
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {selectedActivity.description && (
                <div>
                  <Label className="text-sm font-medium">Açıklama</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedActivity.description}
                  </p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Durum</Label>
                  <Badge className={`mt-1 ${getStatusColor(selectedActivity.status)}`}>
                    {ACTIVITY_STATUS_LABELS[selectedActivity.status]}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Öncelik</Label>
                  <Badge className={`mt-1 ${getPriorityColor(selectedActivity.priority)}`} variant="outline">
                    {ACTIVITY_PRIORITY_LABELS[selectedActivity.priority]}
                  </Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Kullanıcı</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {selectedActivity.userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm">{selectedActivity.userName}</p>
                      <p className="text-xs text-muted-foreground">{selectedActivity.userRole}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Tarih</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDate(selectedActivity.createdAt)} {selectedActivity.createdAt.toLocaleTimeString('tr-TR')}
                  </p>
                </div>
              </div>
              
              {selectedActivity.amount && (
                <div>
                  <Label className="text-sm font-medium">Tutar</Label>
                  <p className="text-sm font-medium mt-1">
                    {formatCurrency(selectedActivity.amount)}
                  </p>
                </div>
              )}
              
              {selectedActivity.documentNumber && (
                <div>
                  <Label className="text-sm font-medium">Belge Numarası</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedActivity.documentNumber}
                  </p>
                </div>
              )}
              
              {selectedActivity.metadata && Object.keys(selectedActivity.metadata).length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Ek Bilgiler</Label>
                  <div className="mt-1 p-2 bg-muted/50 rounded text-sm">
                    <pre className="whitespace-pre-wrap text-xs">
                      {JSON.stringify(selectedActivity.metadata, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
              
              {selectedActivity.tags && selectedActivity.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Etiketler</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedActivity.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// Hook for using activity history with real API calls
export function useActivityHistory(accountId: string) {
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = async () => {
    if (!accountId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/activities`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch activities: ${response.status}`);
      }
      
      const responseData = await response.json();
      const items = Array.isArray(responseData) ? responseData : (responseData.data || []);
      
      // Transform API data to match our interface
      const transformedActivities: ActivityRecord[] = items.map((item: any) => ({
        id: item.id,
        accountId: item.accountId,
        type: item.type as ActivityType,
        category: item.category as ActivityCategory,
        title: item.title,
        description: item.description,
        amount: item.amount,
        currency: item.currency,
        referenceId: item.referenceId,
        referenceType: item.referenceType,
        documentNumber: item.documentNumber,
        status: item.status as ActivityStatus,
        priority: item.priority as ActivityPriority,
        userId: item.userId,
        userName: item.userName,
        userRole: item.userRole,
        createdAt: new Date(item.createdAt),
        completedAt: item.completedAt ? new Date(item.completedAt) : undefined,
        metadata: item.metadata,
        tags: item.tags,
        relatedActivities: item.relatedActivities,
        parentActivityId: item.parentActivityId,
        ipAddress: item.ipAddress,
        userAgent: item.userAgent,
        deviceInfo: item.deviceInfo,
      }));
      
      setActivities(transformedActivities);
    } catch (err) {
      console.error('Failed to fetch activities:', err);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      // Fallback to empty array on error
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [accountId]);

  const addActivity = async (activity: Omit<ActivityRecord, 'id' | 'createdAt'>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(activity),
      });

      if (!response.ok) {
        throw new Error(`Failed to add activity: ${response.status}`);
      }

      const newActivity = await response.json();
      const transformedActivity: ActivityRecord = {
        id: newActivity.id,
        accountId: newActivity.accountId,
        type: newActivity.type as ActivityType,
        category: newActivity.category as ActivityCategory,
        title: newActivity.title,
        description: newActivity.description,
        amount: newActivity.amount,
        currency: newActivity.currency,
        referenceId: newActivity.referenceId,
        referenceType: newActivity.referenceType,
        documentNumber: newActivity.documentNumber,
        status: newActivity.status as ActivityStatus,
        priority: newActivity.priority as ActivityPriority,
        userId: newActivity.userId,
        userName: newActivity.userName,
        userRole: newActivity.userRole,
        createdAt: new Date(newActivity.createdAt),
        completedAt: newActivity.completedAt ? new Date(newActivity.completedAt) : undefined,
        metadata: newActivity.metadata,
        tags: newActivity.tags,
        relatedActivities: newActivity.relatedActivities,
        parentActivityId: newActivity.parentActivityId,
        ipAddress: newActivity.ipAddress,
        userAgent: newActivity.userAgent,
        deviceInfo: newActivity.deviceInfo,
      };

      setActivities(prev => [transformedActivity, ...prev]);
      return transformedActivity;
    } catch (err) {
      console.error('Failed to add activity:', err);
      throw err;
    }
  };

  return {
    activities,
    loading,
    error,
    refresh: fetchActivities,
    addActivity,
  };
}