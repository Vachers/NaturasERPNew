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
  Users, 
  UserCheck, 
  UserX,
  Building2,
  Briefcase,
  Edit, 
  Trash2,
  Eye,
  Mail,
  Phone,
  Calendar,
  DollarSign
} from "lucide-react";
import { toast } from "sonner";
import CreateDepartmentModal from "@/components/personnel/create-department-modal";
import CreatePositionModal from "@/components/personnel/create-position-modal";

interface Department {
  id: string;
  name: string;
  code: string;
}

interface Position {
  id: string;
  title: string;
  department: Department;
}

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
  baseSalary?: number;
  currency: string;
  isActive: boolean;
  department?: Department;
  position?: Position;
}

interface EmployeeForm {
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  mobile: string;
  positionId: string;
  departmentId: string;
  hireDate: string;
  baseSalary: string;
  currency: string;
  notes: string;
}

const EmployeesPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterActive, setFilterActive] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState<EmployeeForm>({
    code: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    mobile: '',
    positionId: '',
    departmentId: '',
    hireDate: '',
    baseSalary: '',
    currency: 'TRY',
    notes: ''
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCreateDepartmentModalOpen, setIsCreateDepartmentModalOpen] = useState(false);
  const [isCreatePositionModalOpen, setIsCreatePositionModalOpen] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newThisMonth: 0
  });

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
    fetchPositions();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/personnel/employees');
      const result = await response.json();
      
      if (result.success) {
        setEmployees(result.data);
        calculateStats(result.data);
      } else {
        toast.error('Çalışan listesi yüklenirken hata oluştu');
      }
    } catch (error) {
      toast.error('Çalışan listesi yüklenirken hata oluştu');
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

  const fetchPositions = async () => {
    try {
      const response = await fetch('/api/personnel/positions');
      const result = await response.json();
      
      if (result.success) {
        setPositions(result.data);
      }
    } catch (error) {
      console.error('Pozisyon listesi alınamadı:', error);
    }
  };

  const calculateStats = (emps: Employee[]) => {
    const total = emps.length;
    const active = emps.filter(e => e.isActive).length;
    const inactive = total - active;
    
    // Calculate new employees this month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const newThisMonth = emps.filter(e => {
      const hireDate = new Date(e.hireDate);
      return hireDate.getMonth() === currentMonth && hireDate.getFullYear() === currentYear;
    }).length;
    
    setStats({ total, active, inactive, newThisMonth });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = selectedEmployee 
        ? `/api/personnel/employees/${selectedEmployee.id}`
        : '/api/personnel/employees';
      const method = selectedEmployee ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success(selectedEmployee ? 'Çalışan güncellendi' : 'Çalışan oluşturuldu');
        fetchEmployees();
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
    if (!confirm('Bu çalışanı pasif duruma getirmek istediğinizden emin misiniz?')) return;
    
    try {
      const response = await fetch(`/api/personnel/employees/${id}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Çalışan pasif duruma getirildi');
        fetchEmployees();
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
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      mobile: '',
      positionId: '',
      departmentId: '',
      hireDate: '',
      baseSalary: '',
      currency: 'TRY',
      notes: ''
    });
    setSelectedEmployee(null);
  };

  const handleDepartmentCreated = (newDepartment: Department) => {
    // Add new department to list and select it
    setDepartments(prev => [...prev, newDepartment]);
    setFormData(prev => ({ ...prev, departmentId: newDepartment.id }));
    // Refresh positions for the new department
    fetchPositions();
  };

  const handlePositionCreated = (newPosition: Position) => {
    // Add new position to list and select it
    setPositions(prev => [...prev, newPosition]);
    setFormData(prev => ({ ...prev, positionId: newPosition.id, departmentId: newPosition.department.id }));
  };

  const openEditModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData({
      code: employee.code,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email || '',
      phone: employee.phone || '',
      mobile: employee.mobile || '',
      positionId: employee.position?.id || '',
      departmentId: employee.department?.id || '',
      hireDate: employee.hireDate ? new Date(employee.hireDate).toISOString().split('T')[0] : '',
      baseSalary: employee.baseSalary?.toString() || '',
      currency: employee.currency || 'TRY',
      notes: ''
    });
    setIsEditModalOpen(true);
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (emp.email && emp.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDepartment = filterDepartment === 'all' || emp.department?.id === filterDepartment;
    const matchesFilter = filterActive === 'all' || 
                         (filterActive === 'active' && emp.isActive) ||
                         (filterActive === 'inactive' && !emp.isActive);
    
    return matchesSearch && matchesDepartment && matchesFilter;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Çalışan Yönetimi</h1>
          <p className="text-muted-foreground">Çalışan bilgilerini görüntüleyin ve yönetin</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Çalışan
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Çalışan Ekle</DialogTitle>
              <DialogDescription>
                Yeni çalışan bilgilerini girin
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Çalışan Kodu</label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="EMP001 (Boş bırakılırsa otomatik)"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">İşe Başlama Tarihi *</label>
                  <Input
                    type="date"
                    value={formData.hireDate}
                    onChange={(e) => setFormData({...formData, hireDate: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Ad *</label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    placeholder="Ahmet"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Soyad *</label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    placeholder="Yılmaz"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">E-posta *</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="ahmet@sirket.com"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Telefon</label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="(212) 555 0123"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Cep Telefonu</label>
                  <Input
                    value={formData.mobile}
                    onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                    placeholder="(555) 123 4567"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Departman</label>
                  <div className="flex space-x-2">
                    <Select
                      value={formData.departmentId}
                      onValueChange={(value) => setFormData({...formData, departmentId: value})}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Departman seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(dept => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setIsCreateDepartmentModalOpen(true)}
                      title="Yeni departman oluştur"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Pozisyon</label>
                  <div className="flex space-x-2">
                    <Select
                      value={formData.positionId}
                      onValueChange={(value) => setFormData({...formData, positionId: value})}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Pozisyon seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        {positions
                          .filter(pos => !formData.departmentId || pos.department.id === formData.departmentId)
                          .map(pos => (
                          <SelectItem key={pos.id} value={pos.id}>
                            {pos.title} - {pos.department.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setIsCreatePositionModalOpen(true)}
                      title="Yeni pozisyon oluştur"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Maaş</label>
                  <Input
                    type="number"
                    value={formData.baseSalary}
                    onChange={(e) => setFormData({...formData, baseSalary: e.target.value})}
                    placeholder="15000"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Notlar</label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Ek notlar..."
                  rows={3}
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
            <CardTitle className="text-sm font-medium">Toplam Çalışan</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              Kayıtlı çalışan sayısı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Çalışan</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">
              Şu anda aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pasif Çalışan</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inactive}</div>
            <p className="text-xs text-muted-foreground">
              İşten ayrılmış
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ay Yeni</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newThisMonth}</div>
            <p className="text-xs text-muted-foreground">
              Yeni başlayan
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
                  placeholder="Çalışan ara..."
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

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Çalışan Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Yükleniyor...</div>
          ) : filteredEmployees.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Çalışan bulunamadı
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Çalışan</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Departman/Pozisyon</TableHead>
                  <TableHead>İşe Başlama</TableHead>
                  <TableHead>Maaş</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.map((employee) => (
                  <TableRow key={employee.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{employee.fullName}</div>
                        <div className="text-sm text-muted-foreground">{employee.code}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm space-y-1">
                        {employee.email && (
                          <div className="flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {employee.email}
                          </div>
                        )}
                        {employee.phone && (
                          <div className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {employee.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {employee.department && (
                          <div className="flex items-center mb-1">
                            <Building2 className="h-3 w-3 mr-1" />
                            {employee.department.name}
                          </div>
                        )}
                        {employee.position && (
                          <div className="flex items-center text-muted-foreground">
                            <Briefcase className="h-3 w-3 mr-1" />
                            {employee.position.title}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {new Date(employee.hireDate).toLocaleDateString('tr-TR')}
                      </div>
                    </TableCell>
                    <TableCell>
                      {employee.baseSalary ? (
                        <div className="flex items-center text-sm">
                          <DollarSign className="h-3 w-3 mr-1" />
                          ₺{employee.baseSalary.toLocaleString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={employee.isActive ? "default" : "secondary"}>
                        {employee.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setIsViewModalOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(employee)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(employee.id)}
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

      {/* Edit Modal - Similar structure to Create Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Çalışan Düzenle</DialogTitle>
            <DialogDescription>
              Çalışan bilgilerini güncelleyin
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Çalışan Kodu</label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({...formData, code: e.target.value})}
                  placeholder="EMP001"
                />
              </div>
              <div>
                <label className="text-sm font-medium">İşe Başlama Tarihi *</label>
                <Input
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({...formData, hireDate: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Ad *</label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Soyad *</label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">E-posta *</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Telefon</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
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
            <DialogTitle>Çalışan Detayları</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="text-center py-4 border-b">
                <h3 className="text-xl font-semibold">{selectedEmployee.fullName}</h3>
                <p className="text-muted-foreground">{selectedEmployee.code}</p>
                <Badge variant={selectedEmployee.isActive ? "default" : "secondary"} className="mt-2">
                  {selectedEmployee.isActive ? "Aktif Çalışan" : "Pasif Çalışan"}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="font-medium text-muted-foreground">E-posta</label>
                  <p>{selectedEmployee.email || 'Belirtilmemiş'}</p>
                </div>
                <div>
                  <label className="font-medium text-muted-foreground">Telefon</label>
                  <p>{selectedEmployee.phone || 'Belirtilmemiş'}</p>
                </div>
                <div>
                  <label className="font-medium text-muted-foreground">Departman</label>
                  <p>{selectedEmployee.department?.name || 'Belirtilmemiş'}</p>
                </div>
                <div>
                  <label className="font-medium text-muted-foreground">Pozisyon</label>
                  <p>{selectedEmployee.position?.title || 'Belirtilmemiş'}</p>
                </div>
                <div>
                  <label className="font-medium text-muted-foreground">İşe Başlama</label>
                  <p>{new Date(selectedEmployee.hireDate).toLocaleDateString('tr-TR')}</p>
                </div>
                <div>
                  <label className="font-medium text-muted-foreground">Maaş</label>
                  <p>
                    {selectedEmployee.baseSalary 
                      ? `₺${selectedEmployee.baseSalary.toLocaleString()}` 
                      : 'Belirtilmemiş'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Department Modal */}
      <CreateDepartmentModal
        isOpen={isCreateDepartmentModalOpen}
        onClose={() => setIsCreateDepartmentModalOpen(false)}
        onDepartmentCreated={handleDepartmentCreated}
      />

      {/* Create Position Modal */}
      <CreatePositionModal
        isOpen={isCreatePositionModalOpen}
        onClose={() => setIsCreatePositionModalOpen(false)}
        onPositionCreated={handlePositionCreated}
        selectedDepartmentId={formData.departmentId}
      />
    </div>
  );
};

export default EmployeesPage;