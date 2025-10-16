import prisma from '../src/lib/prisma'

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create some sample current accounts
  const accounts = await Promise.all([
    prisma.currentAccount.create({
      data: {
        code: 'MSTRI001',
        name: 'Acme Şirketleri A.Ş.',
        type: 'CUSTOMER',
        status: 'ACTIVE',
        category: 'A_CLASS',
        riskLevel: 'LOW',
        phone: '+90 212 555 0001',
        mobile: '+90 532 555 0001',
        email: 'info@acme.com.tr',
        website: 'https://www.acme.com.tr',
        billingCity: 'İstanbul',
        billingCountry: 'Türkiye',
        taxNumber: '1234567890',
        taxOffice: 'Beşiktaş',
        creditLimit: 100000,
        paymentTermDays: 30,
        currentBalance: 15000,
        isActive: true,
        notes: 'Önemli müşteri - özel fiyat listesi uygulanır'
      }
    }),
    prisma.currentAccount.create({
      data: {
        code: 'TDR001',
        name: 'Teknoloji Tedarik Ltd. Şti.',
        type: 'SUPPLIER',
        status: 'ACTIVE',
        category: 'REGULAR',
        riskLevel: 'LOW',
        phone: '+90 216 444 0002',
        email: 'satis@tektedarik.com',
        billingCity: 'İstanbul',
        billingCountry: 'Türkiye',
        taxNumber: '9876543210',
        taxOffice: 'Kadıköy',
        creditLimit: 50000,
        paymentTermDays: 45,
        currentBalance: -8500,
        isActive: true,
        notes: 'Ana tedarikçimiz - kaliteli ürünler'
      }
    }),
    prisma.currentAccount.create({
      data: {
        code: 'MSTRI002',
        name: 'Beta İnşaat San. ve Tic. A.Ş.',
        type: 'BOTH',
        status: 'ACTIVE',
        category: 'B_CLASS',
        riskLevel: 'MEDIUM',
        phone: '+90 312 333 0003',
        email: 'muhasebe@betainsaat.com',
        billingCity: 'Ankara',
        billingCountry: 'Türkiye',
        taxNumber: '5555666677',
        taxOffice: 'Çankaya',
        creditLimit: 75000,
        paymentTermDays: 30,
        currentBalance: 2500,
        isActive: true,
        notes: 'Hem alım hem satım yapılan firma'
      }
    })
  ])

  console.log(`✅ Created ${accounts.length} sample accounts`)

  // Create some sample movements for the first account
  const movements = await Promise.all([
    prisma.currentAccountMovement.create({
      data: {
        currentAccountId: accounts[0].id,
        type: 'CREDIT',
        description: 'Fatura No: FAT2024001',
        amount: 12000,
        date: new Date('2024-10-01'),
        dueDate: new Date('2024-10-31'),
        documentType: 'INVOICE',
        documentNumber: 'FAT2024001',
        paymentMethod: 'BANK_TRANSFER',
        category: 'SATIŞ',
        isPaid: false,
        notes: 'Aylık hizmet bedeli'
      }
    }),
    prisma.currentAccountMovement.create({
      data: {
        currentAccountId: accounts[0].id,
        type: 'CREDIT',
        description: 'Fatura No: FAT2024002',
        amount: 8500,
        date: new Date('2024-10-15'),
        dueDate: new Date('2024-11-15'),
        documentType: 'INVOICE',
        documentNumber: 'FAT2024002',
        paymentMethod: 'CREDIT_CARD',
        category: 'SATIŞ',
        isPaid: false,
        notes: 'Ek hizmet ücreti'
      }
    }),
    prisma.currentAccountMovement.create({
      data: {
        currentAccountId: accounts[0].id,
        type: 'DEBIT',
        description: 'Tahsilat - Banka Havalesi',
        amount: 5500,
        date: new Date('2024-10-10'),
        documentType: 'COLLECTION',
        documentNumber: 'THS2024001',
        paymentMethod: 'BANK_TRANSFER',
        category: 'TAHSİLAT',
        isPaid: true,
        notes: 'Kısmi ödeme alındı'
      }
    })
  ])

  console.log(`✅ Created ${movements.length} sample movements`)

  // Create movements for supplier account
  const supplierMovements = await Promise.all([
    prisma.currentAccountMovement.create({
      data: {
        currentAccountId: accounts[1].id,
        type: 'DEBIT',
        description: 'Malzeme Alımı - FAT-TDK001',
        amount: 15000,
        date: new Date('2024-10-05'),
        dueDate: new Date('2024-11-19'),
        documentType: 'INVOICE',
        documentNumber: 'FAT-TDK001',
        paymentMethod: 'BANK_TRANSFER',
        category: 'ALIM',
        isPaid: false,
        notes: 'Teknik malzeme alımı'
      }
    }),
    prisma.currentAccountMovement.create({
      data: {
        currentAccountId: accounts[1].id,
        type: 'CREDIT',
        description: 'Ödeme - Banka Havalesi',
        amount: 6500,
        date: new Date('2024-10-12'),
        documentType: 'PAYMENT_ORDER',
        documentNumber: 'ODM2024001',
        paymentMethod: 'BANK_TRANSFER',
        category: 'ÖDEME',
        isPaid: true,
        notes: 'Kısmi ödeme yapıldı'
      }
    })
  ])

  console.log(`✅ Created ${supplierMovements.length} supplier movements`)

  console.log('🎉 Database seeding completed successfully!')
  
  // Print summary
  const totalAccounts = await prisma.currentAccount.count()
  const totalMovements = await prisma.currentAccountMovement.count()
  console.log(`📊 Summary: ${totalAccounts} accounts, ${totalMovements} movements`)
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })