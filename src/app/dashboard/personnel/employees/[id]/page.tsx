"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  Trash2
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
  fileName: string;
  uploadedAt: string;
  expiryDate?: string;
  isConfidential: boolean;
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

const EmployeeDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const employeeId = params.id as string;
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeDetails();
      fetchActivityLogs();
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
    // Mock activity logs for now
    setActivityLogs([
      {
        id: '1',
        type: 'Çalışan Oluşturuldu',
        description: 'Çalışan sisteme eklendi',
        date: '2024-01-15T09:00:00Z',
        user: 'Admin'
      },
      {
        id: '2',
        type: 'Departman Değişikliği',
        description: 'IT Departmanından İnsan Kaynakları Departmanına transfer edildi',
        date: '2024-02-01T14:30:00Z',
        user: 'İK Manager'
      },
      {
        id: '3',
        type: 'Maaş Güncellemesi',
        description: 'Maaş ₺15,000\'dan ₺18,000\'a yükseltildi',
        date: '2024-03-01T11:15:00Z',
        user: 'İK Manager'
      }
    ]);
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
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Genel Bilgiler</TabsTrigger>
          <TabsTrigger value="skills">Yetenekler</TabsTrigger>
          <TabsTrigger value="documents">Belgeler</TabsTrigger>
          <TabsTrigger value="emergency">Acil Kişiler</TabsTrigger>
          <TabsTrigger value="timeline">Zaman Çizelgesi</TabsTrigger>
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
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Belge Yükle
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {employee.documents && employee.documents.length > 0 ? (
                  employee.documents.map((doc) => (
                    <div key={doc.id} className="p-4 hover:bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getDocumentTypeIcon(doc.documentType)}
                          <div>
                            <h4 className="font-medium">{doc.title}</h4>
                            <p className="text-sm text-muted-foreground">{doc.fileName}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <p className="text-sm text-muted-foreground">
                            {formatDate(doc.uploadedAt)}
                          </p>
                          {doc.isConfidential && (
                            <Badge variant="outline">Gizli</Badge>
                          )}
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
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