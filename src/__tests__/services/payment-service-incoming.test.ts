import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { prisma } from '@/lib/prisma';
import { paymentService } from '@/lib/services/accounting/payment-service';
import { PaymentMethod } from '@/types/accounting';

describe('PaymentService - Incoming Payment', () => {
  let testCurrentAccountId: string;
  let testBankAccountId: string;
  let testInvoiceId: string;
  let testUserId: string;

  beforeEach(async () => {
    // Create test data
    testUserId = 'test-user-id';

    // Create test current account
    const currentAccount = await prisma.cariler.create({
      data: {
        code: `TEST-CA-${Date.now()}`,
        name: 'Test Current Account',
        type: 'CUSTOMER',
        currentBalance: 1000, // Initial balance (receivable)
      },
    });
    testCurrentAccountId = currentAccount.id;

    // Create test bank account
    const bankAccount = await prisma.bankAccount.create({
      data: {
        code: `TEST-BA-${Date.now()}`,
        name: 'Test Bank Account',
        bankName: 'Test Bank',
        accountNumber: '1234567890',
        accountType: 'CHECKING',
        currency: 'TRY',
        currentBalance: 5000,
      },
    });
    testBankAccountId = bankAccount.id;

    // Create test invoice
    const invoice = await prisma.invoice.create({
      data: {
        code: `TEST-INV-${Date.now()}`,
        type: 'SALES',
        invoiceNumber: `INV-${Date.now()}`,
        invoiceDate: new Date(),
        currentAccountId: testCurrentAccountId,
        subtotal: 1000,
        vatAmount: 200,
        vatRate: 0.20,
        totalAmount: 1200,
        currency: 'TRY',
        paidAmount: 0,
        remainingAmount: 1200,
        status: 'PENDING',
        createdBy: testUserId,
      },
    });
    testInvoiceId = invoice.id;
  });

  afterEach(async () => {
    // Clean up test data
    await prisma.transaction.deleteMany({
      where: {
        createdBy: testUserId,
      },
    });

    if (testInvoiceId) {
      await prisma.invoice.delete({
        where: { id: testInvoiceId },
      });
    }

    if (testBankAccountId) {
      await prisma.bankAccount.delete({
        where: { id: testBankAccountId },
      });
    }

    if (testCurrentAccountId) {
      await prisma.cariler.delete({
        where: { id: testCurrentAccountId },
      });
    }
  });

  it('should create incoming payment and update current account balance', async () => {
    const paymentAmount = 500;

    const transaction = await paymentService.createIncomingPayment({
      amount: paymentAmount,
      currency: 'TRY',
      date: new Date(),
      currentAccountId: testCurrentAccountId,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Test incoming payment',
      userId: testUserId,
    });

    expect(transaction).toBeDefined();
    expect(transaction.amount).toBe(paymentAmount);
    expect(transaction.type).toBe('INCOMING_PAYMENT');

    // Verify current account balance decreased (receivable decreased)
    const updatedAccount = await prisma.cariler.findUnique({
      where: { id: testCurrentAccountId },
    });
    expect(updatedAccount?.currentBalance).toBe(1000 - paymentAmount);
  });

  it('should create incoming payment and update bank account balance', async () => {
    const paymentAmount = 500;

    const transaction = await paymentService.createIncomingPayment({
      amount: paymentAmount,
      currency: 'TRY',
      date: new Date(),
      currentAccountId: testCurrentAccountId,
      bankAccountId: testBankAccountId,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Test incoming payment with bank',
      userId: testUserId,
    });

    expect(transaction).toBeDefined();

    // Verify bank account balance increased
    const updatedBankAccount = await prisma.bankAccount.findUnique({
      where: { id: testBankAccountId },
    });
    expect(updatedBankAccount?.currentBalance).toBe(5000 + paymentAmount);
  });

  it('should create incoming payment and match with invoice', async () => {
    const paymentAmount = 600;

    const transaction = await paymentService.createIncomingPayment({
      amount: paymentAmount,
      currency: 'TRY',
      date: new Date(),
      currentAccountId: testCurrentAccountId,
      bankAccountId: testBankAccountId,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Test incoming payment with invoice',
      invoiceId: testInvoiceId,
      userId: testUserId,
    });

    expect(transaction).toBeDefined();
    expect(transaction.invoiceId).toBe(testInvoiceId);

    // Verify invoice status updated
    const updatedInvoice = await prisma.invoice.findUnique({
      where: { id: testInvoiceId },
    });
    expect(updatedInvoice?.paidAmount).toBe(paymentAmount);
    expect(updatedInvoice?.remainingAmount).toBe(1200 - paymentAmount);
    expect(updatedInvoice?.status).toBe('PARTIAL');
  });

  it('should mark invoice as PAID when full payment received', async () => {
    const paymentAmount = 1200; // Full invoice amount

    const transaction = await paymentService.createIncomingPayment({
      amount: paymentAmount,
      currency: 'TRY',
      date: new Date(),
      currentAccountId: testCurrentAccountId,
      bankAccountId: testBankAccountId,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Test full payment',
      invoiceId: testInvoiceId,
      userId: testUserId,
    });

    expect(transaction).toBeDefined();

    // Verify invoice marked as PAID
    const updatedInvoice = await prisma.invoice.findUnique({
      where: { id: testInvoiceId },
    });
    expect(updatedInvoice?.paidAmount).toBe(paymentAmount);
    expect(updatedInvoice?.remainingAmount).toBe(0);
    expect(updatedInvoice?.status).toBe('PAID');
  });

  it('should handle all operations in a transaction', async () => {
    const paymentAmount = 500;

    // Get initial balances
    const initialAccount = await prisma.cariler.findUnique({
      where: { id: testCurrentAccountId },
    });
    const initialBank = await prisma.bankAccount.findUnique({
      where: { id: testBankAccountId },
    });
    const initialInvoice = await prisma.invoice.findUnique({
      where: { id: testInvoiceId },
    });

    const transaction = await paymentService.createIncomingPayment({
      amount: paymentAmount,
      currency: 'TRY',
      date: new Date(),
      currentAccountId: testCurrentAccountId,
      bankAccountId: testBankAccountId,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Test transaction consistency',
      invoiceId: testInvoiceId,
      userId: testUserId,
    });

    expect(transaction).toBeDefined();

    // Verify all updates happened
    const updatedAccount = await prisma.cariler.findUnique({
      where: { id: testCurrentAccountId },
    });
    const updatedBank = await prisma.bankAccount.findUnique({
      where: { id: testBankAccountId },
    });
    const updatedInvoice = await prisma.invoice.findUnique({
      where: { id: testInvoiceId },
    });

    expect(updatedAccount?.currentBalance).toBe(
      (initialAccount?.currentBalance || 0) - paymentAmount
    );
    expect(updatedBank?.currentBalance).toBe(
      (initialBank?.currentBalance || 0) + paymentAmount
    );
    expect(updatedInvoice?.paidAmount).toBe(
      (initialInvoice?.paidAmount || 0) + paymentAmount
    );
  });
});
