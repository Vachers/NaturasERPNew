import { PrismaClient, CariType, MovementType, UserRole, ShipmentType, ShipmentStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data
  console.log('🗑️  Clearing existing data...')
  await prisma.cari_movements.deleteMany()
  await prisma.account_contacts.deleteMany()
  await prisma.account_documents.deleteMany()
  await prisma.account_communications.deleteMany()
  await prisma.account_relationships.deleteMany()
  await prisma.account_activities.deleteMany()
  await prisma.stockMovement.deleteMany()
  await prisma.shipmentItem.deleteMany()
  await prisma.shipmentTracking.deleteMany()
  await prisma.shipmentApproval.deleteMany()
  await prisma.shipmentCost.deleteMany()
  await prisma.stockReservation.deleteMany()
  await prisma.shipment.deleteMany()
  await prisma.stock.deleteMany()
  await prisma.productionMaterial.deleteMany()
  await prisma.production.deleteMany()
  await prisma.dosageItem.deleteMany()
  await prisma.labResult.deleteMany()
  await prisma.document.deleteMany()
  await prisma.attendance.deleteMany()
  await prisma.salary.deleteMany()
  await prisma.taskComment.deleteMany()
  await prisma.task.deleteMany()
  await prisma.argeProject.deleteMany()
  await prisma.employee.deleteMany()
  await prisma.automation.deleteMany()
  await prisma.product.deleteMany()
  await prisma.warehouse.deleteMany()
  await prisma.logisticDriver.deleteMany()
  await prisma.logisticVehicle.deleteMany()
  await prisma.logisticCompany.deleteMany()
  await prisma.vehicle.deleteMany()
  await prisma.cariler.deleteMany()
  await prisma.user.deleteMany()
  
  console.log('✅ Existing data cleared')

  // Create Users
  console.log('👤 Creating users...')
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@pareto.com',
        name: 'Sistem Yöneticisi',
        password: 'hashed_password_admin',
        role: UserRole.ADMIN,
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'ahmet.yilmaz@pareto.com',
        name: 'Ahmet Yılmaz',
        password: 'hashed_password_user',
        role: UserRole.MANAGER,
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'mehmet.demir@pareto.com',
        name: 'Mehmet Demir',
        password: 'hashed_password_user',
        role: UserRole.USER,
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'fatma.ozkan@pareto.com',
        name: 'Fatma Özkan',
        password: 'hashed_password_user',
        role: UserRole.USER,
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${users.length} users`)

  // Create Warehouses
  console.log('🏪 Creating warehouses...')
  const warehouses = await Promise.all([
    prisma.warehouse.create({
      data: {
        name: 'Ana Depo',
        code: 'ANA-001',
        address: 'Beylikdüzü OSB, 34520 İstanbul',
        capacity: 10000,
        isActive: true
      }
    }),
    prisma.warehouse.create({
      data: {
        name: 'Hammadde Deposu',
        code: 'HAM-001',
        address: 'Tuzla OSB, 34940 İstanbul',
        capacity: 5000,
        isActive: true
      }
    }),
    prisma.warehouse.create({
      data: {
        name: 'Mamul Deposu',
        code: 'MAM-001',
        address: 'Sincan OSB, 06935 Ankara',
        capacity: 8000,
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${warehouses.length} warehouses`)

  // Create Products
  console.log('📦 Creating products...')
  const products = await Promise.all([
    prisma.product.create({
      data: {
        code: 'PKA-001',
        name: 'Premium Karışım A',
        category: 'Mamul',
        unit: 'kg',
        price: 50.0,
        cost: 35.0,
        description: 'Yüksek kaliteli premium karışım',
        isActive: true
      }
    }),
    prisma.product.create({
      data: {
        code: 'HM-001',
        name: 'Temel Hammadde A',
        category: 'Hammadde',
        unit: 'kg',
        price: 20.0,
        cost: 18.0,
        description: 'Ana üretim hammaddesi',
        isActive: true
      }
    }),
    prisma.product.create({
      data: {
        code: 'KT-001',
        name: 'Özel Katkı C',
        category: 'Katkı',
        unit: 'kg',
        price: 150.0,
        cost: 120.0,
        description: 'Özellik artırıcı katkı maddesi',
        isActive: true
      }
    }),
    prisma.product.create({
      data: {
        code: 'SKB-002',
        name: 'Standart Karışım B',
        category: 'Mamul',
        unit: 'kg',
        price: 35.0,
        cost: 25.0,
        description: 'Standart kalite karışım',
        isActive: true
      }
    }),
    prisma.product.create({
      data: {
        code: 'HM-002',
        name: 'Temel Hammadde B',
        category: 'Hammadde',
        unit: 'kg',
        price: 22.0,
        cost: 20.0,
        description: 'İkincil üretim hammaddesi',
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${products.length} products`)

  // Create Stock Records
  console.log('📊 Creating stock records...')
  const stocks = await Promise.all([
    prisma.stock.create({
      data: {
        productId: products[0].id, // Premium Karışım A
        warehouseId: warehouses[0].id, // Ana Depo
        quantity: 2500,
        minLevel: 500,
        maxLevel: 5000,
        unit: 'kg'
      }
    }),
    prisma.stock.create({
      data: {
        productId: products[1].id, // Temel Hammadde A
        warehouseId: warehouses[1].id, // Hammadde Deposu
        quantity: 15000,
        minLevel: 2000,
        maxLevel: 20000,
        unit: 'kg'
      }
    }),
    prisma.stock.create({
      data: {
        productId: products[2].id, // Özel Katkı C
        warehouseId: warehouses[0].id, // Ana Depo
        quantity: 300,
        minLevel: 100,
        maxLevel: 1000,
        unit: 'kg'
      }
    }),
    prisma.stock.create({
      data: {
        productId: products[3].id, // Standart Karışım B
        warehouseId: warehouses[0].id, // Ana Depo
        quantity: 1200,
        minLevel: 300,
        maxLevel: 3000,
        unit: 'kg'
      }
    }),
    prisma.stock.create({
      data: {
        productId: products[4].id, // Temel Hammadde B
        warehouseId: warehouses[1].id, // Hammadde Deposu
        quantity: 8000,
        minLevel: 1500,
        maxLevel: 12000,
        unit: 'kg'
      }
    })
  ])
  console.log(`✅ Created ${stocks.length} stock records`)

  // Create Current Accounts (Cariler)
  console.log('💼 Creating current accounts...')
  const currentAccounts = await Promise.all([
    prisma.cariler.create({
      data: {
        code: 'MUS-001',
        name: 'ABC Kimya Sanayi Ltd. Şti.',
        type: CariType.MUSTERI,
        phone: '+90 212 555 0101',
        email: 'info@abckimya.com',
        billingCity: 'İstanbul',
        billingCountry: 'Türkiye',
        taxNumber: '1234567890',
        taxOffice: 'Beylikdüzü VD',
        creditLimit: 100000,
        paymentTermDays: 30,
        currentBalance: 25000,
        isActive: true
      }
    }),
    prisma.cariler.create({
      data: {
        code: 'TED-001',
        name: 'XYZ Hammadde Tedarik A.Ş.',
        type: CariType.TEDARIKCI,
        phone: '+90 216 555 0201',
        email: 'satis@xyzhammadde.com',
        billingCity: 'İstanbul',
        billingCountry: 'Türkiye',
        taxNumber: '9876543210',
        taxOffice: 'Tuzla VD',
        creditLimit: 150000,
        paymentTermDays: 45,
        currentBalance: -45000,
        isActive: true
      }
    }),
    prisma.cariler.create({
      data: {
        code: 'MUS-002',
        name: 'DEF Endüstriyel Ürünler Ltd.',
        type: CariType.MUSTERI,
        phone: '+90 312 555 0301',
        email: 'siparis@defendustriyel.com',
        billingCity: 'Ankara',
        billingCountry: 'Türkiye',
        taxNumber: '5555666677',
        taxOffice: 'Sincan VD',
        creditLimit: 75000,
        paymentTermDays: 30,
        currentBalance: 15000,
        isActive: true
      }
    }),
    prisma.cariler.create({
      data: {
        code: 'TED-002',
        name: 'GHI Specialty Chemicals Inc.',
        type: CariType.TEDARIKCI,
        phone: '+90 232 555 0401',
        email: 'turkey@ghispecialty.com',
        billingCity: 'İzmir',
        billingCountry: 'Türkiye',
        taxNumber: '1111222233',
        taxOffice: 'Bornova VD',
        creditLimit: 200000,
        paymentTermDays: 60,
        currentBalance: -25000,
        isActive: true
      }
    }),
    prisma.cariler.create({
      data: {
        code: 'MUS-003',
        name: 'JKL İnşaat Malzemeleri A.Ş.',
        type: CariType.MUSTERI,
        phone: '+90 264 555 0501',
        email: 'info@jklinsaat.com',
        billingCity: 'Kocaeli',
        billingCountry: 'Türkiye',
        taxNumber: '7777888899',
        taxOffice: 'Gebze VD',
        creditLimit: 120000,
        paymentTermDays: 30,
        currentBalance: 35000,
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${currentAccounts.length} current accounts`)

  // Create Current Account Movements
  console.log('💰 Creating current account movements...')
  const movements = await Promise.all([
    prisma.cari_movements.create({
      data: {
        cariId: currentAccounts[0].id, // ABC Kimya
        type: MovementType.BORC,
        amount: 25000,
        description: 'Premium Karışım A satışı - Fatura No: FT-2024-001',
        documentType: 'FATURA',
        documentNumber: 'FT-2024-001',
        documentDate: new Date('2024-01-15'),
        paymentMethod: 'BANK_TRANSFER',
        isPaid: false,
        remainingAmount: 25000,
        createdBy: users[1].id
      }
    }),
    prisma.cari_movements.create({
      data: {
        cariId: currentAccounts[1].id, // XYZ Hammadde
        type: MovementType.ALACAK,
        amount: 45000,
        description: 'Hammadde A alımı - Fatura No: AF-2024-001',
        documentType: 'FATURA',
        documentNumber: 'AF-2024-001',
        documentDate: new Date('2024-01-10'),
        paymentMethod: 'BANK_TRANSFER',
        isPaid: false,
        remainingAmount: 45000,
        createdBy: users[1].id
      }
    }),
    prisma.cari_movements.create({
      data: {
        cariId: currentAccounts[2].id, // DEF Endüstriyel
        type: MovementType.BORC,
        amount: 15000,
        description: 'Standart Karışım B satışı - Fatura No: FT-2024-002',
        documentType: 'FATURA',
        documentNumber: 'FT-2024-002',
        documentDate: new Date('2024-01-18'),
        paymentMethod: 'CREDIT_CARD',
        isPaid: false,
        remainingAmount: 15000,
        createdBy: users[2].id
      }
    }),
    prisma.cari_movements.create({
      data: {
        cariId: currentAccounts[3].id, // GHI Specialty
        type: MovementType.ALACAK,
        amount: 25000,
        description: 'Özel Katkı C alımı - Fatura No: AF-2024-002',
        documentType: 'FATURA',
        documentNumber: 'AF-2024-002',
        documentDate: new Date('2024-01-12'),
        paymentMethod: 'BANK_TRANSFER',
        isPaid: false,
        remainingAmount: 25000,
        createdBy: users[2].id
      }
    }),
    prisma.cari_movements.create({
      data: {
        cariId: currentAccounts[4].id, // JKL İnşaat
        type: MovementType.BORC,
        amount: 35000,
        description: 'Karma ürün satışı - Fatura No: FT-2024-003',
        documentType: 'FATURA',
        documentNumber: 'FT-2024-003',
        documentDate: new Date('2024-01-20'),
        paymentMethod: 'CHECK',
        isPaid: false,
        remainingAmount: 35000,
        createdBy: users[1].id
      }
    })
  ])
  console.log(`✅ Created ${movements.length} current account movements`)

  // Create Logistics Companies
  console.log('🚛 Creating logistics companies...')
  const logisticCompanies = await Promise.all([
    prisma.logisticCompany.create({
      data: {
        code: 'LOG-001',
        name: 'Hızlı Lojistik A.Ş.',
        contactPerson: 'Mehmet Kaya',
        phone: '+90 212 555 7001',
        email: 'info@hizlilojistik.com',
        address: 'Hadımköy OSB, İstanbul',
        taxNumber: '2222333344',
        contractStart: new Date('2024-01-01'),
        contractEnd: new Date('2024-12-31'),
        isActive: true,
        rating: 4.5
      }
    }),
    prisma.logisticCompany.create({
      data: {
        code: 'LOG-002',
        name: 'Güvenli Taşımacılık Ltd.',
        contactPerson: 'Ahmet Özkan',
        phone: '+90 216 555 8001',
        email: 'operasyon@guvenlitasimacilik.com',
        address: 'Pendik, İstanbul',
        taxNumber: '4444555566',
        contractStart: new Date('2024-01-01'),
        contractEnd: new Date('2024-12-31'),
        isActive: true,
        rating: 4.2
      }
    })
  ])
  console.log(`✅ Created ${logisticCompanies.length} logistics companies`)

  // Create Logistics Drivers
  console.log('👨‍✈️ Creating logistics drivers...')
  const logisticDrivers = await Promise.all([
    prisma.logisticDriver.create({
      data: {
        companyId: logisticCompanies[0].id,
        licenseNumber: 'D123456789',
        firstName: 'Ali',
        lastName: 'Yılmaz',
        phone: '+90 532 555 0001',
        email: 'ali.yilmaz@hizlilojistik.com',
        isActive: true,
        rating: 4.8
      }
    }),
    prisma.logisticDriver.create({
      data: {
        companyId: logisticCompanies[0].id,
        licenseNumber: 'D987654321',
        firstName: 'Mustafa',
        lastName: 'Demir',
        phone: '+90 533 555 0002',
        email: 'mustafa.demir@hizlilojistik.com',
        isActive: true,
        rating: 4.6
      }
    }),
    prisma.logisticDriver.create({
      data: {
        companyId: logisticCompanies[1].id,
        licenseNumber: 'D555666777',
        firstName: 'Hasan',
        lastName: 'Kaya',
        phone: '+90 534 555 0003',
        email: 'hasan.kaya@guvenlitasimacilik.com',
        isActive: true,
        rating: 4.4
      }
    })
  ])
  console.log(`✅ Created ${logisticDrivers.length} logistics drivers`)

  // Create Logistics Vehicles
  console.log('🚚 Creating logistics vehicles...')
  const logisticVehicles = await Promise.all([
    prisma.logisticVehicle.create({
      data: {
        companyId: logisticCompanies[0].id,
        plate: '34 ABC 123',
        brand: 'Mercedes',
        model: 'Actros',
        year: 2022,
        capacity: 24000,
        vehicleType: 'TRUCK',
        isActive: true
      }
    }),
    prisma.logisticVehicle.create({
      data: {
        companyId: logisticCompanies[0].id,
        plate: '34 DEF 456',
        brand: 'Volvo',
        model: 'FH16',
        year: 2023,
        capacity: 28000,
        vehicleType: 'TRUCK',
        isActive: true
      }
    }),
    prisma.logisticVehicle.create({
      data: {
        companyId: logisticCompanies[1].id,
        plate: '06 GHI 789',
        brand: 'Scania',
        model: 'R450',
        year: 2021,
        capacity: 26000,
        vehicleType: 'TRUCK',
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${logisticVehicles.length} logistics vehicles`)

  // Create Internal Vehicles
  console.log('🚐 Creating internal vehicles...')
  const vehicles = await Promise.all([
    prisma.vehicle.create({
      data: {
        plate: '34 PRT 001',
        brand: 'Ford',
        model: 'Transit',
        year: 2023,
        capacity: 3500,
        driverName: 'İbrahim Yıldız',
        driverPhone: '+90 535 555 0001',
        isActive: true
      }
    }),
    prisma.vehicle.create({
      data: {
        plate: '34 PRT 002',
        brand: 'Iveco',
        model: 'Daily',
        year: 2022,
        capacity: 5000,
        driverName: 'Osman Şahin',
        driverPhone: '+90 536 555 0002',
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${vehicles.length} internal vehicles`)

  // Create Shipments
  console.log('📦 Creating shipments...')
  const shipments = await Promise.all([
    prisma.shipment.create({
      data: {
        code: 'SHP-2024-001',
        type: ShipmentType.GIDEN,
        cariId: currentAccounts[0].id, // ABC Kimya
        logisticCompanyId: logisticCompanies[0].id,
        logisticDriverId: logisticDrivers[0].id,
        logisticVehicleId: logisticVehicles[0].id,
        departureDate: new Date('2024-01-22T08:00:00'),
        arrivalDate: new Date('2024-01-22T14:30:00'),
        origin: 'Ana Depo - İstanbul',
        destination: 'ABC Kimya - İstanbul',
        status: ShipmentStatus.DELIVERED,
        weight: 1000,
        volume: 2.5,
        cost: 2500,
        priority: 'NORMAL',
        urgencyLevel: 'STANDARD',
        requiresApproval: false,
        isApproved: true,
        estimatedCost: 2500,
        actualCost: 2400,
        stockProcessed: true,
        notes: 'Zamanında teslim edildi'
      }
    }),
    prisma.shipment.create({
      data: {
        code: 'SHP-2024-002',
        type: ShipmentType.GELEN,
        cariId: currentAccounts[1].id, // XYZ Hammadde
        logisticCompanyId: logisticCompanies[1].id,
        logisticDriverId: logisticDrivers[2].id,
        logisticVehicleId: logisticVehicles[2].id,
        departureDate: new Date('2024-01-23T09:00:00'),
        origin: 'XYZ Hammadde - İstanbul',
        destination: 'Hammadde Deposu - İstanbul',
        status: ShipmentStatus.IN_TRANSIT,
        weight: 2000,
        volume: 4.0,
        priority: 'HIGH',
        urgencyLevel: 'EXPRESS',
        requiresApproval: false,
        isApproved: true,
        estimatedCost: 3500,
        stockProcessed: false,
        notes: 'Yolda, tahmini varış 15:00'
      }
    }),
    prisma.shipment.create({
      data: {
        code: 'SHP-2024-003',
        type: ShipmentType.GIDEN,
        cariId: currentAccounts[2].id, // DEF Endüstriyel
        vehicleId: vehicles[0].id, // Internal vehicle
        departureDate: new Date('2024-01-24T10:00:00'),
        origin: 'Ana Depo - İstanbul',
        destination: 'DEF Endüstriyel - Ankara',
        status: ShipmentStatus.PLANNED,
        weight: 800,
        volume: 2.0,
        priority: 'NORMAL',
        urgencyLevel: 'STANDARD',
        requiresApproval: true,
        isApproved: false,
        estimatedCost: 1800,
        stockProcessed: false,
        notes: 'Onay bekliyor'
      }
    })
  ])
  console.log(`✅ Created ${shipments.length} shipments`)

  // Create Shipment Items
  console.log('📋 Creating shipment items...')
  const shipmentItems = await Promise.all([
    prisma.shipmentItem.create({
      data: {
        shipmentId: shipments[0].id, // SHP-2024-001
        productId: products[0].id, // Premium Karışım A
        quantity: 1000,
        unit: 'kg'
      }
    }),
    prisma.shipmentItem.create({
      data: {
        shipmentId: shipments[1].id, // SHP-2024-002
        productId: products[1].id, // Temel Hammadde A
        quantity: 2000,
        unit: 'kg'
      }
    }),
    prisma.shipmentItem.create({
      data: {
        shipmentId: shipments[2].id, // SHP-2024-003
        productId: products[3].id, // Standart Karışım B
        quantity: 800,
        unit: 'kg'
      }
    })
  ])
  console.log(`✅ Created ${shipmentItems.length} shipment items`)

  // Create Automations
  console.log('🤖 Creating automations...')
  const automations = await Promise.all([
    prisma.automation.create({
      data: {
        name: 'Premium Karışım A Otomasyonu',
        code: 'AUTO-PKA-001',
        description: 'Premium karışım üretim otomasyonu',
        isActive: true
      }
    }),
    prisma.automation.create({
      data: {
        name: 'Standart Karışım B Otomasyonu', 
        code: 'AUTO-SKB-002',
        description: 'Standart karışım üretim otomasyonu',
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${automations.length} automations`)

  // Create Dosage Items
  console.log('⚖️ Creating dosage items...')
  const dosageItems = await Promise.all([
    prisma.dosageItem.create({
      data: {
        automationId: automations[0].id,
        productId: products[1].id, // Temel Hammadde A
        ratio: 50.0,
        unit: 'kg'
      }
    }),
    prisma.dosageItem.create({
      data: {
        automationId: automations[0].id,
        productId: products[4].id, // Temel Hammadde B
        ratio: 30.0,
        unit: 'kg'
      }
    }),
    prisma.dosageItem.create({
      data: {
        automationId: automations[0].id,
        productId: products[2].id, // Özel Katkı C
        ratio: 20.0,
        unit: 'kg'
      }
    })
  ])
  console.log(`✅ Created ${dosageItems.length} dosage items`)

  // Create Employees
  console.log('👥 Creating employees...')
  const employees = await Promise.all([
    prisma.employee.create({
      data: {
        code: 'EMP-001',
        name: 'Ahmet Yılmaz',
        email: 'ahmet.yilmaz@pareto.com',
        phone: '+90 532 111 0001',
        position: 'Üretim Müdürü',
        department: 'Üretim',
        salary: 15000,
        hireDate: new Date('2022-03-15'),
        isActive: true
      }
    }),
    prisma.employee.create({
      data: {
        code: 'EMP-002',
        name: 'Mehmet Demir',
        email: 'mehmet.demir@pareto.com',
        phone: '+90 533 111 0002',
        position: 'Kalite Kontrol Uzmanı',
        department: 'Kalite',
        salary: 12000,
        hireDate: new Date('2023-01-10'),
        isActive: true
      }
    }),
    prisma.employee.create({
      data: {
        code: 'EMP-003',
        name: 'Fatma Özkan',
        email: 'fatma.ozkan@pareto.com',
        phone: '+90 534 111 0003',
        position: 'Depo Sorumlusu',
        department: 'Lojistik',
        salary: 10000,
        hireDate: new Date('2023-06-20'),
        isActive: true
      }
    })
  ])
  console.log(`✅ Created ${employees.length} employees`)

  // Create System Settings
  console.log('⚙️ Creating system settings...')
  const systemSettings = await Promise.all([
    prisma.systemSetting.create({
      data: {
        key: 'COMPANY_NAME',
        value: 'PARETO Global Trading',
        description: 'Şirket adı',
        category: 'COMPANY',
        isSystem: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'DEFAULT_CURRENCY',
        value: 'TRY',
        description: 'Varsayılan para birimi',
        category: 'SYSTEM',
        isSystem: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'DEFAULT_LANGUAGE',
        value: 'tr',
        description: 'Varsayılan dil',
        category: 'SYSTEM',
        isSystem: true
      }
    })
  ])
  console.log(`✅ Created ${systemSettings.length} system settings`)

  console.log('🎉 Database seeding completed successfully!')
  console.log(`
📊 Summary:
- ${users.length} users created
- ${warehouses.length} warehouses created
- ${products.length} products created
- ${stocks.length} stock records created
- ${currentAccounts.length} current accounts created
- ${movements.length} account movements created
- ${logisticCompanies.length} logistics companies created
- ${logisticDrivers.length} logistics drivers created
- ${logisticVehicles.length} logistics vehicles created
- ${vehicles.length} internal vehicles created
- ${shipments.length} shipments created
- ${shipmentItems.length} shipment items created
- ${automations.length} automations created
- ${dosageItems.length} dosage items created
- ${employees.length} employees created
- ${systemSettings.length} system settings created
  `)
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })