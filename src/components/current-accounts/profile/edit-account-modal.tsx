'use client';

import { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';
import { Save, RefreshCw, Building2, Phone, CreditCard, FileText } from 'lucide-react';

interface EditAccountModalProps {
  account: CurrentAccount;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (updatedAccount: CurrentAccount) => void;
}

export default function EditAccountModal({ account, isOpen, onClose, onSave }: EditAccountModalProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  useEffect(() => {
    if (isOpen) {
      setForm({
        name: account.name || '',
        type: account.type || 'MUSTERI',
        phone: account.phone || '',
        mobile: account.mobile || '',
        email: account.email || '',
        website: account.website || '',
        contactPerson: account.contactPerson || '',
        contactTitle: account.contactTitle || '',
        contactPhone: account.contactPhone || '',
        contactEmail: account.contactEmail || '',
        billingStreet: account.billingStreet || '',
        billingDistrict: account.billingDistrict || '',
        billingCity: account.billingCity || '',
        billingPostalCode: account.billingPostalCode || '',
        billingCountry: account.billingCountry || 'Türkiye',
        billingFullAddress: account.billingFullAddress || '',
        shippingStreet: account.shippingStreet || '',
        shippingCity: account.shippingCity || '',
        shippingFullAddress: account.shippingFullAddress || '',
        taxNumber: account.taxNumber || '',
        taxOffice: account.taxOffice || '',
        identityNumber: account.identityNumber || '',
        mersisNumber: account.mersisNumber || '',
        tradeRegisterNumber: account.tradeRegisterNumber || '',
        creditLimit: account.creditLimit || 0,
        riskLimit: account.riskLimit || 0,
        paymentTermDays: account.paymentTermDays || 30,
        discountRate: account.discountRate || 0,
        notes: account.notes || '',
        isActive: account.isActive ?? true,
      });
    }
  }, [account, isOpen]);

  const set = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch('/api/current-accounts/' + account.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Güncelleme başarısız');
      if (onSave) onSave(data.data || { ...account, ...form });
      toast({ title: 'Başarılı', description: 'Cari hesap güncellendi.' });
      onClose();
    } catch (err: any) {
      toast({ title: 'Hata', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl w-[90vw] max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-5 pb-0">
          <DialogTitle className="text-base">Düzenle: {account.name}</DialogTitle>
          <DialogDescription className="text-xs">Hesap bilgilerini güncelleyin</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="basic" className="flex-1 flex flex-col min-h-0">
          <TabsList className="mx-6 mt-3 justify-start h-auto p-1 bg-muted/50">
            <TabsTrigger value="basic" className="text-xs gap-1 px-3 py-1.5"><Building2 className="h-3 w-3" /> Temel</TabsTrigger>
            <TabsTrigger value="contact" className="text-xs gap-1 px-3 py-1.5"><Phone className="h-3 w-3" /> İletişim</TabsTrigger>
            <TabsTrigger value="tax" className="text-xs gap-1 px-3 py-1.5"><CreditCard className="h-3 w-3" /> Vergi</TabsTrigger>
            <TabsTrigger value="financial" className="text-xs gap-1 px-3 py-1.5"><CreditCard className="h-3 w-3" /> Mali</TabsTrigger>
            <TabsTrigger value="notes" className="text-xs gap-1 px-3 py-1.5"><FileText className="h-3 w-3" /> Notlar</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            <TabsContent value="basic" className="mt-0 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Hesap Adı</Label>
                  <Input value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Hesap Türü</Label>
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
                <div className="space-y-1.5">
                  <Label className="text-xs">Durum</Label>
                  <Select value={form.isActive ? 'true' : 'false'} onValueChange={v => set('isActive', v === 'true')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Aktif</SelectItem>
                      <SelectItem value="false">Pasif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="mt-0 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Telefon" value={form.phone} onChange={v => set('phone', v)} />
                <Field label="Mobil" value={form.mobile} onChange={v => set('mobile', v)} />
                <Field label="E-posta" value={form.email} onChange={v => set('email', v)} />
                <Field label="Web Sitesi" value={form.website} onChange={v => set('website', v)} />
                <Field label="İlgili Kişi" value={form.contactPerson} onChange={v => set('contactPerson', v)} />
                <Field label="Ünvan" value={form.contactTitle} onChange={v => set('contactTitle', v)} />
                <Field label="İlgili Telefon" value={form.contactPhone} onChange={v => set('contactPhone', v)} />
                <Field label="İlgili E-posta" value={form.contactEmail} onChange={v => set('contactEmail', v)} />
              </div>
              <div className="pt-2 border-t space-y-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Fatura Adresi</p>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Şehir" value={form.billingCity} onChange={v => set('billingCity', v)} />
                  <Field label="İlçe" value={form.billingDistrict} onChange={v => set('billingDistrict', v)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Tam Adres</Label>
                  <Textarea value={form.billingFullAddress} onChange={e => set('billingFullAddress', e.target.value)} rows={2} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tax" className="mt-0 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Vergi Numarası" value={form.taxNumber} onChange={v => set('taxNumber', v)} />
                <Field label="Vergi Dairesi" value={form.taxOffice} onChange={v => set('taxOffice', v)} />
                <Field label="TC Kimlik No" value={form.identityNumber} onChange={v => set('identityNumber', v)} />
                <Field label="MERSİS No" value={form.mersisNumber} onChange={v => set('mersisNumber', v)} />
                <Field label="Ticaret Sicil No" value={form.tradeRegisterNumber} onChange={v => set('tradeRegisterNumber', v)} />
              </div>
            </TabsContent>

            <TabsContent value="financial" className="mt-0 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Kredi Limiti (₺)</Label>
                  <Input type="number" value={form.creditLimit} onChange={e => set('creditLimit', parseFloat(e.target.value) || 0)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Risk Limiti (₺)</Label>
                  <Input type="number" value={form.riskLimit} onChange={e => set('riskLimit', parseFloat(e.target.value) || 0)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Vade Süresi (Gün)</Label>
                  <Input type="number" value={form.paymentTermDays} onChange={e => set('paymentTermDays', parseInt(e.target.value) || 0)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">İskonto Oranı (%)</Label>
                  <Input type="number" value={form.discountRate} onChange={e => set('discountRate', parseFloat(e.target.value) || 0)} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="mt-0 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Notlar</Label>
                <Textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={5} placeholder="Hesap hakkında notlar..." />
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex justify-end gap-2 px-6 py-3 border-t bg-muted/30">
          <Button variant="outline" size="sm" onClick={onClose}>İptal</Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <RefreshCw className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1" />}
            Kaydet
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Input value={value || ''} onChange={e => onChange(e.target.value)} />
    </div>
  );
}
