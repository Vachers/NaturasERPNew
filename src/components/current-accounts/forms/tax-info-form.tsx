'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { CurrentAccountType } from '@/types/current-accounts';
import { useState } from 'react';

interface TaxInfoFormData {
  taxNumber?: string;
  taxOffice?: string;
  identityNumber?: string;
  mersisNumber?: string;
  tradeRegisterNumber?: string;
  isVatExempt: boolean;
  vatRate?: number;
  accountType?: CurrentAccountType; // To determine which fields to show
}

interface TaxInfoFormProps {
  data: TaxInfoFormData;
  onDataChange: (data: Partial<TaxInfoFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  onCancel: () => void;
}

const vatRateOptions = [
  { value: 0, label: '0% (Muaf)' },
  { value: 1, label: '1%' },
  { value: 8, label: '8%' },
  { value: 18, label: '18%' },
  { value: 20, label: '20%' },
];

const turkishCities = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya',
  'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik',
  'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkâri', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul',
  'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kırıkkale',
  'Kırklareli', 'Kırşehir', 'Kilis', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
  'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye',
  'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Şanlıurfa', 'Şırnak',
  'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak'
];

export function TaxInfoForm({ data, onDataChange, onNext, onPrevious, onCancel }: TaxInfoFormProps) {
  const [selectedCity, setSelectedCity] = useState('');

  const isIndividual = data.accountType === CurrentAccountType.EMPLOYEE || 
                      (data.identityNumber && data.identityNumber.length > 0);
  
  const isCorporate = !isIndividual;

  const validateTaxNumber = (taxNumber: string): boolean => {
    // Basic Turkish tax number validation (10 digits)
    return /^\d{10}$/.test(taxNumber);
  };

  const validateIdentityNumber = (identityNumber: string): boolean => {
    // Basic Turkish identity number validation (11 digits)
    if (!/^\d{11}$/.test(identityNumber)) return false;
    
    const digits = identityNumber.split('').map(Number);
    const firstTenSum = digits.slice(0, 10).reduce((sum, digit) => sum + digit, 0);
    const eleventhDigit = firstTenSum % 10;
    
    return digits[10] === eleventhDigit;
  };

  const handleVatExemptChange = (checked: boolean) => {
    onDataChange({
      isVatExempt: checked,
      vatRate: checked ? 0 : 18, // Default to 18% when not exempt
    });
  };

  const isValid = () => {
    // Tax info is optional, but if provided, must be valid
    if (data.identityNumber) {
      return validateIdentityNumber(data.identityNumber);
    }
    if (data.taxNumber) {
      return validateTaxNumber(data.taxNumber) && data.taxOffice;
    }
    // Allow proceeding without tax information
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Vergi Bilgileri</CardTitle>
          <CardDescription>
            Cari hesap için vergi bilgilerini girin. Kişi/Kurum durumuna göre gerekli alanları doldurun.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Individual (Personal) Tax Information */}
          {isIndividual && (
            <>
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Şahıs Bilgileri</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="identityNumber">
                    T.C. Kimlik Numarası <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="identityNumber"
                    value={data.identityNumber || ''}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                      onDataChange({ identityNumber: value });
                    }}
                    placeholder="12345678901"
                    maxLength={11}
                  />
                  {data.identityNumber && !validateIdentityNumber(data.identityNumber) && (
                    <p className="text-sm text-red-500">Geçersiz T.C. Kimlik Numarası</p>
                  )}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Corporate Tax Information */}
          {isCorporate && (
            <>
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Kurum Bilgileri</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="taxNumber">
                      Vergi Numarası <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="taxNumber"
                      value={data.taxNumber || ''}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                        onDataChange({ taxNumber: value });
                      }}
                      placeholder="1234567890"
                      maxLength={10}
                    />
                    {data.taxNumber && !validateTaxNumber(data.taxNumber) && (
                      <p className="text-sm text-red-500">Vergi numarası 10 haneli olmalıdır</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxOffice">
                      Vergi Dairesi <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex space-x-2">
                      <Select
                        value={selectedCity}
                        onValueChange={(value) => {
                          setSelectedCity(value);
                          onDataChange({ taxOffice: `${value} V.D.` });
                        }}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Şehir seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          {turkishCities.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Input
                      id="taxOffice"
                      value={data.taxOffice || ''}
                      onChange={(e) => onDataChange({ taxOffice: e.target.value })}
                      placeholder="Kadıköy Vergi Dairesi"
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mersisNumber">MERSİS Numarası</Label>
                    <Input
                      id="mersisNumber"
                      value={data.mersisNumber || ''}
                      onChange={(e) => onDataChange({ mersisNumber: e.target.value })}
                      placeholder="0123456789012345"
                      maxLength={16}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tradeRegisterNumber">Ticaret Sicil Numarası</Label>
                    <Input
                      id="tradeRegisterNumber"
                      value={data.tradeRegisterNumber || ''}
                      onChange={(e) => onDataChange({ tradeRegisterNumber: e.target.value })}
                      placeholder="12345"
                    />
                  </div>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* VAT Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">KDV Bilgileri</h3>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isVatExempt"
                checked={data.isVatExempt}
                onCheckedChange={handleVatExemptChange}
              />
              <Label htmlFor="isVatExempt">KDV Muafiyeti Var</Label>
            </div>

            {!data.isVatExempt && (
              <div className="space-y-2">
                <Label htmlFor="vatRate">KDV Oranı (%)</Label>
                <Select
                  value={data.vatRate?.toString()}
                  onValueChange={(value) => onDataChange({ vatRate: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="KDV oranını seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {vatRateOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value.toString()}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Account Type Toggle */}
          <div className="space-y-4 pt-4 border-t">
            <Label>Hesap Türü</Label>
            <div className="flex space-x-4">
              <Button
                type="button"
                variant={isIndividual ? "default" : "outline"}
                size="sm"
                onClick={() => onDataChange({ 
                  accountType: CurrentAccountType.EMPLOYEE,
                  taxNumber: '',
                  taxOffice: '',
                  mersisNumber: '',
                  tradeRegisterNumber: ''
                })}
              >
                Şahıs
              </Button>
              <Button
                type="button"
                variant={isCorporate ? "default" : "outline"}
                size="sm"
                onClick={() => onDataChange({ 
                  accountType: CurrentAccountType.CUSTOMER,
                  identityNumber: ''
                })}
              >
                Kurum
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-6 border-t">
            <div className="space-x-2">
              <Button variant="outline" onClick={onCancel}>
                İptal
              </Button>
              <Button variant="outline" onClick={onPrevious}>
                ← İletişim Bilgileri
              </Button>
            </div>
            <Button onClick={onNext} disabled={!isValid()}>
              Mali Bilgiler →
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}