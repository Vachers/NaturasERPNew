"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Search, 
  Briefcase, 
  Users, 
  Building2,
  Edit, 
  Trash2,
  Eye,
  DollarSign,
  GraduationCap 
} from "lucide-react";
import { toast } from "sonner";

interface Department {
  id: string;
  name: string;
  code: string;
}

interface Position {
  id: string;
  code: string;
  title: string;
  description?: string;
  departmentId: string;
  jobGrade?: string;
  jobFamily?: string;
  minSalary?: number;
  maxSalary?: number;
  currency: string;
  requiredExperience?: number;
  requiredEducation?: string;
  requiredSkills?: string[];
  isActive: boolean;
  department: Department;
  _count: {
    employees: number;
  };
}

interface PositionForm {
  code: string;
  title: string;
  description: string;
  departmentId: string;
  jobGrade: string;
  jobFamily: string;
  minSalary: string;
  maxSalary: string;
  currency: string;
  requiredExperience: string;
  requiredEducation: string;
  requiredSkills: string[];
}

const PositionsPage = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterActive, setFilterActive] = useState('all');
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [skillInput, setSkillInput] = useState('');
  const [formData, setFormData] = useState<PositionForm>({
    code: '',
    title: '',
    description: '',
    departmentId: '',
    jobGrade: '',
    jobFamily: '',
    minSalary: '',
    maxSalary: '',
    currency: 'TRY',
    requiredExperience: '',
    requiredEducation: '',
    requiredSkills: []
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    totalEmployees: 0,
    avgSalaryRange: 0
  });

  useEffect(() => {
    fetchPositions();
    fetchDepartments();
  }, []);

  const fetchPositions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/personnel/positions');
      const result = await response.json();
      
      if (result.success) {
        setPositions(result.data);
        calculateStats(result.data);
      } else {
        toast.error('Pozisyon listesi yüklenirken hata oluştu');
      }
    } catch (error) {
      toast.error('Pozisyon listesi yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await fetch('/api/personnel/departments');
      const result = await response.json();
      
      if (result.success) {
        setDepartments(result.data);
      }
    } catch (error) {
      console.error('Departman listesi alınamadı:', error);
    }
  };

  const calculateStats = (pos: Position[]) => {
    const total = pos.length;
    const active = pos.filter(p => p.isActive).length;
    const totalEmployees = pos.reduce((sum, p) => sum + p._count.employees, 0);
    
    const salaryRanges = pos.filter(p => p.minSalary && p.maxSalary)
                           .map(p => (p.minSalary! + p.maxSalary!) / 2);
    const avgSalaryRange = salaryRanges.length > 0 
      ? salaryRanges.reduce((sum, s) => sum + s, 0) / salaryRanges.length 
      : 0;
    
    setStats({ total, active, totalEmployees, avgSalaryRange });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = selectedPosition 
        ? `/api/personnel/positions/${selectedPosition.id}`
        : '/api/personnel/positions';
      const method = selectedPosition ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success(selectedPosition ? 'Pozisyon güncellendi' : 'Pozisyon oluşturuldu');
        fetchPositions();
        resetForm();
        setIsCreateModalOpen(false);
        setIsEditModalOpen(false);
      } else {
        toast.error(result.error || 'İşlem başarısız');
      }
    } catch (error) {
      toast.error('İşlem sırasında hata oluştu');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu pozisyonu silmek istediğinizden emin misiniz?')) return;
    
    try {
      const response = await fetch(`/api/personnel/positions/${id}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Pozisyon silindi');
        fetchPositions();
      } else {
        toast.error(result.error || 'Silme işlemi başarısız');
      }
    } catch (error) {
      toast.error('Silme işlemi sırasında hata oluştu');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      title: '',
      description: '',
      departmentId: '',
      jobGrade: '',
      jobFamily: '',
      minSalary: '',
      maxSalary: '',
      currency: 'TRY',
      requiredExperience: '',
      requiredEducation: '',
      requiredSkills: []
    });
    setSelectedPosition(null);
    setSkillInput('');
  };

  const openEditModal = (position: Position) => {
    setSelectedPosition(position);
    setFormData({
      code: position.code,
      title: position.title,
      description: position.description || '',
      departmentId: position.departmentId,
      jobGrade: position.jobGrade || '',
      jobFamily: position.jobFamily || '',
      minSalary: position.minSalary?.toString() || '',
      maxSalary: position.maxSalary?.toString() || '',
      currency: position.currency || 'TRY',
      requiredExperience: position.requiredExperience?.toString() || '',
      requiredEducation: position.requiredEducation || '',
      requiredSkills: position.requiredSkills || []
    });
    setIsEditModalOpen(true);
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        requiredSkills: [...formData.requiredSkills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData({
      ...formData,
      requiredSkills: formData.requiredSkills.filter(skill => skill !== skillToRemove)
    });
  };

  const filteredPositions = positions.filter(pos => {
    const matchesSearch = pos.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pos.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pos.department.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || pos.departmentId === filterDepartment;
    const matchesFilter = filterActive === 'all' || 
                         (filterActive === 'active' && pos.isActive) ||
                         (filterActive === 'inactive' && !pos.isActive);
    
    return matchesSearch && matchesDepartment && matchesFilter;
  });

  const educationLevels = [
    { value: 'HIGH_SCHOOL', label: 'Lise' },
    { value: 'ASSOCIATE', label: 'Ön Lisans' },
    { value: 'BACHELOR', label: 'Lisans' },
    { value: 'MASTER', label: 'Yüksek Lisans' },
    { value: 'DOCTORATE', label: 'Doktora' },
    { value: 'PROFESSIONAL', label: 'Meslek Lisesi' }
  ];

  const jobFamilies = [
    'Teknik', 'İdari', 'Mali', 'Satış', 'Pazarlama', 'İnsan Kaynakları', 
    'Kalite', 'AR-GE', 'Üretim', 'Lojistik', 'Bilgi İşlem'
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Pozisyon Yönetimi</h1>
          <p className="text-muted-foreground">İş pozisyonlarını ve gereksinimlerini yönetin</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Pozisyon
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Pozisyon Oluştur</DialogTitle>
              <DialogDescription>
                Yeni iş pozisyonu bilgilerini girin
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Pozisyon Kodu *</label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="POS001"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Pozisyon Başlığı *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="Yazılım Geliştirici"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Departman *</label>
                <Select 
                  value={formData.departmentId} 
                  onValueChange={(value) => setFormData({...formData, departmentId: value})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Departman seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Açıklama</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Pozisyon açıklaması ve sorumlulukları"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">İş Ailesi</label>
                  <Select 
                    value={formData.jobFamily} 
                    onValueChange={(value) => setFormData({...formData, jobFamily: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="İş ailesi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobFamilies.map(family => (
                        <SelectItem key={family} value={family}>
                          {family}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">İş Seviyesi</label>
                  <Input
                    value={formData.jobGrade}
                    onChange={(e) => setFormData({...formData, jobGrade: e.target.value})}
                    placeholder="Senior, Mid-Level, Junior"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Min. Maaş (₺)</label>
                  <Input
                    type="number"
                    value={formData.minSalary}
                    onChange={(e) => setFormData({...formData, minSalary: e.target.value})}
                    placeholder="15000"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Max. Maaş (₺)</label>
                  <Input
                    type="number"
                    value={formData.maxSalary}
                    onChange={(e) => setFormData({...formData, maxSalary: e.target.value})}
                    placeholder="25000"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Para Birimi</label>
                  <Select 
                    value={formData.currency} 
                    onValueChange={(value) => setFormData({...formData, currency: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRY">TRY</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Gereken Deneyim (Yıl)</label>
                  <Input
                    type="number"
                    value={formData.requiredExperience}
                    onChange={(e) => setFormData({...formData, requiredExperience: e.target.value})}
                    placeholder="3"
                    min="0"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Gereken Eğitim Seviyesi</label>
                  <Select 
                    value={formData.requiredEducation} 
                    onValueChange={(value) => setFormData({...formData, requiredEducation: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Eğitim seviyesi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {educationLevels.map(level => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Gereken Beceriler</label>
                <div className="flex space-x-2 mt-1">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Beceri ekle..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <Button type="button" onClick={addSkill} variant="outline">
                    Ekle
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.requiredSkills.map((skill, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-red-100"
                      onClick={() => removeSkill(skill)}
                    >
                      {skill} ×
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  İptal
                </Button>
                <Button type="submit">Oluştur</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Pozisyon</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              {stats.active} aktif pozisyon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dolu Pozisyon</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmployees}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total - stats.totalEmployees} boş pozisyon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Maaş Aralığı</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₺{Math.round(stats.avgSalaryRange).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Aylık ortalama
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doluluk Oranı</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.total > 0 ? Math.round((stats.totalEmployees / stats.total) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Pozisyon doluluk oranı
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pozisyon ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={filterDepartment} onValueChange={setFilterDepartment}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Departman" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Departmanlar</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterActive} onValueChange={setFilterActive}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Positions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pozisyon Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Yükleniyor...</div>
          ) : filteredPositions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Pozisyon bulunamadı
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pozisyon</TableHead>
                  <TableHead>Departman</TableHead>
                  <TableHead>İş Ailesi/Seviye</TableHead>
                  <TableHead>Maaş Aralığı</TableHead>
                  <TableHead>Gereksinimler</TableHead>
                  <TableHead>Çalışan</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPositions.map((position) => (
                  <TableRow key={position.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{position.title}</div>
                        <div className="text-sm text-muted-foreground">{position.code}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{position.department.name}</div>
                        <div className="text-muted-foreground">{position.department.code}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {position.jobFamily && (
                          <div className="font-medium">{position.jobFamily}</div>
                        )}
                        {position.jobGrade && (
                          <div className="text-muted-foreground">{position.jobGrade}</div>
                        )}
                        {!position.jobFamily && !position.jobGrade && (
                          <span className="text-muted-foreground">Belirtilmemiş</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {position.minSalary && position.maxSalary ? (
                        <div className="text-sm">
                          <div>₺{position.minSalary.toLocaleString()} - ₺{position.maxSalary.toLocaleString()}</div>
                          <div className="text-muted-foreground">{position.currency}</div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Belirtilmemiş</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {position.requiredExperience && (
                          <Badge variant="outline" className="text-xs">
                            {position.requiredExperience} yıl deneyim
                          </Badge>
                        )}
                        {position.requiredEducation && (
                          <Badge variant="outline" className="text-xs">
                            {educationLevels.find(e => e.value === position.requiredEducation)?.label}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={position._count.employees > 0 ? "default" : "secondary"}>
                        {position._count.employees} Kişi
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={position.isActive ? "default" : "secondary"}>
                        {position.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedPosition(position);
                            setIsViewModalOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(position)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(position.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal - Similar to Create Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pozisyon Düzenle</DialogTitle>
            <DialogDescription>
              Pozisyon bilgilerini güncelleyin
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Same form fields as create modal - I'll include the complete form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Pozisyon Kodu *</label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({...formData, code: e.target.value})}
                  placeholder="POS001"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Pozisyon Başlığı *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Yazılım Geliştirici"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Departman *</label>
              <Select 
                value={formData.departmentId} 
                onValueChange={(value) => setFormData({...formData, departmentId: value})}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Departman seçin" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Açıklama</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Pozisyon açıklaması ve sorumlulukları"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">İş Ailesi</label>
                <Select 
                  value={formData.jobFamily} 
                  onValueChange={(value) => setFormData({...formData, jobFamily: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="İş ailesi seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobFamilies.map(family => (
                      <SelectItem key={family} value={family}>
                        {family}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">İş Seviyesi</label>
                <Input
                  value={formData.jobGrade}
                  onChange={(e) => setFormData({...formData, jobGrade: e.target.value})}
                  placeholder="Senior, Mid-Level, Junior"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Min. Maaş (₺)</label>
                <Input
                  type="number"
                  value={formData.minSalary}
                  onChange={(e) => setFormData({...formData, minSalary: e.target.value})}
                  placeholder="15000"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Max. Maaş (₺)</label>
                <Input
                  type="number"
                  value={formData.maxSalary}
                  onChange={(e) => setFormData({...formData, maxSalary: e.target.value})}
                  placeholder="25000"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Para Birimi</label>
                <Select 
                  value={formData.currency} 
                  onValueChange={(value) => setFormData({...formData, currency: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TRY">TRY</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Gereken Deneyim (Yıl)</label>
                <Input
                  type="number"
                  value={formData.requiredExperience}
                  onChange={(e) => setFormData({...formData, requiredExperience: e.target.value})}
                  placeholder="3"
                  min="0"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Gereken Eğitim Seviyesi</label>
                <Select 
                  value={formData.requiredEducation} 
                  onValueChange={(value) => setFormData({...formData, requiredEducation: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Eğitim seviyesi seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {educationLevels.map(level => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Gereken Beceriler</label>
              <div className="flex space-x-2 mt-1">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Beceri ekle..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <Button type="button" onClick={addSkill} variant="outline">
                  Ekle
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.requiredSkills.map((skill, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="cursor-pointer hover:bg-red-100"
                    onClick={() => removeSkill(skill)}
                  >
                    {skill} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditModalOpen(false)}
              >
                İptal
              </Button>
              <Button type="submit">Güncelle</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Pozisyon Detayları</DialogTitle>
            <DialogDescription>
              {selectedPosition?.title} pozisyonunun detaylı bilgileri
            </DialogDescription>
          </DialogHeader>
          {selectedPosition && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Pozisyon Kodu</label>
                  <p className="text-sm">{selectedPosition.code}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Pozisyon Başlığı</label>
                  <p className="text-sm">{selectedPosition.title}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Departman</label>
                <p className="text-sm">{selectedPosition.department.name} ({selectedPosition.department.code})</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Açıklama</label>
                <p className="text-sm">{selectedPosition.description || 'Belirtilmemiş'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">İş Ailesi</label>
                  <p className="text-sm">{selectedPosition.jobFamily || 'Belirtilmemiş'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">İş Seviyesi</label>
                  <p className="text-sm">{selectedPosition.jobGrade || 'Belirtilmemiş'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Maaş Aralığı</label>
                  <p className="text-sm">
                    {selectedPosition.minSalary && selectedPosition.maxSalary
                      ? `₺${selectedPosition.minSalary.toLocaleString()} - ₺${selectedPosition.maxSalary.toLocaleString()}`
                      : 'Belirtilmemiş'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Para Birimi</label>
                  <p className="text-sm">{selectedPosition.currency}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Gereken Deneyim</label>
                  <p className="text-sm">
                    {selectedPosition.requiredExperience 
                      ? `${selectedPosition.requiredExperience} yıl` 
                      : 'Belirtilmemiş'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Gereken Eğitim</label>
                  <p className="text-sm">
                    {selectedPosition.requiredEducation 
                      ? educationLevels.find(e => e.value === selectedPosition.requiredEducation)?.label
                      : 'Belirtilmemiş'}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Gereken Beceriler</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedPosition.requiredSkills && selectedPosition.requiredSkills.length > 0 ? (
                    selectedPosition.requiredSkills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">Beceri belirtilmemiş</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Mevcut Çalışan Sayısı</label>
                  <p className="text-sm font-semibold">{selectedPosition._count.employees}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Durum</label>
                  <div className="mt-1">
                    <Badge variant={selectedPosition.isActive ? "default" : "secondary"}>
                      {selectedPosition.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PositionsPage;