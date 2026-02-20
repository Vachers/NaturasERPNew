'use client';

import { useState, useEffect } from 'react';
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
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  MovementType, 
  DocumentType, 
  PaymentMethod,
  CurrentAccountMovement,
  CurrentAccount
} from '@/types/current-accounts';
import { CalendarIcon, Loader2, Plus, X, TrendingUp, TrendingDown, Check } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface NewMovementModalGenericProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (movement: Partial<CurrentAccountMovement>) => void;
  initialData?: Partial<CurrentAccountMovement> | null;
}

interface MovementFormData {
  currentAccountId?: string;
  type: MovementType;
  amount: number;
  date: Date;
  dueDate?: Date;
  description: string;
  documentType?: DocumentType;
  documentNumber?: string;
  paymentMethod?: PaymentMethod;
  category?: string;
  reference?: string;
  notes?: string;
}

export default function NewMovementModalGeneric({ 
  isOpen,
  onClose,
  onSave,
  initialData,
}: NewMovementModalGenericProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<CurrentAccount[]>([]);
  const [formData, setFormData] = useState<MovementFormData>({
    type: MovementType.CREDIT,
    amount: 0,
    date: new Date(),
    description: '',
  });
  const { toast } = useToast();

  const isEditMode = Boolean(initialData && initialData.id);

  useEffect(() => {
    if (isOpen) {
      // Fetch real accounts from API
      const loadAccounts = async () => {
        try {
          const response = await fetch('/api/current-accounts');
          if (response.ok) {
            const data = await response.json();
            setAccounts(data.accounts || []);
          } else {
            console.error('Failed to fetch accounts');
            setAccounts([]);
          }
        } catch (error) {
          console.error('Error loading accounts:', error);
          setAccounts([]);
        }
      };

      loadAccounts();

      if (isEditMode && initialData) {
        setFormData({
          currentAccountId: initialData.currentAccountId,
          type: initialData.type || MovementType.CREDIT,
          amount: initialData.amount || 0,
          date: initialData.date ? new Date(initialData.date) : new Date(),
          dueDate: initialData.dueDate ? new Date(initialData.dueDate) : undefined,
          description: initialData.description || '',
          documentType: initialData.documentType,
          documentNumber: initialData.documentNumber,
          paymentMethod: initialData.paymentMethod,
          category: initialData.category,
          reference: initialData.reference,
          notes: initialData.notes,
        });
      } else {
        resetForm();
      }
    }
  }, [isOpen, initialData, isEditMode]);

  const handleInputChange = (field: keyof MovementFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      type: MovementType.CREDIT,
      amount: 0,
      date: new Date(),
      description: '',
    });
  };

  const handleSubmit = async () => {
    if (!formData.currentAccountId) {
      toast({ title: 'Hata!', description: 'Lütfen bir cari hesap seçin.', variant: 'destructive' });
      return;
    }
    if (!formData.amount || formData.amount <= 0) {
      toast({ title: 'Hata!', description: 'Geçerli bir tutar giriniz.', variant: 'destructive' });
      return;
    }
    if (!formData.description.trim()) {
      toast({ title: 'Hata!', description: 'Açıklama alanı zorunludur.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    
    try {
      // Map frontend type to DB type
      const dbType = formData.type === MovementType.CREDIT ? 'ALACAK' : 'BORC';
      
      if (isEditMode && initialData?.id) {
        // Update existing movement
        const response = await fetch('/api/current-accounts/movements', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: initialData.id,
            type: dbType,
            amount: formData.amount,
            date: formData.date.toISOString(),
            description: formData.description.trim(),
            reference: formData.reference?.trim() || null,
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Hareket güncellenemedi');
        }
      } else {
        // Create new movement
        const response = await fetch('/api/current-accounts/' + formData.currentAccountId + '/movements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: dbType,
            amount: formData.amount,
            date: formData.date.toISOString(),
            description: formData.description.trim(),
            reference: formData.reference?.trim() || null,
            documentType: formData.documentType || null,
            documentNumber: formData.documentNumber?.trim() || null,
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Hareket eklenemedi');
        }
      }

      // Build movement data for parent callback
      const movementData: Partial<CurrentAccountMovement> = {
        id: (isEditMode && initialData) ? initialData.id : undefined,
        currentAccountId: formData.currentAccountId,
        type: formData.type,
        amount: formData.amount,
        date: formData.date,
        dueDate: formData.dueDate,
        description: formData.description.trim(),
        documentType: formData.documentType,
        documentNumber: formData.documentNumber?.trim(),
        paymentMethod: formData.paymentMethod,
        category: formData.category?.trim(),
        reference: formData.reference?.trim(),
        notes: formData.notes?.trim(),
      };

      if (onSave) {
        onSave(movementData);
      }

      toast({
        title: 'Başarılı!',
        description: 'Hareket başarıyla ' + (isEditMode ? 'güncellendi' : 'eklendi') + '.',
      });

      resetForm();
      onClose();
    } catch (error) {
      toast({
        title: 'Hata!',
        description: error instanceof Error ? error.message : 'Hareket eklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
    }
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value);
  };

  const getDocumentTypeLabel = (documentType: DocumentType) => {
    const labels: Record<DocumentType, string> = {
        [DocumentType.INVOICE]: 'Fatura',
        [DocumentType.RECEIPT]: 'Makbuz',
        [DocumentType.PAYMENT_ORDER]: 'Ödeme Emri',
        [DocumentType.COLLECTION]: 'Tahsilat',
        [DocumentType.CHECK]: 'Çek',
        [DocumentType.PROMISSORY_NOTE]: 'Senet',
        [DocumentType.BANK_TRANSFER]: 'Havale',
        [DocumentType.EXPENSE]: 'Gider',
        [DocumentType.INCOME]: 'Gelir',
        [DocumentType.ADVANCE]: 'Avans',
        [DocumentType.OTHER]: 'Diğer',
    };
    return labels[documentType] || documentType;
  };

  const getPaymentMethodLabel = (paymentMethod: PaymentMethod) => {
    const labels: Record<PaymentMethod, string> = {
        [PaymentMethod.CASH]: 'Nakit',
        [PaymentMethod.BANK_TRANSFER]: 'Banka Havalesi',
        [PaymentMethod.CREDIT_CARD]: 'Kredi Kartı',
        [PaymentMethod.CHECK]: 'Çek',
        [PaymentMethod.PROMISSORY_NOTE]: 'Senet',
        [PaymentMethod.OTHER]: 'Diğer',
    };
    return labels[paymentMethod] || paymentMethod;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {isEditMode ? 'Hareketi Düzenle' : 'Yeni Hareket Ekle'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? 'Hareketi düzenleyin.' : 'Yeni bir borç veya alacak hareketi ekleyin.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="currentAccountId">Cari Hesap *</Label>
            <Select
              value={formData.currentAccountId}
              onValueChange={(value) => handleInputChange('currentAccountId', value)}
              disabled={isEditMode}
            >
              <SelectTrigger>
                <SelectValue placeholder="Cari hesap seçin..." />
              </SelectTrigger>
              <SelectContent>
                {accounts.map(account => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name} ({account.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Movement Type, Amount, Description etc. */}
          {/* ... (Copy from existing NewMovementModal) ... */}
          <div className="space-y-3">
            <Label>Hareket Türü *</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={formData.type === MovementType.CREDIT ? "default" : "outline"}
                onClick={() => handleInputChange('type', MovementType.CREDIT)}
                className="flex-1 flex items-center gap-2"
              >
                <TrendingUp className="h-4 w-4" />
                Alacak
              </Button>
              <Button
                type="button"
                variant={formData.type === MovementType.DEBIT ? "default" : "outline"}
                onClick={() => handleInputChange('type', MovementType.DEBIT)}
                className="flex-1 flex items-center gap-2"
              >
                <TrendingDown className="h-4 w-4" />
                Borç
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Tutar (₺) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount || ''}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                required
              />
              {formData.amount > 0 && (
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(formData.amount)}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Açıklama *</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Hareket açıklaması..."
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hareket Tarihi *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.date ? format(formData.date, "dd MMMM yyyy", { locale: tr }) : "Tarih seçin"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.date}
                    onSelect={(date) => handleInputChange('date', date || new Date())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Vade Tarihi</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.dueDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.dueDate ? format(formData.dueDate, "dd MMMM yyyy", { locale: tr }) : "Vade yok"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.dueDate}
                    onSelect={(date) => handleInputChange('dueDate', date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="documentType">Belge Türü</Label>
              <Select
                value={formData.documentType || ''}
                onValueChange={(value) => handleInputChange('documentType', value as DocumentType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Belge türü seçin" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(DocumentType).map((docType) => (
                    <SelectItem key={docType} value={docType}>
                      {getDocumentTypeLabel(docType)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="documentNumber">Belge Numarası</Label>
              <Input
                id="documentNumber"
                value={formData.documentNumber || ''}
                onChange={(e) => handleInputChange('documentNumber', e.target.value)}
                placeholder="FAT2024001"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Ödeme Yöntemi</Label>
              <Select
                value={formData.paymentMethod || ''}
                onValueChange={(value) => handleInputChange('paymentMethod', value as PaymentMethod)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Ödeme yöntemi seçin" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PaymentMethod).map((method) => (
                    <SelectItem key={method} value={method}>
                      {getPaymentMethodLabel(method)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Select
                value={formData.category || ''}
                onValueChange={(value) => handleInputChange('category', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Kategori seçin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SATIŞ">Satış</SelectItem>
                  <SelectItem value="ALIM">Alım</SelectItem>
                  <SelectItem value="ÖDEME">Ödeme</SelectItem>
                  <SelectItem value="TAHSİLAT">Tahsilat</SelectItem>
                  <SelectItem value="GİDER">Gider</SelectItem>
                  <SelectItem value="GELİR">Gelir</SelectItem>
                  <SelectItem value="DİĞER">Diğer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reference">Referans</Label>
              <Input
                id="reference"
                value={formData.reference || ''}
                onChange={(e) => handleInputChange('reference', e.target.value)}
                placeholder="REF12345"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notlar</Label>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Bu hareket hakkında ek bilgiler..."
                rows={3}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-between mt-6">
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
            disabled={isLoading || !formData.currentAccountId || !formData.amount || !formData.description.trim()}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              isEditMode ? <Check className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />
            )}
            {isLoading ? (isEditMode ? 'Kaydediliyor...' : 'Ekleniyor...') : (isEditMode ? 'Değişiklikleri Kaydet' : 'Hareket Ekle')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}