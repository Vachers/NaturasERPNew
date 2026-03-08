'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  code: string;
  name: string;
  unit: string;
  category?: string;
}

interface MaterialInput {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
}

export default function NewProductionPage() {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  
  const [outputProductName, setOutputProductName] = useState('');
  const [plannedOutputQuantity, setPlannedOutputQuantity] = useState('');
  const [plannedDate, setPlannedDate] = useState(new Date().toISOString().split('T')[0]);
  const [operatorName, setOperatorName] = useState('');
  const [notes, setNotes] = useState('');
  const [materials, setMaterials] = useState<MaterialInput[]>([]);
  
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch('/api/products?pageSize=1000');
      const json = await res.json();
      if (json.success) {
        setProducts(json.data || []);
      }
    } catch (error) {
      toast({ 
        title: 'Hata', 
        description: 'Ürünler yüklenemedi', 
        variant: 'destructive' 
      });
    } finally {
      setLoadingProducts(false);
    }
  };

  const addMaterial = () => {
    setMaterials([...materials, {
      materialId: '',
      materialName: '',
      quantity: 0,
      unit: 'kg'
    }]);
  };

  const removeMaterial = (index: number) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  const updateMaterial = (index: number, field: keyof MaterialInput, value: any) => {
    const updated = [...materials];
    updated[index] = { ...updated[index], [field]: value };
    
    // If materialId changed, update materialName
    if (field === 'materialId') {
      const product = products.find(p => p.id === value);
      if (product) {
        updated[index].materialName = product.name;
        updated[index].unit = product.unit;
      }
    }
    
    setMaterials(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!outputProductName.trim()) {
      toast({ 
        title: 'Hata', 
        description: 'Çıktı ürün adı gereklidir', 
        variant: 'destructive' 
      });
      return;
    }
    
    if (!plannedOutputQuantity || parseFloat(plannedOutputQuantity) <= 0) {
      toast({ 
        title: 'Hata', 
        description: 'Geçerli bir planlanan miktar giriniz', 
        variant: 'destructive' 
      });
      return;
    }
    
    if (materials.length === 0) {
      toast({ 
        title: 'Hata', 
        description: 'En az bir girdi malzeme ekleyiniz', 
        variant: 'destructive' 
      });
      return;
    }
    
    for (const material of materials) {
      if (!material.materialId) {
        toast({ 
          title: 'Hata', 
          description: 'Tüm malzemeler için ürün seçiniz', 
          variant: 'destructive' 
        });
        return;
      }
      if (material.quantity <= 0) {
        toast({ 
          title: 'Hata', 
          description: 'Tüm malzemeler için geçerli miktar giriniz', 
          variant: 'destructive' 
        });
        return;
      }
    }
    
    try {
      setLoading(true);
      
      const res = await fetch('/api/production', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outputProductName: outputProductName.trim(),
          plannedOutputQuantity: parseFloat(plannedOutputQuantity),
          materials: materials.map(m => ({
            materialId: m.materialId,
            quantity: m.quantity,
            unit: m.unit
          })),
          plannedDate,
          operatorName: operatorName.trim() || undefined,
          notes: notes.trim() || undefined
        })
      });
      
      const json = await res.json();
      
      if (json.success) {
        toast({ 
          title: 'Başarılı', 
          description: 'Üretim kaydı oluşturuldu' 
        });
        router.push('/dashboard/production');
      } else {
        toast({ 
          title: 'Hata', 
          description: json.error || 'Üretim kaydı oluşturulamadı', 
          variant: 'destructive' 
        });
      }
    } catch (error) {
      toast({ 
        title: 'Hata', 
        description: 'Bir hata oluştu', 
        variant: 'destructive' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/production">
            <ArrowLeft className="h-4 w-4 mr-1" /> Geri
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Yeni Üretim</h1>
          <p className="text-sm text-muted-foreground">Yeni üretim emri oluşturun</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Çıktı Ürün Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="outputProductName">Çıktı Ürün Adı *</Label>
                <Input
                  id="outputProductName"
                  value={outputProductName}
                  onChange={(e) => setOutputProductName(e.target.value)}
                  placeholder="Örn: Balık Unu Karışım - Batch#001"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="plannedOutputQuantity">Planlanan Miktar (kg) *</Label>
                <Input
                  id="plannedOutputQuantity"
                  type="number"
                  step="0.01"
                  value={plannedOutputQuantity}
                  onChange={(e) => setPlannedOutputQuantity(e.target.value)}
                  placeholder="500"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="plannedDate">Planlanan Tarih *</Label>
                <Input
                  id="plannedDate"
                  type="date"
                  value={plannedDate}
                  onChange={(e) => setPlannedDate(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="operatorName">Operatör Adı</Label>
                <Input
                  id="operatorName"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  placeholder="Operatör adı"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notes">Notlar</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Üretim hakkında notlar..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Girdi Malzemeler</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addMaterial}
              disabled={loadingProducts}
            >
              <Plus className="h-4 w-4 mr-1" /> Malzeme Ekle
            </Button>
          </CardHeader>
          <CardContent>
            {materials.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Henüz malzeme eklenmedi. "Malzeme Ekle" butonuna tıklayarak başlayın.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Malzeme *</TableHead>
                      <TableHead className="text-right">Miktar *</TableHead>
                      <TableHead>Birim</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materials.map((material, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Select
                            value={material.materialId}
                            onValueChange={(value) => updateMaterial(index, 'materialId', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Malzeme seçin" />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map(product => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.code} - {product.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            value={material.quantity || ''}
                            onChange={(e) => updateMaterial(index, 'quantity', parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={material.unit}
                            onChange={(e) => updateMaterial(index, 'unit', e.target.value)}
                            placeholder="kg"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeMaterial(index)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link href="/dashboard/production">İptal</Link>
          </Button>
          <Button type="submit" disabled={loading}>
            <Save className="h-4 w-4 mr-1" />
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
