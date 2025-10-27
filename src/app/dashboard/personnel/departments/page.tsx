"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Building2, 
  Users, 
  Briefcase, 
  Edit, 
  Trash2,
  Eye,
  ChevronDown,
  ChevronRight 
} from "lucide-react";
import { toast } from "sonner";

interface Department {
  id: string;
  code: string;
  name: string;
  description?: string;
  level: number;
  costCenter?: string;
  budget?: number;
  location?: string;
  isActive: boolean;
  parentDepartment?: {
    id: string;
    name: string;
    code: string;
  };
  _count: {
    subDepartments: number;
    positions: number;
    employees: number;
  };
  subDepartments?: Department[];
}

interface DepartmentForm {
  code: string;
  name: string;
  description: string;
  parentDepartmentId: string;
  costCenter: string;
  budget: string;
  location: string;
}

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [formData, setFormData] = useState<DepartmentForm>({
    code: '',
    name: '',
    description: '',
    parentDepartmentId: '',
    costCenter: '',
    budget: '',
    location: ''
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    totalEmployees: 0,
    totalPositions: 0
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/personnel/departments?includeHierarchy=true');
      const result = await response.json();
      
      if (result.success) {
        setDepartments(result.data);
        calculateStats(result.data);
      } else {
        toast.error('Departman listesi yüklenirken hata oluştu');
      }
    } catch (error) {
      toast.error('Departman listesi yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (depts: Department[]) => {
    const total = depts.length;
    const active = depts.filter(d => d.isActive).length;
    const totalEmployees = depts.reduce((sum, d) => sum + d._count.employees, 0);
    const totalPositions = depts.reduce((sum, d) => sum + d._count.positions, 0);
    
    setStats({ total, active, totalEmployees, totalPositions });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = selectedDepartment 
        ? `/api/personnel/departments/${selectedDepartment.id}`
        : '/api/personnel/departments';
      const method = selectedDepartment ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success(selectedDepartment ? 'Departman güncellendi' : 'Departman oluşturuldu');
        fetchDepartments();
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
    if (!confirm('Bu departmanı silmek istediğinizden emin misiniz?')) return;
    
    try {
      const response = await fetch(`/api/personnel/departments/${id}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Departman silindi');
        fetchDepartments();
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
      name: '',
      description: '',
      parentDepartmentId: '',
      costCenter: '',
      budget: '',
      location: ''
    });
    setSelectedDepartment(null);
  };

  const openEditModal = (department: Department) => {
    setSelectedDepartment(department);
    setFormData({
      code: department.code,
      name: department.name,
      description: department.description || '',
      parentDepartmentId: department.parentDepartment?.id || '',
      costCenter: department.costCenter || '',
      budget: department.budget?.toString() || '',
      location: department.location || ''
    });
    setIsEditModalOpen(true);
  };

  const toggleExpanded = (departmentId: string) => {
    const newExpanded = new Set(expandedDepartments);
    if (newExpanded.has(departmentId)) {
      newExpanded.delete(departmentId);
    } else {
      newExpanded.add(departmentId);
    }
    setExpandedDepartments(newExpanded);
  };

  const renderDepartmentRow = (department: Department, level: number = 0) => {
    const hasSubDepartments = department.subDepartments && department.subDepartments.length > 0;
    const isExpanded = expandedDepartments.has(department.id);

    return (
      <React.Fragment key={department.id}>
        <TableRow className="hover:bg-muted/50">
          <TableCell>
            <div className="flex items-center" style={{ marginLeft: `${level * 20}px` }}>
              {hasSubDepartments ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpanded(department.id)}
                  className="h-6 w-6 p-0 mr-2"
                >
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>
              ) : (
                <div className="w-6 mr-2" />
              )}
              <div>
                <div className="font-medium">{department.name}</div>
                <div className="text-sm text-muted-foreground">{department.code}</div>
              </div>
            </div>
          </TableCell>
          <TableCell>
            {department.parentDepartment ? (
              <div className="text-sm">
                <div>{department.parentDepartment.name}</div>
                <div className="text-muted-foreground">{department.parentDepartment.code}</div>
              </div>
            ) : (
              <span className="text-muted-foreground">Ana Departman</span>
            )}
          </TableCell>
          <TableCell>{department.costCenter || '-'}</TableCell>
          <TableCell>{department.budget ? `₺${department.budget.toLocaleString()}` : '-'}</TableCell>
          <TableCell>
            <div className="flex space-x-2">
              <Badge variant="secondary">{department._count.employees} Çalışan</Badge>
              <Badge variant="outline">{department._count.positions} Pozisyon</Badge>
            </div>
          </TableCell>
          <TableCell>
            <Badge variant={department.isActive ? "default" : "secondary"}>
              {department.isActive ? "Aktif" : "Pasif"}
            </Badge>
          </TableCell>
          <TableCell>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedDepartment(department);
                  setIsViewModalOpen(true);
                }}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openEditModal(department)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(department.id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
        
        {hasSubDepartments && isExpanded && department.subDepartments!.map(subDept => 
          renderDepartmentRow(subDept, level + 1)
        )}
      </React.Fragment>
    );
  };

  const filteredDepartments = departments.filter(dept => {
    const matchesSearch = dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dept.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterActive === 'all' || 
                         (filterActive === 'active' && dept.isActive) ||
                         (filterActive === 'inactive' && !dept.isActive);
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Departman Yönetimi</h1>
          <p className="text-muted-foreground">Organizasyon yapısını yönetin</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Departman
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Yeni Departman Oluştur</DialogTitle>
              <DialogDescription>
                Yeni departman bilgilerini girin
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Departman Kodu *</label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="DEPT001"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Departman Adı *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="İnsan Kaynakları"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Üst Departman</label>
                <Select 
                  value={formData.parentDepartmentId} 
                  onValueChange={(value) => setFormData({...formData, parentDepartmentId: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Üst departman seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Ana Departman</SelectItem>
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
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Departman açıklaması"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Maliyet Merkezi</label>
                  <Input
                    value={formData.costCenter}
                    onChange={(e) => setFormData({...formData, costCenter: e.target.value})}
                    placeholder="CC001"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Bütçe (₺)</label>
                  <Input
                    type="number"
                    value={formData.budget}
                    onChange={(e) => setFormData({...formData, budget: e.target.value})}
                    placeholder="100000"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Lokasyon</label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="İstanbul Merkez"
                />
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
            <CardTitle className="text-sm font-medium">Toplam Departman</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              {stats.active} aktif departman
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Çalışan</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmployees}</div>
            <p className="text-xs text-muted-foreground">
              Tüm departmanlarda
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Pozisyon</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPositions}</div>
            <p className="text-xs text-muted-foreground">
              Açık pozisyonlar
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Çalışan/Dept</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.total > 0 ? Math.round(stats.totalEmployees / stats.total) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Departman başına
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
                  placeholder="Departman ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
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

      {/* Departments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Departman Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Yükleniyor...</div>
          ) : filteredDepartments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Departman bulunamadı
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Departman</TableHead>
                  <TableHead>Üst Departman</TableHead>
                  <TableHead>Maliyet Merkezi</TableHead>
                  <TableHead>Bütçe</TableHead>
                  <TableHead>İstatistikler</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDepartments
                  .filter(dept => !dept.parentDepartment) // Only show root departments
                  .map(dept => renderDepartmentRow(dept))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Departman Düzenle</DialogTitle>
            <DialogDescription>
              Departman bilgilerini güncelleyin
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Same form fields as create modal */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Departman Kodu *</label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({...formData, code: e.target.value})}
                  placeholder="DEPT001"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Departman Adı *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="İnsan Kaynakları"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Üst Departman</label>
              <Select 
                value={formData.parentDepartmentId} 
                onValueChange={(value) => setFormData({...formData, parentDepartmentId: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Üst departman seçin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Ana Departman</SelectItem>
                  {departments
                    .filter(dept => dept.id !== selectedDepartment?.id) // Exclude self
                    .map(dept => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Açıklama</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Departman açıklaması"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Maliyet Merkezi</label>
                <Input
                  value={formData.costCenter}
                  onChange={(e) => setFormData({...formData, costCenter: e.target.value})}
                  placeholder="CC001"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Bütçe (₺)</label>
                <Input
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({...formData, budget: e.target.value})}
                  placeholder="100000"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Lokasyon</label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="İstanbul Merkez"
              />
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
            <DialogTitle>Departman Detayları</DialogTitle>
            <DialogDescription>
              {selectedDepartment?.name} departmanının detaylı bilgileri
            </DialogDescription>
          </DialogHeader>
          {selectedDepartment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Departman Kodu</label>
                  <p className="text-sm">{selectedDepartment.code}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Departman Adı</label>
                  <p className="text-sm">{selectedDepartment.name}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Açıklama</label>
                <p className="text-sm">{selectedDepartment.description || 'Belirtilmemiş'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Maliyet Merkezi</label>
                  <p className="text-sm">{selectedDepartment.costCenter || 'Belirtilmemiş'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Bütçe</label>
                  <p className="text-sm">
                    {selectedDepartment.budget 
                      ? `₺${selectedDepartment.budget.toLocaleString()}` 
                      : 'Belirtilmemiş'}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Lokasyon</label>
                <p className="text-sm">{selectedDepartment.location || 'Belirtilmemiş'}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Alt Departman</label>
                  <p className="text-sm font-semibold">{selectedDepartment._count.subDepartments}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Pozisyon Sayısı</label>
                  <p className="text-sm font-semibold">{selectedDepartment._count.positions}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Çalışan Sayısı</label>
                  <p className="text-sm font-semibold">{selectedDepartment._count.employees}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Durum</label>
                <div className="mt-1">
                  <Badge variant={selectedDepartment.isActive ? "default" : "secondary"}>
                    {selectedDepartment.isActive ? "Aktif" : "Pasif"}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DepartmentsPage;