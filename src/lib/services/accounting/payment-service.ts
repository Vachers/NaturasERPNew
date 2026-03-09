import { prisma } from '@/lib/prisma';
import {
  IncomingPaymentInput,
  OutgoingPaymentInput,
  PaymentPlanInput,
  Transaction,
  PaymentPlan,
  TransactionType,
  PaymentStatus,
  ApprovalStatus,
  PaymentPlanStatus,
} from '@/types/accounting';

/**
 * PaymentService
 * 
 * Ödeme işlemlerini yöneten servis.
 * Gelen ödemeler, giden ödemeler ve ödeme planı yönetimi sağlar.
 */
export class PaymentService {
  /**
   * Benzersiz transaction kodu oluşturur
   * Format: TRX-YYYYMMDD-XXXXXX
   */
  private async generateTransactionCode(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const datePrefix = `${year}${month}${day}`;

    // Bugün oluşturulan transaction sayısını bul
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

    const count = await prisma.transaction.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
    });

    const sequence = String(count + 1).padStart(6, '0');
    return `TRX-${datePrefix}-${sequence}`;
  }

  /**
   * Benzersiz payment plan kodu oluşturur
   * Format: PLAN-YYYYMMDD-XXXX
   */
  private async generatePaymentPlanCode(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const datePrefix = `${year}${month}${day}`;

    // Bugün oluşturulan payment plan sayısını bul
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

    const count = await prisma.paymentPlan.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `PLAN-${datePrefix}-${sequence}`;
  }

  /**
   * Döviz kuru ile TRY karşılığını hesaplar
   */
  private async calculateAmountInTRY(
    amount: number,
    currency: string,
    date: Date
  ): Promise<{ amountInTRY: number; exchangeRate: number }> {
    if (currency === 'TRY') {
      return { amountInTRY: amount, exchangeRate: 1.0 };
    }

    // Döviz kuru al (şimdilik 1.0, CurrencyService entegrasyonu sonra yapılacak)
    const exchangeRate = 1.0;
    const amountInTRY = amount * exchangeRate;

    return { amountInTRY, exchangeRate };
  }

  /**
   * Gelen ödeme oluşturur
   * 
   * @param data - Gelen ödeme bilgileri
   * @returns Oluşturulan transaction
   */
  async createIncomingPayment(data: IncomingPaymentInput): Promise<Transaction> {
    const code = await this.generateTransactionCode();
    const currency = data.currency || 'TRY';
    const { amountInTRY, exchangeRate } = await this.calculateAmountInTRY(
      data.amount,
      currency,
      data.date
    );

    const transaction = await prisma.transaction.create({
      data: {
        code,
        type: TransactionType.INCOMING_PAYMENT,
        category: 'OTHER' as any, // Gelen ödemeler için varsayılan kategori
        amount: data.amount,
        currency,
        exchangeRate,
        amountInTRY,
        transactionDate: data.date,
        currentAccountId: data.currentAccountId,
        bankAccountId: data.bankAccountId,
        paymentMethod: data.paymentMethod,
        paymentStatus: PaymentStatus.PAID,
        invoiceId: data.invoiceId,
        description: data.description,
        reference: data.reference,
        notes: data.notes,
        requiresApproval: false,
        approvalStatus: ApprovalStatus.NOT_REQUIRED,
        isAutomatic: false,
        createdBy: data.userId,
      },
    });

    return transaction as Transaction;
  }

  /**
   * Giden ödeme oluşturur
   * 
   * @param data - Giden ödeme bilgileri
   * @returns Oluşturulan transaction
   */
  async createOutgoingPayment(data: OutgoingPaymentInput): Promise<Transaction> {
    const code = await this.generateTransactionCode();
    const currency = data.currency || 'TRY';
    const { amountInTRY, exchangeRate } = await this.calculateAmountInTRY(
      data.amount,
      currency,
      data.date
    );

    const transaction = await prisma.transaction.create({
      data: {
        code,
        type: TransactionType.OUTGOING_PAYMENT,
        category: data.category,
        amount: data.amount,
        currency,
        exchangeRate,
        amountInTRY,
        transactionDate: data.date,
        currentAccountId: data.currentAccountId,
        bankAccountId: data.bankAccountId,
        costCenterId: data.costCenterId,
        paymentMethod: data.paymentMethod,
        paymentStatus: PaymentStatus.PENDING,
        invoiceId: data.invoiceId,
        description: data.description,
        reference: data.reference,
        notes: data.notes,
        requiresApproval: false, // Onay servisi entegrasyonu sonra yapılacak
        approvalStatus: ApprovalStatus.NOT_REQUIRED,
        isAutomatic: false,
        createdBy: data.userId,
      },
    });

    return transaction as Transaction;
  }

  /**
   * Ödeme planı oluşturur
   * 
   * @param data - Ödeme planı bilgileri
   * @returns Oluşturulan payment plan ve taksitler
   */
  async createPaymentPlan(data: PaymentPlanInput): Promise<PaymentPlan> {
    const code = await this.generatePaymentPlanCode();

    // Taksit tutarını hesapla
    const installmentAmount = data.totalAmount / data.installmentCount;

    // Taksit tarihlerini hesapla
    const installmentDates: Date[] = [];
    
    if (data.installmentFrequency === 'CUSTOM' && data.customDates) {
      installmentDates.push(...data.customDates);
    } else if (data.installmentFrequency === 'MONTHLY') {
      for (let i = 0; i < data.installmentCount; i++) {
        const date = new Date(data.startDate);
        date.setMonth(date.getMonth() + i);
        installmentDates.push(date);
      }
    } else if (data.installmentFrequency === 'WEEKLY') {
      for (let i = 0; i < data.installmentCount; i++) {
        const date = new Date(data.startDate);
        date.setDate(date.getDate() + (i * 7));
        installmentDates.push(date);
      }
    }

    // Transaction içinde payment plan ve taksitleri oluştur
    const paymentPlan = await prisma.$transaction(async (tx) => {
      // Payment plan oluştur
      const plan = await tx.paymentPlan.create({
        data: {
          code,
          totalAmount: data.totalAmount,
          installmentCount: data.installmentCount,
          currentAccountId: data.currentAccountId,
          status: PaymentPlanStatus.ACTIVE,
          description: data.description,
          createdBy: data.userId,
        },
      });

      // Taksitleri oluştur
      const installments = await Promise.all(
        installmentDates.map((dueDate, index) =>
          tx.paymentInstallment.create({
            data: {
              paymentPlanId: plan.id,
              installmentNumber: index + 1,
              amount: installmentAmount,
              dueDate,
              isPaid: false,
            },
          })
        )
      );

      return plan;
    });

    return paymentPlan as PaymentPlan;
  }

  /**
   * Taksit ödemesi işler
   * 
   * @param installmentId - Taksit ID
   */
  async processInstallment(installmentId: string): Promise<void> {
    const installment = await prisma.paymentInstallment.findUnique({
      where: { id: installmentId },
      include: { paymentPlan: true },
    });

    if (!installment) {
      throw new Error('Taksit bulunamadı');
    }

    if (installment.isPaid) {
      throw new Error('Taksit zaten ödenmiş');
    }

    await prisma.$transaction(async (tx) => {
      // Taksiti ödenmiş olarak işaretle
      await tx.paymentInstallment.update({
        where: { id: installmentId },
        data: {
          isPaid: true,
          paidDate: new Date(),
          paidAmount: installment.amount,
        },
      });

      // Tüm taksitler ödendi mi kontrol et
      const allInstallments = await tx.paymentInstallment.findMany({
        where: { paymentPlanId: installment.paymentPlanId },
      });

      const allPaid = allInstallments.every((inst) => inst.isPaid);

      if (allPaid) {
        // Payment plan'ı tamamlanmış olarak işaretle
        await tx.paymentPlan.update({
          where: { id: installment.paymentPlanId },
          data: { status: PaymentPlanStatus.COMPLETED },
        });
      }
    });
  }

  /**
   * Tarih aralığına göre ödemeleri getirir
   * 
   * @param startDate - Başlangıç tarihi
   * @param endDate - Bitiş tarihi
   * @returns Transaction listesi
   */
  async getPaymentsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]> {
    const transactions = await prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: startDate,
          lte: endDate,
        },
        type: {
          in: [TransactionType.INCOMING_PAYMENT, TransactionType.OUTGOING_PAYMENT],
        },
      },
      orderBy: {
        transactionDate: 'desc',
      },
    });

    return transactions as Transaction[];
  }

  /**
   * Cari hesaba göre ödemeleri getirir
   * 
   * @param accountId - Cari hesap ID
   * @returns Transaction listesi
   */
  async getPaymentsByAccount(accountId: string): Promise<Transaction[]> {
    const transactions = await prisma.transaction.findMany({
      where: {
        currentAccountId: accountId,
        type: {
          in: [TransactionType.INCOMING_PAYMENT, TransactionType.OUTGOING_PAYMENT],
        },
      },
      orderBy: {
        transactionDate: 'desc',
      },
    });

    return transactions as Transaction[];
  }

  /**
   * Bekleyen ödemeleri getirir
   * 
   * @returns Transaction listesi
   */
  async getPendingPayments(): Promise<Transaction[]> {
    const transactions = await prisma.transaction.findMany({
      where: {
        type: {
          in: [TransactionType.INCOMING_PAYMENT, TransactionType.OUTGOING_PAYMENT],
        },
        paymentStatus: PaymentStatus.PENDING,
      },
      orderBy: {
        transactionDate: 'desc',
      },
    });

    return transactions as Transaction[];
  }

  /**
   * Gelen ödemeyi işler (cari hesap ve banka bakiyesi güncelleme)
   * 
   * @param transactionId - Transaction ID
   */
  async processIncomingPayment(transactionId: string): Promise<void> {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new Error('İşlem bulunamadı');
    }

    if (transaction.type !== TransactionType.INCOMING_PAYMENT) {
      throw new Error('Bu işlem gelen ödeme değil');
    }

    // Bu metod sonraki task'lerde implement edilecek
    // Cari hesap bakiyesi güncelleme
    // Banka hesap bakiyesi güncelleme
    // Fatura eşleştirme
  }

  /**
   * Giden ödemeyi işler
   * 
   * @param transactionId - Transaction ID
   */
  async processOutgoingPayment(transactionId: string): Promise<void> {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new Error('İşlem bulunamadı');
    }

    if (transaction.type !== TransactionType.OUTGOING_PAYMENT) {
      throw new Error('Bu işlem giden ödeme değil');
    }

    // Bu metod sonraki task'lerde implement edilecek
    // Onay kontrolü
    // Cari hesap bakiyesi güncelleme
    // Banka hesap bakiyesi güncelleme
  }

  /**
   * Ödemeyi fatura ile eşleştirir
   * 
   * @param transactionId - Transaction ID
   * @param invoiceId - Invoice ID
   */
  async matchPaymentWithInvoice(transactionId: string, invoiceId: string): Promise<void> {
    // Bu metod sonraki task'lerde implement edilecek
    // Fatura durumu güncelleme
    // Kısmi ödeme kontrolü
  }
}

// Singleton instance
export const paymentService = new PaymentService();
