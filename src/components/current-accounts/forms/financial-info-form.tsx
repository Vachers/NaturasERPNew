'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CurrentAccountCategory, RiskLevel } from '@/types/current-accounts';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus } from 'lucide-react';

interface FinancialInfoFormData {
  // Financial Limits
  creditLimit?: number;
  riskLimit?: number;
  paymentTermDays?: number;
  discountRate?: number;
  earlyPaymentDiscount?: number;
  latePaymentInterest?: number;
  
  // Category and Risk
  category: CurrentAccountCategory;
  riskLevel: RiskLevel;
  riskScore?: number;
  
  // Initial Balance
  currentBalance: number;
  
  // Sales Representative
  salesRepresentativeId?: string;
  
  // Group Information
  groupCode?: string;
  parentAccountId?: string;
}

interface FinancialInfoFormProps {
  data: FinancialInfoFormData;
  onDataChange: (data: Partial<FinancialInfoFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  onCancel: () => void;
}

const categoryOptions = [
  { value: CurrentAccountCategory.CUSTOMER, label: 'Müşteri', description: 'Müşteri hesabı' },
  { value: CurrentAccountCategory.SUPPLIER, label: 'Tedarikçi', description: 'Tedarikçi hesabı' },
  { value: CurrentAccountCategory.BOTH, label: 'Müşteri/Tedarikçi', description: 'Hem müşteri hem tedarikçi' },
  { value: CurrentAccountCategory.A_CLASS, label: 'A Sınıfı', description: 'En yüksek öncelikli müşteriler' },
  { value: CurrentAccountCategory.B_CLASS, label: 'B Sınıfı', description: 'Orta seviye müşteriler' },
  { value: CurrentAccountCategory.C_CLASS, label: 'C Sınıfı', description: 'Standart müşteriler' },
  { value: CurrentAccountCategory.VIP, label: 'VIP', description: 'Özel hizmet gereken müşteriler' },
  { value: CurrentAccountCategory.REGULAR, label: 'Normal', description: 'Standart hizmet seviyesi' },
  { value: CurrentAccountCategory.RISKY, label: 'Riskli', description: 'Özel takip gereken hesaplar' },
  { value: CurrentAccountCategory.BLACKLIST, label: 'Kara Liste', description: 'İşlem yapılmayacak hesaplar' },
];

// Mock sales representatives - Bu gerçek uygulamada API'den gelecek
const salesRepresentatives = [
  { id: '1', name: 'Ahmet Yılmaz', department: 'Satış' },
  { id: '2', name: 'Ayşe Demir', department: 'Satış' },
  { id: '3', name: 'Mehmet Kaya', department: 'Satış' },
  { id: '4', name: 'Fatma Şahin', department: 'Satış' },
  { id: '5', name: 'Ali Çelik', department: 'Satış' },
];

const riskLevelOptions = [
  { value: RiskLevel.LOW, label: 'Düşük', color: 'bg-green-100 text-green-800' },
  { value: RiskLevel.MEDIUM, label: 'Orta', color: 'bg-yellow-100 text-yellow-800' },
  { value: RiskLevel.HIGH, label: 'Yüksek', color: 'bg-orange-100 text-orange-800' },
  { value: RiskLevel.CRITICAL, label: 'Kritik', color: 'bg-red-100 text-red-800' },
];

const mockSalesReps = [
  { id: '1', name: 'Ahmet Yılmaz' },
  { id: '2', name: 'Fatma Demir' },
  { id: '3', name: 'Mehmet Kaya' },
  { id: '4', name: 'Ayşe Çelik' },
  { id: '5', name: 'Mustafa Özkan' },
];

export function FinancialInfoForm({ data, onDataChange, onNext, onPrevious, onCancel }: FinancialInfoFormProps) {
  const [calculatedRiskScore, setCalculatedRiskScore] = useState<number>(0);
  const [isAddRepModalOpen, setIsAddRepModalOpen] = useState(false);
  const [newRepName, setNewRepName] = useState('');
  const [newRepDepartment, setNewRepDepartment] = useState('');
  const [newRepPhone, setNewRepPhone] = useState('');
  const [newRepEmail, setNewRepEmail] = useState('');
  const [localSalesReps, setLocalSalesReps] = useState(salesRepresentatives);

  const handleAddSalesRep = () => {
    if (!newRepName.trim()) {
      alert('Lütfen temsilci adını girin');
      return;
    }
    
    const newRep = {
      id: `${Date.now()}`,
      name: newRepName,
      department: newRepDepartment || 'Satış',
      phone: newRepPhone,
      email: newRepEmail
    };
    
    setLocalSalesReps([...localSalesReps, newRep]);
    onDataChange({ salesRepresentativeId: newRep.id });
    
    // Reset form
    setNewRepName('');
    setNewRepDepartment('');
    setNewRepPhone('');
    setNewRepEmail('');
    setIsAddRepModalOpen(false);
  };

  // Calculate risk score based on various factors
  useEffect(() => {
    let score = 0;
    
    // Credit limit factor (higher limit = lower risk for established customers)
    if (data.creditLimit) {
      if (data.creditLimit >= 100000) score += 10;
      else if (data.creditLimit >= 50000) score += 15;
      else if (data.creditLimit >= 10000) score += 20;
      else score += 30;
    } else {
      score += 25; // No credit limit set
    }

    // Payment terms factor (longer terms = higher risk)
    if (data.paymentTermDays) {
      if (data.paymentTermDays <= 15) score += 5;
      else if (data.paymentTermDays <= 30) score += 10;
      else if (data.paymentTermDays <= 60) score += 20;
      else score += 30;
    } else {
      score += 15; // No payment terms set
    }

    // Category factor
    switch (data.category) {
      case CurrentAccountCategory.A_CLASS:
        score += 5;
        break;
      case CurrentAccountCategory.B_CLASS:
        score += 10;
        break;
      case CurrentAccountCategory.C_CLASS:
        score += 15;
        break;
      case CurrentAccountCategory.VIP:
        score += 5;
        break;
      case CurrentAccountCategory.REGULAR:
        score += 10;
        break;
      case CurrentAccountCategory.RISKY:
        score += 35;
        break;
      case CurrentAccountCategory.BLACKLIST:
        score += 50;
        break;
      default:
        score += 20;
    }

    // Balance factor (negative balance = higher risk)
    if (data.currentBalance < 0) {
      score += Math.min(30, Math.abs(data.currentBalance) / 1000);
    } else if (data.currentBalance > 10000) {
      score -= 5; // Good balance reduces risk
    }

    const newScore = Math.min(100, Math.max(0, score));
    setCalculatedRiskScore(newScore);
    
    // Only update if score actually changed
    if (data.riskScore !== newScore) {
      onDataChange({ riskScore: newScore });
    }
  }, [data.creditLimit, data.paymentTermDays, data.category, data.currentBalance, data.riskScore]);

  // Auto-assign risk level based on score
  useEffect(() => {
    let autoRiskLevel: RiskLevel;
    if (calculatedRiskScore <= 25) autoRiskLevel = RiskLevel.LOW;
    else if (calculatedRiskScore <= 50) autoRiskLevel = RiskLevel.MEDIUM;
    else if (calculatedRiskScore <= 75) autoRiskLevel = RiskLevel.HIGH;
    else autoRiskLevel = RiskLevel.CRITICAL;

    if (data.riskLevel !== autoRiskLevel) {
      onDataChange({ riskLevel: autoRiskLevel });
    }
  }, [calculatedRiskScore, data.riskLevel]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(value);
  };

  const getRiskLevelColor = (level: RiskLevel) => {
    return riskLevelOptions.find(option => option.value === level)?.color || 'bg-gray-100 text-gray-800';
  };

  const isValid = data.category && data.riskLevel;

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Mali Bilgiler</CardTitle>
          <CardDescription>
            Cari hesap için finansal limitler, risk seviyesi ve kategori bilgilerini belirleyin.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          {/* Credit and Risk Limits */}
          <div>
            <h3 className="text-lg font-medium mb-4">Kredi ve Risk Limitleri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="creditLimit">Kredi Limiti (₺)</Label>
                <Input
                  id="creditLimit"
                  type="number"
                  value={data.creditLimit || ''}
                  onChange={(e) => onDataChange({ creditLimit: Number(e.target.value) || undefined })}
                  placeholder="0.00"
                />
                {data.creditLimit && (
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(data.creditLimit)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="riskLimit">Risk Limiti (₺)</Label>
                <Input
                  id="riskLimit"
                  type="number"
                  value={data.riskLimit || ''}
                  onChange={(e) => onDataChange({ riskLimit: Number(e.target.value) || undefined })}
                  placeholder="0.00"
                />
                {data.riskLimit && (
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(data.riskLimit)}
                  </p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Payment Terms */}
          <div>
            <h3 className="text-lg font-medium mb-4">Ödeme Koşulları</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paymentTermDays">Ödeme Vadesi (Gün)</Label>
                <Input
                  id="paymentTermDays"
                  type="number"
                  value={data.paymentTermDays || ''}
                  onChange={(e) => onDataChange({ paymentTermDays: Number(e.target.value) || undefined })}
                  placeholder="30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountRate">İndirim Oranı (%)</Label>
                <Input
                  id="discountRate"
                  type="number"
                  step="0.01"
                  max="100"
                  value={data.discountRate || ''}
                  onChange={(e) => onDataChange({ discountRate: Number(e.target.value) || undefined })}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="earlyPaymentDiscount">Erken Ödeme İndirimi (%)</Label>
                <Input
                  id="earlyPaymentDiscount"
                  type="number"
                  step="0.01"
                  max="100"
                  value={data.earlyPaymentDiscount || ''}
                  onChange={(e) => onDataChange({ earlyPaymentDiscount: Number(e.target.value) || undefined })}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="latePaymentInterest">Gecikme Faizi (%)</Label>
                <Input
                  id="latePaymentInterest"
                  type="number"
                  step="0.01"
                  max="100"
                  value={data.latePaymentInterest || ''}
                  onChange={(e) => onDataChange({ latePaymentInterest: Number(e.target.value) || undefined })}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Category and Risk Assessment */}
          <div>
            <h3 className="text-lg font-medium mb-4">Kategori ve Risk Değerlendirmesi</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="category">
                    Hesap Kategorisi <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={data.category}
                    onValueChange={(value) => onDataChange({ category: value as CurrentAccountCategory })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Kategori seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div>
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-muted-foreground">{option.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentBalance">Başlangıç Bakiyesi (₺)</Label>
                  <Input
                    id="currentBalance"
                    type="number"
                    step="0.01"
                    value={data.currentBalance}
                    onChange={(e) => onDataChange({ currentBalance: Number(e.target.value) || 0 })}
                    placeholder="0.00"
                  />
                  {data.currentBalance !== 0 && (
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(data.currentBalance)}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Risk Seviyesi (Otomatik Hesaplanan)</Label>
                  <div className="flex items-center space-x-2">
                    <Badge className={getRiskLevelColor(data.riskLevel)}>
                      {riskLevelOptions.find(option => option.value === data.riskLevel)?.label}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Risk Skoru: {calculatedRiskScore}/100
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${calculatedRiskScore <= 25 ? 'bg-green-500' : 
                        calculatedRiskScore <= 50 ? 'bg-yellow-500' : 
                        calculatedRiskScore <= 75 ? 'bg-orange-500' : 'bg-red-500'}`}
                      style={{ width: `${calculatedRiskScore}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="riskScore">Manuel Risk Skoru (0-100)</Label>
                  <Input
                    id="riskScore"
                    type="number"
                    min="0"
                    max="100"
                    value={data.riskScore || calculatedRiskScore}
                    onChange={(e) => onDataChange({ riskScore: Number(e.target.value) })}
                    placeholder="0"
                  />
                  <p className="text-sm text-muted-foreground">
                    Otomatik hesaplanan değeri manuel olarak değiştirebilirsiniz
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Relationship Information */}
          <div>
            <h3 className="text-lg font-medium mb-4">İlişki Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salesRepresentativeId">Satış Temsilcisi</Label>
                <div className="flex gap-2">
                  <Select
                    value={data.salesRepresentativeId}
                    onValueChange={(value) => onDataChange({ salesRepresentativeId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Temsilci seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {localSalesReps.map((rep) => (
                        <SelectItem key={rep.id} value={rep.id}>
                          {rep.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog open={isAddRepModalOpen} onOpenChange={setIsAddRepModalOpen}>
                    <DialogTrigger asChild>
                      <Button type="button" variant="outline" size="icon">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Yeni Satış Temsilcisi Ekle</DialogTitle>
                        <DialogDescription>
                          Yeni bir satış temsilcisi ekleyin
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="newRepName">
                            Ad Soyad <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="newRepName"
                            value={newRepName}
                            onChange={(e) => setNewRepName(e.target.value)}
                            placeholder="Ahmet Yılmaz"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newRepDepartment">Departman</Label>
                          <Input
                            id="newRepDepartment"
                            value={newRepDepartment}
                            onChange={(e) => setNewRepDepartment(e.target.value)}
                            placeholder="Satış"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newRepPhone">Telefon</Label>
                          <Input
                            id="newRepPhone"
                            value={newRepPhone}
                            onChange={(e) => setNewRepPhone(e.target.value)}
                            placeholder="+90 555 123 4567"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newRepEmail">E-posta</Label>
                          <Input
                            id="newRepEmail"
                            type="email"
                            value={newRepEmail}
                            onChange={(e) => setNewRepEmail(e.target.value)}
                            placeholder="ahmet@naturasfeed.com"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsAddRepModalOpen(false)}
                        >
                          İptal
                        </Button>
                        <Button type="button" onClick={handleAddSalesRep}>
                          Temsilci Ekle
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="groupCode">Grup Kodu</Label>
                <Input
                  id="groupCode"
                  value={data.groupCode || ''}
                  onChange={(e) => onDataChange({ groupCode: e.target.value })}
                  placeholder="GRUP001"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-6 border-t">
            <div className="space-x-2">
              <Button variant="outline" onClick={onCancel}>
                İptal
              </Button>
              <Button variant="outline" onClick={onPrevious}>
                ← Vergi Bilgileri
              </Button>
            </div>
            <Button onClick={onNext} disabled={!isValid}>
              Ek Bilgiler →
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
