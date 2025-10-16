'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface ContactInfoFormData {
  // Contact Information
  phone?: string;
  mobile?: string;
  fax?: string;
  email?: string;
  website?: string;
  contactPerson?: string;
  contactTitle?: string;
  contactPhone?: string;
  contactEmail?: string;
  
  // Billing Address
  billingStreet?: string;
  billingDistrict?: string;
  billingCity: string;
  billingPostalCode?: string;
  billingCountry: string;
  billingFullAddress?: string;
  
  // Shipping Address
  shippingStreet?: string;
  shippingDistrict?: string;
  shippingCity?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingFullAddress?: string;
  sameAsBilling?: boolean;
}

interface ContactInfoFormProps {
  data: ContactInfoFormData;
  onDataChange: (data: Partial<ContactInfoFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  onCancel: () => void;
}

export function ContactInfoForm({ data, onDataChange, onNext, onPrevious, onCancel }: ContactInfoFormProps) {
  const copyBillingToShipping = () => {
    onDataChange({
      shippingStreet: data.billingStreet,
      shippingDistrict: data.billingDistrict,
      shippingCity: data.billingCity,
      shippingPostalCode: data.billingPostalCode,
      shippingCountry: data.billingCountry,
      shippingFullAddress: data.billingFullAddress,
      sameAsBilling: true,
    });
  };

  const isValid = data.billingCity && data.billingCountry;

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>İletişim Bilgileri</CardTitle>
          <CardDescription>
            Cari hesap için iletişim bilgilerini ve adres bilgilerini girin.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Contact Information Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">İletişim Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon</Label>
                <Input
                  id="phone"
                  value={data.phone || ''}
                  onChange={(e) => onDataChange({ phone: e.target.value })}
                  placeholder="(0212) 555 12 34"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="mobile">Cep Telefonu</Label>
                <Input
                  id="mobile"
                  value={data.mobile || ''}
                  onChange={(e) => onDataChange({ mobile: e.target.value })}
                  placeholder="(0532) 555 12 34"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fax">Faks</Label>
                <Input
                  id="fax"
                  value={data.fax || ''}
                  onChange={(e) => onDataChange({ fax: e.target.value })}
                  placeholder="(0212) 555 12 35"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  value={data.email || ''}
                  onChange={(e) => onDataChange({ email: e.target.value })}
                  placeholder="info@example.com"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={data.website || ''}
                  onChange={(e) => onDataChange({ website: e.target.value })}
                  placeholder="www.example.com"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Contact Person Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">İletişim Kişisi</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactPerson">İletişim Kişisi</Label>
                <Input
                  id="contactPerson"
                  value={data.contactPerson || ''}
                  onChange={(e) => onDataChange({ contactPerson: e.target.value })}
                  placeholder="Ahmet Yılmaz"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="contactTitle">Unvan</Label>
                <Input
                  id="contactTitle"
                  value={data.contactTitle || ''}
                  onChange={(e) => onDataChange({ contactTitle: e.target.value })}
                  placeholder="Satış Müdürü"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="contactPhone">İletişim Telefonu</Label>
                <Input
                  id="contactPhone"
                  value={data.contactPhone || ''}
                  onChange={(e) => onDataChange({ contactPhone: e.target.value })}
                  placeholder="(0532) 555 67 89"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="contactEmail">İletişim E-postası</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={data.contactEmail || ''}
                  onChange={(e) => onDataChange({ contactEmail: e.target.value })}
                  placeholder="ahmet@example.com"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Billing Address Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">
              Fatura Adresi <span className="text-red-500">*</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="billingStreet">Sokak/Cadde</Label>
                <Input
                  id="billingStreet"
                  value={data.billingStreet || ''}
                  onChange={(e) => onDataChange({ billingStreet: e.target.value })}
                  placeholder="Atatürk Caddesi No:123"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="billingDistrict">İlçe</Label>
                <Input
                  id="billingDistrict"
                  value={data.billingDistrict || ''}
                  onChange={(e) => onDataChange({ billingDistrict: e.target.value })}
                  placeholder="Kadıköy"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="billingCity">
                  İl <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="billingCity"
                  value={data.billingCity}
                  onChange={(e) => onDataChange({ billingCity: e.target.value })}
                  placeholder="İstanbul"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="billingPostalCode">Posta Kodu</Label>
                <Input
                  id="billingPostalCode"
                  value={data.billingPostalCode || ''}
                  onChange={(e) => onDataChange({ billingPostalCode: e.target.value })}
                  placeholder="34710"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="billingCountry">
                  Ülke <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="billingCountry"
                  value={data.billingCountry}
                  onChange={(e) => onDataChange({ billingCountry: e.target.value })}
                  placeholder="Türkiye"
                />
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <Label htmlFor="billingFullAddress">Tam Adres</Label>
              <Textarea
                id="billingFullAddress"
                value={data.billingFullAddress || ''}
                onChange={(e) => onDataChange({ billingFullAddress: e.target.value })}
                placeholder="Detaylı adres bilgilerini girin..."
                rows={3}
              />
            </div>
          </div>

          <Separator />

          {/* Shipping Address Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Sevkiyat Adresi</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={copyBillingToShipping}
              >
                Fatura Adresini Kopyala
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="shippingStreet">Sokak/Cadde</Label>
                <Input
                  id="shippingStreet"
                  value={data.shippingStreet || ''}
                  onChange={(e) => onDataChange({ shippingStreet: e.target.value, sameAsBilling: false })}
                  placeholder="Atatürk Caddesi No:123"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="shippingDistrict">İlçe</Label>
                <Input
                  id="shippingDistrict"
                  value={data.shippingDistrict || ''}
                  onChange={(e) => onDataChange({ shippingDistrict: e.target.value, sameAsBilling: false })}
                  placeholder="Kadıköy"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="shippingCity">İl</Label>
                <Input
                  id="shippingCity"
                  value={data.shippingCity || ''}
                  onChange={(e) => onDataChange({ shippingCity: e.target.value, sameAsBilling: false })}
                  placeholder="İstanbul"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="shippingPostalCode">Posta Kodu</Label>
                <Input
                  id="shippingPostalCode"
                  value={data.shippingPostalCode || ''}
                  onChange={(e) => onDataChange({ shippingPostalCode: e.target.value, sameAsBilling: false })}
                  placeholder="34710"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="shippingCountry">Ülke</Label>
                <Input
                  id="shippingCountry"
                  value={data.shippingCountry || ''}
                  onChange={(e) => onDataChange({ shippingCountry: e.target.value, sameAsBilling: false })}
                  placeholder="Türkiye"
                />
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <Label htmlFor="shippingFullAddress">Tam Adres</Label>
              <Textarea
                id="shippingFullAddress"
                value={data.shippingFullAddress || ''}
                onChange={(e) => onDataChange({ shippingFullAddress: e.target.value, sameAsBilling: false })}
                placeholder="Detaylı adres bilgilerini girin..."
                rows={3}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-6 border-t">
            <div className="space-x-2">
              <Button variant="outline" onClick={onCancel}>
                İptal
              </Button>
              <Button variant="outline" onClick={onPrevious}>
                ← Temel Bilgiler
              </Button>
            </div>
            <Button onClick={onNext} disabled={!isValid}>
              Vergi Bilgileri →
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}