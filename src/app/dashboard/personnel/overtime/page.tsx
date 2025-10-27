"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CalendarIcon, Plus, Clock, Users, AlertCircle, CheckCircle2, XCircle, Eye, Search } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

// Types
interface OvertimeRequest {
  id: string;
  requestNumber: string;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    department: {
      name: string;
    } | null;
    position: {
      title: string;
    } | null;
  };
  startDateTime: Date;
  endDateTime: Date;
  totalHours: number;
  overtimeType: string;
  reason: string;
  status: string;
  hourlyRate?: number;
  multiplier?: number;
  totalPayment?: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  department: {
    name: string;
  } | null;
  position: {
    title: string;
  } | null;
}

const OVERTIME_TYPES = [
  { value: "WEEKDAY", label: "Hafta İçi Mesai" },
  { value: "WEEKEND", label: "Hafta Sonu Mesai" },
  { value: "HOLIDAY", label: "Tatil Mesai" },
  { value: "NIGHT_SHIFT", label: "Gece Vardiyası" },
  { value: "EMERGENCY", label: "Acil Durum" }
];

const STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-800"
};

const STATUS_LABELS = {
  PENDING: "Beklemede",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
  CANCELLED: "İptal Edildi"
};

export default function OvertimePage() {
  const [requests, setRequests] = useState<OvertimeRequest[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [isBulkEntryOpen, setIsBulkEntryOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<OvertimeRequest | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalHours: 0,
    totalPayment: 0
  });

  useEffect(() => {
    fetchRequests();
    fetchEmployees();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/personnel/overtime/requests');
      if (response.ok) {
        const result = await response.json();
        const requestsData = result.data || [];
        setRequests(requestsData);
        
        // Use stats from API if available, otherwise calculate locally
        if (result.stats) {
          setStats({
            total: result.stats.total,
            pending: result.stats.pending,
            approved: result.stats.approved,
            rejected: result.stats.rejected,
            totalHours: result.stats.totalHours,
            totalPayment: requestsData.reduce((sum: number, r: any) => sum + (r.totalPayment || 0), 0)
          });
        } else {
          calculateStats(requestsData);
        }
      }
    } catch (error) {
      console.error('Error fetching overtime requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/personnel/employees');
      if (response.ok) {
        const result = await response.json();
        setEmployees(result.data || []); // Fix: Extract data array from response
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const calculateStats = (data: OvertimeRequest[]) => {
    const stats = {
      total: data.length,
      pending: data.filter(r => r.status === 'PENDING').length,
      approved: data.filter(r => r.status === 'APPROVED').length,
      rejected: data.filter(r => r.status === 'REJECTED').length,
      totalHours: data.reduce((sum, r) => sum + r.totalHours, 0),
      totalPayment: data.reduce((sum, r) => sum + (r.totalPayment || 0), 0)
    };
    setStats(stats);
  };

  const filteredRequests = requests.filter(request => {
    if (statusFilter !== "all" && request.status !== statusFilter) return false;
    if (typeFilter !== "all" && request.overtimeType !== typeFilter) return false;
    // Date filter logic can be added here
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Mesai Yönetimi</h1>
        <div className="flex gap-2">
          <Button onClick={() => setIsBulkEntryOpen(true)} variant="outline">
            <Users className="h-4 w-4 mr-2" />
            Toplu Giriş
          </Button>
          <Button onClick={() => setIsNewRequestOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Mesai Talebi
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Talep</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Beklemede</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Onaylanan</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Reddedilen</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Saat</p>
                <p className="text-2xl font-bold">{stats.totalHours.toFixed(1)}</p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Ödeme</p>
                <p className="text-2xl font-bold">₺{stats.totalPayment.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Durum Seçin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Durumlar</SelectItem>
              <SelectItem value="PENDING">Beklemede</SelectItem>
              <SelectItem value="APPROVED">Onaylanan</SelectItem>
              <SelectItem value="REJECTED">Reddedilen</SelectItem>
              <SelectItem value="CANCELLED">İptal Edilen</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Mesai Türü" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Türler</SelectItem>
              {OVERTIME_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tarih Aralığı" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Zamanlar</SelectItem>
              <SelectItem value="today">Bugün</SelectItem>
              <SelectItem value="week">Bu Hafta</SelectItem>
              <SelectItem value="month">Bu Ay</SelectItem>
              <SelectItem value="quarter">Bu Çeyrek</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Mesai Talepleri</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-gray-600">Yükleniyor...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Talep No</TableHead>
                  <TableHead>Çalışan</TableHead>
                  <TableHead>Departman</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Saat</TableHead>
                  <TableHead>Mesai Türü</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Toplam Saat</TableHead>
                  <TableHead>Ödeme</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.requestNumber}</TableCell>
                    <TableCell>
                      {request.employee.firstName} {request.employee.lastName}
                    </TableCell>
                    <TableCell>{request.employee.department?.name || 'N/A'}</TableCell>
                    <TableCell>
                      {format(new Date(request.startDateTime), 'dd MMM yyyy', { locale: tr })}
                    </TableCell>
                    <TableCell>
                      {format(new Date(request.startDateTime), 'HH:mm')} - {format(new Date(request.endDateTime), 'HH:mm')}
                    </TableCell>
                    <TableCell>
                      {OVERTIME_TYPES.find(t => t.value === request.overtimeType)?.label || request.overtimeType}
                    </TableCell>
                    <TableCell>
                      <Badge className={STATUS_COLORS[request.status as keyof typeof STATUS_COLORS]}>
                        {STATUS_LABELS[request.status as keyof typeof STATUS_LABELS]}
                      </Badge>
                    </TableCell>
                    <TableCell>{request.totalHours.toFixed(1)} saat</TableCell>
                    <TableCell>
                      {request.totalPayment ? `₺${request.totalPayment.toLocaleString()}` : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedRequest(request);
                          setIsViewModalOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* New Request Modal */}
      <NewOvertimeRequestModal
        isOpen={isNewRequestOpen}
        onClose={() => setIsNewRequestOpen(false)}
        employees={employees}
        onSuccess={fetchRequests}
      />

      {/* Bulk Entry Modal */}
      <BulkOvertimeEntryModal
        isOpen={isBulkEntryOpen}
        onClose={() => setIsBulkEntryOpen(false)}
        employees={employees}
        onSuccess={fetchRequests}
      />

      {/* View Request Modal */}
      <ViewOvertimeRequestModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        request={selectedRequest}
        onSuccess={fetchRequests}
      />
    </div>
  );
}

// New Overtime Request Modal Component
function NewOvertimeRequestModal({ 
  isOpen, 
  onClose, 
  employees, 
  onSuccess 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  employees: Employee[]; 
  onSuccess: () => void; 
}) {
  const [formData, setFormData] = useState({
    employeeId: '',
    startDate: undefined as Date | undefined,
    startTime: '',
    endTime: '',
    overtimeType: '',
    reason: '',
    hourlyRate: '',
    multiplier: '1.5'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.startDate || !formData.startTime || !formData.endTime || !formData.overtimeType) {
      alert('Lütfen tüm zorunlu alanları doldurun');
      return;
    }

    setLoading(true);
    try {
      const startDateTime = new Date(formData.startDate);
      const [startHour, startMinute] = formData.startTime.split(':');
      startDateTime.setHours(parseInt(startHour), parseInt(startMinute));

      const endDateTime = new Date(formData.startDate);
      const [endHour, endMinute] = formData.endTime.split(':');
      endDateTime.setHours(parseInt(endHour), parseInt(endMinute));

      // If end time is before start time, assume it's next day
      if (endDateTime < startDateTime) {
        endDateTime.setDate(endDateTime.getDate() + 1);
      }

      const requestData = {
        employeeId: formData.employeeId,
        startDateTime: startDateTime.toISOString(),
        endDateTime: endDateTime.toISOString(),
        overtimeType: formData.overtimeType,
        reason: formData.reason,
        hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : undefined,
        multiplier: parseFloat(formData.multiplier)
      };

      const response = await fetch('/api/personnel/overtime/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        alert('Mesai talebi başarıyla oluşturuldu');
        onSuccess();
        onClose();
        setFormData({
          employeeId: '',
          startDate: undefined,
          startTime: '',
          endTime: '',
          overtimeType: '',
          reason: '',
          hourlyRate: '',
          multiplier: '1.5'
        });
      } else {
        const error = await response.json();
        alert(`Hata: ${error.error || 'Bilinmeyen hata'}`);
      }
    } catch (error) {
      console.error('Error creating overtime request:', error);
      alert('Mesai talebi oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Yeni Mesai Talebi</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="employee">Çalışan *</Label>
              <Select 
                value={formData.employeeId} 
                onValueChange={(value) => setFormData({...formData, employeeId: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Çalışan seçin" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName} - {employee.department?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="overtimeType">Mesai Türü *</Label>
              <Select 
                value={formData.overtimeType} 
                onValueChange={(value) => setFormData({...formData, overtimeType: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Mesai türü seçin" />
                </SelectTrigger>
                <SelectContent>
                  {OVERTIME_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="startDate">Tarih *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.startDate ? format(formData.startDate, "PPP", { locale: tr }) : "Tarih seçin"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.startDate}
                    onSelect={(date) => setFormData({...formData, startDate: date})}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="startTime">Başlangıç *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label htmlFor="endTime">Bitiş *</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="hourlyRate">Saatlik Ücret (₺)</Label>
              <Input
                id="hourlyRate"
                type="number"
                step="0.01"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({...formData, hourlyRate: e.target.value})}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="multiplier">Çarpan</Label>
              <Input
                id="multiplier"
                type="number"
                step="0.1"
                value={formData.multiplier}
                onChange={(e) => setFormData({...formData, multiplier: e.target.value})}
                placeholder="1.5"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="reason">Açıklama *</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
              placeholder="Mesai yapma sebebini açıklayın..."
              required
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Oluşturuluyor...' : 'Oluştur'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Bulk Entry Modal Component
function BulkOvertimeEntryModal({
  isOpen,
  onClose,
  employees,
  onSuccess
}: {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  onSuccess: () => void;
}) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [bulkData, setBulkData] = useState({
    startTime: '',
    endTime: '',
    overtimeType: '',
    reason: '',
    hourlyRate: '',
    multiplier: '1.5'
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEmployees = employees.filter(emp =>
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleEmployee = (employeeId: string) => {
    setSelectedEmployees(prev =>
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const selectAllEmployees = () => {
    setSelectedEmployees(filteredEmployees.map(emp => emp.id));
  };

  const deselectAllEmployees = () => {
    setSelectedEmployees([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !bulkData.startTime || !bulkData.endTime || !bulkData.overtimeType || selectedEmployees.length === 0) {
      alert('Lütfen tüm zorunlu alanları doldurun ve en az bir çalışan seçin');
      return;
    }

    setLoading(true);
    try {
      const startDateTime = new Date(selectedDate);
      const [startHour, startMinute] = bulkData.startTime.split(':');
      startDateTime.setHours(parseInt(startHour), parseInt(startMinute));

      const endDateTime = new Date(selectedDate);
      const [endHour, endMinute] = bulkData.endTime.split(':');
      endDateTime.setHours(parseInt(endHour), parseInt(endMinute));

      // If end time is before start time, assume it's next day
      if (endDateTime < startDateTime) {
        endDateTime.setDate(endDateTime.getDate() + 1);
      }

      const requests = selectedEmployees.map(employeeId => ({
        employeeId,
        startDateTime: startDateTime.toISOString(),
        endDateTime: endDateTime.toISOString(),
        overtimeType: bulkData.overtimeType,
        reason: bulkData.reason,
        hourlyRate: bulkData.hourlyRate ? parseFloat(bulkData.hourlyRate) : undefined,
        multiplier: parseFloat(bulkData.multiplier)
      }));

      const response = await fetch('/api/personnel/overtime/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bulk: true, requests }),
      });

      if (response.ok) {
        alert(`${selectedEmployees.length} çalışan için mesai talepleri başarıyla oluşturuldu`);
        onSuccess();
        onClose();
        // Reset form
        setSelectedEmployees([]);
        setBulkData({
          startTime: '',
          endTime: '',
          overtimeType: '',
          reason: '',
          hourlyRate: '',
          multiplier: '1.5'
        });
        setSelectedDate(new Date());
      } else {
        const error = await response.json();
        alert(`Hata: ${error.error || 'Bilinmeyen hata'}`);
      }
    } catch (error) {
      console.error('Error creating bulk overtime requests:', error);
      alert('Toplu mesai talepleri oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Toplu Mesai Girişi</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Bulk Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Mesai Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="bulkDate">Tarih *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP", { locale: tr }) : "Tarih seçin"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="bulkOvertimeType">Mesai Türü *</Label>
                <Select
                  value={bulkData.overtimeType}
                  onValueChange={(value) => setBulkData({...bulkData, overtimeType: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Mesai türü seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {OVERTIME_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="bulkStartTime">Başlangıç *</Label>
                  <Input
                    id="bulkStartTime"
                    type="time"
                    value={bulkData.startTime}
                    onChange={(e) => setBulkData({...bulkData, startTime: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="bulkEndTime">Bitiş *</Label>
                  <Input
                    id="bulkEndTime"
                    type="time"
                    value={bulkData.endTime}
                    onChange={(e) => setBulkData({...bulkData, endTime: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bulkHourlyRate">Saatlik Ücret (₺)</Label>
                <Input
                  id="bulkHourlyRate"
                  type="number"
                  step="0.01"
                  value={bulkData.hourlyRate}
                  onChange={(e) => setBulkData({...bulkData, hourlyRate: e.target.value})}
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="bulkMultiplier">Çarpan</Label>
                <Input
                  id="bulkMultiplier"
                  type="number"
                  step="0.1"
                  value={bulkData.multiplier}
                  onChange={(e) => setBulkData({...bulkData, multiplier: e.target.value})}
                  placeholder="1.5"
                />
              </div>

              <div className="md:col-span-3">
                <Label htmlFor="bulkReason">Açıklama *</Label>
                <Textarea
                  id="bulkReason"
                  value={bulkData.reason}
                  onChange={(e) => setBulkData({...bulkData, reason: e.target.value})}
                  placeholder="Mesai yapma sebebini açıklayın..."
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Employee Selection */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">
                  Çalışan Seçimi ({selectedEmployees.length} seçili)
                </CardTitle>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={selectAllEmployees}>
                    Tümünü Seç
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={deselectAllEmployees}>
                    Seçimi Temizle
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Search */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Çalışan ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Employee List */}
              <div className="max-h-60 overflow-y-auto border rounded-md">
                {filteredEmployees.map((employee) => (
                  <div
                    key={employee.id}
                    className={`flex items-center space-x-3 p-3 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                      selectedEmployees.includes(employee.id) ? "bg-blue-50" : ""
                    }`}
                    onClick={() => toggleEmployee(employee.id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(employee.id)}
                      onChange={() => toggleEmployee(employee.id)}
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {employee.firstName} {employee.lastName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {employee.department?.name || 'Departman Yok'} - {employee.position?.title || 'Pozisyon Yok'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              İptal
            </Button>
            <Button type="submit" disabled={loading || selectedEmployees.length === 0}>
              {loading ? 'Oluşturuluyor...' : `${selectedEmployees.length} Talep Oluştur`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// View Request Modal Component (placeholder)
function ViewOvertimeRequestModal({ 
  isOpen, 
  onClose, 
  request, 
  onSuccess 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  request: OvertimeRequest | null; 
  onSuccess: () => void; 
}) {
  if (!request) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Mesai Talebi Detayları</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Talep No:</Label>
              <p className="font-medium">{request.requestNumber}</p>
            </div>
            <div>
              <Label>Çalışan:</Label>
              <p className="font-medium">{request.employee.firstName} {request.employee.lastName}</p>
            </div>
            <div>
              <Label>Departman:</Label>
              <p className="font-medium">{request.employee.department?.name || 'N/A'}</p>
            </div>
            <div>
              <Label>Pozisyon:</Label>
              <p className="font-medium">{request.employee.position?.title || 'N/A'}</p>
            </div>
            <div>
              <Label>Başlangıç:</Label>
              <p className="font-medium">{format(new Date(request.startDateTime), 'dd/MM/yyyy HH:mm')}</p>
            </div>
            <div>
              <Label>Bitiş:</Label>
              <p className="font-medium">{format(new Date(request.endDateTime), 'dd/MM/yyyy HH:mm')}</p>
            </div>
            <div>
              <Label>Toplam Saat:</Label>
              <p className="font-medium">{request.totalHours.toFixed(1)} saat</p>
            </div>
            <div>
              <Label>Mesai Türü:</Label>
              <p className="font-medium">
                {OVERTIME_TYPES.find(t => t.value === request.overtimeType)?.label || request.overtimeType}
              </p>
            </div>
            <div>
              <Label>Durum:</Label>
              <Badge className={STATUS_COLORS[request.status as keyof typeof STATUS_COLORS]}>
                {STATUS_LABELS[request.status as keyof typeof STATUS_LABELS]}
              </Badge>
            </div>
            {request.totalPayment && (
              <div>
                <Label>Toplam Ödeme:</Label>
                <p className="font-medium">₺{request.totalPayment.toLocaleString()}</p>
              </div>
            )}
          </div>
          <div>
            <Label>Açıklama:</Label>
            <p className="mt-1 p-2 bg-gray-50 rounded">{request.reason}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}