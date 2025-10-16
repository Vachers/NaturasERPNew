'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { CurrentAccountMovement, MovementType, DocumentType, PaymentMethod, CurrentAccount } from '@/types/current-accounts';

interface ViewMovementModalProps {
  movement: (CurrentAccountMovement & { account?: CurrentAccount }) | null;
  isOpen: boolean;
  onClose: () => void;
}

const documentTypeLabels = {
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

const paymentMethodLabels = {
  [PaymentMethod.CASH]: 'Nakit',
  [PaymentMethod.BANK_TRANSFER]: 'Banka Havalesi',
  [PaymentMethod.CREDIT_CARD]: 'Kredi Kartı',
  [PaymentMethod.CHECK]: 'Çek',
  [PaymentMethod.PROMISSORY_NOTE]: 'Senet',
  [PaymentMethod.OTHER]: 'Diğer',
};

export default function ViewMovementModal({ movement, isOpen, onClose }: ViewMovementModalProps) {
  if (!movement) return null;

  const formatCurrency = (amount: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  const formatDate = (date: Date) => new Intl.DateTimeFormat('tr-TR').format(new Date(date));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hareket Detayı</DialogTitle>
          <DialogDescription>
            {movement.account?.name} ({movement.account?.code})
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex justify-between">
            <span className="font-medium">Tutar</span>
            <span className={`font-bold ${movement.type === MovementType.DEBIT ? 'text-red-600' : 'text-green-600'}`}>
              {formatCurrency(movement.amount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Tarih</span>
            <span>{formatDate(movement.date)}</span>
          </div>
          {movement.dueDate && (
            <div className="flex justify-between">
              <span className="font-medium">Vade Tarihi</span>
              <span>{formatDate(movement.dueDate)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="font-medium">Açıklama</span>
            <span>{movement.description}</span>
          </div>
          {movement.documentType && (
            <div className="flex justify-between">
              <span className="font-medium">Belge Türü</span>
              <span>{documentTypeLabels[movement.documentType]}</span>
            </div>
          )}
          {movement.documentNumber && (
            <div className="flex justify-between">
              <span className="font-medium">Belge Numarası</span>
              <span>{movement.documentNumber}</span>
            </div>
          )}
          {movement.paymentMethod && (
            <div className="flex justify-between">
              <span className="font-medium">Ödeme Yöntemi</span>
              <span>{paymentMethodLabels[movement.paymentMethod]}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="font-medium">Durum</span>
            <Badge className={movement.isPaid ? "bg-green-100 text-green-800" : (movement.isOverdue ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800")}>
              {movement.isPaid ? 'Ödendi' : (movement.isOverdue ? 'Vadesi Geçti' : 'Bekliyor')}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}