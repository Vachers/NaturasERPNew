import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')
  
  // Clear existing data
  console.log('🧹 Clearing existing data...')
  await prisma.account_activities.deleteMany({})
  await prisma.account_relationships.deleteMany({})
  await prisma.account_communications.deleteMany({})
  await prisma.account_documents.deleteMany({})
  await prisma.account_contacts.deleteMany({})
  await prisma.cari_movements.deleteMany({})
  await prisma.cariler.deleteMany({})
  
  // Create accounts using only existing schema fields
  console.log('👥 Creating current accounts...')
  
  const accounts = await Promise.all([
    prisma.cariler.create({
      data: {
        id: 'cari_1729477400001',
        code: 'MSTR001',
        name: 'ABC Tekstil Ltd. Şti.',
        type: 'MUSTERI',
        taxNumber: '1234567890',
        taxOffice: 'Kadıköy',
        billingFullAddress: 'Atatürk Cad. No:123 Kadıköy/İstanbul',
        phone: '+90 216 555 0101',
        email: 'info@abctekstil.com.tr',
        website: 'www.abctekstil.com.tr',
        contactPerson: 'Ahmet Yılmaz',
        creditLimit: 50000,
        currentBalance: 15750,
        isActive: true,
        notes: 'Düzenli müşteri - Ödeme performansı iyi',
        updatedAt: new Date(),
      }
    }),
    
    prisma.cariler.create({
      data: {
        id: 'cari_1729477400002',
        code: 'TDRC001',
        name: 'XYZ Kimya San. ve Tic. A.Ş.',
        type: 'TEDARIKCI',
        taxNumber: '9876543210',
        taxOffice: 'Beyoğlu',
        billingFullAddress: 'Sanayi Sitesi 5. Blok No:42 Beyoğlu/İstanbul',
        phone: '+90 212 555 0202',
        email: 'satis@xyzkimya.com.tr',
        website: 'www.xyzkimya.com.tr',
        contactPerson: 'Fatma Özkan',
        creditLimit: 75000,
        currentBalance: -25000,
        isActive: true,
        notes: 'Ana tedarikçi - Kaliteli ürünler',
        updatedAt: new Date(),
      }
    }),
    
    prisma.cariler.create({
      data: {
        id: 'cari_1729477400003',
        code: 'MSTR002',
        name: 'DEF İnşaat Ltd. Şti.',
        type: 'MUSTERI',
        taxNumber: '5555666677',
        taxOffice: 'Ümraniye',
        billingFullAddress: 'OSB 3. Cadde No:78 Ümraniye/İstanbul',
        phone: '+90 216 555 0303',
        email: 'muhasebe@definsaat.com.tr',
        contactPerson: 'Mehmet Kaya',
        creditLimit: 100000,
        currentBalance: 32500,
        isActive: true,
        notes: 'Büyük proje müşterisi',
        updatedAt: new Date(),
      }
    }),
    
    prisma.cariler.create({
      data: {
        id: 'cari_1729477400004',
        code: 'TDRC002',
        name: 'GHI Makina Sanayi A.Ş.',
        type: 'TEDARIKCI',
        taxNumber: '3333444455',
        taxOffice: 'Pendik',
        billingFullAddress: 'Makina Sitesi B Blok No:15 Pendik/İstanbul',
        phone: '+90 216 555 0404',
        email: 'info@ghimakina.com.tr',
        contactPerson: 'Ayşe Demir',
        creditLimit: 40000,
        currentBalance: -8750,
        isActive: true,
        notes: 'Makina ve ekipman tedarikçisi',
        updatedAt: new Date(),
      }
    }),
    
    prisma.cariler.create({
      data: {
        id: 'cari_1729477400005',
        code: 'PERS001',
        name: 'Zeynep Arslan',
        type: 'PERSONEL',
        taxNumber: '12345678901',
        taxOffice: 'Maltepe',
        billingFullAddress: 'Çamlık Mah. No:45 Maltepe/İstanbul',
        phone: '+90 535 555 0505',
        email: 'zeynep.arslan@firma.com.tr',
        contactPerson: 'Zeynep Arslan',
        creditLimit: 5000,
        currentBalance: 2500,
        isActive: true,
        notes: 'Muhasebe departmanı personeli',
        updatedAt: new Date(),
      }
    }),
    
    prisma.cariler.create({
      data: {
        id: 'cari_1729477400006',
        code: 'MSTR003',
        name: 'JKL Gıda Pazarlama Ltd.',
        type: 'MUSTERI',
        taxNumber: '7777888899',
        taxOffice: 'Şişli',
        billingFullAddress: 'Merkez Mah. Ticaret Sok. No:12 Şişli/İstanbul',
        phone: '+90 212 555 0606',
        email: 'siparis@jklgida.com.tr',
        contactPerson: 'Osman Çelik',
        creditLimit: 30000,
        currentBalance: 12250,
        isActive: true,
        notes: 'Gıda sektörü müşterisi',
        updatedAt: new Date(),
      }
    })
  ])
  
  console.log(`✅ Created ${accounts.length} accounts`)
  
  // Create movements using only existing schema fields
  console.log('💰 Creating account movements...')
  
  const movements = await Promise.all([
    prisma.cari_movements.create({
      data: {
        id: 'mov_1729477400001',
        type: 'BORC',
        cariId: accounts[0].id, // ABC Tekstil
        description: 'Fatura No: FAT2024001 - Tekstil ürünleri satışı',
        amount: 18500,
        date: new Date('2024-10-01'),
        reference: 'FAT2024001',
      }
    }),
    
    prisma.cari_movements.create({
      data: {
        id: 'mov_1729477400002',
        type: 'ALACAK',
        cariId: accounts[0].id, // ABC Tekstil
        description: 'Tahsilat - Banka havalesi',
        amount: 2750,
        date: new Date('2024-10-05'),
        reference: 'TAH001',
      }
    }),
    
    prisma.cari_movements.create({
      data: {
        id: 'mov_1729477400003',
        type: 'ALACAK',
        cariId: accounts[1].id, // XYZ Kimya
        description: 'Fatura No: FAT2024002 - Kimyasal madde alımı',
        amount: 25000,
        date: new Date('2024-10-15'),
        reference: 'FAT2024002',
      }
    }),
    
    prisma.cari_movements.create({
      data: {
        id: 'mov_1729477400004',
        type: 'BORC',
        cariId: accounts[2].id, // DEF İnşaat
        description: 'Fatura No: FAT2024003 - İnşaat malzemeleri',
        amount: 32500,
        date: new Date('2024-10-05'),
        reference: 'FAT2024003',
      }
    }),
    
    prisma.cari_movements.create({
      data: {
        id: 'mov_1729477400005',
        type: 'ALACAK',
        cariId: accounts[3].id, // GHI Makina
        description: 'Ödeme emri - Makina alımı',
        amount: 8750,
        date: new Date('2024-10-20'),
        reference: 'OD001',
      }
    }),
    
    prisma.cari_movements.create({
      data: {
        id: 'mov_1729477400006',
        type: 'BORC',
        cariId: accounts[4].id, // Zeynep Arslan
        description: 'Personel avansı',
        amount: 2500,
        date: new Date('2024-10-08'),
        reference: 'AVS001',
      }
    })
  ])
  
  console.log(`✅ Created ${movements.length} movements`)

  // Create account contacts
  console.log('👥 Creating account contacts...')
  
  const contacts = await Promise.all([
    // ABC Tekstil contacts
    prisma.account_contacts.create({
      data: {
        accountId: accounts[0].id,
        firstName: 'Ahmet',
        lastName: 'Yılmaz',
        title: 'Genel Müdür',
        department: 'Yönetim',
        role: 'ANA_KISI',
        email: 'ahmet@abctekstil.com.tr',
        phone: '+90 216 555 0101',
        mobile: '+90 532 123 4567',
        isPrimary: true,
        isActive: true,
        createdBy: 'system',
        createdByName: 'Sistem',
      }
    }),
    prisma.account_contacts.create({
      data: {
        accountId: accounts[0].id,
        firstName: 'Elif',
        lastName: 'Kaya',
        title: 'Muhasebe Müdürü',
        department: 'Muhasebe',
        role: 'MUHASEBE',
        email: 'elif@abctekstil.com.tr',
        phone: '+90 216 555 0102',
        mobile: '+90 532 123 4568',
        isActive: true,
        createdBy: 'system',
        createdByName: 'Sistem',
      }
    }),
    
    // XYZ Kimya contacts
    prisma.account_contacts.create({
      data: {
        accountId: accounts[1].id,
        firstName: 'Fatma',
        lastName: 'Özkan',
        title: 'Satış Müdürü',
        department: 'Satış',
        role: 'SATIS',
        email: 'fatma@xyzkimya.com.tr',
        phone: '+90 212 555 0202',
        mobile: '+90 532 234 5678',
        isPrimary: true,
        isActive: true,
        createdBy: 'system',
        createdByName: 'Sistem',
      }
    }),
    
    // DEF İnşaat contacts
    prisma.account_contacts.create({
      data: {
        accountId: accounts[2].id,
        firstName: 'Mehmet',
        lastName: 'Kaya',
        title: 'Proje Müdürü',
        department: 'Proje',
        role: 'YONETIM',
        email: 'mehmet@definsaat.com.tr',
        phone: '+90 216 555 0303',
        mobile: '+90 532 345 6789',
        isPrimary: true,
        isActive: true,
        createdBy: 'system',
        createdByName: 'Sistem',
      }
    }),
  ])

  console.log(`✅ Created ${contacts.length} contacts`)

  // Create account documents
  console.log('📁 Creating account documents...')
  
  const documents = await Promise.all([
    prisma.account_documents.create({
      data: {
        accountId: accounts[0].id,
        fileName: 'abc_tekstil_vergi_levhasi.pdf',
        originalFileName: 'ABC Tekstil Vergi Levhası.pdf',
        fileSize: 256000,
        fileType: 'application/pdf',
        filePath: '/documents/abc_tekstil_vergi_levhasi.pdf',
        category: 'VERGI_BELGESI',
        description: 'ABC Tekstil vergi levhası kopyası',
        isPublic: false,
        uploadedBy: 'admin',
        uploadedByName: 'Sistem Yöneticisi',
      }
    }),
    prisma.account_documents.create({
      data: {
        accountId: accounts[0].id,
        fileName: 'abc_tekstil_imza_sirkuleri.pdf',
        originalFileName: 'ABC Tekstil İmza Sirküleri.pdf',
        fileSize: 512000,
        fileType: 'application/pdf',
        filePath: '/documents/abc_tekstil_imza_sirkuleri.pdf',
        category: 'SOZLESME',
        description: 'Yetkili imza sirküleri',
        isPublic: false,
        uploadedBy: 'admin',
        uploadedByName: 'Sistem Yöneticisi',
      }
    }),
    prisma.account_documents.create({
      data: {
        accountId: accounts[1].id,
        fileName: 'xyz_kimya_katalog_2024.pdf',
        originalFileName: 'XYZ Kimya Ürün Kataloğu 2024.pdf',
        fileSize: 1024000,
        fileType: 'application/pdf',
        filePath: '/documents/xyz_kimya_katalog_2024.pdf',
        category: 'OTHER',
        description: 'XYZ Kimya ürün kataloğu 2024',
        isPublic: true,
        uploadedBy: 'admin',
        uploadedByName: 'Sistem Yöneticisi',
      }
    }),
  ])

  console.log(`✅ Created ${documents.length} documents`)

  // Create account communications
  console.log('💬 Creating communications...')
  
  const communications = await Promise.all([
    prisma.account_communications.create({
      data: {
        accountId: accounts[0].id,
        type: 'TELEFON_GORUSMESI',
        direction: 'GIDEN',
        subject: 'Ödeme planı görüşmesi',
        content: 'Müşteri ile vadesi geçen ödemeler hakkında görüşme yapıldı. 3 taksit halinde ödeme planı kararlaştırıldı.',
        participantName: 'Ahmet Yılmaz',
        participantPhone: '+90 532 123 4567',
        duration: 15,
        completedAt: new Date(),
        status: 'TAMAMLANDI',
        priority: 'YUKSEK',
        followUpRequired: true,
        followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        followUpCompleted: false,
        reminderSet: true,
        reminderDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        outcome: 'Pozitif - Ödeme planı kabul edildi',
        nextAction: 'İlk taksit ödemesini takip et',
        createdBy: 'user-1',
        createdByName: 'Mehmet Öztürk',
      }
    }),
    prisma.account_communications.create({
      data: {
        accountId: accounts[1].id,
        type: 'EMAIL',
        direction: 'GELEN',
        subject: 'Yeni ürün teklifleri',
        content: 'Tedarikçimizden gelen yeni kimyasal ürün teklifleri.',
        participantName: 'Fatma Özkan',
        participantEmail: 'fatma@xyzkimya.com.tr',
        status: 'TAMAMLANDI',
        priority: 'NORMAL',
        followUpRequired: false,
        followUpCompleted: false,
        reminderSet: false,
        createdBy: 'user-2',
        createdByName: 'Ayşe Kaya',
      }
    }),
  ])

  console.log(`✅ Created ${communications.length} communications`)

  // Create account relationships
  console.log('🔗 Creating relationships...')
  
  const relationships = await Promise.all([
    prisma.account_relationships.create({
      data: {
        fromAccountId: accounts[0].id, // ABC Tekstil
        toAccountId: accounts[1].id,   // XYZ Kimya
        type: 'SUPPLIER',
        description: 'Ana kimyasal tedarikçi ilişkisi',
        strength: 'STRONG',
        status: 'ACTIVE',
        establishedDate: new Date('2023-01-01'),
        lastInteractionDate: new Date(),
        createdBy: 'system',
        createdByName: 'Sistem',
      }
    }),
    prisma.account_relationships.create({
      data: {
        fromAccountId: accounts[2].id, // DEF İnşaat
        toAccountId: accounts[0].id,   // ABC Tekstil
        type: 'CUSTOMER',
        description: 'İnşaat tekstil ürünleri müşterisi',
        strength: 'MEDIUM',
        status: 'ACTIVE',
        establishedDate: new Date('2023-06-01'),
        lastInteractionDate: new Date(),
        createdBy: 'system',
        createdByName: 'Sistem',
      }
    }),
  ])

  console.log(`✅ Created ${relationships.length} relationships`)

  // Create account activities
  console.log('📊 Creating activities...')
  
  const activities = await Promise.all([
    prisma.account_activities.create({
      data: {
        accountId: accounts[0].id,
        type: 'ODEME_ALINDI',
        category: 'MALI',
        title: 'Ödeme Alındı',
        description: 'Fatura #FAT2024001 için ödeme alındı',
        amount: 2750,
        currency: 'TRY',
        referenceId: 'payment-123',
        referenceType: 'PAYMENT',
        documentNumber: 'FAT2024001',
        status: 'BASARILI',
        priority: 'ORTA',
        userId: 'user-1',
        userName: 'Mehmet Öztürk',
        userRole: 'Muhasebe Uzmanı',
        completedAt: new Date(),
        tags: '["ödeme", "fatura"]',
      }
    }),
    prisma.account_activities.create({
      data: {
        accountId: accounts[0].id,
        type: 'BELGE_YUKLENDI',
        category: 'BELGE',
        title: 'Belge Yüklendi',
        description: 'İmza sirküleri belgesi yüklendi',
        referenceId: 'doc-456',
        referenceType: 'DOCUMENT',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: 'admin',
        userName: 'Sistem Yöneticisi',
        userRole: 'Admin',
        completedAt: new Date(),
        tags: '["belge", "imza"]',
      }
    }),
    prisma.account_activities.create({
      data: {
        accountId: accounts[1].id,
        type: 'ILETISIM_GONDERILDI',
        category: 'ILETISIM',
        title: 'E-posta Gönderildi',
        description: 'Ürün katalog bilgileri e-posta ile gönderildi',
        referenceId: 'email-789',
        referenceType: 'EMAIL',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: 'system',
        userName: 'Sistem',
        userRole: 'Otomatik',
        completedAt: new Date(),
        tags: '["e-posta", "katalog"]',
      }
    }),
  ])

  console.log(`✅ Created ${activities.length} activities`)
  
  // Generate summary statistics
  const totalAccounts = await prisma.cariler.count()
  const totalMovements = await prisma.cari_movements.count()
  const totalContacts = await prisma.account_contacts.count()
  const totalDocuments = await prisma.account_documents.count()
  const totalCommunications = await prisma.account_communications.count()
  const totalRelationships = await prisma.account_relationships.count()
  const totalActivities = await prisma.account_activities.count()
  const activeAccounts = await prisma.cariler.count({ where: { isActive: true } })
  const customerCount = await prisma.cariler.count({ where: { type: 'MUSTERI' } })
  const supplierCount = await prisma.cariler.count({ where: { type: 'TEDARIKCI' } })
  
  console.log('\n🎉 Database seeding completed successfully!')
  console.log('📊 Summary Statistics:')
  console.log(`   • Total Accounts: ${totalAccounts}`)
  console.log(`   • Active Accounts: ${activeAccounts}`)
  console.log(`   • Customers: ${customerCount}`)
  console.log(`   • Suppliers: ${supplierCount}`)
  console.log(`   • Total Movements: ${totalMovements}`)
  console.log(`   • Total Contacts: ${totalContacts}`)
  console.log(`   • Total Documents: ${totalDocuments}`)
  console.log(`   • Total Communications: ${totalCommunications}`)
  console.log(`   • Total Relationships: ${totalRelationships}`)
  console.log(`   • Total Activities: ${totalActivities}`)
  console.log('\n✨ Ready for testing!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })