"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Briefcase,
  DollarSign,
  Star,
  FileText,
  Clock,
  Users,
  Edit,
  Plus,
  Download,
  Eye,
  Trash2,
  Upload,
  File,
  X
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface Employee {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone?: string;
  mobile?: string;
  hireDate: string;
  endDate?: string;
  baseSalary?: number;
  currency: string;
  isActive: boolean;
  nationalId?: string;
  maritalStatus?: string;
  dateOfBirth?: string;
  gender?: string;
  homeAddress?: string;
  homeCity?: string;
  bankAccountNumber?: string;
  bankName?: string;
  iban?: string;
  notes?: string;
  department?: {
    id: string;
    name: string;
    code: string;
  };
  position?: {
    id: string;
    title: string;
  };
  skills?: Skill[];
  documents?: EmployeeDocument[];
  emergencyContacts?: EmergencyContact[];
}

interface Skill {
  id: string;
  skillName: string;
  skillCategory: string;
  proficiencyLevel: string;
  yearsOfExperience?: number;
  certificationDate?: string;
  expiryDate?: string;
}

interface EmployeeDocument {
  id: string;
  documentType: string;
  title: string;
  originalFileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  expiryDate?: string;
  isConfidential: boolean;
  downloadCount?: number;
  lastDownloaded?: string;
}

interface EmergencyContact {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  phone: string;
  mobile?: string;
  priority: string;
}

interface ActivityLog {
  id: string;
  type: string;
  description: string;
  date: string;
  user: string;
}

interface LeaveRecord {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: string;
  reason?: string;
  approvedBy?: string;
  approvedAt?: string;
}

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
  approvedBy?: string;
}

interface PayrollRecord {
  id: string;
  period: string;
  baseSalary: number;
  overtime: number;
  bonuses: number;
  deductions: number;
  netSalary: number;
  paidAt: string;
}

interface EmployeeBenefit {
  id: string;
  benefitTypeId: string;
  amount: number;
  startDate: string;
  endDate?: string;
  status: string;
  notes?: string;
  benefitType: {
    id: string;
    name: string;
    category: string;
    description?: string;
  };
}

// Document Upload Form Component
interface DocumentUploadFormProps {
  onSubmit: (formData: FormData) => void;
  uploading: boolean;
}

const DocumentUploadForm: React.FC<DocumentUploadFormProps> = ({ onSubmit, uploading }) => {
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    documentType: '',
    isConfidential: false,
    expiryDate: '',
    notes: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!formData.title) {
        // Auto-fill title with file name (without extension)
        const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "");
        setFormData(prev => ({ ...prev, title: nameWithoutExt }));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Lütfen bir dosya seçin');
      return;
    }

    const submitData = new FormData();
    submitData.append('file', file);
    submitData.append('title', formData.title);
    submitData.append('documentType', formData.documentType);
    submitData.append('isConfidential', formData.isConfidential.toString());
    if (formData.expiryDate) {
      submitData.append('expiryDate', formData.expiryDate);
    }
    if (formData.notes) {
      submitData.append('notes', formData.notes);
    }

    onSubmit(submitData);
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return <FileText className="h-6 w-6 text-red-500" />;
      case 'doc':
      case 'docx': return <FileText className="h-6 w-6 text-blue-500" />;
      case 'xls':
      case 'xlsx': return <FileText className="h-6 w-6 text-green-500" />;
      case 'jpg':
      case 'jpeg':
      case 'png': return <FileText className="h-6 w-6 text-purple-500" />;
      default: return <File className="h-6 w-6 text-gray-500" />;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* File Upload */}
      <div className="space-y-2">
        <Label htmlFor="file">Dosya Seçin *</Label>
        <div className="border-2 border-dashed border-gray-200 rounded-lg p-4">
          <input
            id="file"
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
          />
          {file ? (
            <div className="flex items-center space-x-3">
              {getFileIcon(file.name)}
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFile(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <label htmlFor="file" className="cursor-pointer">
              <div className="text-center">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  Dosya yüklemek için tıklayın veya sürükleyip bırakın
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF, DOC, XLS, JPG, PNG (Maks. 10MB)
                </p>
              </div>
            </label>
          )}
        </div>
      </div>

      {/* Document Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Başlık *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="Belge başlığı girin"
          required
        />
      </div>

      {/* Document Type */}
      <div className="space-y-2">
        <Label htmlFor="documentType">Belge Türü *</Label>
        <Select
          value={formData.documentType}
          onValueChange={(value) => setFormData(prev => ({ ...prev, documentType: value }))}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Belge türü seçin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="CONTRACT">Sözleşme</SelectItem>
            <SelectItem value="CV_RESUME">CV/Özgeçmiş</SelectItem>
            <SelectItem value="CERTIFICATE">Sertifika</SelectItem>
            <SelectItem value="ID_DOCUMENT">Kimlik Belgesi</SelectItem>
            <SelectItem value="EDUCATION">Eğitim Belgesi</SelectItem>
            <SelectItem value="MEDICAL">Sağlık Raporu</SelectItem>
            <SelectItem value="REFERENCE">Referans Belgesi</SelectItem>
            <SelectItem value="OTHER">Diğer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Expiry Date */}
      <div className="space-y-2">
        <Label htmlFor="expiryDate">Son Geçerlilik Tarihi</Label>
        <Input
          id="expiryDate"
          type="date"
          value={formData.expiryDate}
          onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
        />
      </div>

      {/* Confidential Checkbox */}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="isConfidential"
          checked={formData.isConfidential}
          onCheckedChange={(checked) =>
            setFormData(prev => ({ ...prev, isConfidential: checked as boolean }))
          }
        />
        <Label htmlFor="isConfidential">Bu belge gizlidir</Label>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">Notlar</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          placeholder="Ek notlar (opsiyonel)"
          rows={3}
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={() => setFile(null)}>
          İptal
        </Button>
        <Button type="submit" disabled={uploading || !file}>
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Yükleniyor...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Yükle
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

const EmployeeDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const employeeId = params.id as string;
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([]);
  const [overtimeRecords, setOvertimeRecords] = useState<OvertimeRecord[]>([]);
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [employeeBenefits, setEmployeeBenefits] = useState<EmployeeBenefit[]>([]);
  const [employeeDocuments, setEmployeeDocuments] = useState<EmployeeDocument[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeDetails();
      fetchActivityLogs();
      fetchLeaveRecords();
      fetchOvertimeRecords();
      fetchPayrollRecords();
      fetchEmployeeBenefits();
      fetchEmployeeDocuments();
    }
  }, [employeeId]);

  const fetchEmployeeDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/personnel/employees/${employeeId}`);
      const result = await response.json();
      
      if (result.success) {
        setEmployee(result.data);
      } else {
        toast.error('Çalışan bilgisi alınamadı');
        router.push('/dashboard/personnel/employees');
      }
    } catch (error) {
      toast.error('Çalışan bilgisi alınırken hata oluştu');
      router.push('/dashboard/personnel/employees');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityLogs = async () => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/activity`);
      const result = await response.json();
      
      if (result.success) {
        const transformedLogs = result.data.map((activity: any) => ({
          id: activity.id,
          type: activity.title,
          description: activity.description,
          date: activity.date,
          user: activity.metadata?.approver || 'Sistem'
        }));
        setActivityLogs(transformedLogs);
      } else {
        console.error('Failed to fetch activity logs:', result.message);
        setActivityLogs([]);
      }
    } catch (error) {
      console.error('Error fetching activity logs:', error);
      setActivityLogs([]);
    }
  };

  const fetchLeaveRecords = async () => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/leaves`);
      const result = await response.json();
      
      if (result.success) {
        const transformedRecords = result.data.map((leave: any) => ({
          id: leave.id,
          type: getLeaveTypeName(leave.leaveType),
          startDate: leave.startDate,
          endDate: leave.endDate,
          totalDays: leave.totalDays,
          status: leave.status.toLowerCase(),
          reason: leave.reason,
          approvedBy: leave.approver ? `${leave.approver.firstName} ${leave.approver.lastName}` : null,
          approvedAt: leave.approvedAt
        }));
        setLeaveRecords(transformedRecords);
      } else {
        console.error('Failed to fetch leave records:', result.message);
        setLeaveRecords([]);
      }
    } catch (error) {
      console.error('Error fetching leave records:', error);
      setLeaveRecords([]);
    }
  };

  const fetchOvertimeRecords = async () => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/overtime`);
      const result = await response.json();
      
      if (result.success) {
        const transformedRecords = result.data.map((overtime: any) => ({
          id: overtime.id,
          date: overtime.startDateTime,
          startTime: new Date(overtime.startDateTime).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          endTime: new Date(overtime.endDateTime).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          totalHours: overtime.totalHours,
          rate: overtime.multiplier,
          totalAmount: overtime.totalPayment || 0,
          status: overtime.status.toLowerCase(),
          description: overtime.description || overtime.reason,
          approvedBy: overtime.approver ? `${overtime.approver.firstName} ${overtime.approver.lastName}` : null
        }));
        setOvertimeRecords(transformedRecords);
      } else {
        console.error('Failed to fetch overtime records:', result.message);
        setOvertimeRecords([]);
      }
    } catch (error) {
      console.error('Error fetching overtime records:', error);
      setOvertimeRecords([]);
    }
  };

  const fetchPayrollRecords = async () => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/payroll`);
      const result = await response.json();
      
      if (result.success) {
        setPayrollRecords(result.data);
      } else {
        console.error('Failed to fetch payroll records:', result.message);
        setPayrollRecords([]);
      }
    } catch (error) {
      console.error('Error fetching payroll records:', error);
      setPayrollRecords([]);
    }
  };

  const fetchEmployeeBenefits = async () => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/benefits`);
      const result = await response.json();
      
      if (result.success) {
        setEmployeeBenefits(result.data);
      } else {
        console.error('Failed to fetch employee benefits:', result.message);
        // Fallback to mock data
        setEmployeeBenefits([
          {
            id: '1',
            benefitTypeId: 'bt1',
            amount: 500,
            startDate: '2024-01-01T00:00:00Z',
            status: 'ACTIVE',
            notes: 'Özel sağlık sigortası (aile dahil)',
            benefitType: {
              id: 'bt1',
              name: 'Sağlık Sigortası',
              category: 'HEALTH',
              description: 'Sağlık sigortası desteği'
            }
          },
          {
            id: '2',
            benefitTypeId: 'bt2',
            amount: 800,
            startDate: '2024-01-01T00:00:00Z',
            status: 'ACTIVE',
            notes: 'Aylık yemek kartı yüklemesi',
            benefitType: {
              id: 'bt2',
              name: 'Yemek Kartı',
              category: 'MEAL',
              description: 'Yemek kartı desteği'
            }
          },
          {
            id: '3',
            benefitTypeId: 'bt3',
            amount: 300,
            startDate: '2024-01-01T00:00:00Z',
            status: 'ACTIVE',
            notes: 'Aylık ulaşım desteği',
            benefitType: {
              id: 'bt3',
              name: 'Ulaşım Desteği',
              category: 'TRANSPORTATION',
              description: 'Ulaşım desteği'
            }
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching employee benefits:', error);
      setEmployeeBenefits([]);
    }
  };

  const fetchEmployeeDocuments = async () => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/documents`);
      const result = await response.json();
      
      if (result.success) {
        setEmployeeDocuments(result.data);
      } else {
        console.error('Failed to fetch employee documents:', result.message);
        setEmployeeDocuments([]);
      }
    } catch (error) {
      console.error('Error fetching employee documents:', error);
      setEmployeeDocuments([]);
    }
  };

  const handleFileUpload = async (formData: FormData) => {
    try {
      setUploading(true);
      const response = await fetch(`/api/personnel/employees/${employeeId}/documents`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Belge başarıyla yüklendi');
        setIsUploadModalOpen(false);
        fetchEmployeeDocuments(); // Refresh documents list
      } else {
        toast.error(result.message || 'Belge yüklenirken hata oluştu');
      }
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Belge yüklenirken hata oluştu');
    } finally {
      setUploading(false);
    }
  };

  const handleDocumentDownload = async (documentId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/documents/${documentId}/download`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('Belge indirildi');
      } else {
        toast.error('Belge indirilemedi');
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Belge indirilemedi');
    }
  };

  const handleDocumentDelete = async (documentId: string) => {
    if (!confirm('Bu belgeyi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const response = await fetch(`/api/personnel/employees/${employeeId}/documents/${documentId}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Belge silindi');
        fetchEmployeeDocuments(); // Refresh documents list
      } else {
        toast.error(result.message || 'Belge silinirken hata oluştu');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Belge silinirken hata oluştu');
    }
  };

  const getProficiencyColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'bg-gray-100 text-gray-800';
      case 'intermediate': return 'bg-blue-100 text-blue-800';
      case 'advanced': return 'bg-green-100 text-green-800';
      case 'expert': return 'bg-purple-100 text-purple-800';
      case 'master': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDocumentTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'contract': return <FileText className="h-4 w-4" />;
      case 'cv_resume': return <FileText className="h-4 w-4" />;
      case 'certificate': return <Star className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return '-';
    try {
      return format(new Date(date), 'dd MMMM yyyy', { locale: tr });
    } catch {
      return '-';
    }
  };

  const formatRelativeTime = (date: string) => {
    try {
      const dateObj = new Date(date);
      const now = new Date();
      const diffInHours = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 60 * 60));
      
      if (diffInHours < 24) {
        return `${diffInHours} saat önce`;
      } else {
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 30) {
          return `${diffInDays} gün önce`;
        } else {
          return formatDate(date);
        }
      }
    } catch {
      return formatDate(date);
    }
  };

  const getLeaveStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOvertimeStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBenefitCategoryColor = (category: string) => {
    switch (category.toUpperCase()) {
      case 'HEALTH': return 'bg-blue-100 text-blue-800';
      case 'INSURANCE': return 'bg-blue-100 text-blue-800';
      case 'MEAL': return 'bg-green-100 text-green-800';
      case 'TRANSPORTATION': return 'bg-purple-100 text-purple-800';
      case 'EDUCATION': return 'bg-orange-100 text-orange-800';
      case 'WELLNESS': return 'bg-pink-100 text-pink-800';
      case 'RETIREMENT': return 'bg-gray-100 text-gray-800';
      case 'PHONE': return 'bg-cyan-100 text-cyan-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBenefitStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-gray-100 text-gray-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBenefitCategoryName = (category: string) => {
    switch (category.toUpperCase()) {
      case 'HEALTH': return 'Sağlık';
      case 'INSURANCE': return 'Sigorta';
      case 'MEAL': return 'Yemek';
      case 'TRANSPORTATION': return 'Ulaşım';
      case 'EDUCATION': return 'Eğitim';
      case 'WELLNESS': return 'Wellness';
      case 'RETIREMENT': return 'Emeklilik';
      case 'PHONE': return 'Telefon';
      case 'OTHER': return 'Diğer';
      default: return 'Diğer';
    }
  };

  const getBenefitStatusName = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ACTIVE': return 'Aktif';
      case 'INACTIVE': return 'Pasif';
      case 'PENDING': return 'Bekliyor';
      case 'EXPIRED': return 'Süresi Dolmuş';
      case 'CANCELLED': return 'İptal Edildi';
      default: return status;
    }
  };

  const formatPeriod = (period: string) => {
    const [year, month] = period.split('-');
    const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                       'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  const getLeaveTypeName = (leaveType: string) => {
    switch (leaveType.toUpperCase()) {
      case 'ANNUAL': return 'Yıllık İzin';
      case 'SICK': return 'Hastalık İzni';
      case 'PERSONAL': return 'Mazeret İzni';
      case 'MATERNITY': return 'Doğum İzni';
      case 'PATERNITY': return 'Babalık İzni';
      case 'COMPASSIONATE': return 'Acil Hal İzni';
      case 'STUDY': return 'Eğitim İzni';
      case 'UNPAID': return 'Ücretsiz İzin';
      default: return leaveType;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
            <p className="text-muted-foreground">Çalışan bilgisi yükleniyor...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8">
          <h2 className="text-xl font-semibold mb-2">Çalışan Bulunamadı</h2>
          <p className="text-muted-foreground mb-4">Aradığınız çalışan bulunamadı.</p>
          <Button onClick={() => router.push('/dashboard/personnel/employees')}>
            Çalışan Listesine Dön
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => router.push('/dashboard/personnel/employees')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{employee.fullName}</h1>
            <p className="text-muted-foreground">{employee.code} • {employee.position?.title || 'Pozisyon Belirtilmemiş'}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={employee.isActive ? "default" : "secondary"}>
            {employee.isActive ? "Aktif" : "Pasif"}
          </Badge>
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4 mr-2" />
            Düzenle
          </Button>
        </div>
      </div>

      {/* Profile Header Card */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start space-x-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-lg">
                {employee.firstName[0]}{employee.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">E-posta</p>
                  <p className="text-sm text-muted-foreground">{employee.email || '-'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Telefon</p>
                  <p className="text-sm text-muted-foreground">{employee.phone || employee.mobile || '-'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Departman</p>
                  <p className="text-sm text-muted-foreground">{employee.department?.name || '-'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">İşe Başlama</p>
                  <p className="text-sm text-muted-foreground">{formatDate(employee.hireDate)}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Genel</TabsTrigger>
          <TabsTrigger value="leaves">İzinler</TabsTrigger>
          <TabsTrigger value="overtime">Mesai</TabsTrigger>
          <TabsTrigger value="payroll">Bordro</TabsTrigger>
          <TabsTrigger value="benefits">Yan Haklar</TabsTrigger>
          <TabsTrigger value="skills">Yetenekler</TabsTrigger>
          <TabsTrigger value="documents">Belgeler</TabsTrigger>
          <TabsTrigger value="timeline">Aktivite</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Kişisel Bilgiler
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">T.C. Kimlik No</label>
                    <p className="text-sm">{employee.nationalId || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Medeni Durum</label>
                    <p className="text-sm">{employee.maritalStatus || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Doğum Tarihi</label>
                    <p className="text-sm">{formatDate(employee.dateOfBirth)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Cinsiyet</label>
                    <p className="text-sm">{employee.gender || '-'}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Ev Adresi</label>
                  <p className="text-sm">{employee.homeAddress || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Şehir</label>
                  <p className="text-sm">{employee.homeCity || '-'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Employment Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Briefcase className="h-5 w-5 mr-2" />
                  İş Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Çalışan Kodu</label>
                    <p className="text-sm font-mono">{employee.code}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Durum</label>
                    <Badge variant={employee.isActive ? "default" : "secondary"}>
                      {employee.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">İşe Başlama</label>
                    <p className="text-sm">{formatDate(employee.hireDate)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">İşten Ayrılma</label>
                    <p className="text-sm">{formatDate(employee.endDate)}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Pozisyon</label>
                  <p className="text-sm">{employee.position?.title || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Departman</label>
                  <p className="text-sm">{employee.department?.name || '-'}</p>
                </div>
                {employee.baseSalary && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Maaş</label>
                    <p className="text-sm flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ₺{employee.baseSalary.toLocaleString()} {employee.currency}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Mali Bilgiler
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Banka Adı</label>
                  <p className="text-sm">{employee.bankName || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Hesap Numarası</label>
                  <p className="text-sm font-mono">{employee.bankAccountNumber || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">IBAN</label>
                  <p className="text-sm font-mono">{employee.iban || '-'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Notlar</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{employee.notes || 'Henüz not eklenmemiş.'}</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Leave Records Tab */}
        <TabsContent value="leaves" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">İzin Kayıtları</h3>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              İzin Talebi Oluştur
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {leaveRecords && leaveRecords.length > 0 ? (
                  leaveRecords.map((leave) => (
                    <div key={leave.id} className="p-4 hover:bg-muted/50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <Calendar className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <h4 className="font-medium">{leave.type}</h4>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium">{leave.totalDays} gün</span>
                          <Badge className={getLeaveStatusColor(leave.status)}>
                            {leave.status === 'approved' ? 'Onaylandı' : leave.status === 'pending' ? 'Bekliyor' : 'Reddedildi'}
                          </Badge>
                        </div>
                      </div>
                      {leave.reason && (
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Sebep:</strong> {leave.reason}
                        </p>
                      )}
                      {leave.approvedBy && (
                        <p className="text-sm text-muted-foreground">
                          <strong>Onaylayan:</strong> {leave.approvedBy} • {formatDate(leave.approvedAt)}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Henüz izin kaydı bulunmuyor.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overtime Records Tab */}
        <TabsContent value="overtime" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Mesai Kayıtları</h3>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Mesai Kaydı Ekle
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {overtimeRecords && overtimeRecords.length > 0 ? (
                  overtimeRecords.map((overtime) => (
                    <div key={overtime.id} className="p-4 hover:bg-muted/50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <Clock className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <h4 className="font-medium">{formatDate(overtime.date)}</h4>
                            <p className="text-sm text-muted-foreground">
                              {overtime.startTime} - {overtime.endTime}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <p className="text-sm font-medium">{overtime.totalHours} saat</p>
                            <p className="text-sm text-muted-foreground">₺{overtime.totalAmount.toLocaleString()}</p>
                          </div>
                          <Badge className={getOvertimeStatusColor(overtime.status)}>
                            {overtime.status === 'approved' ? 'Onaylandı' : overtime.status === 'pending' ? 'Bekliyor' : 'Reddedildi'}
                          </Badge>
                        </div>
                      </div>
                      {overtime.description && (
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Açıklama:</strong> {overtime.description}
                        </p>
                      )}
                      {overtime.approvedBy && (
                        <p className="text-sm text-muted-foreground">
                          <strong>Onaylayan:</strong> {overtime.approvedBy}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Çarpan: x{overtime.rate}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Henüz mesai kaydı bulunmuyor.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payroll Records Tab */}
        <TabsContent value="payroll" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Bordro Kayıtları</h3>
            <Button size="sm" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Rapor İndir
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {payrollRecords && payrollRecords.length > 0 ? (
              payrollRecords.map((payroll) => (
                <Card key={payroll.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{formatPeriod(payroll.period)}</span>
                      <Badge variant="outline">
                        ₺{payroll.netSalary.toLocaleString()}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Temel Maaş:</span>
                        <span>₺{payroll.baseSalary.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Mesai:</span>
                        <span className="text-green-600">+₺{payroll.overtime.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Primler:</span>
                        <span className="text-green-600">+₺{payroll.bonuses.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Kesintiler:</span>
                        <span className="text-red-600">-₺{payroll.deductions.toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-medium">
                          <span>Net Maaş:</span>
                          <span>₺{payroll.netSalary.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Ödeme: {formatDate(payroll.paidAt)}
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-3 w-3 mr-1" />
                        Görüntüle
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Download className="h-3 w-3 mr-1" />
                        İndir
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="text-center py-8">
                  <DollarSign className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">Henüz bordro kaydı bulunmuyor.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Employee Benefits Tab */}
        <TabsContent value="benefits" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Yan Haklar ve Özlük Hakları</h3>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Yan Hak Ekle
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {employeeBenefits && employeeBenefits.length > 0 ? (
              employeeBenefits.map((benefit) => (
                <Card key={benefit.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{benefit.benefitType.name}</h4>
                      <div className="flex items-center space-x-2">
                        <Badge className={getBenefitCategoryColor(benefit.benefitType.category)}>
                          ₺{benefit.amount.toLocaleString()}
                        </Badge>
                        <Badge className={getBenefitStatusColor(benefit.status)}>
                          {getBenefitStatusName(benefit.status)}
                        </Badge>
                      </div>
                    </div>
                    {benefit.notes && (
                      <p className="text-sm text-muted-foreground mb-3">{benefit.notes}</p>
                    )}
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Başlangıç:</span>
                        <span>{formatDate(benefit.startDate)}</span>
                      </div>
                      {benefit.endDate && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Bitiş:</span>
                          <span>{formatDate(benefit.endDate)}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="text-xs text-muted-foreground">
                        {getBenefitCategoryName(benefit.benefitType.category)}
                      </div>
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="text-center py-8">
                  <DollarSign className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">Henüz yan hak bilgisi eklenmemiş.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Yetenekler ve Sertifikalar</h3>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Yetenek Ekle
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employee.skills && employee.skills.length > 0 ? (
              employee.skills.map((skill) => (
                <Card key={skill.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{skill.skillName}</h4>
                      <Badge className={getProficiencyColor(skill.proficiencyLevel)}>
                        {skill.proficiencyLevel}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{skill.skillCategory}</p>
                    {skill.yearsOfExperience && (
                      <p className="text-sm">
                        <strong>Deneyim:</strong> {skill.yearsOfExperience} yıl
                      </p>
                    )}
                    {skill.certificationDate && (
                      <p className="text-sm">
                        <strong>Sertifika Tarihi:</strong> {formatDate(skill.certificationDate)}
                      </p>
                    )}
                    {skill.expiryDate && (
                      <p className="text-sm">
                        <strong>Geçerlilik:</strong> {formatDate(skill.expiryDate)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="text-center py-8">
                  <Star className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">Henüz yetenek bilgisi eklenmemiş.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Belgeler</h3>
            <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Belge Yükle
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Yeni Belge Yükle</DialogTitle>
                </DialogHeader>
                <DocumentUploadForm
                  onSubmit={handleFileUpload}
                  uploading={uploading}
                />
              </DialogContent>
            </Dialog>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {employeeDocuments && employeeDocuments.length > 0 ? (
                  employeeDocuments.map((doc) => (
                    <div key={doc.id} className="p-4 hover:bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getDocumentTypeIcon(doc.documentType)}
                          <div>
                            <h4 className="font-medium">{doc.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {doc.originalFileName}
                              {doc.fileSize && (
                                <span className="ml-2">
                                  ({(doc.fileSize / 1024 / 1024).toFixed(2)} MB)
                                </span>
                              )}
                            </p>
                            {doc.downloadCount && doc.downloadCount > 0 && (
                              <p className="text-xs text-muted-foreground">
                                {doc.downloadCount} kez indirildi
                                {doc.lastDownloaded && ` • Son: ${formatDate(doc.lastDownloaded)}`}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">
                              {formatDate(doc.uploadedAt)}
                            </p>
                            {doc.expiryDate && (
                              <p className="text-xs text-orange-600">
                                Bitiş: {formatDate(doc.expiryDate)}
                              </p>
                            )}
                          </div>
                          {doc.isConfidential && (
                            <Badge variant="outline">Gizli</Badge>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDocumentDownload(doc.id, doc.originalFileName)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDocumentDelete(doc.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Henüz belge yüklenmemiş.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Emergency Contacts Tab */}
        <TabsContent value="emergency" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Acil Durum Kişileri</h3>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Kişi Ekle
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {employee.emergencyContacts && employee.emergencyContacts.length > 0 ? (
              employee.emergencyContacts.map((contact) => (
                <Card key={contact.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{contact.firstName} {contact.lastName}</h4>
                      <Badge variant="outline">{contact.priority}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{contact.relationship}</p>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Phone className="h-3 w-3 mr-2" />
                        {contact.phone}
                      </div>
                      {contact.mobile && (
                        <div className="flex items-center text-sm">
                          <Phone className="h-3 w-3 mr-2" />
                          {contact.mobile} (Cep)
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="text-center py-8">
                  <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">Henüz acil durum kişisi eklenmemiş.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Aktivite Geçmişi</h3>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {activityLogs.map((log) => (
                  <div key={log.id} className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{log.type}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatRelativeTime(log.date)}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{log.description}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Yapan: {log.user}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeDetailPage;