import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seed verisi başlatılıyor...')

  // 1. System Settings
  console.log('⚙️ Sistem ayarları oluşturuluyor...')
  const systemSettings = [
    {
      key: 'company_name',
      value: 'Pareto Global Trading',
      description: 'Şirket adı',
      category: 'company',
      isSystem: true
    },
    {
      key: 'company_logo',
      value: '/logo.svg',
      description: 'Şirket logosu',
      category: 'company',
      isSystem: false
    },
    {
      key: 'default_currency',
      value: 'TRY',
      description: 'Varsayılan para birimi',
      category: 'financial',
      isSystem: true
    },
    {
      key: 'default_vat_rate',
      value: '0.20',
      description: 'Varsayılan KDV oranı',
      category: 'financial',
      isSystem: false
    }
  ]

  for (const setting of systemSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting
    })
  }

  // 2. Admin User
  console.log('👤 Admin kullanıcısı oluşturuluyor...')
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@paretoerp.com' },
    update: {},
    create: {
      email: 'admin@paretoerp.com',
      name: 'System Administrator',
      password: '$2a$10$rOGVvUWp.i8/8eVK8K8z6.8K8K8K8K8K8K8K8K8K8K8K8K8K8K8', // 'admin123'
      role: 'ADMIN',
      isActive: true
    }
  })

  // 3. Warehouses
  console.log('🏪 Depolar oluşturuluyor...')
  const warehouses = [
    {
      name: 'Ana Depo',
      code: 'ANA-DEPO',
      address: 'Merkez Mah. Sanayi Cad. No:1 İstanbul',
      capacity: 10000,
      isActive: true
    },
    {
      name: 'Yedek Depo',
      code: 'YEDEK-DEPO',
      address: 'Organize Sanayi Bölgesi 2. Cad. No:15 İstanbul',
      capacity: 5000,
      isActive: true
    }
  ]

  const createdWarehouses = []
  for (const warehouse of warehouses) {
    const created = await prisma.warehouse.upsert({
      where: { code: warehouse.code },
      update: {},
      create: warehouse
    })
    createdWarehouses.push(created)
  }

  // 4. Product Categories & Products
  console.log('📦 Ürünler oluşturuluyor...')
  const products = [
    {
      code: 'PRD-001',
      name: 'Balık Unu Premium',
      category: 'Protein Kaynağı',
      unit: 'KG',
      price: 15.50,
      cost: 12.00,
      description: 'Yüksek protein oranına sahip premium balık unu',
      isActive: true
    },
    {
      code: 'PRD-002',
      name: 'Soya Unu',
      category: 'Protein Kaynağı', 
      unit: 'KG',
      price: 8.75,
      cost: 7.20,
      description: 'Doğal soya fasulyesinden elde edilmiş un',
      isActive: true
    },
    {
      code: 'PRD-003',
      name: 'Mısır Unu',
      category: 'Karbonhidrat Kaynağı',
      unit: 'KG',
      price: 5.25,
      cost: 4.10,
      description: 'İnce öğütülmüş mısır unu',
      isActive: true
    },
    {
      code: 'PRD-004',
      name: 'Balık Yağı',
      category: 'Yağ Kaynağı',
      unit: 'LT',
      price: 25.00,
      cost: 20.00,
      description: 'Omega-3 açısından zengin balık yağı',
      isActive: true
    },
    {
      code: 'PRD-005',
      name: 'Vitamin Premiks',
      category: 'Vitamin-Mineral',
      unit: 'KG',
      price: 45.00,
      cost: 35.00,
      description: 'A, D3, E vitaminleri karışımı',
      isActive: true
    }
  ]

  const createdProducts = []
  for (const product of products) {
    const created = await prisma.product.upsert({
      where: { code: product.code },
      update: {},
      create: product
    })
    createdProducts.push(created)
  }

  // 5. Initial Stock Data
  console.log('📊 Başlangıç stokları oluşturuluyor...')
  const stockData = [
    { productIndex: 0, warehouseIndex: 0, quantity: 500, minLevel: 100, maxLevel: 1000 },
    { productIndex: 1, warehouseIndex: 0, quantity: 750, minLevel: 150, maxLevel: 1500 },
    { productIndex: 2, warehouseIndex: 0, quantity: 1000, minLevel: 200, maxLevel: 2000 },
    { productIndex: 3, warehouseIndex: 1, quantity: 200, minLevel: 50, maxLevel: 500 },
    { productIndex: 4, warehouseIndex: 1, quantity: 100, minLevel: 25, maxLevel: 200 },
  ]

  for (const stock of stockData) {
    const stockRecord = await prisma.stock.create({
      data: {
        productId: createdProducts[stock.productIndex].id,
        warehouseId: createdWarehouses[stock.warehouseIndex].id,
        quantity: stock.quantity,
        minLevel: stock.minLevel,
        maxLevel: stock.maxLevel,
        unit: createdProducts[stock.productIndex].unit,
        location: `Raf-${Math.floor(Math.random() * 100) + 1}`
      }
    })

    // İlk stok hareketi oluştur
    await prisma.stockMovement.create({
      data: {
        stockId: stockRecord.id,
        type: 'IN',
        quantity: stock.quantity,
        description: 'İlk stok girişi - Sistem başlatma',
        reference: 'INITIAL_STOCK'
      }
    })
  }

  // 6. Sample Employees
  console.log('👥 Örnek çalışanlar oluşturuluyor...')
  const employees = [
    {
      code: 'EMP-001',
      name: 'Ahmet Yılmaz',
      email: 'ahmet.yilmaz@paretoerp.com',
      phone: '+90 532 123 4567',
      position: 'Üretim Müdürü',
      department: 'Üretim',
      salary: 15000,
      hireDate: new Date('2022-01-15'),
      isActive: true
    },
    {
      code: 'EMP-002',
      name: 'Fatma Demir',
      email: 'fatma.demir@paretoerp.com',
      phone: '+90 535 987 6543',
      position: 'Laborant',
      department: 'Kalite Kontrol',
      salary: 8500,
      hireDate: new Date('2022-03-20'),
      isActive: true
    },
    {
      code: 'EMP-003',
      name: 'Mehmet Öztürk',
      email: 'mehmet.ozturk@paretoerp.com',
      phone: '+90 533 456 7890',
      position: 'Depo Sorumlusu',
      department: 'Lojistik',
      salary: 9000,
      hireDate: new Date('2021-11-10'),
      isActive: true
    }
  ]

  const createdEmployees = []
  for (const employee of employees) {
    const created = await prisma.employee.upsert({
      where: { code: employee.code },
      update: {},
      create: employee
    })
    createdEmployees.push(created)
  }

  // 7. Sample Customer Accounts
  console.log('🏢 Örnek cari hesaplar oluşturuluyor...')
  const accounts = [
    {
      code: 'CUST-001',
      name: 'ABC Hayvan Yemi San. Tic. Ltd. Şti.',
      type: 'MUSTERI',
      phone: '+90 212 555 0001',
      email: 'info@abchayvan.com',
      taxNumber: '1234567890',
      taxOffice: 'Büyükçekmece',
      billingCity: 'İstanbul',
      creditLimit: 100000,
      isActive: true
    },
    {
      code: 'SUPP-001', 
      name: 'XYZ Balık Unu Üreticileri A.Ş.',
      type: 'TEDARIKCI',
      phone: '+90 232 555 0002',
      email: 'satis@xyzbalik.com',
      taxNumber: '0987654321',
      taxOffice: 'Konak',
      billingCity: 'İzmir',
      creditLimit: 250000,
      isActive: true
    }
  ]

  const createdAccounts = []
  for (const account of accounts) {
    const created = await prisma.cariler.upsert({
      where: { code: account.code },
      update: {},
      create: account
    })
    createdAccounts.push(created)
  }

  // 8. Sample Production Records
  console.log('🏭 Örnek üretim kayıtları oluşturuluyor...')
  const productions = [
    {
      code: 'PROD-001',
      productId: createdProducts[0].id, // Balık Unu Premium
      quantity: 1000,
      plannedDate: new Date('2024-01-15'),
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-01-16'),
      status: 'COMPLETED',
      cost: 12000,
      notes: 'Normal üretim süreci'
    },
    {
      code: 'PROD-002',
      productId: createdProducts[1].id, // Soya Unu
      quantity: 1500,
      plannedDate: new Date('2024-01-20'),
      startDate: new Date('2024-01-20'),
      status: 'IN_PROGRESS',
      cost: 10800,
      notes: 'Devam eden üretim'
    }
  ]

  for (const production of productions) {
    await prisma.production.upsert({
      where: { code: production.code },
      update: {},
      create: production
    })
  }

  // 9. Sample Lab Results
  console.log('🔬 Örnek laboratuvar sonuçları oluşturuluyor...')
  const labResults = [
    {
      code: 'LAB-001',
      productId: createdProducts[0].id,
      testDate: new Date('2024-01-16'),
      result: 'Protein: %65, Yağ: %8, Nem: %10 - Standartlara uygun',
      status: 'PASSED',
      testedBy: 'Fatma Demir',
      notes: 'Tüm parametreler normal aralıkta'
    },
    {
      code: 'LAB-002',
      productId: createdProducts[1].id,
      testDate: new Date('2024-01-21'),
      result: 'Protein: %48, Yağ: %12, Nem: %12 - Tekrar test gerekli',
      status: 'PENDING',
      testedBy: 'Fatma Demir',
      notes: 'Nem oranı biraz yüksek, kontrol edilmeli'
    }
  ]

  for (const labResult of labResults) {
    await prisma.labResult.upsert({
      where: { code: labResult.code },
      update: {},
      create: labResult
    })
  }

  console.log('✅ Seed verisi başarıyla oluşturuldu!')
  console.log(`📊 Oluşturulan veriler:`)
  console.log(`   - ${systemSettings.length} sistem ayarı`)
  console.log(`   - 1 admin kullanıcısı`)
  console.log(`   - ${warehouses.length} depo`)
  console.log(`   - ${products.length} ürün`)
  console.log(`   - ${stockData.length} stok kaydı`)
  console.log(`   - ${employees.length} çalışan`)
  console.log(`   - ${accounts.length} cari hesap`)
  console.log(`   - ${productions.length} üretim kaydı`)
  console.log(`   - ${labResults.length} laboratuvar sonucu`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seed işlemi başarısız:', e)
    await prisma.$disconnect()
    process.exit(1)
  })