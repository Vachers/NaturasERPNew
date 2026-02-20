'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Phone,
  Mail,
  MessageSquare,
  Users,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  Trash2,
  MoreHorizontal,
  Bell,
  BellOff,
  Star,
  StarOff,
  Eye,
  Send,
  Archive,
  CheckCircle,
  AlertCircle,
  FileText,
  Mic,
  Video,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';
import { formatDate } from '@/lib/current-accounts-utils';

export interface CommunicationLog {
  id: string;
  accountId: string;
  type: CommunicationType;
  direction: CommunicationDirection;
  subject?: string;
  content: string;
  participantName?: string;
  participantEmail?: string;
  participantPhone?: string;
  duration?: number; // minutes
  scheduledAt?: Date;
  completedAt?: Date;
  status: CommunicationStatus;
  priority: CommunicationPriority;
  tags?: string[];
  attachments?: CommunicationAttachment[];
  followUpRequired: boolean;
  followUpDate?: Date;
  followUpCompleted: boolean;
  reminderSet: boolean;
  reminderDate?: Date;
  location?: string;
  meetingLink?: string;
  outcome?: string;
  nextAction?: string;
  createdBy: string;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommunicationAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  filePath: string;
  uploadedAt: Date;
}

export enum CommunicationType {
  PHONE_CALL = 'TELEFON_GORUSMESI',
  EMAIL = 'EMAIL',
  MEETING = 'TOPLANTI',
  VIDEO_CALL = 'VIDEO_GORUSME',
  SMS = 'SMS',
  WHATSAPP = 'WHATSAPP',
  LETTER = 'MEKTUP',
  FAX = 'FAKS',
  VISIT = 'ZIYARET',
  OTHER = 'DIGER',
}

export enum CommunicationDirection {
  INCOMING = 'GELEN',
  OUTGOING = 'GIDEN',
  BOTH = 'IKI_YONLU',
}

export enum CommunicationStatus {
  PLANNED = 'PLANLANDI',
  COMPLETED = 'TAMAMLANDI',
  CANCELLED = 'IPTAL_EDILDI',
  MISSED = 'KACIRILDI',
  RESCHEDULED = 'ERTELENDI',
}

export enum CommunicationPriority {
  LOW = 'DUSUK',
  NORMAL = 'NORMAL',
  HIGH = 'YUKSEK',
  URGENT = 'ACIL',
}

interface CommunicationLogProps {
  account: CurrentAccount;
  logs?: CommunicationLog[];
  onAddLog?: (log: Omit<CommunicationLog, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateLog?: (logId: string, updates: Partial<CommunicationLog>) => void;
  onDeleteLog?: (logId: string) => void;
  onCountChange?: (count: number) => void;
  className?: string;
}

// Mock data for demonstration
const MOCK_COMMUNICATION_LOGS: CommunicationLog[] = [
  {
    id: 'comm-1',
    accountId: 'acc-001',
    type: CommunicationType.PHONE_CALL,
    direction: CommunicationDirection.OUTGOING,
    subject: 'Ödeme planı görüşmesi',
    content: 'Müşteri ile vadesi geçen ödemeler hakkında görüşme yapıldı. 3 taksit halinde ödeme planı kararlaştırıldı.',
    participantName: 'Ahmet Yılmaz',
    participantPhone: '+90 532 123 45 67',
    duration: 15,
    completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    status: CommunicationStatus.COMPLETED,
    priority: CommunicationPriority.HIGH,
    tags: ['ödeme', 'plan', 'taksit'],
    followUpRequired: true,
    followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    followUpCompleted: false,
    reminderSet: true,
    reminderDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    outcome: 'Pozitif - Ödeme planı kabul edildi',
    nextAction: 'İlk taksit ödemesini takip et',
    createdBy: 'user-1',
    createdByName: 'Mehmet Öztürk',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'comm-2',
    accountId: 'acc-001',
    type: CommunicationType.EMAIL,
    direction: CommunicationDirection.INCOMING,
    subject: 'Fatura sorgusu',
    content: 'Müşteriden gelen e-posta: "Geçen ay gönderdiğiniz faturada bir hata olduğunu düşünüyorum. Kontrol edebilir misiniz?"',
    participantName: 'Ahmet Yılmaz',
    participantEmail: 'ahmet@example.com',
    completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: CommunicationStatus.COMPLETED,
    priority: CommunicationPriority.NORMAL,
    tags: ['fatura', 'sorgu', 'hata'],
    followUpRequired: true,
    followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    followUpCompleted: false,
    reminderSet: false,
    outcome: 'Fatura kontrol edilecek',
    nextAction: 'Muhasebe ile fatura kontrol et',
    createdBy: 'user-2',
    createdByName: 'Ayşe Kaya',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'comm-3',
    accountId: 'acc-001',
    type: CommunicationType.MEETING,
    direction: CommunicationDirection.BOTH,
    subject: 'Yıllık sözleşme görüşmesi',
    content: 'Yeni yıl sözleşme koşulları ve fiyatlandırma konuları görüşüldü.',
    participantName: 'Ahmet Yılmaz',
    participantEmail: 'ahmet@example.com',
    scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    duration: 60,
    status: CommunicationStatus.PLANNED,
    priority: CommunicationPriority.HIGH,
    tags: ['sözleşme', 'yıllık', 'fiyat'],
    followUpRequired: false,
    followUpCompleted: false,
    reminderSet: true,
    reminderDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    location: 'Şirket Ofisi - Toplantı Salonu A',
    createdBy: 'user-1',
    createdByName: 'Mehmet Öztürk',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
];

const COMMUNICATION_TYPE_LABELS = {
  [CommunicationType.PHONE_CALL]: 'Telefon Görüşmesi',
  [CommunicationType.EMAIL]: 'E-posta',
  [CommunicationType.MEETING]: 'Toplantı',
  [CommunicationType.VIDEO_CALL]: 'Video Görüşme',
  [CommunicationType.SMS]: 'SMS',
  [CommunicationType.WHATSAPP]: 'WhatsApp',
  [CommunicationType.LETTER]: 'Mektup',
  [CommunicationType.FAX]: 'Faks',
  [CommunicationType.VISIT]: 'Ziyaret',
  [CommunicationType.OTHER]: 'Diğer',
};

const COMMUNICATION_TYPE_ICONS = {
  [CommunicationType.PHONE_CALL]: Phone,
  [CommunicationType.EMAIL]: Mail,
  [CommunicationType.MEETING]: Users,
  [CommunicationType.VIDEO_CALL]: Video,
  [CommunicationType.SMS]: MessageSquare,
  [CommunicationType.WHATSAPP]: MessageSquare,
  [CommunicationType.LETTER]: FileText,
  [CommunicationType.FAX]: FileText,
  [CommunicationType.VISIT]: MapPin,
  [CommunicationType.OTHER]: FileText,
};

const PRIORITY_COLORS = {
  [CommunicationPriority.LOW]: 'bg-gray-100 text-gray-800 border-gray-200',
  [CommunicationPriority.NORMAL]: 'bg-blue-100 text-blue-800 border-blue-200',
  [CommunicationPriority.HIGH]: 'bg-orange-100 text-orange-800 border-orange-200',
  [CommunicationPriority.URGENT]: 'bg-red-100 text-red-800 border-red-200',
};

const STATUS_COLORS = {
  [CommunicationStatus.PLANNED]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [CommunicationStatus.COMPLETED]: 'bg-green-100 text-green-800 border-green-200',
  [CommunicationStatus.CANCELLED]: 'bg-gray-100 text-gray-800 border-gray-200',
  [CommunicationStatus.MISSED]: 'bg-red-100 text-red-800 border-red-200',
  [CommunicationStatus.RESCHEDULED]: 'bg-orange-100 text-orange-800 border-orange-200',
};

export function CommunicationLog({
  account,
  onAddLog,
  onUpdateLog,
  onDeleteLog,
  onCountChange,
  className,
}: CommunicationLogProps) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<CommunicationType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<CommunicationStatus | 'all'>('all');
  const [showFollowUpsOnly, setShowFollowUpsOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'type'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const { toast } = useToast();
  
  // Use real API hook
  const {
    logs,
    loading,
    error,
    addLog,
    updateLog,
    deleteLog
  } = useCommunicationLogs(account.id);

  // Notify parent about logs count changes
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(logs.length);
    }
  }, [logs.length, onCountChange]);
  
  // Add/Edit form state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<CommunicationLog | null>(null);
  const [formData, setFormData] = useState({
    type: CommunicationType.PHONE_CALL,
    direction: CommunicationDirection.OUTGOING,
    subject: '',
    content: '',
    participantName: '',
    participantEmail: '',
    participantPhone: '',
    duration: 0,
    scheduledAt: undefined as Date | undefined,
    status: CommunicationStatus.COMPLETED,
    priority: CommunicationPriority.NORMAL,
    tags: '',
    followUpRequired: false,
    followUpDate: undefined as Date | undefined,
    reminderSet: false,
    reminderDate: undefined as Date | undefined,
    location: '',
    meetingLink: '',
    outcome: '',
    nextAction: '',
  });

  // Filter and sort logs
  const filteredAndSortedLogs = useMemo(() => {
    let filtered = logs;

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(log =>
        log.subject?.toLowerCase().includes(search) ||
        log.content.toLowerCase().includes(search) ||
        log.participantName?.toLowerCase().includes(search) ||
        log.tags?.some(tag => tag.toLowerCase().includes(search))
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(log => log.type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(log => log.status === statusFilter);
    }

    // Follow-ups only
    if (showFollowUpsOnly) {
      filtered = filtered.filter(log => log.followUpRequired && !log.followUpCompleted);
    }

    // Tab filter
    switch (activeTab) {
      case 'completed':
        filtered = filtered.filter(log => log.status === CommunicationStatus.COMPLETED);
        break;
      case 'planned':
        filtered = filtered.filter(log => log.status === CommunicationStatus.PLANNED);
        break;
      case 'follow-ups':
        filtered = filtered.filter(log => log.followUpRequired && !log.followUpCompleted);
        break;
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        case 'priority':
          const priorityOrder = { [CommunicationPriority.URGENT]: 4, [CommunicationPriority.HIGH]: 3, [CommunicationPriority.NORMAL]: 2, [CommunicationPriority.LOW]: 1 };
          comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }
      
      return sortOrder === 'desc' ? comparison : -comparison;
    });

    return filtered;
  }, [logs, searchTerm, typeFilter, statusFilter, showFollowUpsOnly, activeTab, sortBy, sortOrder]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: logs.length,
      completed: logs.filter(log => log.status === CommunicationStatus.COMPLETED).length,
      planned: logs.filter(log => log.status === CommunicationStatus.PLANNED).length,
      followUps: logs.filter(log => log.followUpRequired && !log.followUpCompleted).length,
      thisWeek: logs.filter(log => {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return log.createdAt >= weekAgo;
      }).length,
    };
  }, [logs]);

  const resetForm = () => {
    setFormData({
      type: CommunicationType.PHONE_CALL,
      direction: CommunicationDirection.OUTGOING,
      subject: '',
      content: '',
      participantName: account.contactPerson || '',
      participantEmail: account.contactEmail || account.email || '',
      participantPhone: account.contactPhone || account.phone || '',
      duration: 0,
      scheduledAt: undefined,
      status: CommunicationStatus.COMPLETED,
      priority: CommunicationPriority.NORMAL,
      tags: '',
      followUpRequired: false,
      followUpDate: undefined,
      reminderSet: false,
      reminderDate: undefined,
      location: '',
      meetingLink: '',
      outcome: '',
      nextAction: '',
    });
    setEditingLog(null);
  };

  const handleSubmit = async () => {
    if (!formData.content.trim()) {
      toast({
        title: 'Hata',
        description: 'İçerik alanı zorunludur.',
        variant: 'destructive',
      });
      return;
    }

    const logData: Omit<CommunicationLog, 'id' | 'createdAt' | 'updatedAt'> = {
      accountId: account.id,
      type: formData.type,
      direction: formData.direction,
      subject: formData.subject.trim() || undefined,
      content: formData.content.trim(),
      participantName: formData.participantName.trim() || undefined,
      participantEmail: formData.participantEmail.trim() || undefined,
      participantPhone: formData.participantPhone.trim() || undefined,
      duration: formData.duration > 0 ? formData.duration : undefined,
      scheduledAt: formData.scheduledAt,
      completedAt: formData.status === CommunicationStatus.COMPLETED ? new Date() : undefined,
      status: formData.status,
      priority: formData.priority,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
      followUpRequired: formData.followUpRequired,
      followUpDate: formData.followUpDate,
      followUpCompleted: false,
      reminderSet: formData.reminderSet,
      reminderDate: formData.reminderDate,
      location: formData.location.trim() || undefined,
      meetingLink: formData.meetingLink.trim() || undefined,
      outcome: formData.outcome.trim() || undefined,
      nextAction: formData.nextAction.trim() || undefined,
      createdBy: 'current-user', // In real app, get from auth context
      createdByName: 'Current User',
    };

    try {
      if (editingLog) {
        await updateLog(editingLog.id, logData);
        // Call callback if provided
        if (onUpdateLog) {
          onUpdateLog(editingLog.id, logData);
        }
        toast({
          title: 'Başarılı',
          description: 'İletişim logu güncellendi.',
        });
    } else {
      await addLog(logData);
      // Call callback if provided
      if (onAddLog) {
        onAddLog(logData);
      }
      toast({
        title: 'Başarılı',
        description: 'İletişim logu eklendi.',
      });
    }

      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'İşlem sırasında bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (log: CommunicationLog) => {
    setEditingLog(log);
    setFormData({
      type: log.type,
      direction: log.direction,
      subject: log.subject || '',
      content: log.content,
      participantName: log.participantName || '',
      participantEmail: log.participantEmail || '',
      participantPhone: log.participantPhone || '',
      duration: log.duration || 0,
      scheduledAt: log.scheduledAt,
      status: log.status,
      priority: log.priority,
      tags: log.tags?.join(', ') || '',
      followUpRequired: log.followUpRequired,
      followUpDate: log.followUpDate,
      reminderSet: log.reminderSet,
      reminderDate: log.reminderDate,
      location: log.location || '',
      meetingLink: log.meetingLink || '',
      outcome: log.outcome || '',
      nextAction: log.nextAction || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = async (log: CommunicationLog) => {
    if (window.confirm(`${log.subject || COMMUNICATION_TYPE_LABELS[log.type]} kaydını silmek istediğinize emin misiniz?`)) {
      try {
        await deleteLog(log.id);
        // Call callback if provided
        if (onDeleteLog) {
          onDeleteLog(log.id);
        }
        
        toast({
          title: 'Başarılı',
          description: 'İletişim kaydı başarıyla silindi.',
        });
      } catch (error) {
        toast({
          title: 'Hata',
          description: 'İletişim kaydı silinirken bir hata oluştu.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleCompleteFollowUp = async (logId: string) => {
    try {
      await updateLog(logId, { followUpCompleted: true });
      // Call callback if provided
      if (onUpdateLog) {
        onUpdateLog(logId, { followUpCompleted: true });
      }
      toast({
        title: 'Başarılı',
        description: 'Takip tamamlandı olarak işaretlendi.',
      });
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Takip tamamlanırken bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const LogCard = ({ log }: { log: CommunicationLog }) => {
    const Icon = COMMUNICATION_TYPE_ICONS[log.type];
    
    return (
      <Card className="mb-4 hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-muted">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium">
                    {log.subject || COMMUNICATION_TYPE_LABELS[log.type]}
                  </h4>
                  <Badge variant="outline" className={PRIORITY_COLORS[log.priority]}>
                    {log.priority === CommunicationPriority.LOW && 'Düşük'}
                    {log.priority === CommunicationPriority.NORMAL && 'Normal'}
                    {log.priority === CommunicationPriority.HIGH && 'Yüksek'}
                    {log.priority === CommunicationPriority.URGENT && 'Acil'}
                  </Badge>
                  <Badge variant="outline" className={STATUS_COLORS[log.status]}>
                    {log.status === CommunicationStatus.PLANNED && 'Planlandı'}
                    {log.status === CommunicationStatus.COMPLETED && 'Tamamlandı'}
                    {log.status === CommunicationStatus.CANCELLED && 'İptal'}
                    {log.status === CommunicationStatus.MISSED && 'Kaçırıldı'}
                    {log.status === CommunicationStatus.RESCHEDULED && 'Ertelendi'}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {log.participantName && (
                    <span>{log.participantName} • </span>
                  )}
                  <span>{formatDate(log.createdAt)}</span>
                  {log.duration && (
                    <span> • {log.duration} dakika</span>
                  )}
                </div>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleEdit(log)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Düzenle
                </DropdownMenuItem>
                {log.followUpRequired && !log.followUpCompleted && (
                  <DropdownMenuItem onClick={() => handleCompleteFollowUp(log.id)}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Takibi Tamamla
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDelete(log)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Sil
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        <CardContent>
          <p className="text-sm mb-3">{log.content}</p>
          
          {log.tags && log.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {log.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          
          {(log.outcome || log.nextAction || log.followUpRequired) && (
            <div className="space-y-2 pt-3 border-t">
              {log.outcome && (
                <div className="text-sm">
                  <span className="font-medium text-muted-foreground">Sonuç: </span>
                  {log.outcome}
                </div>
              )}
              {log.nextAction && (
                <div className="text-sm">
                  <span className="font-medium text-muted-foreground">Sonraki Aksiyon: </span>
                  {log.nextAction}
                </div>
              )}
              {log.followUpRequired && !log.followUpCompleted && (
                <div className="flex items-center space-x-2 text-sm">
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                  <span className="text-orange-600">
                    Takip gerekli: {log.followUpDate ? formatDate(log.followUpDate) : 'Tarih belirlenmemiş'}
                  </span>
                </div>
              )}
            </div>
          )}
          
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-3">
            <span>
              {log.createdByName} • {formatDate(log.createdAt)}
            </span>
            {log.reminderSet && log.reminderDate && (
              <div className="flex items-center space-x-1">
                <Bell className="h-3 w-3" />
                <span>Hatırlatma: {formatDate(log.reminderDate)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>İletişim Logları</span>
              </CardTitle>
              <CardDescription>
                {account.name} ile yapılan tüm iletişimlerin kaydı
              </CardDescription>
            </div>
            
            <Button onClick={() => { resetForm(); setIsAddDialogOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Kayıt
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-5 gap-4 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Toplam</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-xs text-muted-foreground">Tamamlanan</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.planned}</div>
              <div className="text-xs text-muted-foreground">Planlanan</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.followUps}</div>
              <div className="text-xs text-muted-foreground">Takip</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.thisWeek}</div>
              <div className="text-xs text-muted-foreground">Bu Hafta</div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">Tümü</TabsTrigger>
              <TabsTrigger value="completed">Tamamlanan</TabsTrigger>
              <TabsTrigger value="planned">Planlanan</TabsTrigger>
              <TabsTrigger value="follow-ups">
                Takip Gerekli
                {stats.followUps > 0 && (
                  <Badge variant="destructive" className="ml-1">
                    {stats.followUps}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
            
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-48 pl-8"
                />
              </div>
              
              <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as CommunicationType | 'all')}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tür" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Türler</SelectItem>
                  {Object.entries(COMMUNICATION_TYPE_LABELS).map(([type, label]) => (
                    <SelectItem key={type} value={type}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as CommunicationStatus | 'all')}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Durumlar</SelectItem>
                  <SelectItem value={CommunicationStatus.COMPLETED}>Tamamlandı</SelectItem>
                  <SelectItem value={CommunicationStatus.PLANNED}>Planlandı</SelectItem>
                  <SelectItem value={CommunicationStatus.CANCELLED}>İptal</SelectItem>
                  <SelectItem value={CommunicationStatus.MISSED}>Kaçırıldı</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'date' | 'priority' | 'type')}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Sırala" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Tarihe Göre</SelectItem>
                  <SelectItem value="priority">Önceliğe Göre</SelectItem>
                  <SelectItem value="type">Türe Göre</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex items-center space-x-2">
                <Switch
                  checked={showFollowUpsOnly}
                  onCheckedChange={setShowFollowUpsOnly}
                />
                <Label className="text-sm">Sadece Takip Gerekenler</Label>
              </div>
            </div>
            
            <TabsContent value={activeTab} className="mt-0">
              {filteredAndSortedLogs.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">
                    {searchTerm || typeFilter !== 'all' || statusFilter !== 'all' 
                      ? 'Kriterlere uygun kayıt bulunamadı' 
                      : 'Henüz iletişim kaydı yok'
                    }
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAndSortedLogs.map((log) => (
                    <LogCard key={log.id} log={log} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingLog ? 'İletişim Kaydını Düzenle' : 'Yeni İletişim Kaydı'}
            </DialogTitle>
            <DialogDescription>
              İletişim detaylarını girin ve kaydedin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>İletişim Türü</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value as CommunicationType})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(COMMUNICATION_TYPE_LABELS).map(([type, label]) => (
                      <SelectItem key={type} value={type}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Yön</Label>
                <Select value={formData.direction} onValueChange={(value) => setFormData({...formData, direction: value as CommunicationDirection})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CommunicationDirection.INCOMING}>Gelen</SelectItem>
                    <SelectItem value={CommunicationDirection.OUTGOING}>Giden</SelectItem>
                    <SelectItem value={CommunicationDirection.BOTH}>İki Yönlü</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label>Konu</Label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                placeholder="Görüşme konusu..."
              />
            </div>
            
            <div>
              <Label>İçerik *</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                placeholder="Görüşme detayları..."
                rows={4}
              />
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Katılımcı Adı</Label>
                <Input
                  value={formData.participantName}
                  onChange={(e) => setFormData({...formData, participantName: e.target.value})}
                  placeholder="İsim..."
                />
              </div>
              
              <div>
                <Label>E-posta</Label>
                <Input
                  type="email"
                  value={formData.participantEmail}
                  onChange={(e) => setFormData({...formData, participantEmail: e.target.value})}
                  placeholder="e-posta@example.com"
                />
              </div>
              
              <div>
                <Label>Telefon</Label>
                <Input
                  type="tel"
                  value={formData.participantPhone}
                  onChange={(e) => setFormData({...formData, participantPhone: e.target.value})}
                  placeholder="+90 5xx xxx xx xx"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Durum</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value as CommunicationStatus})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CommunicationStatus.COMPLETED}>Tamamlandı</SelectItem>
                    <SelectItem value={CommunicationStatus.PLANNED}>Planlandı</SelectItem>
                    <SelectItem value={CommunicationStatus.CANCELLED}>İptal</SelectItem>
                    <SelectItem value={CommunicationStatus.MISSED}>Kaçırıldı</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Öncelik</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value as CommunicationPriority})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CommunicationPriority.LOW}>Düşük</SelectItem>
                    <SelectItem value={CommunicationPriority.NORMAL}>Normal</SelectItem>
                    <SelectItem value={CommunicationPriority.HIGH}>Yüksek</SelectItem>
                    <SelectItem value={CommunicationPriority.URGENT}>Acil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Süre (dakika)</Label>
                <Input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value) || 0})}
                  placeholder="0"
                />
              </div>
            </div>
            
            <div>
              <Label>Etiketler</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({...formData, tags: e.target.value})}
                placeholder="etiket1, etiket2, etiket3"
              />
              <p className="text-xs text-muted-foreground mt-1">Virgülle ayırın</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Sonuç</Label>
                <Textarea
                  value={formData.outcome}
                  onChange={(e) => setFormData({...formData, outcome: e.target.value})}
                  placeholder="Görüşme sonucu..."
                  rows={2}
                />
              </div>
              
              <div>
                <Label>Sonraki Aksiyon</Label>
                <Textarea
                  value={formData.nextAction}
                  onChange={(e) => setFormData({...formData, nextAction: e.target.value})}
                  placeholder="Yapılacak işlemler..."
                  rows={2}
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.followUpRequired}
                  onCheckedChange={(checked) => setFormData({...formData, followUpRequired: checked})}
                />
                <Label>Takip gerekli</Label>
              </div>
              
              {formData.followUpRequired && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {formData.followUpDate ? format(formData.followUpDate, 'dd.MM.yyyy', { locale: tr }) : 'Tarih seç'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.followUpDate}
                      onSelect={(date) => setFormData({...formData, followUpDate: date})}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.reminderSet}
                  onCheckedChange={(checked) => setFormData({...formData, reminderSet: checked})}
                />
                <Label>Hatırlatma kur</Label>
              </div>
              
              {formData.reminderSet && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Bell className="h-4 w-4 mr-2" />
                      {formData.reminderDate ? format(formData.reminderDate, 'dd.MM.yyyy', { locale: tr }) : 'Tarih seç'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.reminderDate}
                      onSelect={(date) => setFormData({...formData, reminderDate: date})}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSubmit}>
              {editingLog ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Hook for using communication logs with real API calls
export function useCommunicationLogs(accountId: string) {
  const [logs, setLogs] = useState<CommunicationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch communications from API
  useEffect(() => {
    const fetchLogs = async () => {
      if (!accountId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/current-accounts/${accountId}/communications`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch communications: ${response.status}`);
        }
        
        const responseData = await response.json();
        const items = Array.isArray(responseData) ? responseData : (responseData.data || []);
        
        // Transform API data to match our interface
        const transformedLogs: CommunicationLog[] = items.map((item: any) => ({
          id: item.id,
          accountId: item.accountId,
          type: item.type as CommunicationType,
          direction: item.direction as CommunicationDirection,
          subject: item.subject,
          content: item.content,
          participantName: item.participantName,
          participantEmail: item.participantEmail,
          participantPhone: item.participantPhone,
          duration: item.duration,
          scheduledAt: item.scheduledAt ? new Date(item.scheduledAt) : undefined,
          completedAt: item.completedAt ? new Date(item.completedAt) : undefined,
          status: item.status as CommunicationStatus,
          priority: item.priority as CommunicationPriority,
          tags: item.tags,
          followUpRequired: item.followUpRequired,
          followUpDate: item.followUpDate ? new Date(item.followUpDate) : undefined,
          followUpCompleted: item.followUpCompleted,
          reminderSet: item.reminderSet,
          reminderDate: item.reminderDate ? new Date(item.reminderDate) : undefined,
          location: item.location,
          meetingLink: item.meetingLink,
          outcome: item.outcome,
          nextAction: item.nextAction,
          createdBy: item.createdBy,
          createdByName: item.createdByName,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt),
        }));
        
        setLogs(transformedLogs);
      } catch (err) {
        console.error('Failed to fetch communications:', err);
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
        // Fallback to empty array on error
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [accountId]);

  const addLog = async (log: Omit<CommunicationLog, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/communications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(log),
      });

      if (!response.ok) {
        throw new Error(`Failed to add communication: ${response.status}`);
      }

      const newLog = await response.json();
      const transformedLog: CommunicationLog = {
        id: newLog.id,
        accountId: newLog.accountId,
        type: newLog.type as CommunicationType,
        direction: newLog.direction as CommunicationDirection,
        subject: newLog.subject,
        content: newLog.content,
        participantName: newLog.participantName,
        participantEmail: newLog.participantEmail,
        participantPhone: newLog.participantPhone,
        duration: newLog.duration,
        scheduledAt: newLog.scheduledAt ? new Date(newLog.scheduledAt) : undefined,
        completedAt: newLog.completedAt ? new Date(newLog.completedAt) : undefined,
        status: newLog.status as CommunicationStatus,
        priority: newLog.priority as CommunicationPriority,
        tags: newLog.tags,
        followUpRequired: newLog.followUpRequired,
        followUpDate: newLog.followUpDate ? new Date(newLog.followUpDate) : undefined,
        followUpCompleted: newLog.followUpCompleted,
        reminderSet: newLog.reminderSet,
        reminderDate: newLog.reminderDate ? new Date(newLog.reminderDate) : undefined,
        location: newLog.location,
        meetingLink: newLog.meetingLink,
        outcome: newLog.outcome,
        nextAction: newLog.nextAction,
        createdBy: newLog.createdBy,
        createdByName: newLog.createdByName,
        createdAt: new Date(newLog.createdAt),
        updatedAt: new Date(newLog.updatedAt),
      };

      setLogs(prev => [transformedLog, ...prev]);
      return transformedLog;
    } catch (err) {
      console.error('Failed to add communication:', err);
      throw err;
    }
  };

  const updateLog = async (logId: string, updates: Partial<CommunicationLog>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/communications`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: logId, ...updates }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update communication: ${response.status}`);
      }

      const updatedLog = await response.json();
      const transformedLog: CommunicationLog = {
        id: updatedLog.id,
        accountId: updatedLog.accountId,
        type: updatedLog.type as CommunicationType,
        direction: updatedLog.direction as CommunicationDirection,
        subject: updatedLog.subject,
        content: updatedLog.content,
        participantName: updatedLog.participantName,
        participantEmail: updatedLog.participantEmail,
        participantPhone: updatedLog.participantPhone,
        duration: updatedLog.duration,
        scheduledAt: updatedLog.scheduledAt ? new Date(updatedLog.scheduledAt) : undefined,
        completedAt: updatedLog.completedAt ? new Date(updatedLog.completedAt) : undefined,
        status: updatedLog.status as CommunicationStatus,
        priority: updatedLog.priority as CommunicationPriority,
        tags: updatedLog.tags,
        followUpRequired: updatedLog.followUpRequired,
        followUpDate: updatedLog.followUpDate ? new Date(updatedLog.followUpDate) : undefined,
        followUpCompleted: updatedLog.followUpCompleted,
        reminderSet: updatedLog.reminderSet,
        reminderDate: updatedLog.reminderDate ? new Date(updatedLog.reminderDate) : undefined,
        location: updatedLog.location,
        meetingLink: updatedLog.meetingLink,
        outcome: updatedLog.outcome,
        nextAction: updatedLog.nextAction,
        createdBy: updatedLog.createdBy,
        createdByName: updatedLog.createdByName,
        createdAt: new Date(updatedLog.createdAt),
        updatedAt: new Date(updatedLog.updatedAt),
      };

      setLogs(prev =>
        prev.map(log => log.id === logId ? transformedLog : log)
      );
      return transformedLog;
    } catch (err) {
      console.error('Failed to update communication:', err);
      throw err;
    }
  };

  const deleteLog = async (logId: string) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/communications`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: logId }),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete communication: ${response.status}`);
      }

      setLogs(prev => prev.filter(log => log.id !== logId));
    } catch (err) {
      console.error('Failed to delete communication:', err);
      throw err;
    }
  };

  return {
    logs,
    loading,
    error,
    addLog,
    updateLog,
    deleteLog,
  };
}