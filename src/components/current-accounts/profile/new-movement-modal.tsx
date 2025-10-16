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
  CurrentAccountMovement 
} from '@/types/current-accounts';
import { CalendarIcon, Loader2, Plus, X, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface NewMovementModalProps {
  accountId: string;
  accountName: string;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (newMovement: Partial<CurrentAccountMovement>) => void;
}

interface MovementFormData {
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

export default function NewMovementModal({ 
  accountId,
  accountName,
  isOpen, 
  onClose,
  onSave 
}: NewMovementModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<MovementFormData>({
    type: MovementType.CREDIT,
    amount: 0,
    date: new Date(),
    description: '',
  });
  const { toast } = useToast();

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
    // Validate required fields
    if (!formData.amount || formData.amount <= 0) {
      toast({
        title: 'Hata!',
        description: 'Geçerli bir tutar giriniz.',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.description.trim()) {
      toast({
        title: 'Hata!',
        description: 'Açıklama alanı zorunludur.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create new movement object
      const newMovement: Partial<CurrentAccountMovement> = {
        id: `mov_${Date.now()}`, // In real app, this would come from backend
        currentAccountId: accountId,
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
        isPaid: false,
        isOverdue: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'current_user', // In real app, this would come from auth context
        updatedBy: 'current_user',
      };

      // Call the onSave callback if provided
      if (onSave) {
        onSave(newMovement);
      }

      toast({
        title: 'Başarılı!',
        description: 'Yeni hareket başarıyla eklendi.',
      });

      resetForm();
      onClose();
    } catch (error) {
      toast({
        title: 'Hata!',
        description: 'Hareket eklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(value);
  };

  const getMovementTypeLabel = (type: MovementType) => {
    return type === MovementType.CREDIT ? 'Alacak' : 'Borç';
  };

  const getMovementTypeIcon = (type: MovementType) => {
    return type === MovementType.CREDIT ? 
      <TrendingUp className="h-4 w-4 text-green-600" /> : 
      <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  const getDocumentTypeLabel = (documentType: DocumentType) => {
    switch (documentType) {
      case DocumentType.INVOICE: return 'Fatura';
      case DocumentType.RECEIPT: return 'Makbuz';
      case DocumentType.PAYMENT_ORDER: return 'Ödeme Emri';
      case DocumentType.COLLECTION: return 'Tahsilat';
      case DocumentType.CHECK: return 'Çek';
      case DocumentType.PROMISSORY_NOTE: return 'Senet';
      case DocumentType.BANK_TRANSFER: return 'Havale';
      case DocumentType.EXPENSE: return 'Gider';
      case DocumentType.INCOME: return 'Gelir';
      case DocumentType.ADVANCE: return 'Avans';
      case DocumentType.OTHER: return 'Diğer';
      default: return documentType;
    }
  };

  const getPaymentMethodLabel = (paymentMethod: PaymentMethod) => {
    switch (paymentMethod) {
      case PaymentMethod.CASH: return 'Nakit';
      case PaymentMethod.BANK_TRANSFER: return 'Banka Havalesi';
      case PaymentMethod.CREDIT_CARD: return 'Kredi Kartı';
      case PaymentMethod.CHECK: return 'Çek';
      case PaymentMethod.PROMISSORY_NOTE: return 'Senet';
      case PaymentMethod.OTHER: return 'Diğer';
      default: return paymentMethod;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Yeni Hareket Ekle
          </DialogTitle>
          <DialogDescription>
            <strong>{accountName}</strong> hesabına yeni bir hareket ekleyin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Movement Type Selection */}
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

          {/* Amount and Description */}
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

          {/* Dates */}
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

          {/* Document Information */}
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

          {/* Payment Method and Category */}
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

          {/* Reference and Notes */}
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

          {/* Summary */}
          {formData.amount > 0 && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getMovementTypeIcon(formData.type)}
                  <span className="font-medium">
                    {getMovementTypeLabel(formData.type)} Hareketi
                  </span>
                </div>
                <Badge variant={formData.type === MovementType.CREDIT ? 'default' : 'destructive'}>
                  {formatCurrency(formData.amount)}
                </Badge>
              </div>
              {formData.description && (
                <p className="text-sm text-muted-foreground mt-2">
                  {formData.description}
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between">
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
            disabled={isLoading || !formData.amount || !formData.description.trim()}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Plus className="h-4 w-4 mr-2" />
            )}
            {isLoading ? 'Ekleniyor...' : 'Hareket Ekle'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}