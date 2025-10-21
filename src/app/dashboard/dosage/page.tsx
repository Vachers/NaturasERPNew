'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Plus, Edit, Trash2, Save, X, Scale, FlaskConical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DosageItem {
  id: string;
  automationId: string;
  automationName: string;
  productId: string;
  productName: string;
  productCode: string;
  ratio: number;
  unit: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface Automation {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
}

interface Product {
  id: string;
  name: string;
  code: string;
  unit: string;
  isActive: boolean;
}

// Mock data - normally would come from API
const mockAutomations: Automation[] = [
  { id: '1', name: 'Beton Karışımı A1', code: 'AUTO001', description: 'Standart beton karışımı', isActive: true },
  { id: '2', name: 'Asfalt Karışımı B2', code: 'AUTO002', description: 'Yol asfaltı karışımı', isActive: true },
  { id: '3', name: 'Harç Karışımı C3', code: 'AUTO003', description: 'İnşaat harcı', isActive: true },
];

const mockProducts: Product[] = [
  { id: '1', name: 'Çimento Portland', code: 'PRD001', unit: 'kg', isActive: true },
  { id: '2', name: 'Kum Agrega', code: 'PRD002', unit: 'kg', isActive: true },
  { id: '3', name: 'Çakıl 20mm', code: 'PRD003', unit: 'kg', isActive: true },
  { id: '4', name: 'Su', code: 'PRD004', unit: 'lt', isActive: true },
  { id: '5', name: 'Katkı Maddesi', code: 'PRD005', unit: 'kg', isActive: true },
];

const mockDosageItems: DosageItem[] = [
  {
    id: '1',
    automationId: '1',
    automationName: 'Beton Karışımı A1',
    productId: '1',
    productName: 'Çimento Portland',
    productCode: 'PRD001',
    ratio: 350,
    unit: 'kg',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    automationId: '1',
    automationName: 'Beton Karışımı A1',
    productId: '2',
    productName: 'Kum Agrega',
    productCode: 'PRD002',
    ratio: 650,
    unit: 'kg',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '3',
    automationId: '1',
    automationName: 'Beton Karışımı A1',
    productId: '3',
    productName: 'Çakıl 20mm',
    productCode: 'PRD003',
    ratio: 1200,
    unit: 'kg',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '4',
    automationId: '1',
    automationName: 'Beton Karışımı A1',
    productId: '4',
    productName: 'Su',
    productCode: 'PRD004',
    ratio: 175,
    unit: 'lt',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
];

export default function DosagePage() {
  const { toast } = useToast();
  // Force rebuild - deployment fix
  const [dosageItems, setDosageItems] = useState<DosageItem[]>(mockDosageItems);
  const [selectedAutomation, setSelectedAutomation] = useState<string>('all');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    automationId: undefined as string | undefined,
    productId: undefined as string | undefined,
    ratio: '',
    unit: '',
  });

  const filteredItems = selectedAutomation === 'all'
    ? dosageItems
    : dosageItems.filter(item => item.automationId === selectedAutomation);

  const handleAddNew = () => {
    setIsAddingNew(true);
    setFormData({ automationId: undefined, productId: undefined, ratio: '', unit: '' });
  };

  const handleEdit = (item: DosageItem) => {
    setEditingItem(item.id);
    setFormData({
      automationId: item.automationId,
      productId: item.productId,
      ratio: item.ratio.toString(),
      unit: item.unit,
    });
  };

  const handleSave = () => {
    if (!formData.automationId || !formData.productId || !formData.ratio) {
      toast({
        title: 'Hata',
        description: 'Lütfen tüm gerekli alanları doldurun.',
        variant: 'destructive',
      });
      return;
    }

    const automation = mockAutomations.find(a => a.id === formData.automationId);
    const product = mockProducts.find(p => p.id === formData.productId);

    if (!automation || !product) {
      toast({
        title: 'Hata',
        description: 'Geçersiz otomasyon veya ürün seçimi.',
        variant: 'destructive',
      });
      return;
    }

    const newItem: DosageItem = {
      id: isAddingNew ? Date.now().toString() : editingItem!,
      automationId: formData.automationId,
      automationName: automation.name,
      productId: formData.productId,
      productName: product.name,
      productCode: product.code,
      ratio: parseFloat(formData.ratio),
      unit: formData.unit || product.unit,
      isActive: true,
      createdAt: isAddingNew ? new Date() : dosageItems.find(item => item.id === editingItem)?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (isAddingNew) {
      setDosageItems(prev => [...prev, newItem]);
      toast({
        title: 'Başarılı',
        description: 'Yeni dozaj maddesi eklendi.',
      });
    } else {
      setDosageItems(prev => prev.map(item => item.id === editingItem ? newItem : item));
      toast({
        title: 'Başarılı',
        description: 'Dozaj maddesi güncellendi.',
      });
    }

    handleCancel();
  };

  const handleCancel = () => {
    setIsAddingNew(false);
    setEditingItem(null);
    setFormData({ automationId: undefined, productId: undefined, ratio: '', unit: '' });
  };

  const handleDelete = (itemId: string) => {
    setDosageItems(prev => prev.filter(item => item.id !== itemId));
    toast({
      title: 'Başarılı',
      description: 'Dozaj maddesi silindi.',
    });
  };

  const getTotalRatio = (automationId: string) => {
    return dosageItems
      .filter(item => item.automationId === automationId)
      .reduce((sum, item) => sum + item.ratio, 0);
  };

  return (
    <div className="flex-1 space-y-8 p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dozajlama Yönetimi</h2>
          <p className="text-muted-foreground">
            Otomasyon sistemleri için ürün dozaj reçetelerini yönetin
          </p>
        </div>
        <Button onClick={handleAddNew} disabled={isAddingNew || editingItem !== null}>
          <Plus className="mr-2 h-4 w-4" />
          Yeni Dozaj
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5" />
            Filtreler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="automation-filter">Otomasyon Sistemi</Label>
              <Select value={selectedAutomation} onValueChange={setSelectedAutomation}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm otomasyonlar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Otomasyonlar</SelectItem>
                  {mockAutomations.map((automation) => (
                    <SelectItem key={automation.id} value={automation.id}>
                      {automation.name} ({automation.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Form */}
      {(isAddingNew || editingItem) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {isAddingNew ? 'Yeni Dozaj Maddesi' : 'Dozaj Maddesi Düzenle'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="automation">Otomasyon Sistemi *</Label>
                <Select value={formData.automationId} onValueChange={(value) => setFormData(prev => ({ ...prev, automationId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Otomasyon seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockAutomations.map((automation) => (
                      <SelectItem key={automation.id} value={automation.id}>
                        {automation.name} ({automation.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="product">Ürün *</Label>
                <Select value={formData.productId} onValueChange={(value) => {
                  const product = mockProducts.find(p => p.id === value);
                  setFormData(prev => ({
                    ...prev,
                    productId: value,
                    unit: product?.unit || ''
                  }));
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Ürün seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockProducts.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="ratio">Oran/Miktar *</Label>
                <Input
                  id="ratio"
                  type="number"
                  step="0.01"
                  value={formData.ratio}
                  onChange={(e) => setFormData(prev => ({ ...prev, ratio: e.target.value }))}
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="unit">Birim</Label>
                <Input
                  id="unit"
                  value={formData.unit}
                  onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                  placeholder="kg, lt, adet..."
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Kaydet
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                <X className="mr-2 h-4 w-4" />
                İptal
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dosage Items Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            Dozaj Maddeleri ({filteredItems.length})
          </CardTitle>
          <CardDescription>
            {selectedAutomation 
              ? `${mockAutomations.find(a => a.id === selectedAutomation)?.name} için dozaj reçetesi`
              : 'Tüm otomasyon sistemleri için dozaj reçeteleri'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedAutomation && selectedAutomation !== 'all' && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium text-blue-900">
                  Toplam Oran: {getTotalRatio(selectedAutomation).toLocaleString('tr-TR')}
                </span>
                <Badge variant="outline" className="bg-blue-100 text-blue-800">
                  {filteredItems.length} madde
                </Badge>
              </div>
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Otomasyon</TableHead>
                <TableHead>Ürün</TableHead>
                <TableHead>Ürün Kodu</TableHead>
                <TableHead className="text-right">Oran</TableHead>
                <TableHead>Birim</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Güncelleme</TableHead>
                <TableHead className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{item.automationName}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{item.productName}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.productCode}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {item.ratio.toLocaleString('tr-TR', { 
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2 
                    })}
                  </TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? "default" : "secondary"}>
                      {item.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {item.updatedAt.toLocaleDateString('tr-TR')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(item)}
                        disabled={isAddingNew || editingItem !== null}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        disabled={isAddingNew || editingItem !== null}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {selectedAutomation && selectedAutomation !== 'all'
                      ? 'Bu otomasyon için henüz dozaj maddesi bulunmuyor.'
                      : 'Henüz dozaj maddesi bulunmuyor. Yeni dozaj eklemek için "Yeni Dozaj" butonunu kullanın.'
                    }
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
