import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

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

  // 2. Demo Users with hashed passwords
  console.log('👤 Demo kullanıcıları oluşturuluyor...')
  
  // Hash the demo password (123456)
  const hashedPassword = await bcrypt.hash('123456', 10)
  
  const demoUsers = [
    {
      email: 'admin@pareto.com',
      name: 'Sistem Yöneticisi',
      password: hashedPassword,
      role: 'ADMIN' as const,
      department: 'Bilgi İşlem',
      isActive: true
    },
    {
      email: 'mudur@pareto.com',
      name: 'Ahmet Yılmaz',
      password: hashedPassword,
      role: 'MANAGER' as const,
      department: 'Üretim',
      isActive: true
    },
    {
      email: 'kullanici@pareto.com',
      name: 'Fatma Demir',
      password: hashedPassword,
      role: 'USER' as const,
      department: 'Kalite Kontrol',
      isActive: true
    },
    {
      email: 'izleyici@pareto.com',
      name: 'Mehmet Öztürk',
      password: hashedPassword,
      role: 'VIEWER' as const,
      department: 'Lojistik',
      isActive: true
    }
  ]
  
  for (const user of demoUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        password: hashedPassword,
        name: user.name,
        role: user.role,
        department: user.department,
        isActive: user.isActive
      },
      create: user
    })
  }
  
  // Keep the old admin for backward compatibility
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@paretoerp.com' },
    update: {
      password: hashedPassword
    },
    create: {
      email: 'admin@paretoerp.com',
      name: 'System Administrator',
      password: hashedPassword,
      role: 'ADMIN',
      department: 'Bilgi İşlem',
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

  const createdWarehouses: any[] = []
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

  const createdProducts: any[] = []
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
    const stockRecord = await prisma.stock.upsert({
      where: {
        productId_warehouseId: {
          productId: createdProducts[stock.productIndex].id,
          warehouseId: createdWarehouses[stock.warehouseIndex].id
        }
      },
      update: {
        quantity: stock.quantity,
        minLevel: stock.minLevel,
        maxLevel: stock.maxLevel,
        location: `Raf-${Math.floor(Math.random() * 100) + 1}`
      },
      create: {
        productId: createdProducts[stock.productIndex].id,
        warehouseId: createdWarehouses[stock.warehouseIndex].id,
        quantity: stock.quantity,
        minLevel: stock.minLevel,
        maxLevel: stock.maxLevel,
        unit: createdProducts[stock.productIndex].unit,
        location: `Raf-${Math.floor(Math.random() * 100) + 1}`
      }
    })

    // İlk stok hareketi oluştur (sadece eğer yeni oluşturulmuşsa)
    const existingMovement = await prisma.stockMovement.findFirst({
      where: {
        stockId: stockRecord.id,
        reference: 'INITIAL_STOCK'
      }
    })

    if (!existingMovement) {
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
  }

  // 6. Modern HR System - Departments
  console.log('🏢 Departmanlar oluşturuluyor...')
  const departments = [
    {
      name: 'İnsan Kaynakları',
      code: 'HR',
      description: 'İnsan kaynakları yönetimi ve personel işleri',
      budget: 500000,
      isActive: true
    },
    {
      name: 'Üretim',
      code: 'PROD',
      description: 'Üretim operasyonları ve süreç yönetimi',
      budget: 2000000,
      isActive: true
    },
    {
      name: 'Kalite Kontrol',
      code: 'QC',
      description: 'Ürün kalitesi ve laboratuvar testleri',
      budget: 300000,
      isActive: true
    },
    {
      name: 'Lojistik',
      code: 'LOG',
      description: 'Depo yönetimi ve sevkiyat operasyonları',
      budget: 400000,
      isActive: true
    },
    {
      name: 'Satış ve Pazarlama',
      code: 'SALES',
      description: 'Satış operasyonları ve müşteri ilişkileri',
      budget: 600000,
      isActive: true
    },
    {
      name: 'Finans',
      code: 'FIN',
      description: 'Finansal planlama ve muhasebe işleri',
      budget: 350000,
      isActive: true
    },
    {
      name: 'Bilgi İşlem',
      code: 'IT',
      description: 'Teknoloji altyapısı ve sistem yönetimi',
      budget: 450000,
      isActive: true
    }
  ]

  const createdDepartments: any[] = []
  for (const dept of departments) {
    const created = await prisma.department.upsert({
      where: { code: dept.code },
      update: {},
      create: dept
    })
    createdDepartments.push(created)
  }

  // 7. Positions
  console.log('💼 Pozisyonlar oluşturuluyor...')
  const positions = [
    // HR Positions
    { title: 'İK Müdürü', departmentIndex: 0, salaryRangeMin: 25000, salaryRangeMax: 35000 },
    { title: 'İK Uzmanı', departmentIndex: 0, salaryRangeMin: 15000, salaryRangeMax: 20000 },
    { title: 'Bordro Uzmanı', departmentIndex: 0, salaryRangeMin: 12000, salaryRangeMax: 18000 },
    
    // Production Positions
    { title: 'Üretim Müdürü', departmentIndex: 1, salaryRangeMin: 30000, salaryRangeMax: 40000 },
    { title: 'Üretim Şefi', departmentIndex: 1, salaryRangeMin: 20000, salaryRangeMax: 25000 },
    { title: 'Makine Operatörü', departmentIndex: 1, salaryRangeMin: 10000, salaryRangeMax: 15000 },
    { title: 'Vardiya Amiri', departmentIndex: 1, salaryRangeMin: 15000, salaryRangeMax: 20000 },
    
    // Quality Control Positions
    { title: 'Kalite Müdürü', departmentIndex: 2, salaryRangeMin: 25000, salaryRangeMax: 35000 },
    { title: 'Laboratuvar Şefi', departmentIndex: 2, salaryRangeMin: 18000, salaryRangeMax: 24000 },
    { title: 'Laborant', departmentIndex: 2, salaryRangeMin: 8000, salaryRangeMax: 12000 },
    
    // Logistics Positions
    { title: 'Lojistik Müdürü', departmentIndex: 3, salaryRangeMin: 22000, salaryRangeMax: 30000 },
    { title: 'Depo Sorumlusu', departmentIndex: 3, salaryRangeMin: 12000, salaryRangeMax: 16000 },
    { title: 'Forklift Operatörü', departmentIndex: 3, salaryRangeMin: 9000, salaryRangeMax: 12000 },
    
    // Sales Positions
    { title: 'Satış Müdürü', departmentIndex: 4, salaryRangeMin: 28000, salaryRangeMax: 38000 },
    { title: 'Satış Temsilcisi', departmentIndex: 4, salaryRangeMin: 15000, salaryRangeMax: 22000 },
    { title: 'Müşteri Hizmetleri Uzmanı', departmentIndex: 4, salaryRangeMin: 10000, salaryRangeMax: 14000 },
    
    // Finance Positions
    { title: 'Mali İşler Müdürü', departmentIndex: 5, salaryRangeMin: 30000, salaryRangeMax: 40000 },
    { title: 'Muhasebe Uzmanı', departmentIndex: 5, salaryRangeMin: 12000, salaryRangeMax: 18000 },
    { title: 'Mali Müşavir', departmentIndex: 5, salaryRangeMin: 20000, salaryRangeMax: 28000 },
    
    // IT Positions
    { title: 'BT Müdürü', departmentIndex: 6, salaryRangeMin: 35000, salaryRangeMax: 45000 },
    { title: 'Sistem Yöneticisi', departmentIndex: 6, salaryRangeMin: 18000, salaryRangeMax: 25000 },
    { title: 'Yazılım Geliştirici', departmentIndex: 6, salaryRangeMin: 20000, salaryRangeMax: 30000 }
  ]

  const createdPositions: any[] = []
  for (const pos of positions) {
    const positionCode = `POS-${String(positions.indexOf(pos) + 1).padStart(3, '0')}`
    const created = await prisma.position.upsert({
      where: { code: positionCode },
      update: {
        title: pos.title,
        departmentId: createdDepartments[pos.departmentIndex].id,
        minSalary: pos.salaryRangeMin,
        maxSalary: pos.salaryRangeMax,
        isActive: true
      },
      create: {
        title: pos.title,
        departmentId: createdDepartments[pos.departmentIndex].id,
        minSalary: pos.salaryRangeMin,
        maxSalary: pos.salaryRangeMax,
        code: positionCode,
        isActive: true
      }
    })
    createdPositions.push(created)
  }

  // 8. Employee Benefit Types
  console.log('🎁 Yan haklar oluşturuluyor...')
  const benefitTypes = [
    {
      code: 'BEN-001',
      name: 'Sağlık Sigortası',
      description: 'Özel sağlık sigortası',
      category: 'HEALTH' as const,
      isMonetary: true,
      taxable: false,
      currency: 'TRY'
    },
    {
      code: 'BEN-002',
      name: 'Yemek Kartı',
      description: 'Aylık yemek kartı',
      category: 'MEAL' as const,
      isMonetary: true,
      taxable: false,
      currency: 'TRY'
    },
    {
      code: 'BEN-003',
      name: 'Ulaşım Desteği',
      description: 'Aylık ulaşım desteği',
      category: 'TRANSPORTATION' as const,
      isMonetary: true,
      taxable: false,
      currency: 'TRY'
    },
    {
      code: 'BEN-004',
      name: 'Performans Primi',
      description: 'Yıllık performans primi',
      category: 'OTHER' as const,
      isMonetary: true,
      taxable: true,
      currency: 'TRY'
    },
    {
      code: 'BEN-005',
      name: 'Eğitim Desteği',
      description: 'Kişisel gelişim ve eğitim desteği',
      category: 'EDUCATION' as const,
      isMonetary: true,
      taxable: false,
      currency: 'TRY'
    }
  ]

  const createdBenefitTypes: any[] = []
  for (const benefit of benefitTypes) {
    const created = await prisma.benefitType.upsert({
      where: { code: benefit.code },
      update: {},
      create: benefit
    })
    createdBenefitTypes.push(created)
  }

  // 9. Comprehensive Employee Data
  console.log('👥 Kapsamlı çalışan verileri oluşturuluyor...')
  const employees = [
    {
      code: 'EMP-001',
      firstName: 'Ahmet',
      lastName: 'Yılmaz',
      email: 'ahmet.yilmaz@paretoerp.com',
      phone: '(212) 555-0001',
      mobile: '(532) 123-4567',
      positionIndex: 3, // Üretim Müdürü
      hireDate: new Date('2022-01-15'),
      baseSalary: 35000,
      currency: 'TRY',
      birthDate: new Date('1985-03-12'),
      nationalId: '12345678901',
      address: 'Ataşehir Mah. Barbaros Cad. No:45 D:12 Ataşehir/İstanbul',
      bankAccount: 'TR640001001234567890123456',
      emergencyContact: 'Emine Yılmaz',
      emergencyPhone: '(532) 765-4321',
      isActive: true
    },
    {
      code: 'EMP-002',
      firstName: 'Fatma',
      lastName: 'Demir',
      email: 'fatma.demir@paretoerp.com',
      phone: '(212) 555-0002',
      mobile: '(535) 987-6543',
      positionIndex: 9, // Laborant
      hireDate: new Date('2022-03-20'),
      baseSalary: 12000,
      currency: 'TRY',
      birthDate: new Date('1990-07-25'),
      nationalId: '12345678902',
      address: 'Kadıköy Mah. Bağdat Cad. No:123 D:5 Kadıköy/İstanbul',
      bankAccount: 'TR640001001234567890123457',
      emergencyContact: 'Ali Demir',
      emergencyPhone: '(533) 456-7890',
      isActive: true
    },
    {
      code: 'EMP-003',
      firstName: 'Mehmet',
      lastName: 'Öztürk',
      email: 'mehmet.ozturk@paretoerp.com',
      phone: '(212) 555-0003',
      mobile: '(533) 456-7890',
      positionIndex: 11, // Depo Sorumlusu
      hireDate: new Date('2021-11-10'),
      baseSalary: 16000,
      currency: 'TRY',
      birthDate: new Date('1988-12-05'),
      nationalId: '12345678903',
      address: 'Pendik Mah. Ankara Cad. No:67 D:8 Pendik/İstanbul',
      bankAccount: 'TR640001001234567890123458',
      emergencyContact: 'Ayşe Öztürk',
      emergencyPhone: '(534) 567-8901',
      isActive: true
    },
    {
      code: 'EMP-004',
      firstName: 'Zehra',
      lastName: 'Kaya',
      email: 'zehra.kaya@paretoerp.com',
      phone: '(212) 555-0004',
      mobile: '(536) 789-0123',
      positionIndex: 1, // İK Uzmanı
      hireDate: new Date('2023-02-01'),
      baseSalary: 18000,
      currency: 'TRY',
      birthDate: new Date('1992-04-18'),
      nationalId: '12345678904',
      address: 'Beşiktaş Mah. Nispetiye Cad. No:89 D:15 Beşiktaş/İstanbul',
      bankAccount: 'TR640001001234567890123459',
      emergencyContact: 'Hasan Kaya',
      emergencyPhone: '(535) 678-9012',
      isActive: true
    },
    {
      code: 'EMP-005',
      firstName: 'Can',
      lastName: 'Arslan',
      email: 'can.arslan@paretoerp.com',
      phone: '(212) 555-0005',
      mobile: '(537) 890-1234',
      positionIndex: 19, // BT Müdürü
      hireDate: new Date('2021-09-15'),
      baseSalary: 42000,
      currency: 'TRY',
      birthDate: new Date('1987-11-22'),
      nationalId: '12345678905',
      address: 'Şişli Mah. Büyükdere Cad. No:12 D:20 Şişli/İstanbul',
      bankAccount: 'TR640001001234567890123460',
      emergencyContact: 'Selin Arslan',
      emergencyPhone: '(532) 789-0123',
      isActive: true
    },
    {
      code: 'EMP-006',
      firstName: 'Elif',
      lastName: 'Şahin',
      email: 'elif.sahin@paretoerp.com',
      phone: '(212) 555-0006',
      mobile: '(538) 901-2345',
      positionIndex: 13, // Satış Müdürü
      hireDate: new Date('2022-05-12'),
      baseSalary: 33000,
      currency: 'TRY',
      birthDate: new Date('1989-08-14'),
      nationalId: '12345678906',
      address: 'Beyoğlu Mah. İstiklal Cad. No:234 D:7 Beyoğlu/İstanbul',
      bankAccount: 'TR640001001234567890123461',
      emergencyContact: 'Emre Şahin',
      emergencyPhone: '(533) 890-1234',
      isActive: true
    },
    {
      code: 'EMP-007',
      firstName: 'Burak',
      lastName: 'Yıldız',
      email: 'burak.yildiz@paretoerp.com',
      phone: '(212) 555-0007',
      mobile: '(539) 012-3456',
      positionIndex: 5, // Makine Operatörü
      hireDate: new Date('2023-08-20'),
      baseSalary: 13000,
      currency: 'TRY',
      birthDate: new Date('1994-02-28'),
      nationalId: '12345678907',
      address: 'Maltepe Mah. Bağlarbaşı Cad. No:56 D:3 Maltepe/İstanbul',
      bankAccount: 'TR640001001234567890123462',
      emergencyContact: 'Fatma Yıldız',
      emergencyPhone: '(534) 901-2345',
      isActive: true
    },
    {
      code: 'EMP-008',
      firstName: 'Seda',
      lastName: 'Polat',
      email: 'seda.polat@paretoerp.com',
      phone: '(212) 555-0008',
      mobile: '(530) 123-4567',
      positionIndex: 17, // Muhasebe Uzmanı
      hireDate: new Date('2022-12-05'),
      baseSalary: 15000,
      currency: 'TRY',
      birthDate: new Date('1991-06-30'),
      nationalId: '12345678908',
      address: 'Üsküdar Mah. Çengelköy Cad. No:78 D:11 Üsküdar/İstanbul',
      bankAccount: 'TR640001001234567890123463',
      emergencyContact: 'Oğuz Polat',
      emergencyPhone: '(535) 012-3456',
      isActive: true
    }
  ]

  const createdEmployees: any[] = []
  for (const emp of employees) {
    const created = await prisma.employee.upsert({
      where: { code: emp.code },
      update: {},
      create: {
        code: emp.code,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        phone: emp.phone,
        mobile: emp.mobile,
        positionId: createdPositions[emp.positionIndex].id,
        hireDate: emp.hireDate,
        baseSalary: emp.baseSalary,
        currency: emp.currency,
        dateOfBirth: emp.birthDate,
        nationalId: emp.nationalId,
        homeAddress: emp.address,
        bankAccountNumber: emp.bankAccount,
        fullName: `${emp.firstName} ${emp.lastName}`,
        employeeNumber: emp.code,
        departmentId: createdPositions[emp.positionIndex].departmentId,
        isActive: emp.isActive
      }
    })
    createdEmployees.push(created)
  }

  // 9.5. Admin Employee Record (for approvals)
  console.log('👤 Admin çalışan kaydı oluşturuluyor...')
  const adminEmployee = await prisma.employee.upsert({
    where: { code: 'EMP-000' },
    update: {},
    create: {
      code: 'EMP-000',
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@paretoerp.com',
      phone: '(212) 555-0000',
      mobile: '(532) 000-0000',
      positionId: createdPositions[0].id, // İK Müdürü pozisyonu
      hireDate: new Date('2020-01-01'),
      baseSalary: 50000,
      currency: 'TRY',
      dateOfBirth: new Date('1980-01-01'),
      nationalId: '12345678900',
      homeAddress: 'Sistem Yöneticisi Adresi',
      bankAccountNumber: 'TR640001001234567890123400',
      fullName: 'System Administrator',
      employeeNumber: 'EMP-000',
      departmentId: createdPositions[0].departmentId,
      isActive: true
    }
  })

  // 10. Employee Benefits Assignment
  console.log('🎁 Çalışan yan hakları atanıyor...')
  const benefitAssignments = [
    // Ahmet Yılmaz - Üretim Müdürü
    { employeeIndex: 0, benefitIndex: 0, amount: 500, startDate: new Date('2022-01-15') },
    { employeeIndex: 0, benefitIndex: 1, amount: 800, startDate: new Date('2022-01-15') },
    { employeeIndex: 0, benefitIndex: 2, amount: 300, startDate: new Date('2022-01-15') },
    { employeeIndex: 0, benefitIndex: 3, amount: 5000, startDate: new Date('2022-12-31') },
    
    // Fatma Demir - Laborant
    { employeeIndex: 1, benefitIndex: 0, amount: 500, startDate: new Date('2022-03-20') },
    { employeeIndex: 1, benefitIndex: 1, amount: 800, startDate: new Date('2022-03-20') },
    { employeeIndex: 1, benefitIndex: 2, amount: 300, startDate: new Date('2022-03-20') },
    
    // Mehmet Öztürk - Depo Sorumlusu
    { employeeIndex: 2, benefitIndex: 0, amount: 500, startDate: new Date('2021-11-10') },
    { employeeIndex: 2, benefitIndex: 1, amount: 800, startDate: new Date('2021-11-10') },
    { employeeIndex: 2, benefitIndex: 2, amount: 300, startDate: new Date('2021-11-10') },
    
    // Zehra Kaya - İK Uzmanı
    { employeeIndex: 3, benefitIndex: 0, amount: 500, startDate: new Date('2023-02-01') },
    { employeeIndex: 3, benefitIndex: 1, amount: 800, startDate: new Date('2023-02-01') },
    { employeeIndex: 3, benefitIndex: 2, amount: 300, startDate: new Date('2023-02-01') },
    { employeeIndex: 3, benefitIndex: 4, amount: 2000, startDate: new Date('2023-02-01') },
    
    // Can Arslan - BT Müdürü
    { employeeIndex: 4, benefitIndex: 0, amount: 500, startDate: new Date('2021-09-15') },
    { employeeIndex: 4, benefitIndex: 1, amount: 800, startDate: new Date('2021-09-15') },
    { employeeIndex: 4, benefitIndex: 2, amount: 300, startDate: new Date('2021-09-15') },
    { employeeIndex: 4, benefitIndex: 3, amount: 5000, startDate: new Date('2021-12-31') },
    { employeeIndex: 4, benefitIndex: 4, amount: 2000, startDate: new Date('2021-09-15') },
  ]

  for (const assignment of benefitAssignments) {
    await prisma.employeeBenefit.upsert({
      where: {
        employeeId_benefitTypeId_startDate: {
          employeeId: createdEmployees[assignment.employeeIndex].id,
          benefitTypeId: createdBenefitTypes[assignment.benefitIndex].id,
          startDate: assignment.startDate
        }
      },
      update: {
        amount: assignment.amount,
        currency: 'TRY',
        status: 'ACTIVE',
        assignedBy: adminEmployee.id
      },
      create: {
        employeeId: createdEmployees[assignment.employeeIndex].id,
        benefitTypeId: createdBenefitTypes[assignment.benefitIndex].id,
        startDate: assignment.startDate,
        amount: assignment.amount,
        currency: 'TRY',
        status: 'ACTIVE',
        assignedBy: adminEmployee.id
      }
    })
  }

  // 11. Employee Skills Data
  console.log('🎯 Çalışan yetenekleri ekleniyor...')
  const employeeSkills = [
    // Ahmet Yılmaz - Üretim Müdürü
    { employeeIndex: 0, skillName: 'Üretim Yönetimi', category: 'MANAGEMENT', level: 'EXPERT', years: 10 },
    { employeeIndex: 0, skillName: 'Kalite Kontrolü', category: 'TECHNICAL', level: 'ADVANCED', years: 8 },
    { employeeIndex: 0, skillName: 'Ekip Lidersiphi', category: 'MANAGEMENT', level: 'EXPERT', years: 12 },
    { employeeIndex: 0, skillName: 'İngilizce', category: 'LANGUAGE', level: 'INTERMEDIATE', years: 15 },
    
    // Fatma Demir - Laborant
    { employeeIndex: 1, skillName: 'Laboratuvar Analizleri', category: 'TECHNICAL', level: 'ADVANCED', years: 5 },
    { employeeIndex: 1, skillName: 'Kalite Kontrol', category: 'TECHNICAL', level: 'EXPERT', years: 4 },
    { employeeIndex: 1, skillName: 'Mikroskopi', category: 'TECHNICAL', level: 'ADVANCED', years: 3 },
    { employeeIndex: 1, skillName: 'HACCP', category: 'CERTIFICATION', level: 'EXPERT', years: 3 },
    
    // Can Arslan - BT Müdürü
    { employeeIndex: 4, skillName: 'JavaScript', category: 'TECHNICAL', level: 'EXPERT', years: 8 },
    { employeeIndex: 4, skillName: 'Python', category: 'TECHNICAL', level: 'ADVANCED', years: 6 },
    { employeeIndex: 4, skillName: 'Sistem Yönetimi', category: 'TECHNICAL', level: 'EXPERT', years: 10 },
    { employeeIndex: 4, skillName: 'Proje Yönetimi', category: 'MANAGEMENT', level: 'ADVANCED', years: 7 },
    
    // Zehra Kaya - İK Uzmanı
    { employeeIndex: 3, skillName: 'İşe Alım', category: 'TECHNICAL', level: 'ADVANCED', years: 3 },
    { employeeIndex: 3, skillName: 'Performans Yönetimi', category: 'TECHNICAL', level: 'INTERMEDIATE', years: 2 },
    { employeeIndex: 3, skillName: 'İş Hukuku', category: 'TECHNICAL', level: 'ADVANCED', years: 4 },
    { employeeIndex: 3, skillName: 'Excel', category: 'TOOLS', level: 'EXPERT', years: 5 },
  ]

  for (const skill of employeeSkills) {
    await prisma.employeeSkill.upsert({
      where: {
        employeeId_skillName: {
          employeeId: createdEmployees[skill.employeeIndex].id,
          skillName: skill.skillName,
        },
      },
      update: {
        skillCategory: skill.category as any,
        proficiencyLevel: skill.level as any,
        yearsOfExperience: skill.years
      },
      create: {
        employeeId: createdEmployees[skill.employeeIndex].id,
        skillName: skill.skillName,
        skillCategory: skill.category as any,
        proficiencyLevel: skill.level as any,
        yearsOfExperience: skill.years
      }
    })
  }

  // 12. Employee Emergency Contacts
  console.log('🚨 Acil durum kişileri ekleniyor...')
  const emergencyContacts = [
    // Ahmet Yılmaz
    { employeeIndex: 0, firstName: 'Emine', lastName: 'Yılmaz', relationship: 'SPOUSE', phone: '(532) 765-4321', mobile: '(532) 765-4321' },
    { employeeIndex: 0, firstName: 'Mehmet', lastName: 'Yılmaz', relationship: 'PARENT', phone: '(212) 456-7890', mobile: '(533) 456-7890' },
    
    // Fatma Demir
    { employeeIndex: 1, firstName: 'Ali', lastName: 'Demir', relationship: 'SPOUSE', phone: '(533) 456-7890', mobile: '(533) 456-7890' },
    { employeeIndex: 1, firstName: 'Ayşe', lastName: 'Demir', relationship: 'PARENT', phone: '(212) 567-8901', mobile: '(534) 567-8901' },
    
    // Can Arslan
    { employeeIndex: 4, firstName: 'Selin', lastName: 'Arslan', relationship: 'SPOUSE', phone: '(532) 789-0123', mobile: '(532) 789-0123' },
  ]

  for (const contact of emergencyContacts) {
    await prisma.employeeEmergencyContact.create({
      data: {
        employeeId: createdEmployees[contact.employeeIndex].id,
        firstName: contact.firstName,
        lastName: contact.lastName,
        relationship: contact.relationship as any,
        phone: contact.phone,
        mobile: contact.mobile,
        priority: 'PRIMARY'
      }
    })
  }

  // 13. Overtime Requests
  console.log('⏰ Mesai talepleri oluşturuluyor...')
  const overtimeRequests = [
    {
      requestNumber: 'OT-2024-001',
      employeeIndex: 0,
      startDateTime: new Date('2024-01-15T18:00:00'),
      endDateTime: new Date('2024-01-15T22:00:00'),
      totalHours: 4,
      overtimeType: 'WEEKDAY',
      reason: 'Üretim hedefi tamamlama',
      description: 'Acil sipariş için ek vardiya',
      status: 'APPROVED',
      approvedBy: adminEmployee.id,
      approvedAt: new Date('2024-01-15T16:00:00'),
      hourlyRate: 175.00,
      multiplier: 1.5,
      totalPayment: 1050.00
    },
    {
      requestNumber: 'OT-2024-002',
      employeeIndex: 1,
      startDateTime: new Date('2024-01-20T19:00:00'),
      endDateTime: new Date('2024-01-20T23:00:00'),
      totalHours: 4,
      overtimeType: 'WEEKDAY',
      reason: 'Laboratuvar analiz fazlası',
      description: 'Büyük parti numune analizleri',
      status: 'APPROVED',
      approvedBy: adminEmployee.id,
      approvedAt: new Date('2024-01-20T17:00:00'),
      hourlyRate: 60.00,
      multiplier: 1.5,
      totalPayment: 360.00
    },
    {
      requestNumber: 'OT-2024-003',
      employeeIndex: 4,
      startDateTime: new Date('2024-01-27T09:00:00'),
      endDateTime: new Date('2024-01-27T17:00:00'),
      totalHours: 8,
      overtimeType: 'WEEKEND',
      reason: 'Sistem bakımı',
      description: 'Sunucu güncellemeleri ve sistem bakımı',
      status: 'APPROVED',
      approvedBy: adminEmployee.id,
      approvedAt: new Date('2024-01-26T14:00:00'),
      hourlyRate: 210.00,
      multiplier: 2.0,
      totalPayment: 3360.00
    }
  ]

  for (const ot of overtimeRequests) {
    await prisma.overtimeRequest.upsert({
      where: {
        requestNumber: ot.requestNumber,
      },
      update: {
        totalHours: ot.totalHours,
        reason: ot.reason,
        description: ot.description,
        status: ot.status as any,
        hourlyRate: ot.hourlyRate,
        multiplier: ot.multiplier,
        totalPayment: ot.totalPayment
      },
      create: {
        requestNumber: ot.requestNumber,
        employeeId: createdEmployees[ot.employeeIndex].id,
        startDateTime: ot.startDateTime,
        endDateTime: ot.endDateTime,
        totalHours: ot.totalHours,
        overtimeType: ot.overtimeType as any,
        reason: ot.reason,
        description: ot.description,
        status: ot.status as any,
        approvedBy: ot.approvedBy,
        approvedAt: ot.approvedAt,
        hourlyRate: ot.hourlyRate,
        multiplier: ot.multiplier,
        totalPayment: ot.totalPayment
      }
    })
  }

  // 14. Sample Attendance Records
  console.log('📅 Devam kayıtları oluşturuluyor...')
  const baseDate = new Date('2024-01-01')
  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const currentDate = new Date(baseDate)
    currentDate.setDate(baseDate.getDate() + dayOffset)
    
    // Sadece hafta içi günler için devam kaydı
    if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
      for (let empIndex = 0; empIndex < Math.min(createdEmployees.length, 5); empIndex++) {
        const checkInTime = new Date(currentDate)
        checkInTime.setHours(8 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60))
        
        const checkOutTime = new Date(checkInTime)
        checkOutTime.setHours(17 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60))
        
        await prisma.attendance.upsert({
          where: {
            employeeId_date: {
              employeeId: createdEmployees[empIndex].id,
              date: currentDate,
            }
          },
          update: {
            checkIn: checkInTime,
            checkOut: checkOutTime,
            breakTime: 60 + Math.floor(Math.random() * 30),
            overtime: Math.max(0, checkOutTime.getHours() - 18) * 60
          },
          create: {
            employeeId: createdEmployees[empIndex].id,
            date: currentDate,
            checkIn: checkInTime,
            checkOut: checkOutTime,
            breakTime: 60 + Math.floor(Math.random() * 30),
            overtime: Math.max(0, checkOutTime.getHours() - 18) * 60
          }
        })
      }
    }
  }

  // 15. Sample Salary Records
  console.log('💰 Maaş kayıtları oluşturuluyor...')
  const months = [11, 12] // Kasım ve Aralık 2023
  const year = 2023
  
  for (const month of months) {
    for (let empIndex = 0; empIndex < createdEmployees.length; empIndex++) {
      const employee = createdEmployees[empIndex]
      const grossSalary = employee.baseSalary || 15000
      const deductions = grossSalary * 0.25 // %25 kesinti
      const netSalary = grossSalary - deductions
      
      await prisma.salary.upsert({
        where: {
          employeeId_month_year: {
            employeeId: employee.id,
            month: month,
            year: year,
          }
        },
        update: {
          grossSalary: grossSalary,
          netSalary: netSalary,
          deductions: deductions,
          bonuses: month === 12 ? 2000 : 0,
          paymentDate: new Date(year, month, 25),
          status: 'PAID',
          notes: month === 12 ? 'Yıl sonu primi dahil' : undefined
        },
        create: {
          employeeId: employee.id,
          month: month,
          year: year,
          grossSalary: grossSalary,
          netSalary: netSalary,
          deductions: deductions,
          bonuses: month === 12 ? 2000 : 0,
          paymentDate: new Date(year, month, 25),
          status: 'PAID',
          notes: month === 12 ? 'Yıl sonu primi dahil' : undefined
        }
      })
    }
  }

  // 7. Sample Customer Accounts
  console.log('🏢 Örnek cari hesaplar oluşturuluyor...')
  const accounts = [
    {
      code: 'CUST-001',
      name: 'ABC Hayvan Yemi San. Tic. Ltd. Şti.',
      type: 'MUSTERI' as any,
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
      type: 'TEDARIKCI' as any,
      phone: '+90 232 555 0002',
      email: 'satis@xyzbalik.com',
      taxNumber: '0987654321',
      taxOffice: 'Konak',
      billingCity: 'İzmir',
      creditLimit: 250000,
      isActive: true
    }
  ]

  const createdAccounts: any[] = []
  for (const account of accounts) {
    const created = await prisma.cariler.upsert({
      where: { code: account.code },
      update: {},
      create: account
    })
    createdAccounts.push(created)
  }

  // 8. Sample Lab Results
  console.log('🔬 Örnek laboratuvar sonuçları oluşturuluyor...')
  const labResults = [
    {
      code: 'LAB-001',
      testDate: new Date('2024-01-16'),
      result: 'Protein: %65, Yağ: %8, Nem: %10 - Standartlara uygun',
      status: 'PASSED' as any,
      testedBy: 'Fatma Demir',
      notes: 'Tüm parametreler normal aralıkta',
      product: { connect: { id: createdProducts[0].id } }
    },
    {
      code: 'LAB-002',
      testDate: new Date('2024-01-21'),
      result: 'Protein: %48, Yağ: %12, Nem: %12 - Tekrar test gerekli',
      status: 'PENDING' as any,
      testedBy: 'Fatma Demir',
      notes: 'Nem oranı biraz yüksek, kontrol edilmeli',
      product: { connect: { id: createdProducts[1].id } }
    }
  ]

  for (const labResult of labResults) {
    await prisma.labResult.upsert({
      where: { code: labResult.code },
      update: {},
      create: labResult
    })
  }

  console.log('✅ Kapsamlı HR Sistemi Seed verisi başarıyla oluşturuldu!')
  console.log(`📊 Oluşturulan veriler:`)
  console.log(`   - ${systemSettings.length} sistem ayarı`)
  console.log(`   - 1 admin kullanıcısı`)
  console.log(`   - ${warehouses.length} depo`)
  console.log(`   - ${products.length} ürün`)
  console.log(`   - ${stockData.length} stok kaydı`)
  console.log(`   - ${departments.length} departman`)
  console.log(`   - ${positions.length} pozisyon`)
  console.log(`   - ${benefitTypes.length} yan hak türü`)
  console.log(`   - ${employees.length} kapsamlı çalışan profili`)
  console.log(`   - ${benefitAssignments.length} yan hak ataması`)
  console.log(`   - ${employeeSkills.length} çalışan yeteneği`)
  console.log(`   - ${emergencyContacts.length} acil durum kişisi`)
  console.log(`   - ${overtimeRequests.length} mesai talebi`)
  console.log(`   - 150+ devam kaydı (30 gün x 5 çalışan)`)
  console.log(`   - ${employees.length * months.length} maaş kaydı`)
  console.log(`   - ${accounts.length} cari hesap`)
  console.log(`   - ${labResults.length} laboratuvar sonucu`)
  console.log(``)
  console.log(`🎉 Kurumsal İK Sistemi hazır!`)
  console.log(`   ✓ Departman ve pozisyon hiyerarşisi`)
  console.log(`   ✓ Kapsamlı çalışan profilleri`)
  console.log(`   ✓ Yan haklar ve atamalar`)
  console.log(`   ✓ Yetenek matrisi`)
  console.log(`   ✓ Acil durum kişileri`)
  console.log(`   ✓ Mesai talepleri ve onaylar`)
  console.log(`   ✓ Devam takip kayıtları`)
  console.log(`   ✓ Maaş bordroları`)
  console.log(`   ✓ HR Analytics için gerçek veri seti`)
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