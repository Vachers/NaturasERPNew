"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface Department {
  id: string;
  name: string;
  code: string;
}

interface CreatePositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPositionCreated: (position: any) => void;
  selectedDepartmentId?: string; // Auto-select department if provided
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
  requiredExperience: string;
  requiredEducation: string;
}

const CreatePositionModal: React.FC<CreatePositionModalProps> = ({
  isOpen,
  onClose,
  onPositionCreated,
  selectedDepartmentId
}) => {
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formData, setFormData] = useState<PositionForm>({
    code: '',
    title: '',
    description: '',
    departmentId: selectedDepartmentId || '',
    jobGrade: '',
    jobFamily: '',
    minSalary: '',
    maxSalary: '',
    requiredExperience: '',
    requiredEducation: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchDepartments();
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedDepartmentId) {
      setFormData(prev => ({ ...prev, departmentId: selectedDepartmentId }));
    }
  }, [selectedDepartmentId]);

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

  const resetForm = () => {
    setFormData({
      code: '',
      title: '',
      description: '',
      departmentId: selectedDepartmentId || '',
      jobGrade: '',
      jobFamily: '',
      minSalary: '',
      maxSalary: '',
      requiredExperience: '',
      requiredEducation: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.code || !formData.departmentId) {
      toast.error('Pozisyon başlığı, kodu ve departman zorunludur');
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/personnel/positions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Pozisyon başarıyla oluşturuldu');
        onPositionCreated(result.data);
        resetForm();
        onClose();
      } else {
        toast.error(result.error || 'Pozisyon oluşturulurken hata oluştu');
      }
    } catch (error) {
      toast.error('Pozisyon oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Plus className="mr-2 h-5 w-5" />
            Yeni Pozisyon Oluştur
          </DialogTitle>
          <DialogDescription>
            Yeni bir pozisyon oluşturun ve otomatik olarak seçin
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Pozisyon Kodu *
              </label>
              <Input
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                placeholder="POS001"
                maxLength={10}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Max 10 karakter, otomatik büyük harf</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Pozisyon Başlığı *
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Senior Yazılım Geliştirici"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Departman *
            </label>
            <Select 
              value={formData.departmentId} 
              onValueChange={(value) => setFormData({...formData, departmentId: value})}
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
            <label className="text-sm font-medium text-gray-700">
              Görev Tanımı
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Pozisyon görevleri ve sorumlulukları..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                İş Ailesi
              </label>
              <Input
                value={formData.jobFamily}
                onChange={(e) => setFormData({...formData, jobFamily: e.target.value})}
                placeholder="Teknoloji, Pazarlama, Finans"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                İş Seviyesi
              </label>
              <Select 
                value={formData.jobGrade} 
                onValueChange={(value) => setFormData({...formData, jobGrade: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seviye seçin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">Junior (1-3 yıl)</SelectItem>
                  <SelectItem value="mid">Mid-Level (3-6 yıl)</SelectItem>
                  <SelectItem value="senior">Senior (6-10 yıl)</SelectItem>
                  <SelectItem value="lead">Lead (8+ yıl)</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="director">Director</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Minimum Maaş (₺)
              </label>
              <Input
                type="number"
                value={formData.minSalary}
                onChange={(e) => setFormData({...formData, minSalary: e.target.value})}
                placeholder="15000"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Maksimum Maaş (₺)
              </label>
              <Input
                type="number"
                value={formData.maxSalary}
                onChange={(e) => setFormData({...formData, maxSalary: e.target.value})}
                placeholder="25000"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Gerekli Deneyim (Yıl)
              </label>
              <Input
                type="number"
                value={formData.requiredExperience}
                onChange={(e) => setFormData({...formData, requiredExperience: e.target.value})}
                placeholder="3"
                min="0"
                max="30"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Gerekli Eğitim
              </label>
              <Select 
                value={formData.requiredEducation} 
                onValueChange={(value) => setFormData({...formData, requiredEducation: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Eğitim seviyesi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lise">Lise</SelectItem>
                  <SelectItem value="onlisans">Ön Lisans</SelectItem>
                  <SelectItem value="lisans">Lisans</SelectItem>
                  <SelectItem value="yukseklisans">Yüksek Lisans</SelectItem>
                  <SelectItem value="doktora">Doktora</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={loading}
            >
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Oluşturuluyor...' : 'Pozisyon Oluştur'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePositionModal;