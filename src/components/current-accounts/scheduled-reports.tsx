'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Bell,
  Plus,
  Clock,
  Repeat,
  Mail,
  FileText,
  Calendar,
  Edit,
  Trash2,
  MoreHorizontal,
  Play,
  Pause,
  Send,
  Eye,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ReportType } from '@/types/current-accounts';
import { formatDate } from '@/lib/current-accounts-utils';

export interface ScheduledReport {
  id: string;
  name: string;
  reportType: ReportType;
  recipients: string[];
  frequency: 'daily' | 'weekly' | 'monthly';
  dayOfWeek?: number; // 1 (Monday) - 7 (Sunday) for weekly
  dayOfMonth?: number; // 1 - 31 for monthly
  time: string; // HH:mm
  format: 'pdf' | 'excel' | 'csv';
  isActive: boolean;
  lastSent?: Date;
  nextSendDate: Date;
  createdBy: string;
  createdAt: Date;
}

interface ScheduledReportsProps {
  className?: string;
}

// Mock data for demonstration
const MOCK_SCHEDULED_REPORTS: ScheduledReport[] = [
  {
    id: 'sched-1',
    name: 'Günlük Bakiye Raporu',
    reportType: ReportType.BALANCE_SHEET,
    recipients: ['yonetim@example.com', 'muhasebe@example.com'],
    frequency: 'daily',
    time: '09:00',
    format: 'pdf',
    isActive: true,
    lastSent: new Date(Date.now() - 24 * 60 * 60 * 1000),
    nextSendDate: new Date(Date.now() + 1 * 60 * 60 * 1000),
    createdBy: 'user-1',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'sched-2',
    name: 'Haftalık Yaşlandırma Analizi',
    reportType: ReportType.AGING_REPORT,
    recipients: ['satis@example.com'],
    frequency: 'weekly',
    dayOfWeek: 1, // Monday
    time: '10:00',
    format: 'excel',
    isActive: true,
    lastSent: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    nextSendDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    createdBy: 'user-2',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'sched-3',
    name: 'Aylık Müşteri Ekstresi',
    reportType: ReportType.STATEMENT,
    recipients: ['finans@example.com'],
    frequency: 'monthly',
    dayOfMonth: 1,
    time: '11:00',
    format: 'pdf',
    isActive: false,
    nextSendDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    createdBy: 'user-1',
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
  },
];

const REPORT_TYPE_LABELS = {
  [ReportType.BALANCE_SHEET]: 'Mizan',
  [ReportType.AGING_REPORT]: 'Yaşlandırma',
  [ReportType.STATEMENT]: 'Ekstre',
  [ReportType.SUMMARY]: 'Özet',
  [ReportType.DETAILED]: 'Detaylı',
  [ReportType.COMPARISON]: 'Karşılaştırma',
  [ReportType.CASH_FLOW]: 'Nakit Akışı',
};

export function ScheduledReports({ className }: ScheduledReportsProps) {
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>(MOCK_SCHEDULED_REPORTS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<ScheduledReport | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [viewingReport, setViewingReport] = useState<ScheduledReport | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    reportType: ReportType.BALANCE_SHEET,
    recipients: '',
    frequency: 'daily' as 'daily' | 'weekly' | 'monthly',
    dayOfWeek: 1,
    dayOfMonth: 1,
    time: '09:00',
    format: 'pdf' as 'pdf' | 'excel' | 'csv',
    isActive: true,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      reportType: ReportType.BALANCE_SHEET,
      recipients: '',
      frequency: 'daily',
      dayOfWeek: 1,
      dayOfMonth: 1,
      time: '09:00',
      format: 'pdf',
      isActive: true,
    });
    setEditingReport(null);
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.recipients.trim()) {
      toast({
        title: 'Hata',
        description: 'Rapor adı ve alıcılar zorunludur.',
        variant: 'destructive',
      });
      return;
    }

    const recipients = formData.recipients.split(',').map(r => r.trim()).filter(Boolean);
    if (recipients.some(r => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r))) {
      toast({
        title: 'Hata',
        description: 'Geçersiz e-posta adresi.',
        variant: 'destructive',
      });
      return;
    }

    const newReport: Omit<ScheduledReport, 'id' | 'createdAt' | 'lastSent' | 'nextSendDate'> = {
      name: formData.name.trim(),
      reportType: formData.reportType,
      recipients,
      frequency: formData.frequency,
      dayOfWeek: formData.frequency === 'weekly' ? formData.dayOfWeek : undefined,
      dayOfMonth: formData.frequency === 'monthly' ? formData.dayOfMonth : undefined,
      time: formData.time,
      format: formData.format,
      isActive: formData.isActive,
      createdBy: 'current-user',
    };

    if (editingReport) {
      // Update logic
      setScheduledReports(prev =>
        prev.map(r =>
          r.id === editingReport.id
            ? { ...r, ...newReport, nextSendDate: calculateNextSendDate(newReport as ScheduledReport) }
            : r
        )
      );
      toast({
        title: 'Başarılı',
        description: 'Zamanlanmış rapor güncellendi.',
      });
    } else {
      // Create logic
      const fullReport: ScheduledReport = {
        ...newReport,
        id: `sched-${Date.now()}`,
        createdAt: new Date(),
        nextSendDate: calculateNextSendDate(newReport as ScheduledReport),
      };
      setScheduledReports(prev => [...prev, fullReport]);
      toast({
        title: 'Başarılı',
        description: 'Yeni zamanlanmış rapor oluşturuldu.',
      });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (report: ScheduledReport) => {
    setEditingReport(report);
    setFormData({
      name: report.name,
      reportType: report.reportType,
      recipients: report.recipients.join(', '),
      frequency: report.frequency,
      dayOfWeek: report.dayOfWeek || 1,
      dayOfMonth: report.dayOfMonth || 1,
      time: report.time,
      format: report.format,
      isActive: report.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (reportId: string) => {
    setScheduledReports(prev => prev.filter(r => r.id !== reportId));
    toast({
      title: 'Başarılı',
      description: 'Zamanlanmış rapor silindi.',
    });
  };

  const handleToggleActive = (reportId: string) => {
    setScheduledReports(prev =>
      prev.map(r =>
        r.id === reportId ? { ...r, isActive: !r.isActive } : r
      )
    );
  };

  const handleRunNow = (reportId: string) => {
    const report = scheduledReports.find(r => r.id === reportId);
    if (!report) return;

    console.log('Running report now:', report);
    toast({
      title: 'Rapor Gönderiliyor',
      description: `"${report.name}" raporu alıcılara gönderiliyor...`,
    });
    
    // Simulate sending
    setTimeout(() => {
      setScheduledReports(prev =>
        prev.map(r =>
          r.id === reportId ? { ...r, lastSent: new Date() } : r
        )
      );
      toast({
        title: 'Başarılı',
        description: 'Rapor gönderildi.',
      });
    }, 2000);
  };

  const handleViewReport = (report: ScheduledReport) => {
    setViewingReport(report);
    setIsViewDialogOpen(true);
  };

  const calculateNextSendDate = (report: ScheduledReport): Date => {
    const now = new Date();
    const [hour, minute] = report.time.split(':').map(Number);
    let nextDate = new Date();
    nextDate.setHours(hour, minute, 0, 0);

    switch (report.frequency) {
      case 'daily':
        if (nextDate <= now) nextDate.setDate(nextDate.getDate() + 1);
        break;
      case 'weekly':
        const dayOfWeek = report.dayOfWeek || 1;
        const currentDay = now.getDay() === 0 ? 7 : now.getDay();
        let daysToAdd = dayOfWeek - currentDay;
        if (daysToAdd < 0 || (daysToAdd === 0 && nextDate <= now)) {
          daysToAdd += 7;
        }
        nextDate.setDate(now.getDate() + daysToAdd);
        break;
      case 'monthly':
        const dayOfMonth = report.dayOfMonth || 1;
        if (now.getDate() > dayOfMonth || (now.getDate() === dayOfMonth && nextDate <= now)) {
          nextDate.setMonth(nextDate.getMonth() + 1);
        }
        nextDate.setDate(dayOfMonth);
        break;
    }
    return nextDate;
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Zamanlanmış Raporlar</span>
            </CardTitle>
            <CardDescription>
              Raporların otomatik olarak e-posta ile gönderilmesini sağlayın
            </CardDescription>
          </div>
          
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Zamanlama
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {scheduledReports.length === 0 ? (
          <div className="text-center py-8">
            <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">
              Henüz zamanlanmış rapor yok
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rapor Adı</TableHead>
                <TableHead>Sıklık</TableHead>
                <TableHead>Alıcılar</TableHead>
                <TableHead>Son Gönderim</TableHead>
                <TableHead>Sonraki Gönderim</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scheduledReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div className="font-medium">{report.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {REPORT_TYPE_LABELS[report.reportType]} ({report.format.toUpperCase()})
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Repeat className="h-3 w-3" />
                      <span>
                        {report.frequency === 'daily' && 'Günlük'}
                        {report.frequency === 'weekly' && 'Haftalık'}
                        {report.frequency === 'monthly' && 'Aylık'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="truncate max-w-xs" title={report.recipients.join(', ')}>
                      {report.recipients.join(', ')}
                    </div>
                  </TableCell>
                  <TableCell>
                    {report.lastSent ? formatDate(report.lastSent) : 'Henüz gönderilmedi'}
                  </TableCell>
                  <TableCell>
                    {formatDate(report.nextSendDate)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={report.isActive ? 'default' : 'outline'}>
                      {report.isActive ? 'Aktif' : 'Pasif'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewReport(report)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Görüntüle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(report)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Düzenle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleActive(report.id)}>
                          {report.isActive ? (
                            <Pause className="h-4 w-4 mr-2" />
                          ) : (
                            <Play className="h-4 w-4 mr-2" />
                          )}
                          {report.isActive ? 'Durdur' : 'Başlat'}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRunNow(report.id)}>
                          <Send className="h-4 w-4 mr-2" />
                          Şimdi Gönder
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDelete(report.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingReport ? 'Zamanlanmış Raporu Düzenle' : 'Yeni Zamanlanmış Rapor'}
            </DialogTitle>
            <DialogDescription>
              Rapor gönderim ayarlarını yapılandırın.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Rapor Adı</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Örn: Günlük Satış Raporu"
              />
            </div>
            
            <div>
              <Label>Rapor Türü</Label>
              <Select value={formData.reportType} onValueChange={(value) => setFormData({...formData, reportType: value as ReportType})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(REPORT_TYPE_LABELS).map(([type, label]) => (
                    <SelectItem key={type} value={type}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Alıcılar (virgülle ayırın)</Label>
              <Input
                value={formData.recipients}
                onChange={(e) => setFormData({...formData, recipients: e.target.value})}
                placeholder="email1@example.com, email2@example.com"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Sıklık</Label>
                <Select value={formData.frequency} onValueChange={(value) => setFormData({...formData, frequency: value as 'daily' | 'weekly' | 'monthly'})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Günlük</SelectItem>
                    <SelectItem value="weekly">Haftalık</SelectItem>
                    <SelectItem value="monthly">Aylık</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Saat</Label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({...formData, time: e.target.value})}
                />
              </div>
            </div>
            
            {formData.frequency === 'weekly' && (
              <div>
                <Label>Haftanın Günü</Label>
                <Select value={formData.dayOfWeek.toString()} onValueChange={(value) => setFormData({...formData, dayOfWeek: parseInt(value)})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Pazartesi</SelectItem>
                    <SelectItem value="2">Salı</SelectItem>
                    <SelectItem value="3">Çarşamba</SelectItem>
                    <SelectItem value="4">Perşembe</SelectItem>
                    <SelectItem value="5">Cuma</SelectItem>
                    <SelectItem value="6">Cumartesi</SelectItem>
                    <SelectItem value="7">Pazar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {formData.frequency === 'monthly' && (
              <div>
                <Label>Ayın Günü</Label>
                <Input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.dayOfMonth}
                  onChange={(e) => setFormData({...formData, dayOfMonth: parseInt(e.target.value)})}
                />
              </div>
            )}
            
            <div>
              <Label>Format</Label>
              <Select value={formData.format} onValueChange={(value) => setFormData({...formData, format: value as 'pdf' | 'excel' | 'csv'})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="is-active"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({...formData, isActive: checked})}
              />
              <Label htmlFor="is-active">Aktif</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSubmit}>
              {editingReport ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Rapor Detayları</DialogTitle>
            <DialogDescription>
              Zamanlanmış rapor bilgilerini görüntüleyin.
            </DialogDescription>
          </DialogHeader>
          
          {viewingReport && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Rapor Adı</Label>
                  <p className="text-sm text-muted-foreground mt-1">{viewingReport.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Rapor Türü</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {REPORT_TYPE_LABELS[viewingReport.reportType]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Sıklık</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {viewingReport.frequency === 'daily' && 'Günlük'}
                    {viewingReport.frequency === 'weekly' && 'Haftalık'}
                    {viewingReport.frequency === 'monthly' && 'Aylık'}
                    {viewingReport.frequency === 'weekly' && viewingReport.dayOfWeek &&
                      ` (${['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'][viewingReport.dayOfWeek - 1]})`}
                    {viewingReport.frequency === 'monthly' && viewingReport.dayOfMonth &&
                      ` (Ayın ${viewingReport.dayOfMonth}. günü)`}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Gönderim Saati</Label>
                  <p className="text-sm text-muted-foreground mt-1">{viewingReport.time}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Alıcılar</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {viewingReport.recipients.map((recipient, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      <Mail className="h-3 w-3 mr-1" />
                      {recipient}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium">Format</Label>
                  <p className="text-sm text-muted-foreground mt-1">{viewingReport.format.toUpperCase()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Durum</Label>
                  <div className="mt-1">
                    <Badge variant={viewingReport.isActive ? 'default' : 'outline'}>
                      {viewingReport.isActive ? 'Aktif' : 'Pasif'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Oluşturan</Label>
                  <p className="text-sm text-muted-foreground mt-1">{viewingReport.createdBy}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Son Gönderim</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {viewingReport.lastSent ? formatDate(viewingReport.lastSent) : 'Henüz gönderilmedi'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Sonraki Gönderim</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDate(viewingReport.nextSendDate)}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Oluşturma Tarihi</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {formatDate(viewingReport.createdAt)}
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Kapat
            </Button>
            {viewingReport && (
              <Button onClick={() => {
                setIsViewDialogOpen(false);
                handleEdit(viewingReport);
              }}>
                <Edit className="h-4 w-4 mr-2" />
                Düzenle
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}