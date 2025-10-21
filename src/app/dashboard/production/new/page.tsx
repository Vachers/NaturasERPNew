'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Calculator, 
  Factory, 
  Package, 
  Clock, 
  Users, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Settings
} from 'lucide-react';

interface RawMaterial {
  id: string;
  name: string;
  currentStock: number;
  unit: string;
  unitCost: number;
  category: string;
}

interface SelectedMaterial {
  materialId: string;
  name: string;
  requiredQuantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
}

interface ProductionStep {
  id: string;
  stepNumber: number;
  description: string;
  duration: number; // dakika
  temperature?: number;
  instructions: string;
}

export default function NewProductionPage() {
  // Form state
  const [formData, setFormData] = useState({
    productionCode: '',
    productName: '',
    targetQuantity: '',
    unit: 'kg',
    priority: 'NORMAL',
    startDate: '',
    endDate: '',
    description: '',
    recipeId: '',
    qualityStandard: 'STANDARD'
  });

  const [selectedMaterials, setSelectedMaterials] = useState<SelectedMaterial[]>([]);
  const [productionSteps, setProductionSteps] = useState<ProductionStep[]>([
    {
      id: '1',
      stepNumber: 1,
      description: 'Hammadde hazırlığı',
      duration: 30,
      temperature: 25,
      instructions: 'Tüm hammaddeleri oda sıcaklığına getirin ve ölçümlerini yapın.'
    }
  ]);

  // Mock data - gerçek uygulamada API'dan gelecek
  const availableMaterials: RawMaterial[] = [
    { id: '1', name: 'Çimento Portland CEM I 42.5', currentStock: 15000, unit: 'kg', unitCost: 0.85, category: 'Bağlayıcı' },
    { id: '2', name: 'Kum Agrega 0-4mm', currentStock: 25000, unit: 'kg', unitCost: 0.12, category: 'Agrega' },
    { id: '3', name: 'Çakıl Agrega 4-16mm', currentStock: 18000, unit: 'kg', unitCost: 0.15, category: 'Agrega' },
    { id: '4', name: 'Su (İçme Suyu)', currentStock: 5000, unit: 'lt', unitCost: 0.003, category: 'Katkı' },
    { id: '5', name: 'Süper Akışkanlaştırıcı', currentStock: 500, unit: 'lt', unitCost: 12.50, category: 'Kimyasal Katkı' },
    { id: '6', name: 'Hava Sürükleyici Katkı', currentStock: 200, unit: 'lt', unitCost: 8.75, category: 'Kimyasal Katkı' },
    { id: '7', name: 'Silika Dumanı', currentStock: 800, unit: 'kg', unitCost: 2.25, category: 'Mineral Katkı' }
  ];

  const savedRecipes = [
    { id: '1', name: 'C25/30 Standart Beton', description: 'Genel yapı elemanları için standart beton karışımı' },
    { id: '2', name: 'C30/37 Yüksek Dayanımlı', description: 'Yapısal elemanlar için yüksek dayanımlı beton' },
    { id: '3', name: 'C35/45 Prefabrik', description: 'Prefabrik elemanlar için özel karışım' }
  ];

  // Material selection functions
  const addMaterial = (materialId: string) => {
    const material = availableMaterials.find(m => m.id === materialId);
    if (material && !selectedMaterials.find(sm => sm.materialId === materialId)) {
      const newMaterial: SelectedMaterial = {
        materialId: material.id,
        name: material.name,
        requiredQuantity: 0,
        unit: material.unit,
        unitCost: material.unitCost,
        totalCost: 0
      };
      setSelectedMaterials([...selectedMaterials, newMaterial]);
    }
  };

  const updateMaterialQuantity = (materialId: string, quantity: number) => {
    setSelectedMaterials(materials =>
      materials.map(material =>
        material.materialId === materialId
          ? { ...material, requiredQuantity: quantity, totalCost: quantity * material.unitCost }
          : material
      )
    );
  };

  const removeMaterial = (materialId: string) => {
    setSelectedMaterials(materials =>
      materials.filter(material => material.materialId !== materialId)
    );
  };

  // Production steps functions
  const addProductionStep = () => {
    const newStep: ProductionStep = {
      id: Date.now().toString(),
      stepNumber: productionSteps.length + 1,
      description: '',
      duration: 0,
      instructions: ''
    };
    setProductionSteps([...productionSteps, newStep]);
  };

  const updateProductionStep = (stepId: string, field: keyof ProductionStep, value: any) => {
    setProductionSteps(steps =>
      steps.map(step =>
        step.id === stepId
          ? { ...step, [field]: value }
          : step
      )
    );
  };

  const removeProductionStep = (stepId: string) => {
    setProductionSteps(steps => {
      const filtered = steps.filter(step => step.id !== stepId);
      return filtered.map((step, index) => ({
        ...step,
        stepNumber: index + 1
      }));
    });
  };

  // Calculations
  const totalMaterialCost = selectedMaterials.reduce((sum, material) => sum + material.totalCost, 0);
  const estimatedDuration = productionSteps.reduce((sum, step) => sum + step.duration, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form Data:', {
      formData,
      selectedMaterials,
      productionSteps,
      totalMaterialCost,
      estimatedDuration
    });
    // Burada API'a gönderilecek
  };

  return (
    <div className="flex-1 space-y-8 p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/production">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Geri
            </Button>
          </Link>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Yeni Üretim Planı</h2>
            <p className="text-muted-foreground">
              Hammadde karışımları ile yeni üretim süreci oluşturun
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Package className="h-4 w-4 mr-2" />
            Taslak Kaydet
          </Button>
          <Button onClick={handleSubmit}>
            <Factory className="h-4 w-4 mr-2" />
            Üretimi Başlat
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
            <TabsTrigger value="materials">Hammaddeler</TabsTrigger>
            <TabsTrigger value="process">Üretim Süreci</TabsTrigger>
            <TabsTrigger value="quality">Kalite Kontrol</TabsTrigger>
            <TabsTrigger value="summary">Özet</TabsTrigger>
          </TabsList>

          {/* Temel Bilgiler */}
          <TabsContent value="basic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Üretim Temel Bilgileri
                </CardTitle>
                <CardDescription>
                  Üretim planının temel bilgilerini girin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="productionCode">Üretim Kodu *</Label>
                    <Input
                      id="productionCode"
                      placeholder="ÜR-2024-001"
                      value={formData.productionCode}
                      onChange={(e) => setFormData({...formData, productionCode: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="productName">Ürün Adı *</Label>
                    <Input
                      id="productName"
                      placeholder="Premium Karışım A"
                      value={formData.productName}
                      onChange={(e) => setFormData({...formData, productName: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="targetQuantity">Hedef Miktar *</Label>
                    <Input
                      id="targetQuantity"
                      type="number"
                      placeholder="2500"
                      value={formData.targetQuantity}
                      onChange={(e) => setFormData({...formData, targetQuantity: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">Birim</Label>
                    <Select value={formData.unit} onValueChange={(value) => setFormData({...formData, unit: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">Kilogram (kg)</SelectItem>
                        <SelectItem value="ton">Ton</SelectItem>
                        <SelectItem value="lt">Litre (lt)</SelectItem>
                        <SelectItem value="m3">Metreküp (m³)</SelectItem>
                        <SelectItem value="adet">Adet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority">Öncelik</Label>
                    <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Düşük</SelectItem>
                        <SelectItem value="NORMAL">Normal</SelectItem>
                        <SelectItem value="HIGH">Yüksek</SelectItem>
                        <SelectItem value="URGENT">Acil</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Başlangıç Tarihi *</Label>
                    <Input
                      id="startDate"
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Hedef Bitiş Tarihi</Label>
                    <Input
                      id="endDate"
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recipeId">Mevcut Reçete Kullan (Opsiyonel)</Label>
                  <Select value={formData.recipeId} onValueChange={(value) => setFormData({...formData, recipeId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Reçete seçin veya manuel oluşturun" />
                    </SelectTrigger>
                    <SelectContent>
                      {savedRecipes.map((recipe) => (
                        <SelectItem key={recipe.id} value={recipe.id}>
                          {recipe.name} - {recipe.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Açıklama</Label>
                  <Textarea
                    id="description"
                    placeholder="Üretim planı hakkında ek bilgiler..."
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hammaddeler */}
          <TabsContent value="materials" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Mevcut Hammaddeler */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Mevcut Hammaddeler
                  </CardTitle>
                  <CardDescription>
                    Stokta bulunan hammaddeleri seçin
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {availableMaterials.map((material) => (
                      <div key={material.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium text-sm">{material.name}</h4>
                          <div className="flex items-center gap-4 text-xs text-gray-600">
                            <span>Stok: {material.currentStock.toLocaleString()} {material.unit}</span>
                            <span>Birim Fiyat: {material.unitCost.toFixed(2)} ₺/{material.unit}</span>
                            <Badge variant="secondary" className="text-xs">{material.category}</Badge>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addMaterial(material.id)}
                          disabled={selectedMaterials.some(sm => sm.materialId === material.id)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Seçilen Hammaddeler */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Seçilen Hammaddeler
                  </CardTitle>
                  <CardDescription>
                    Miktarları ayarlayın ve maliyeti hesaplayın
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedMaterials.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Henüz hammadde seçilmedi</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedMaterials.map((material) => (
                        <div key={material.materialId} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-sm">{material.name}</h4>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeMaterial(material.materialId)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <Label className="text-xs">Miktar</Label>
                              <Input
                                type="number"
                                placeholder="0"
                                value={material.requiredQuantity || ''}
                                onChange={(e) => updateMaterialQuantity(material.materialId, parseFloat(e.target.value) || 0)}
                                className="h-8"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Birim</Label>
                              <Input value={material.unit} disabled className="h-8" />
                            </div>
                            <div>
                              <Label className="text-xs">Toplam Maliyet</Label>
                              <Input value={`${material.totalCost.toFixed(2)} ₺`} disabled className="h-8" />
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      <Separator />
                      
                      <div className="flex justify-between items-center font-semibold text-lg">
                        <span>Toplam Hammadde Maliyeti:</span>
                        <span className="text-green-600">{totalMaterialCost.toFixed(2)} ₺</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Üretim Süreci */}
          <TabsContent value="process" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Üretim Süreç Adımları
                    </CardTitle>
                    <CardDescription>
                      Üretim sürecinin detaylı adımlarını tanımlayın
                    </CardDescription>
                  </div>
                  <Button onClick={addProductionStep} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Adım Ekle
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {productionSteps.map((step, index) => (
                    <div key={step.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium flex items-center gap-2">
                          <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full flex items-center justify-center text-sm">
                            {step.stepNumber}
                          </span>
                          Adım {step.stepNumber}
                        </h4>
                        {productionSteps.length > 1 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeProductionStep(step.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <Label className="text-xs">Açıklama</Label>
                          <Input
                            placeholder="Adım açıklaması"
                            value={step.description}
                            onChange={(e) => updateProductionStep(step.id, 'description', e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Süre (dakika)</Label>
                          <Input
                            type="number"
                            placeholder="30"
                            value={step.duration || ''}
                            onChange={(e) => updateProductionStep(step.id, 'duration', parseInt(e.target.value) || 0)}
                            className="h-8"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Sıcaklık (°C)</Label>
                          <Input
                            type="number"
                            placeholder="25"
                            value={step.temperature || ''}
                            onChange={(e) => updateProductionStep(step.id, 'temperature', parseFloat(e.target.value) || undefined)}
                            className="h-8"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-xs">Detaylı Talimatlar</Label>
                        <Textarea
                          placeholder="Bu adım için detaylı talimatları yazın..."
                          rows={2}
                          value={step.instructions}
                          onChange={(e) => updateProductionStep(step.id, 'instructions', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                  
                  {productionSteps.length > 0 && (
                    <>
                      <Separator />
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Toplam Tahmini Süre:</span>
                        <Badge variant="secondary">
                          {Math.floor(estimatedDuration / 60)}s {estimatedDuration % 60}dk
                        </Badge>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Kalite Kontrol */}
          <TabsContent value="quality" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Kalite Kontrol Parametreleri
                </CardTitle>
                <CardDescription>
                  Üretim kalitesi için hedef değerleri belirleyin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="qualityStandard">Kalite Standardı</Label>
                  <Select value={formData.qualityStandard} onValueChange={(value) => setFormData({...formData, qualityStandard: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BASIC">Temel Kalite</SelectItem>
                      <SelectItem value="STANDARD">Standart Kalite</SelectItem>
                      <SelectItem value="PREMIUM">Premium Kalite</SelectItem>
                      <SelectItem value="CUSTOM">Özel Standart</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Fiziksel Özellikler</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Yoğunluk (kg/m³)</Label>
                          <Input className="h-8" placeholder="2400" />
                        </div>
                        <div>
                          <Label className="text-xs">Tolerans (±%)</Label>
                          <Input className="h-8" placeholder="5" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Basınç Dayanımı (MPa)</Label>
                          <Input className="h-8" placeholder="25" />
                        </div>
                        <div>
                          <Label className="text-xs">Tolerans (±%)</Label>
                          <Input className="h-8" placeholder="10" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Kimyasal Özellikler</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">pH Değeri</Label>
                          <Input className="h-8" placeholder="7.0" />
                        </div>
                        <div>
                          <Label className="text-xs">Tolerans (±)</Label>
                          <Input className="h-8" placeholder="0.5" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Nem Oranı (%)</Label>
                          <Input className="h-8" placeholder="8" />
                        </div>
                        <div>
                          <Label className="text-xs">Tolerans (±%)</Label>
                          <Input className="h-8" placeholder="2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Özet */}
          <TabsContent value="summary" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Üretim Özeti
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-gray-600">Ürün Adı</Label>
                      <p className="font-medium">{formData.productName || 'Belirtilmedi'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Hedef Miktar</Label>
                      <p className="font-medium">{formData.targetQuantity || '0'} {formData.unit}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Başlangıç</Label>
                      <p className="font-medium">
                        {formData.startDate ? new Date(formData.startDate).toLocaleDateString('tr-TR') : 'Belirtilmedi'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Tahmini Süre</Label>
                      <p className="font-medium">
                        {Math.floor(estimatedDuration / 60)}s {estimatedDuration % 60}dk
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Maliyet Analizi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Hammadde Maliyeti</span>
                      <span className="font-medium">{totalMaterialCost.toFixed(2)} ₺</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">İşçilik (Tahmini)</span>
                      <span className="font-medium">{(estimatedDuration * 0.5).toFixed(2)} ₺</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Enerji/Katkılar</span>
                      <span className="font-medium">{(totalMaterialCost * 0.05).toFixed(2)} ₺</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Toplam Maliyet</span>
                      <span className="text-green-600">
                        {(totalMaterialCost + (estimatedDuration * 0.5) + (totalMaterialCost * 0.05)).toFixed(2)} ₺
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Kontrol Listesi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className={`flex items-center gap-2 ${formData.productName ? 'text-green-600' : 'text-red-500'}`}>
                        {formData.productName ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                        <span className="text-sm">Ürün adı tanımlandı</span>
                      </div>
                      <div className={`flex items-center gap-2 ${formData.targetQuantity ? 'text-green-600' : 'text-red-500'}`}>
                        {formData.targetQuantity ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                        <span className="text-sm">Hedef miktar belirlendi</span>
                      </div>
                      <div className={`flex items-center gap-2 ${selectedMaterials.length > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {selectedMaterials.length > 0 ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                        <span className="text-sm">Hammaddeler seçildi</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className={`flex items-center gap-2 ${formData.startDate ? 'text-green-600' : 'text-red-500'}`}>
                        {formData.startDate ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                        <span className="text-sm">Başlangıç tarihi seçildi</span>
                      </div>
                      <div className={`flex items-center gap-2 ${productionSteps.length > 0 && productionSteps.every(s => s.description) ? 'text-green-600' : 'text-orange-500'}`}>
                        {productionSteps.length > 0 && productionSteps.every(s => s.description) ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                        <span className="text-sm">Üretim adımları tanımlandı</span>
                      </div>
                      <div className={`flex items-center gap-2 ${totalMaterialCost > 0 ? 'text-green-600' : 'text-orange-500'}`}>
                        {totalMaterialCost > 0 ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                        <span className="text-sm">Maliyet hesaplandı</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  );
}