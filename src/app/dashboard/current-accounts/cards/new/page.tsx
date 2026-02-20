'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save, RefreshCw, Building2, Phone, CreditCard, FileText } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

function generateCode(type: string): string {
  const prefix: Record<string, string> = {
    MUSTERI: 'MUS', TEDARIKCI: 'TED', PERSONEL: 'PER', DIGER: 'DIG', BANKA: 'BNK', MUSTERI_TEDARIKCI: 'MUT',
  };
  return (prefix[type] || 'CRI') + Date.now().toString().slice(-6);
}

export default function YeniCariPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: '', name: '', type: 'MUSTERI',
    phone: '', mobile: '', email: '', website: '',
    contactPerson: '', contactTitle: '', contactPhone: '',
    billingCity: '', billingFullAddress: '',
    taxNumber: '', taxOffice: '', identityNumber: '',
    creditLimit: '', paymentTermDays: '30',
    notes: '',
  });

  const set = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleGenCode = () => set('code', generateCode(form.type));

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Hata', description: 'Hesap adı zorunludur', variant: 'destructive' });
      return;
    }
    try {
      setSaving(true);
      const body = {
        code: form.code || generateCode(form.type),
        name: form.name,
        type: form.type,
        phone: form.phone || null,
        mobile: form.mobile || null,
        email: form.email || null,
        website: form.website || null,
        contactPerson: form.contactPerson || null,
        contactTitle: form.contactTitle || null,
        contactPhone: form.contactPhone || null,
        billingCity: form.billingCity || null,
        billingFullAddress: form.billingFullAddress || null,
        taxNumber: form.taxNumber || null,
        taxOffice: form.taxOffice || null,
        identityNumber: form.identityNumber || null,
        creditLimit: form.creditLimit ? parseFloat(form.creditLimit) : 0,
        paymentTermDays: form.paymentTermDays ? parseInt(form.paymentTermDays) : 30,
        notes: form.notes || null,
        isActive: true,
        currentBalance: 0,
      };
      const res = await fetch('/api/current-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Başarılı', description: 'Cari hesap oluşturuldu' });
        router.push('/dashboard/current-accounts/cards/' + (data.data?.id || ''));
      } else {
        throw new Error(data.error || 'Oluşturulamadı');
      }
    } catch (err: any) {
      toast({ title: 'Hata', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/current-accounts/cards"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-semibold">Yeni Cari Hesap</h1>
          <p className="text-sm text-muted-foreground">Müşteri veya tedarikçi hesabı oluşturun</p>
        </div>
        <Button onClick={handleSave} disabled={saving || !form.name.trim()}>
          {saving ? <RefreshCw className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
          Kaydet
        </Button>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" /> Temel Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hesap Kodu</Label>
              <div className="flex gap-2">
                <Input value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} placeholder="Otomatik oluşturulabilir" />
                <Button type="button" variant="outline" size="icon" onClick={handleGenCode}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Hesap Adı <span className="text-red-500">*</span></Label>
              <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Firma veya kişi adı" />
            </div>
            <div className="space-y-2">
              <Label>Hesap Türü</Label>
              <Select value={form.type} onValueChange={v => set('type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MUSTERI">Müşteri</SelectItem>
                  <SelectItem value="TEDARIKCI">Tedarikçi</SelectItem>
                  <SelectItem value="MUSTERI_TEDARIKCI">Müşteri/Tedarikçi</SelectItem>
                  <SelectItem value="PERSONEL">Personel</SelectItem>
                  <SelectItem value="BANKA">Banka</SelectItem>
                  <SelectItem value="DIGER">Diğer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" /> İletişim Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="0212 xxx xx xx" />
            </div>
            <div className="space-y-2">
              <Label>Mobil</Label>
              <Input value={form.mobile} onChange={e => set('mobile', e.target.value)} placeholder="0532 xxx xx xx" />
            </div>
            <div className="space-y-2">
              <Label>E-posta</Label>
              <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="info@firma.com" />
            </div>
            <div className="space-y-2">
              <Label>Web Sitesi</Label>
              <Input value={form.website} onChange={e => set('website', e.target.value)} placeholder="www.firma.com" />
            </div>
            <div className="space-y-2">
              <Label>İlgili Kişi</Label>
              <Input value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} placeholder="Ad Soyad" />
            </div>
            <div className="space-y-2">
              <Label>İlgili Kişi Telefon</Label>
              <Input value={form.contactPhone} onChange={e => set('contactPhone', e.target.value)} placeholder="0532 xxx xx xx" />
            </div>
            <div className="space-y-2">
              <Label>Şehir</Label>
              <Input value={form.billingCity} onChange={e => set('billingCity', e.target.value)} placeholder="İstanbul" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Adres</Label>
              <Textarea value={form.billingFullAddress} onChange={e => set('billingFullAddress', e.target.value)}
                placeholder="Tam adres" rows={2} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tax Info */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" /> Vergi Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Vergi Numarası</Label>
              <Input value={form.taxNumber} onChange={e => set('taxNumber', e.target.value)} placeholder="10 haneli" />
            </div>
            <div className="space-y-2">
              <Label>Vergi Dairesi</Label>
              <Input value={form.taxOffice} onChange={e => set('taxOffice', e.target.value)} placeholder="Vergi dairesi adı" />
            </div>
            <div className="space-y-2">
              <Label>TC Kimlik No</Label>
              <Input value={form.identityNumber} onChange={e => set('identityNumber', e.target.value)} placeholder="11 haneli" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Financial Info */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" /> Mali Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Kredi Limiti (₺)</Label>
              <Input type="number" value={form.creditLimit} onChange={e => set('creditLimit', e.target.value)} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>Vade Süresi (Gün)</Label>
              <Input type="number" value={form.paymentTermDays} onChange={e => set('paymentTermDays', e.target.value)} placeholder="30" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" /> Notlar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea value={form.notes} onChange={e => set('notes', e.target.value)}
            placeholder="Hesap hakkında notlar..." rows={3} />
        </CardContent>
      </Card>

      {/* Bottom Actions */}
      <div className="flex justify-between items-center pb-8">
        <Button variant="outline" asChild>
          <Link href="/dashboard/current-accounts/cards">İptal</Link>
        </Button>
        <Button onClick={handleSave} disabled={saving || !form.name.trim()} size="lg">
          {saving ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Cari Hesap Oluştur
        </Button>
      </div>
    </div>
  );
}
