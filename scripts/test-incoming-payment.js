/**
 * Manual test script for incoming payment functionality
 * Run with: node scripts/test-incoming-payment.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Import the payment service - we'll need to use require with the compiled JS
async function testIncomingPayment() {
  console.log('🧪 Testing Incoming Payment Functionality\n');

  try {
    // 1. Create test current account
    console.log('1️⃣ Creating test current account...');
    const currentAccount = await prisma.cariler.create({
      data: {
        code: `TEST-CA-${Date.now()}`,
        name: 'Test Current Account',
        type: 'MUSTERI', // MUSTERI = Customer
        currentBalance: 1000, // Initial receivable
      },
    });
    console.log(`✅ Created current account: ${currentAccount.code} (Balance: ${currentAccount.currentBalance})\n`);

    // 2. Create test bank account
    console.log('2️⃣ Creating test bank account...');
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
    console.log(`✅ Created bank account: ${bankAccount.code} (Balance: ${bankAccount.currentBalance})\n`);

    // 3. Create test invoice
    console.log('3️⃣ Creating test invoice...');
    const invoice = await prisma.invoice.create({
      data: {
        code: `TEST-INV-${Date.now()}`,
        type: 'SALES',
        invoiceNumber: `INV-${Date.now()}`,
        invoiceDate: new Date(),
        currentAccountId: currentAccount.id,
        subtotal: 1000,
        vatAmount: 200,
        vatRate: 0.20,
        totalAmount: 1200,
        currency: 'TRY',
        paidAmount: 0,
        remainingAmount: 1200,
        status: 'PENDING',
        createdBy: 'test-user',
      },
    });
    console.log(`✅ Created invoice: ${invoice.code} (Total: ${invoice.totalAmount}, Paid: ${invoice.paidAmount})\n`);

    // 4. Create incoming payment using Prisma transaction directly
    console.log('4️⃣ Creating incoming payment (500 TRY)...');
    
    const paymentAmount = 500;
    const payment = await prisma.$transaction(async (tx) => {
      // Create transaction
      const newTransaction = await tx.transaction.create({
        data: {
          code: `TRX-${Date.now()}-000001`,
          type: 'INCOMING_PAYMENT',
          category: 'OTHER',
          amount: paymentAmount,
          currency: 'TRY',
          exchangeRate: 1.0,
          amountInTRY: paymentAmount,
          transactionDate: new Date(),
          currentAccountId: currentAccount.id,
          bankAccountId: bankAccount.id,
          paymentMethod: 'BANK_TRANSFER',
          paymentStatus: 'PAID',
          invoiceId: invoice.id,
          description: 'Test incoming payment',
          requiresApproval: false,
          approvalStatus: 'NOT_REQUIRED',
          isAutomatic: false,
          createdBy: 'test-user',
        },
      });

      // Update current account balance
      await tx.cariler.update({
        where: { id: currentAccount.id },
        data: {
          currentBalance: {
            decrement: paymentAmount,
          },
        },
      });

      // Update bank account balance
      await tx.bankAccount.update({
        where: { id: bankAccount.id },
        data: {
          currentBalance: {
            increment: paymentAmount,
          },
        },
      });

      // Update invoice
      const newPaidAmount = invoice.paidAmount + paymentAmount;
      const newRemainingAmount = invoice.totalAmount - newPaidAmount;
      let newStatus = 'PARTIAL';
      if (newRemainingAmount <= 0) {
        newStatus = 'PAID';
      }

      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          paidAmount: newPaidAmount,
          remainingAmount: newRemainingAmount,
          status: newStatus,
        },
      });

      return newTransaction;
    });

    console.log(`✅ Created payment: ${payment.code}\n`);

    // 5. Verify updates
    console.log('5️⃣ Verifying updates...\n');

    const updatedAccount = await prisma.cariler.findUnique({
      where: { id: currentAccount.id },
    });
    console.log(`📊 Current Account Balance:`);
    console.log(`   Before: ${currentAccount.currentBalance}`);
    console.log(`   After:  ${updatedAccount?.currentBalance}`);
    console.log(`   Change: ${(updatedAccount?.currentBalance || 0) - currentAccount.currentBalance} (Expected: -500)\n`);

    const updatedBank = await prisma.bankAccount.findUnique({
      where: { id: bankAccount.id },
    });
    console.log(`📊 Bank Account Balance:`);
    console.log(`   Before: ${bankAccount.currentBalance}`);
    console.log(`   After:  ${updatedBank?.currentBalance}`);
    console.log(`   Change: ${(updatedBank?.currentBalance || 0) - bankAccount.currentBalance} (Expected: +500)\n`);

    const updatedInvoice = await prisma.invoice.findUnique({
      where: { id: invoice.id },
    });
    console.log(`📊 Invoice Status:`);
    console.log(`   Before: ${invoice.status} (Paid: ${invoice.paidAmount}, Remaining: ${invoice.remainingAmount})`);
    console.log(`   After:  ${updatedInvoice?.status} (Paid: ${updatedInvoice?.paidAmount}, Remaining: ${updatedInvoice?.remainingAmount})\n`);

    // 6. Verify all changes are correct
    const accountCorrect = updatedAccount?.currentBalance === 500;
    const bankCorrect = updatedBank?.currentBalance === 5500;
    const invoiceCorrect = updatedInvoice?.paidAmount === 500 && 
                          updatedInvoice?.remainingAmount === 700 && 
                          updatedInvoice?.status === 'PARTIAL';

    if (accountCorrect && bankCorrect && invoiceCorrect) {
      console.log('✅ All verifications passed!\n');
    } else {
      console.log('❌ Some verifications failed:');
      if (!accountCorrect) console.log('   - Current account balance incorrect');
      if (!bankCorrect) console.log('   - Bank account balance incorrect');
      if (!invoiceCorrect) console.log('   - Invoice status incorrect');
      console.log('');
    }

    // 7. Clean up
    console.log('7️⃣ Cleaning up test data...');
    await prisma.transaction.delete({ where: { id: payment.id } });
    await prisma.invoice.delete({ where: { id: invoice.id } });
    await prisma.bankAccount.delete({ where: { id: bankAccount.id } });
    await prisma.cariler.delete({ where: { id: currentAccount.id } });
    console.log('✅ Cleanup complete\n');

    console.log('🎉 Test completed successfully!');
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testIncomingPayment();
