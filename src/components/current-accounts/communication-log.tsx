'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Phone, Mail, MessageSquare, Users, Clock, Plus, Search,
  Edit, Trash2, MoreHorizontal, Eye, CheckCircle, AlertCircle,
  Loader2, Video, FileText, MapPin, Bell,
} from 'lucide-react';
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
  duration?: number;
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

const COMM_TYPE_LABELS: Record<string, string> = {
  [CommunicationType.PHONE_CALL]: 'Telefon',
  [CommunicationType.EMAIL]: 'E-posta',
  [CommunicationType.MEETING]: 'Toplanti',
  [CommunicationType.VIDEO_CALL]: 'Video',
  [CommunicationType.SMS]: 'SMS',
  [CommunicationType.WHATSAPP]: 'WhatsApp',
  [CommunicationType.LETTER]: 'Mektup',
  [CommunicationType.FAX]: 'Faks',
  [CommunicationType.VISIT]: 'Ziyaret',
  [CommunicationType.OTHER]: 'Diger',
};

const DIRECTION_LABELS: Record<string, string> = {
  [CommunicationDirection.INCOMING]: 'Gelen',
  [CommunicationDirection.OUTGOING]: 'Giden',
  [CommunicationDirection.BOTH]: 'Iki Yonlu',
};

const STATUS_LABELS: Record<string, string> = {
  [CommunicationStatus.PLANNED]: 'Planlandi',
  [CommunicationStatus.COMPLETED]: 'Tamamlandi',
  [CommunicationStatus.CANCELLED]: 'Iptal',
  [CommunicationStatus.MISSED]: 'Kacirildi',
  [CommunicationStatus.RESCHEDULED]: 'Ertelendi',
};

const PRIORITY_LABELS: Record<string, string> = {
  [CommunicationPriority.LOW]: 'Dusuk',
  [CommunicationPriority.NORMAL]: 'Normal',
  [CommunicationPriority.HIGH]: 'Yuksek',
  [CommunicationPriority.URGENT]: 'Acil',
};

const getStatusVariant = (status: CommunicationStatus) => {
  switch (status) {
    case CommunicationStatus.COMPLETED: return 'default';
    case CommunicationStatus.PLANNED: return 'secondary';
    case CommunicationStatus.CANCELLED: return 'outline';
    case CommunicationStatus.MISSED: return 'destructive';
    case CommunicationStatus.RESCHEDULED: return 'secondary';
    default: return 'outline';
  }
};

export function CommunicationLog({
  account, onAddLog, onUpdateLog, onDeleteLog, onCountChange, className,
}: CommunicationLogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const { toast } = useToast();

  const { logs, loading, error, addLog, updateLog, deleteLog } = useCommunicationLogs(account.id);

  React.useEffect(() => {
    if (onCountChange) onCountChange(logs.length);
  }, [logs.length, onCountChange]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<CommunicationLog | null>(null);
  const [formData, setFormData] = useState({
    type: CommunicationType.PHONE_CALL,
    direction: CommunicationDirection.OUTGOING,
    subject: '', content: '', participantName: '', participantEmail: '', participantPhone: '',
    duration: 0, status: CommunicationStatus.COMPLETED, priority: CommunicationPriority.NORMAL,
    tags: '', followUpRequired: false, location: '', meetingLink: '', outcome: '', nextAction: '',
  });

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = !searchTerm ||
        log.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.participantName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'ALL' || log.type === typeFilter;
      const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [logs, searchTerm, typeFilter, statusFilter]);

  const completedCount = logs.filter(l => l.status === CommunicationStatus.COMPLETED).length;
  const plannedCount = logs.filter(l => l.status === CommunicationStatus.PLANNED).length;
  const followUpCount = logs.filter(l => l.followUpRequired && !l.followUpCompleted).length;
  const thisWeekCount = logs.filter(l => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return new Date(l.createdAt) >= weekAgo;
  }).length;

  const resetForm = () => {
    setFormData({
      type: CommunicationType.PHONE_CALL, direction: CommunicationDirection.OUTGOING,
      subject: '', content: '', participantName: '', participantEmail: '', participantPhone: '',
      duration: 0, status: CommunicationStatus.COMPLETED, priority: CommunicationPriority.NORMAL,
      tags: '', followUpRequired: false, location: '', meetingLink: '', outcome: '', nextAction: '',
    });
    setEditingLog(null);
  };

  const handleSubmit = async () => {
    if (!formData.content.trim()) {
      toast({ title: 'Hata', description: 'Icerik alani zorunludur.', variant: 'destructive' });
      return;
    }
    const logData: any = {
      accountId: account.id, type: formData.type, direction: formData.direction,
      subject: formData.subject.trim() || undefined, content: formData.content.trim(),
      participantName: formData.participantName.trim() || undefined,
      participantEmail: formData.participantEmail.trim() || undefined,
      participantPhone: formData.participantPhone.trim() || undefined,
      duration: formData.duration > 0 ? formData.duration : undefined,
      completedAt: formData.status === CommunicationStatus.COMPLETED ? new Date() : undefined,
      status: formData.status, priority: formData.priority,
      tags: formData.tags ? formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : undefined,
      followUpRequired: formData.followUpRequired, followUpCompleted: false,
      reminderSet: false, location: formData.location.trim() || undefined,
      meetingLink: formData.meetingLink.trim() || undefined,
      outcome: formData.outcome.trim() || undefined, nextAction: formData.nextAction.trim() || undefined,
      createdBy: 'current-user', createdByName: 'Current User',
    };
    try {
      if (editingLog) {
        await updateLog(editingLog.id, logData);
        if (onUpdateLog) onUpdateLog(editingLog.id, logData);
        toast({ title: 'Basarili', description: 'Iletisim logu guncellendi.' });
      } else {
        await addLog(logData);
        if (onAddLog) onAddLog(logData);
        toast({ title: 'Basarili', description: 'Iletisim logu eklendi.' });
      }
      setIsAddDialogOpen(false);
      resetForm();
    } catch {
      toast({ title: 'Hata', description: 'Islem sirasinda hata olustu.', variant: 'destructive' });
    }
  };

  const handleEdit = (log: CommunicationLog) => {
    setEditingLog(log);
    setFormData({
      type: log.type, direction: log.direction, subject: log.subject || '', content: log.content,
      participantName: log.participantName || '', participantEmail: log.participantEmail || '',
      participantPhone: log.participantPhone || '', duration: log.duration || 0,
      status: log.status, priority: log.priority, tags: log.tags?.join(', ') || '',
      followUpRequired: log.followUpRequired, location: log.location || '',
      meetingLink: log.meetingLink || '', outcome: log.outcome || '', nextAction: log.nextAction || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = async (log: CommunicationLog) => {
    if (window.confirm((log.subject || COMM_TYPE_LABELS[log.type]) + ' silinsin mi?')) {
      try {
        await deleteLog(log.id);
        if (onDeleteLog) onDeleteLog(log.id);
        toast({ title: 'Basarili', description: 'Iletisim kaydi silindi.' });
      } catch {
        toast({ title: 'Hata', description: 'Iletisim kaydi silinemedi.', variant: 'destructive' });
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Iletisim Loglari ({filteredLogs.length})
          </CardTitle>
          <Button size="sm" onClick={() => { resetForm(); setIsAddDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Kayit
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Tamamlanan</p>
                <p className="text-lg font-bold text-green-700">{completedCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Planlanan</p>
                <p className="text-lg font-bold text-blue-700">{plannedCount}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Takip Gerekli</p>
                <p className="text-lg font-bold text-orange-700">{followUpCount}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-600" />
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Bu Hafta</p>
                <p className="text-lg font-bold text-purple-700">{thisWeekCount}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-64" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Tur" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tum Turler</SelectItem>
              {Object.entries(COMM_TYPE_LABELS).map(([type, label]) => (
                <SelectItem key={type} value={type}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32"><SelectValue placeholder="Durum" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tum Durumlar</SelectItem>
              {Object.entries(STATUS_LABELS).map(([status, label]) => (
                <SelectItem key={status} value={status}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Iletisim loglari yukleniyor...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div className="text-center">
              <p className="text-red-600 font-medium">Hata Olustu</p>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Tekrar Dene</Button>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Konu</TableHead>
                  <TableHead>Tur</TableHead>
                  <TableHead>Yon</TableHead>
                  <TableHead>Katilimci</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Oncelik</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <MessageSquare className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">Iletisim kaydi bulunamadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">{formatDate(new Date(log.createdAt))}</TableCell>
                      <TableCell>
                        <div className="max-w-48 truncate" title={log.subject || log.content}>{log.subject || log.content.substring(0, 50)}</div>
                        {log.followUpRequired && !log.followUpCompleted && (
                          <div className="flex items-center gap-1 text-xs text-orange-600 mt-1"><Bell className="h-3 w-3" />Takip gerekli</div>
                        )}
                      </TableCell>
                      <TableCell><Badge variant="outline">{COMM_TYPE_LABELS[log.type] || log.type}</Badge></TableCell>
                      <TableCell>{DIRECTION_LABELS[log.direction] || log.direction}</TableCell>
                      <TableCell>{log.participantName || '-'}</TableCell>
                      <TableCell><Badge variant={getStatusVariant(log.status) as any}>{STATUS_LABELS[log.status] || log.status}</Badge></TableCell>
                      <TableCell><Badge variant="outline">{PRIORITY_LABELS[log.priority] || log.priority}</Badge></TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(log)}><Edit className="h-4 w-4 mr-2" />Duzenle</DropdownMenuItem>
                            {log.followUpRequired && !log.followUpCompleted && (
                              <DropdownMenuItem onClick={async () => { await updateLog(log.id, { followUpCompleted: true }); toast({ title: 'Basarili', description: 'Takip tamamlandi.' }); }}>
                                <CheckCircle className="h-4 w-4 mr-2" />Takibi Tamamla
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(log)} className="text-destructive"><Trash2 className="h-4 w-4 mr-2" />Sil</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLog ? 'Iletisim Kaydini Duzenle' : 'Yeni Iletisim Kaydi'}</DialogTitle>
            <DialogDescription>Iletisim bilgilerini girin.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tur</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({...formData, type: v as CommunicationType})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(COMM_TYPE_LABELS).map(([t, l]) => <SelectItem key={t} value={t}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Yon</Label>
                <Select value={formData.direction} onValueChange={(v) => setFormData({...formData, direction: v as CommunicationDirection})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(DIRECTION_LABELS).map(([d, l]) => <SelectItem key={d} value={d}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Konu</Label><Input value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} placeholder="Konu..." /></div>
            <div><Label>Icerik *</Label><Textarea value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} placeholder="Icerik..." rows={3} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Katilimci</Label><Input value={formData.participantName} onChange={(e) => setFormData({...formData, participantName: e.target.value})} placeholder="Ad Soyad" /></div>
              <div><Label>Telefon</Label><Input value={formData.participantPhone} onChange={(e) => setFormData({...formData, participantPhone: e.target.value})} placeholder="+90..." /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Durum</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v as CommunicationStatus})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(STATUS_LABELS).map(([s, l]) => <SelectItem key={s} value={s}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Oncelik</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData({...formData, priority: v as CommunicationPriority})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(PRIORITY_LABELS).map(([p, l]) => <SelectItem key={p} value={p}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Sonuc</Label><Input value={formData.outcome} onChange={(e) => setFormData({...formData, outcome: e.target.value})} placeholder="Gorusme sonucu..." /></div>
            <div><Label>Sonraki Aksiyon</Label><Input value={formData.nextAction} onChange={(e) => setFormData({...formData, nextAction: e.target.value})} placeholder="Yapilacak islem..." /></div>
            <div><Label>Etiketler</Label><Input value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} placeholder="etiket1, etiket2" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Iptal</Button>
            <Button onClick={handleSubmit}>{editingLog ? 'Guncelle' : 'Kaydet'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// Hook for using communication logs with real API
export function useCommunicationLogs(accountId: string) {
  const [logs, setLogs] = useState<CommunicationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    if (!accountId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/current-accounts/' + accountId + '/communications');
      if (!response.ok) throw new Error('Failed to fetch communications');
      const responseData = await response.json();
      const items = Array.isArray(responseData) ? responseData : (responseData.data || []);
      const transformed: CommunicationLog[] = items.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt || item.createdAt),
        completedAt: item.completedAt ? new Date(item.completedAt) : undefined,
        scheduledAt: item.scheduledAt ? new Date(item.scheduledAt) : undefined,
        followUpDate: item.followUpDate ? new Date(item.followUpDate) : undefined,
        reminderDate: item.reminderDate ? new Date(item.reminderDate) : undefined,
      }));
      setLogs(transformed);
    } catch (err) {
      console.error('Error fetching communications:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (accountId) fetchLogs();
  }, [accountId]);

  const addLog = async (log: Omit<CommunicationLog, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/communications', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(log),
    });
    if (!response.ok) throw new Error('Failed to add communication');
    const result = await response.json();
    if (result.success) { setLogs(prev => [result.data, ...prev]); return result.data; }
    throw new Error(result.error || 'Failed to add communication');
  };

  const updateLog = async (logId: string, updates: Partial<CommunicationLog>) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/communications', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: logId, ...updates }),
    });
    if (!response.ok) throw new Error('Failed to update communication');
    const result = await response.json();
    if (result.success) {
      setLogs(prev => prev.map(l => l.id === logId ? { ...l, ...updates, updatedAt: new Date() } : l));
      return result.data;
    }
    throw new Error(result.error || 'Failed to update communication');
  };

  const deleteLog = async (logId: string) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/communications?logId=' + logId, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete communication');
    const result = await response.json();
    if (result.success) { setLogs(prev => prev.filter(l => l.id !== logId)); }
    else throw new Error(result.error || 'Failed to delete communication');
  };

  return { logs, loading, error, addLog, updateLog, deleteLog, refetch: fetchLogs };
}
