'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { CurrentAccountType, AccountStatus } from '@/types/current-accounts';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface BasicInfoFormData {
  code: string;
  name: string;
  type: CurrentAccountType;
  status: AccountStatus;
}

interface BasicInfoFormProps {
  data: BasicInfoFormData;
  onDataChange: (data: Partial<BasicInfoFormData>) => void;
  onNext: () => void;
  onCancel: () => void;
}

const accountTypeOptions = [
  { value: CurrentAccountType.CUSTOMER, label: 'Müşteri' },
  { value: CurrentAccountType.SUPPLIER, label: 'Tedarikçi' },
  { value: CurrentAccountType.BOTH, label: 'Müşteri/Tedarikçi' },
  { value: CurrentAccountType.EMPLOYEE, label: 'Personel' },
  { value: CurrentAccountType.OTHER, label: 'Diğer' },
];

const accountStatusOptions = [
  { value: AccountStatus.ACTIVE, label: 'Aktif' },
  { value: AccountStatus.INACTIVE, label: 'Pasif' },
  { value: AccountStatus.SUSPENDED, label: 'Askıda' },
  { value: AccountStatus.CLOSED, label: 'Kapalı' },
];

function generateAccountCode(type: CurrentAccountType): string {
  const prefix = {
    [CurrentAccountType.CUSTOMER]: 'MUS',
    [CurrentAccountType.SUPPLIER]: 'TED',
    [CurrentAccountType.BOTH]: 'CAR',
    [CurrentAccountType.EMPLOYEE]: 'PER',
    [CurrentAccountType.OTHER]: 'DIG',
  }[type];
  
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}${timestamp}`;
}

export function BasicInfoForm({ data, onDataChange, onNext, onCancel }: BasicInfoFormProps) {
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  const generateCode = async () => {
    setIsGeneratingCode(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    const newCode = generateAccountCode(data.type || CurrentAccountType.CUSTOMER);
    onDataChange({ code: newCode });
    setIsGeneratingCode(false);
  };

  const isValid = !!(data.code && data.name);

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Temel Bilgiler</CardTitle>
          <CardDescription>
            Cari hesap için temel bilgileri girin. Sadece kod ve ad zorunludur, diğer bilgileri daha sonra ekleyebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Account Code */}
          <div className="space-y-2">
            <Label htmlFor="code">
              Hesap Kodu <span className="text-red-500">*</span>
            </Label>
            <div className="flex space-x-2">
              <Input
                id="code"
                value={data.code}
                onChange={(e) => onDataChange({ code: e.target.value.toUpperCase() })}
                placeholder="Hesap kodunu girin veya otomatik oluşturun"
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={generateCode}
                disabled={isGeneratingCode}
                className="px-3"
              >
                <RefreshCw className={`h-4 w-4 ${isGeneratingCode ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Otomatik kod oluşturma için dönen ok butonuna tıklayın
            </p>
          </div>

          {/* Account Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Hesap Adı <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              value={data.name}
              onChange={(e) => onDataChange({ name: e.target.value })}
              placeholder="Firma/kişi adını girin"
            />
          </div>

          {/* Account Type */}
          <div className="space-y-2">
            <Label htmlFor="type">
              Hesap Türü
            </Label>
            <Select
              value={data.type || CurrentAccountType.CUSTOMER}
              onValueChange={(value) => onDataChange({ type: value as CurrentAccountType })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Hesap türünü seçin" />
              </SelectTrigger>
              <SelectContent>
                {accountTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Bu alan sonradan değiştirilebilir
            </p>
          </div>

          {/* Account Status */}
          <div className="space-y-2">
            <Label htmlFor="status">
              Hesap Durumu
            </Label>
            <Select
              value={data.status || AccountStatus.ACTIVE}
              onValueChange={(value) => onDataChange({ status: value as AccountStatus })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Hesap durumunu seçin" />
              </SelectTrigger>
              <SelectContent>
                {accountStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Bu alan sonradan değiştirilebilir
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-6 border-t">
            <Button variant="outline" onClick={onCancel}>
              İptal
            </Button>
            <Button onClick={onNext} disabled={!isValid}>
              İletişim Bilgileri →
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}