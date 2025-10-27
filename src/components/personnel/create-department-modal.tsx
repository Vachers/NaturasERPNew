"use client";

import React, { useState } from 'react';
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
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface CreateDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDepartmentCreated: (department: any) => void;
}

interface DepartmentForm {
  code: string;
  name: string;
  description: string;
  costCenter: string;
  location: string;
}

const CreateDepartmentModal: React.FC<CreateDepartmentModalProps> = ({
  isOpen,
  onClose,
  onDepartmentCreated
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<DepartmentForm>({
    code: '',
    name: '',
    description: '',
    costCenter: '',
    location: ''
  });

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      costCenter: '',
      location: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.code) {
      toast.error('Departman adı ve kodu zorunludur');
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/personnel/departments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Departman başarıyla oluşturuldu');
        onDepartmentCreated(result.data);
        resetForm();
        onClose();
      } else {
        toast.error(result.error || 'Departman oluşturulurken hata oluştu');
      }
    } catch (error) {
      toast.error('Departman oluşturulurken hata oluştu');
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Plus className="mr-2 h-5 w-5" />
            Yeni Departman Oluştur
          </DialogTitle>
          <DialogDescription>
            Yeni bir departman oluşturun ve otomatik olarak seçin
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Departman Kodu *
              </label>
              <Input
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                placeholder="DEPT001"
                maxLength={10}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Max 10 karakter, otomatik büyük harf</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Departman Adı *
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="İnsan Kaynakları"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Açıklama
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Departman görevleri ve sorumlulukları..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Maliyet Merkezi
              </label>
              <Input
                value={formData.costCenter}
                onChange={(e) => setFormData({...formData, costCenter: e.target.value})}
                placeholder="CC-HR-001"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Lokasyon
              </label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="İstanbul Merkez"
              />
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
              {loading ? 'Oluşturuluyor...' : 'Departman Oluştur'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateDepartmentModal;