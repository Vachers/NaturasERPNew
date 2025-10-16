'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  CurrentAccount, 
  CurrentAccountType, 
  AccountStatus, 
  CurrentAccountCategory,
  RiskLevel 
} from '@/types/current-accounts';
import { Loader2, Save, X } from 'lucide-react';

interface EditAccountModalProps {
  account: CurrentAccount;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (updatedAccount: CurrentAccount) => void;
}

export default function EditAccountModal({ 
  account, 
  isOpen, 
  onClose,
  onSave 
}: EditAccountModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CurrentAccount>(account);
  const { toast } = useToast();

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedInputChange = (section: keyof CurrentAccount, field: string, value: any) => {
    setFormData(prev => {
      const currentSection = prev[section];
      if (typeof currentSection === 'object' && currentSection !== null) {
        return {
          ...prev,
          [section]: {
            ...currentSection,
            [field]: value
          }
        };
      }
      return {
        ...prev,
        [section]: {
          [field]: value
        }
      };
    });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update the account with new data
      const updatedAccount: CurrentAccount = {
        ...formData,
        updatedAt: new Date(),
        updatedBy: 'current_user' // In real app, this would come from auth context
      };

      // Call the onSave callback if provided
      if (onSave) {
        onSave(updatedAccount);
      }

      toast({
        title: 'Başarılı!',
        description: 'Cari hesap bilgileri başarıyla güncellendi.',
      });

      onClose();
    } catch (error) {
      toast({
        title: 'Hata!',
        description: 'Cari hesap güncellenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData(account);
    onClose();
  };

  const getAccountTypeLabel = (type: CurrentAccountType) => {
    switch (type) {
      case CurrentAccountType.CUSTOMER: return 'Müşteri';
      case CurrentAccountType.SUPPLIER: return 'Tedarikçi';
      case CurrentAccountType.BOTH: return 'Müşteri/Tedarikçi';
      case CurrentAccountType.EMPLOYEE: return 'Personel';
      case CurrentAccountType.BANK: return 'Banka';
      case CurrentAccountType.OTHER: return 'Diğer';
      default: return type;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(value);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>Cari Hesap Düzenle</span>
            <span className="text-sm font-normal text-muted-foreground">
              ({account.code} - {account.name})
            </span>
          </DialogTitle>
          <DialogDescription>
            Cari hesap bilgilerini düzenleyin. Değişiklikler anında kaydedilecektir.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full pr-4">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
                <TabsTrigger value="contact">İletişim</TabsTrigger>
                <TabsTrigger value="financial">Mali Bilgiler</TabsTrigger>
                <TabsTrigger value="additional">Ek Bilgiler</TabsTrigger>
              </TabsList>

              <div className="mt-6 space-y-6">
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="code">Hesap Kodu</Label>
                      <Input
                        id="code"
                        value={formData.code}
                        onChange={(e) => handleInputChange('code', e.target.value)}
                        disabled // Code usually shouldn't be editable
                      />
                    </div>
                    <div>
                      <Label htmlFor="name">Hesap Adı *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="type">Hesap Türü *</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => handleInputChange('type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(CurrentAccountType).map((type) => (
                            <SelectItem key={type} value={type}>
                              {getAccountTypeLabel(type)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="category">Kategori</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => handleInputChange('category', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(CurrentAccountCategory).map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat.replace('_', ' ').toLowerCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="status">Durum</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) => handleInputChange('status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(AccountStatus).map((status) => (
                            <SelectItem key={status} value={status}>
                              {status.replace('_', ' ').toLowerCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="contact" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Telefon</Label>
                      <Input
                        id="phone"
                        value={formData.contactInfo?.phone || ''}
                        onChange={(e) => handleNestedInputChange('contactInfo', 'phone', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="mobile">Cep Telefonu</Label>
                      <Input
                        id="mobile"
                        value={formData.contactInfo?.mobile || ''}
                        onChange={(e) => handleNestedInputChange('contactInfo', 'mobile', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">E-posta</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.contactInfo?.email || ''}
                        onChange={(e) => handleNestedInputChange('contactInfo', 'email', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={formData.contactInfo?.website || ''}
                        onChange={(e) => handleNestedInputChange('contactInfo', 'website', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactPerson">İletişim Kişisi</Label>
                      <Input
                        id="contactPerson"
                        value={formData.contactInfo?.contactPerson || ''}
                        onChange={(e) => handleNestedInputChange('contactInfo', 'contactPerson', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactTitle">Unvan</Label>
                      <Input
                        id="contactTitle"
                        value={formData.contactInfo?.contactTitle || ''}
                        onChange={(e) => handleNestedInputChange('contactInfo', 'contactTitle', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address">Adres</Label>
                    <Textarea
                      id="address"
                      value={formData.billingAddress?.fullAddress || ''}
                      onChange={(e) => handleNestedInputChange('billingAddress', 'fullAddress', e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="taxNumber">Vergi/TC Kimlik No</Label>
                      <Input
                        id="taxNumber"
                        value={formData.taxInfo?.taxNumber || formData.taxInfo?.identityNumber || ''}
                        onChange={(e) => handleNestedInputChange('taxInfo', 'taxNumber', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="taxOffice">Vergi Dairesi</Label>
                      <Input
                        id="taxOffice"
                        value={formData.taxInfo?.taxOffice || ''}
                        onChange={(e) => handleNestedInputChange('taxInfo', 'taxOffice', e.target.value)}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="financial" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="creditLimit">Kredi Limiti (₺)</Label>
                      <Input
                        id="creditLimit"
                        type="number"
                        step="0.01"
                        value={formData.financialLimits?.creditLimit || ''}
                        onChange={(e) => handleNestedInputChange('financialLimits', 'creditLimit', parseFloat(e.target.value))}
                      />
                      {formData.financialLimits?.creditLimit && (
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(formData.financialLimits.creditLimit)}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="paymentTermDays">Ödeme Vadesi (Gün)</Label>
                      <Input
                        id="paymentTermDays"
                        type="number"
                        value={formData.financialLimits?.paymentTermDays || ''}
                        onChange={(e) => handleNestedInputChange('financialLimits', 'paymentTermDays', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="discountRate">İndirim Oranı (%)</Label>
                      <Input
                        id="discountRate"
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={formData.financialLimits?.discountRate ? (formData.financialLimits.discountRate * 100) : ''}
                        onChange={(e) => handleNestedInputChange('financialLimits', 'discountRate', parseFloat(e.target.value) / 100)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="riskLevel">Risk Seviyesi</Label>
                      <Select
                        value={formData.riskLevel}
                        onValueChange={(value) => handleInputChange('riskLevel', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(RiskLevel).map((level) => (
                            <SelectItem key={level} value={level}>
                              {level.replace('_', ' ').toLowerCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="currentBalance">Güncel Bakiye (₺)</Label>
                    <Input
                      id="currentBalance"
                      type="number"
                      step="0.01"
                      value={formData.currentBalance}
                      onChange={(e) => handleInputChange('currentBalance', parseFloat(e.target.value) || 0)}
                      readOnly // Balance usually comes from transactions
                    />
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(formData.currentBalance)} - Salt okunur
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="additional" className="space-y-4">
                  <div>
                    <Label htmlFor="notes">Notlar</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes || ''}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={4}
                      placeholder="Bu cari hesap hakkında özel notlar..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="groupCode">Grup Kodu</Label>
                      <Input
                        id="groupCode"
                        value={formData.groupCode || ''}
                        onChange={(e) => handleInputChange('groupCode', e.target.value)}
                        placeholder="GRUP001"
                      />
                    </div>
                    <div>
                      <Label htmlFor="salesRepresentativeId">Satış Temsilcisi</Label>
                      <Input
                        id="salesRepresentativeId"
                        value={formData.salesRepresentativeId || ''}
                        onChange={(e) => handleInputChange('salesRepresentativeId', e.target.value)}
                        placeholder="Temsilci ID"
                      />
                    </div>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </ScrollArea>
        </div>

        <DialogFooter className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Son güncelleme: {account.updatedAt ? new Intl.DateTimeFormat('tr-TR', {
              day: '2-digit',
              month: '2-digit', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }).format(new Date(account.updatedAt)) : 'Bilinmiyor'}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              İptal
            </Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}