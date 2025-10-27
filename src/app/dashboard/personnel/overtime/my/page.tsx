"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Clock,
  Plus,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  XCircle,
  Calendar,
  DollarSign,
  Filter,
  Download,
  Eye
} from "lucide-react";
import { toast } from "sonner";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { tr } from "date-fns/locale";

interface OvertimeRecord {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  rate: number;
  totalAmount: number;
  status: string;
  description?: string;
  reason?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
}

interface OvertimeStats {
  totalHoursThisMonth: number;
  totalAmountThisMonth: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
  averageHoursPerRequest: number;
}

const MyOvertimePage = () => {
  const [overtimeRecords, setOvertimeRecords] = useState<OvertimeRecord[]>([]);
  const [overtimeStats, setOvertimeStats] = useState<OvertimeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMonth, setFilterMonth] = useState<string>(format(new Date(), 'yyyy-MM'));
  const [submitting, setSubmitting] = useState(false);

  const [requestForm, setRequestForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '18:00',
    endTime: '21:00',
    reason: '',
    description: ''
  });

  useEffect(() => {
    fetchOvertimeData();
  }, [filterStatus, filterMonth]);

  const fetchOvertimeData = async () => {
    try {
      setLoading(true);
      
      // In a real app, we would get the current user ID from session/auth
      const currentUserId = 'emp_1'; // Mock current user ID
      
      const params = new URLSearchParams();
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (filterMonth) params.append('month', filterMonth);

      const response = await fetch(`/api/personnel/employees/${currentUserId}/overtime?${params.toString()}`);
      const result = await response.json();

      if (result.success) {
        setOvertimeRecords(result.data);
        calculateStats(result.data);
      } else {
        toast.error('Mesai kayıtları yüklenirken hata oluştu');
      }
    } catch (error) {
      console.error('Error fetching overtime data:', error);
      toast.error('Veri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (records: OvertimeRecord[]) => {
    const currentMonth = new Date();
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const thisMonthRecords = records.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= monthStart && recordDate <= monthEnd;
    });

    const stats: OvertimeStats = {
      totalHoursThisMonth: thisMonthRecords
        .filter(r => r.status === 'APPROVED')
        .reduce((sum, r) => sum + r.totalHours, 0),
      totalAmountThisMonth: thisMonthRecords
        .filter(r => r.status === 'APPROVED')
        .reduce((sum, r) => sum + r.totalAmount, 0),
      approvedCount: records.filter(r => r.status === 'APPROVED').length,
      pendingCount: records.filter(r => r.status === 'PENDING').length,
      rejectedCount: records.filter(r => r.status === 'REJECTED').length,
      averageHoursPerRequest: records.length > 0 ? 
        records.reduce((sum, r) => sum + r.totalHours, 0) / records.length : 0
    };

    setOvertimeStats(stats);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      
      // Calculate hours
      const startDateTime = new Date(`${requestForm.date}T${requestForm.startTime}:00`);
      const endDateTime = new Date(`${requestForm.date}T${requestForm.endTime}:00`);
      const totalHours = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60);

      if (totalHours <= 0) {
        toast.error('Bitiş saati başlangıç saatinden sonra olmalıdır');
        return;
      }

      if (totalHours > 12) {
        toast.error('Günlük mesai süresi 12 saati geçemez');
        return;
      }

      const currentUserId = 'emp_1'; // Mock current user ID
      
      const response = await fetch(`/api/personnel/employees/${currentUserId}/overtime`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startDateTime: startDateTime.toISOString(),
          endDateTime: endDateTime.toISOString(),
          reason: requestForm.reason,
          description: requestForm.description,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Mesai talebi başarıyla gönderildi');
        setIsRequestModalOpen(false);
        setRequestForm({
          date: format(new Date(), 'yyyy-MM-dd'),
          startTime: '18:00',
          endTime: '21:00',
          reason: '',
          description: ''
        });
        fetchOvertimeData();
      } else {
        toast.error(result.message || 'Mesai talebi gönderilirken hata oluştu');
      }
    } catch (error) {
      console.error('Error submitting overtime request:', error);
      toast.error('Mesai talebi gönderilirken hata oluştu');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toUpperCase()) {
      case 'APPROVED': return 'Onaylandı';
      case 'PENDING': return 'Bekliyor';
      case 'REJECTED': return 'Reddedildi';
      default: return status;
    }
  };

  const formatDate = (date: string) => {
    try {
      return format(new Date(date), 'dd MMMM yyyy', { locale: tr });
    } catch {
      return '-';
    }
  };

  if (loading && !overtimeStats) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
            <p className="text-muted-foreground">Mesai kayıtları yükleniyor...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Mesai Takibim</h1>
          <p className="text-muted-foreground">Kişisel mesai kayıtları ve talepleri</p>
        </div>
        <Dialog open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Mesai Talebi
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Yeni Mesai Talebi</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="date">Tarih *</Label>
                <Input
                  id="date"
                  type="date"
                  value={requestForm.date}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, date: e.target.value }))}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Başlangıç Saati *</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={requestForm.startTime}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, startTime: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">Bitiş Saati *</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={requestForm.endTime}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, endTime: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Sebep *</Label>
                <Select
                  value={requestForm.reason}
                  onValueChange={(value) => setRequestForm(prev => ({ ...prev, reason: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Mesai sebebini seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PROJECT_DEADLINE">Proje Teslim Tarihi</SelectItem>
                    <SelectItem value="URGENT_TASK">Acil Görev</SelectItem>
                    <SelectItem value="MAINTENANCE">Bakım Çalışması</SelectItem>
                    <SelectItem value="CUSTOMER_REQUEST">Müşteri Talebi</SelectItem>
                    <SelectItem value="SYSTEM_ISSUE">Sistem Sorunu</SelectItem>
                    <SelectItem value="OTHER">Diğer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Açıklama</Label>
                <Textarea
                  id="description"
                  value={requestForm.description}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Mesai ile ilgili ek açıklama (opsiyonel)"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setIsRequestModalOpen(false)}
                >
                  İptal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Gönderiliyor...
                    </>
                  ) : (
                    'Gönder'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      {overtimeStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Bu Ay Toplam</p>
                  <p className="text-2xl font-bold">{overtimeStats.totalHoursThisMonth} saat</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Bu Ay Kazanç</p>
                  <p className="text-2xl font-bold">₺{overtimeStats.totalAmountThisMonth.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Onaylanan</p>
                  <p className="text-2xl font-bold">{overtimeStats.approvedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Bekleyen</p>
                  <p className="text-2xl font-bold">{overtimeStats.pendingCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <div className="flex items-center space-x-4">
              <div>
                <Label className="text-sm font-medium">Durum</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    <SelectItem value="APPROVED">Onaylanan</SelectItem>
                    <SelectItem value="PENDING">Bekleyen</SelectItem>
                    <SelectItem value="REJECTED">Reddedilen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-medium">Ay</Label>
                <Input
                  type="month"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="w-40"
                />
              </div>
              <Button variant="outline" onClick={() => {
                setFilterStatus('all');
                setFilterMonth(format(new Date(), 'yyyy-MM'));
              }}>
                Temizle
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overtime Records */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Mesai Kayıtları</span>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {overtimeRecords && overtimeRecords.length > 0 ? (
              overtimeRecords.map((record) => (
                <div key={record.id} className="p-4 hover:bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <h4 className="font-medium">{formatDate(record.date)}</h4>
                        <p className="text-sm text-muted-foreground">
                          {record.startTime} - {record.endTime}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm font-medium">{record.totalHours} saat</p>
                        <p className="text-sm text-muted-foreground">₺{record.totalAmount.toLocaleString()}</p>
                      </div>
                      <Badge className={getStatusColor(record.status)}>
                        {getStatusText(record.status)}
                      </Badge>
                    </div>
                  </div>
                  
                  {record.description && (
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Açıklama:</strong> {record.description}
                    </p>
                  )}
                  
                  {record.reason && (
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Sebep:</strong> {record.reason}
                    </p>
                  )}
                  
                  {record.approvedBy && record.approvedAt && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Onaylayan:</strong> {record.approvedBy} • {formatDate(record.approvedAt)}
                    </p>
                  )}
                  
                  {record.status === 'REJECTED' && record.rejectedReason && (
                    <p className="text-sm text-red-600 mt-2">
                      <strong>Red Sebebi:</strong> {record.rejectedReason}
                    </p>
                  )}
                  
                  <p className="text-xs text-muted-foreground mt-2">
                    Çarpan: x{record.rate}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  {filterStatus !== 'all' || filterMonth !== format(new Date(), 'yyyy-MM') 
                    ? 'Seçilen filtrelere uygun mesai kaydı bulunamadı.' 
                    : 'Henüz mesai kaydı bulunmuyor.'
                  }
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MyOvertimePage;