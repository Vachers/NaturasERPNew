/**
 * Mock Current Accounts Data Generator
 * Generates realistic Turkish business data for testing and development
 */

import {
  CurrentAccount,
  CurrentAccountMovement,
  CurrentAccountType,
  CurrentAccountCategory,
  AccountStatus,
  MovementType,
  DocumentType,
  PaymentMethod,
  RiskLevel,
  AddressInfo,
  ContactInfo,
  TaxInfo,
  FinancialLimits
} from '@/types/current-accounts';

// =====================================================
// TURKISH BUSINESS DATA POOLS
// =====================================================

const turkishCompanyNames = [
  'Anadolu Ticaret A.Ş.',
  'İstanbul Pazarlama Ltd.',
  'Ankara Sanayii Ve Ticaret A.Ş.',
  'Ege Tekstil Fabrikası A.Ş.',
  'Marmara İnşaat Ltd. Şti.',
  'Karadeniz Gıda Sanayi A.Ş.',
  'Akdeniz Turizm İşletmeleri A.Ş.',
  'Doğu Anadolu Madencilik Ltd.',
  'Güneydoğu Tarım Ürünleri A.Ş.',
  'Trakya Otomotiv Sanayi Ltd.',
  'Boğaziçi Teknoloji A.Ş.',
  'Galata Lojistik Hizmetleri Ltd.',
  'Beyoğlu Moda Tasarım A.Ş.',
  'Kadıköy Mobilya İmalat Ltd.',
  'Üsküdar İthalat İhracat A.Ş.',
  'Fatih Yapı Malzemeleri Ltd.',
  'Şişli Bilişim Teknolojileri A.Ş.',
  'Beşiktaş Spor Malzemeleri Ltd.',
  'Sarıyer Denizcilik A.Ş.',
  'Bakırköy Ambalaj Sanayi Ltd.',
  'Pendik Çelik Konstrüksiyon A.Ş.',
  'Kartal Elektrik Ve Elektronik Ltd.',
  'Maltepe Plastik İmalat A.Ş.',
  'Ataşehir Yazılım Geliştirme Ltd.',
  'Avcılar Turizm Ve Otelcilik A.Ş.',
  'Büyükçekmece Su Ürünleri Ltd.',
  'Küçükçekmece Temizlik Hizmetleri A.Ş.',
  'Gaziantep Baklava Ve Tatlıları Ltd.',
  'Adana Pamuk İşleme A.Ş.',
  'Mersin Liman İşletmeciliği Ltd.',
  'Antalya Sera Tarımcılığı A.Ş.',
  'Konya Şeker Fabrikası Ltd.',
  'Kayseri Halı Dokuma A.Ş.',
  'Sivas Madencilik Ve Maden İşletmeciliği Ltd.',
  'Erzurum Gıda Sanayi A.Ş.',
  'Trabzon Balık Üretim Ltd.',
  'Rize Çay İşleme A.Ş.',
  'Artvin Orman Ürünleri Ltd.',
  'Giresun Fındık İhracat A.Ş.',
  'Ordu Tarım Makinaları Ltd.'
];

const turkishCities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya',
  'Gaziantep', 'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Urfa',
  'Malatya', 'Erzurum', 'Van', 'Batman', 'Elazığ', 'İzmit', 'Samsun',
  'Adapazarı', 'Denizli', 'Maraş', 'Hatay', 'Manisa', 'Kütahya',
  'Balıkesir', 'Aydın', 'Tekirdağ', 'Çorum', 'Afyon', 'Zonguldak',
  'Kastamonu', 'Trabzon', 'Ordu', 'Rize', 'Giresun', 'Artvin'
];

const turkishDistricts = [
  'Merkez', 'Çankaya', 'Keçiören', 'Mamak', 'Sincan', 'Etimesgut',
  'Yenimahalle', 'Altındağ', 'Pursaklar', 'Gölbaşı', 'Beypazarı',
  'Şereflikoçhisar', 'Polatlı', 'Haymana', 'Kalecik', 'Güdül',
  'Çubuk', 'Akyurt', 'Elmadağ', 'Evren', 'Kızılcahamam', 'Nallıhan'
];

const turkishStreets = [
  'Atatürk Caddesi', 'İnönü Bulvarı', 'Cumhuriyet Meydanı', 'Kızılay Sokağı',
  'Tunalı Hilmi Caddesi', 'Gazi Mustafa Kemal Bulvarı', 'İstiklal Caddesi',
  'Bağdat Caddesi', 'Halaskargazi Caddesi', 'Vatan Caddesi', 'Millet Caddesi',
  'Barbaros Bulvarı', 'Nişantaşı Caddesi', 'Teşvikiye Sokağı', 'Abdi İpekçi Caddesi'
];

const turkishTaxOffices = [
  'Çankaya Vergi Dairesi', 'Keçiören V.D.', 'Mamak V.D.', 'Sincan V.D.',
  'Etimesgut V.D.', 'Yenimahalle V.D.', 'Altındağ V.D.', 'Beşiktaş V.D.',
  'Kadıköy V.D.', 'Üsküdar V.D.', 'Fatih V.D.', 'Şişli V.D.',
  'Beyoğlu V.D.', 'Sarıyer V.D.', 'Bakırköy V.D.', 'İçerenköy V.D.',
  'Kozyatağı V.D.', 'Ataşehir V.D.', 'Maltepe V.D.', 'Kartal V.D.'
];

const turkishContactPersons = [
  { name: 'Ahmet Yılmaz', title: 'Genel Müdür' },
  { name: 'Mehmet Demir', title: 'Satış Müdürü' },
  { name: 'Ayşe Kaya', title: 'Muhasebe Müdürü' },
  { name: 'Fatma Çelik', title: 'İnsan Kaynakları Uzmanı' },
  { name: 'Mustafa Şahin', title: 'Operasyon Müdürü' },
  { name: 'Hatice Yıldız', title: 'Pazarlama Uzmanı' },
  { name: 'Ali Özkan', title: 'Teknik Müdür' },
  { name: 'Zeynep Arslan', title: 'Satın Alma Uzmanı' },
  { name: 'Hüseyin Doğan', title: 'Lojistik Müdürü' },
  { name: 'Emine Koç', title: 'Kalite Kontrol Uzmanı' },
  { name: 'İbrahim Güneş', title: 'İthalat İhracat Uzmanı' },
  { name: 'Hacer Yavuz', title: 'Müşteri Hizmetleri Uzmanı' }
];

const movementDescriptions = [
  'Mal satışı faturalandırması',
  'Hizmet bedeli tahsilatı',
  'Hammadde alım ödemesi',
  'Nakit ödeme',
  'Banka havalesi',
  'Çek ödemesi',
  'Senet ödemesi',
  'Avans ödemesi',
  'Kira gideri',
  'Elektrik faturası',
  'Su faturası',
  'Telefon faturası',
  'İnternet abonelik bedeli',
  'Sigorta primi',
  'Vergi ödemesi',
  'SGK primi',
  'Kargo ücreti',
  'Kırtasiye alımı',
  'Yakıt gideri',
  'Bakım onarım gideri',
  'Danışmanlık hizmet bedeli',
  'Reklam ve tanıtım gideri',
  'Eğitim seminer gideri',
  'Seyahat konaklama gideri',
  'Yemek hizmet bedeli',
  'Temizlik hizmet bedeli',
  'Güvenlik hizmet bedeli',
  'Nakliye ücret tahsilatı',
  'Komisyon ödemesi',
  'İade ve iade faturalandırması'
];

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomFloat(min: number, max: number, decimals = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function generateTurkishTaxNumber(): string {
  // Generate a realistic 10-digit Turkish tax number
  let taxNumber = '';
  for (let i = 0; i < 10; i++) {
    taxNumber += getRandomNumber(0, 9).toString();
  }
  return taxNumber;
}

function generateTurkishPhone(): string {
  const operators = ['532', '533', '534', '535', '536', '537', '538', '539', '541', '542', '543', '544', '545', '546', '547', '548', '549'];
  const operator = getRandomElement(operators);
  const number = getRandomNumber(1000000, 9999999);
  return `+90 ${operator} ${number}`;
}

function generateEmail(companyName: string): string {
  const domain = companyName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .substring(0, 10);
  const extensions = ['com.tr', 'net.tr', 'org.tr', 'com', 'net'];
  return `info@${domain}.${getRandomElement(extensions)}`;
}

function generateCompanyCode(index: number): string {
  const prefixes = ['CRI', 'MUS', 'TED', 'PER', 'BNK'];
  const prefix = getRandomElement(prefixes);
  return `${prefix}${(index + 1).toString().padStart(4, '0')}`;
}

// =====================================================
// DATA GENERATORS
// =====================================================

function generateAddressInfo(): AddressInfo {
  const street = `${getRandomElement(turkishStreets)} No: ${getRandomNumber(1, 999)}`;
  const district = getRandomElement(turkishDistricts);
  const city = getRandomElement(turkishCities);
  const postalCode = getRandomNumber(10000, 99999).toString();
  
  return {
    street,
    district,
    city,
    postalCode,
    country: 'Türkiye',
    fullAddress: `${street}, ${district}, ${city} ${postalCode}, Türkiye`
  };
}

function generateContactInfo(): ContactInfo {
  const contactPerson = getRandomElement(turkishContactPersons);
  return {
    phone: `+90 312 ${getRandomNumber(100, 999)} ${getRandomNumber(10, 99)} ${getRandomNumber(10, 99)}`,
    mobile: generateTurkishPhone(),
    fax: `+90 312 ${getRandomNumber(100, 999)} ${getRandomNumber(10, 99)} ${getRandomNumber(10, 99)}`,
    email: generateEmail('company'),
    contactPerson: contactPerson.name,
    contactTitle: contactPerson.title,
    contactPhone: generateTurkishPhone(),
    contactEmail: `${contactPerson.name.split(' ')[0].toLowerCase()}@company.com.tr`
  };
}

function generateTaxInfo(): TaxInfo {
  return {
    taxNumber: generateTurkishTaxNumber(),
    taxOffice: getRandomElement(turkishTaxOffices),
    identityNumber: Math.random() > 0.8 ? getRandomNumber(10000000000, 99999999999).toString() : undefined,
    mersisNumber: Math.random() > 0.7 ? `0${getRandomNumber(100000000000, 999999999999)}` : undefined,
    tradeRegisterNumber: Math.random() > 0.8 ? getRandomNumber(1000, 99999).toString() : undefined,
    isVatExempt: Math.random() > 0.9,
    vatRate: Math.random() > 0.9 ? 0 : 0.20 // Most companies have 20% VAT
  };
}

function generateFinancialLimits(accountType: CurrentAccountType): FinancialLimits {
  const baseLimit = accountType === CurrentAccountType.CUSTOMER ? 
    getRandomFloat(50000, 1000000) : getRandomFloat(10000, 500000);
    
  return {
    creditLimit: baseLimit,
    riskLimit: baseLimit * 1.2,
    paymentTermDays: getRandomElement([15, 30, 45, 60, 90]),
    discountRate: getRandomFloat(0, 0.15),
    earlyPaymentDiscount: getRandomFloat(0, 0.05),
    latePaymentInterest: getRandomFloat(0.01, 0.05)
  };
}

function calculateRiskLevel(balance: number, creditLimit: number): RiskLevel {
  const utilizationRatio = creditLimit > 0 ? Math.abs(balance) / creditLimit : 0;
  
  if (utilizationRatio > 1.2) return RiskLevel.CRITICAL;
  if (utilizationRatio > 0.8) return RiskLevel.HIGH;
  if (utilizationRatio > 0.5) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
}

// =====================================================
// MAIN GENERATORS
// =====================================================

export function generateMockCurrentAccounts(count: number = 50): CurrentAccount[] {
  const accounts: CurrentAccount[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const companyName = getRandomElement(turkishCompanyNames);
    const accountType = getRandomElement(Object.values(CurrentAccountType));
    const category = getRandomElement(Object.values(CurrentAccountCategory));
    const contactInfo = generateContactInfo();
    const taxInfo = generateTaxInfo();
    const financialLimits = generateFinancialLimits(accountType);
    
    // Generate realistic balance
    const baseBalance = getRandomFloat(-100000, 200000);
    const currentBalance = Math.round(baseBalance / 100) * 100; // Round to nearest 100
    
    const account: CurrentAccount = {
      id: `acc_${i + 1}`,
      code: generateCompanyCode(i),
      name: companyName,
      type: accountType,
      category,
      status: Math.random() > 0.1 ? AccountStatus.ACTIVE : getRandomElement([AccountStatus.INACTIVE, AccountStatus.SUSPENDED]),
      
      // Flatten contact info
      phone: contactInfo.phone,
      mobile: contactInfo.mobile,
      fax: contactInfo.fax,
      email: generateEmail(companyName),
      website: contactInfo.website,
      contactPerson: contactInfo.contactPerson,
      contactTitle: contactInfo.contactTitle,
      contactPhone: contactInfo.contactPhone,
      contactEmail: contactInfo.contactEmail,
      // Flatten billing address
      ...(() => {
        const billingAddr = generateAddressInfo();
        return {
          billingStreet: billingAddr.street,
          billingDistrict: billingAddr.district,
          billingCity: billingAddr.city,
          billingPostalCode: billingAddr.postalCode,
          billingCountry: billingAddr.country,
          billingFullAddress: billingAddr.fullAddress,
        };
      })(),
      
      // Flatten shipping address
      ...(() => {
        if (Math.random() > 0.3) {
          const shippingAddr = generateAddressInfo();
          return {
            shippingStreet: shippingAddr.street,
            shippingDistrict: shippingAddr.district,
            shippingCity: shippingAddr.city,
            shippingPostalCode: shippingAddr.postalCode,
            shippingCountry: shippingAddr.country,
            shippingFullAddress: shippingAddr.fullAddress,
          };
        }
        return {};
      })(),
      
      // Flatten tax info
      taxNumber: taxInfo.taxNumber,
      taxOffice: taxInfo.taxOffice,
      identityNumber: taxInfo.identityNumber,
      mersisNumber: taxInfo.mersisNumber,
      tradeRegisterNumber: taxInfo.tradeRegisterNumber,
      isVatExempt: taxInfo.isVatExempt,
      vatRate: taxInfo.vatRate,
      
      // Flatten financial limits
      creditLimit: financialLimits.creditLimit,
      riskLimit: financialLimits.riskLimit,
      paymentTermDays: financialLimits.paymentTermDays,
      discountRate: financialLimits.discountRate,
      earlyPaymentDiscount: financialLimits.earlyPaymentDiscount,
      latePaymentInterest: financialLimits.latePaymentInterest,
      
      currentBalance,
      riskLevel: calculateRiskLevel(currentBalance, financialLimits.creditLimit || 0),
      riskScore: getRandomFloat(0, 100),
      
      parentAccountId: Math.random() > 0.8 ? `acc_${getRandomNumber(1, Math.max(1, i))}` : undefined,
      groupCode: Math.random() > 0.7 ? `GRP${getRandomNumber(1, 10)}` : undefined,
      salesRepresentativeId: Math.random() > 0.6 ? `emp_${getRandomNumber(1, 10)}` : undefined,
      
      notes: Math.random() > 0.7 ? `${companyName} için özel notlar ve talimatlar.` : undefined,
      tags: Math.random() > 0.5 ? getRandomElement([
        ['VIP', 'Büyük Müşteri'],
        ['Yeni Müşteri'],
        ['Özel İndirim'],
        ['Hızlı Ödeme'],
        ['Risk Altında']
      ]) : [],
      
      isActive: Math.random() > 0.1,
      createdAt: new Date(now.getTime() - getRandomNumber(1, 365) * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - getRandomNumber(1, 30) * 24 * 60 * 60 * 1000),
      createdBy: `user_${getRandomNumber(1, 5)}`,
      updatedBy: `user_${getRandomNumber(1, 5)}`,
      
      // Computed properties - will be calculated separately
      totalDebitAmount: 0,
      totalCreditAmount: 0,
      movementCount: 0,
      lastMovementDate: undefined,
      overdueAmount: 0
    };
    
    accounts.push(account);
  }
  
  return accounts;
}

export function generateMockMovements(accounts: CurrentAccount[], movementsPerAccount: number = 10): CurrentAccountMovement[] {
  const movements: CurrentAccountMovement[] = [];
  const now = new Date();
  let movementCounter = 1;
  
  for (const account of accounts) {
    const numberOfMovements = Math.random() > 0.3 ? 
      getRandomNumber(5, movementsPerAccount) : 
      getRandomNumber(1, 5);
    
    let runningBalance = 0;
    
    for (let i = 0; i < numberOfMovements; i++) {
      const movementDate = new Date(now.getTime() - getRandomNumber(1, 180) * 24 * 60 * 60 * 1000);
      const amount = getRandomFloat(100, 50000);
      const type = getRandomElement(Object.values(MovementType));
      const documentType = getRandomElement(Object.values(DocumentType));
      const paymentMethod = Math.random() > 0.3 ? getRandomElement(Object.values(PaymentMethod)) : undefined;
      
      // Calculate due date for credit movements
      const dueDate = type === MovementType.CREDIT && Math.random() > 0.3 ? 
        new Date(movementDate.getTime() + (account.paymentTermDays || 30) * 24 * 60 * 60 * 1000) :
        undefined;
      
      // Determine if payment is made (for overdue analysis)
      const isPaid = dueDate ? 
        (dueDate < now ? Math.random() > 0.3 : Math.random() > 0.7) :
        Math.random() > 0.2;
      
      const paidAmount = isPaid ? amount : (Math.random() > 0.5 ? getRandomFloat(0, amount) : 0);
      const remainingAmount = amount - paidAmount;
      
      // Update running balance
      runningBalance += type === MovementType.CREDIT ? amount : -amount;
      
      const movement: CurrentAccountMovement = {
        id: `mov_${movementCounter++}`,
        currentAccountId: account.id,
        
        type,
        amount,
        date: movementDate,
        dueDate,
        description: getRandomElement(movementDescriptions),
        
        documentType,
        documentNumber: `${documentType?.substring(0, 3)}${getRandomNumber(1000, 9999)}`,
        documentDate: movementDate,
        reference: Math.random() > 0.5 ? `REF${getRandomNumber(10000, 99999)}` : undefined,
        
        paymentMethod,
        isPaid,
        paidDate: isPaid ? new Date(movementDate.getTime() + getRandomNumber(1, 30) * 24 * 60 * 60 * 1000) : undefined,
        paidAmount: isPaid ? amount : (paidAmount > 0 ? paidAmount : undefined),
        remainingAmount: remainingAmount > 0 ? remainingAmount : undefined,
        
        category: getRandomElement(['SATIŞ', 'ALIM', 'ÖDEME', 'TAHSİLAT', 'GİDER', 'GELİR', 'DİĞER']),
        subCategory: Math.random() > 0.6 ? getRandomElement(['HAMMADDE', 'MAMUL', 'HİZMET', 'NAKLIYE', 'VERGİ']) : undefined,
        costCenter: Math.random() > 0.7 ? `MM${getRandomNumber(100, 999)}` : undefined,
        project: Math.random() > 0.8 ? `PRJ${getRandomNumber(2024, 2025)}_${getRandomNumber(1, 50)}` : undefined,
        
        notes: Math.random() > 0.8 ? 'Özel koşullar ve notlar' : undefined,
        tags: Math.random() > 0.7 ? getRandomElement([
          ['Acil'],
          ['Onay Bekliyor'],
          ['Taksitli'],
          ['Peşin İndirimli']
        ]) : [],
        
        createdAt: movementDate,
        updatedAt: movementDate,
        createdBy: `user_${getRandomNumber(1, 5)}`,
        updatedBy: `user_${getRandomNumber(1, 5)}`,
        
        runningBalance,
        agingDays: dueDate ? Math.max(0, Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))) : 0,
        isOverdue: dueDate ? dueDate < now && !isPaid : false
      };
      
      movements.push(movement);
    }
    
    // Update account computed properties
    const accountMovements = movements.filter(m => m.currentAccountId === account.id);
    account.totalDebitAmount = accountMovements
      .filter(m => m.type === MovementType.DEBIT)
      .reduce((sum, m) => sum + m.amount, 0);
    account.totalCreditAmount = accountMovements
      .filter(m => m.type === MovementType.CREDIT)
      .reduce((sum, m) => sum + m.amount, 0);
    account.currentBalance = account.totalCreditAmount - account.totalDebitAmount;
    account.movementCount = accountMovements.length;
    account.lastMovementDate = accountMovements.length > 0 ? 
      new Date(Math.max(...accountMovements.map(m => m.date.getTime()))) : 
      undefined;
    account.overdueAmount = accountMovements
      .filter(m => m.isOverdue)
      .reduce((sum, m) => sum + (m.remainingAmount || 0), 0);
    
    // Recalculate risk level based on final balance
    account.riskLevel = calculateRiskLevel(account.currentBalance, account.creditLimit || 0);
  }
  
  return movements;
}

// =====================================================
// COMPREHENSIVE MOCK DATA GENERATOR
// =====================================================

export function generateCompleteMockData() {
  console.log('🔄 Generating comprehensive mock current accounts data...');
  
  const startTime = Date.now();
  
  // Generate accounts
  const accounts = generateMockCurrentAccounts(100);
  console.log(`✅ Generated ${accounts.length} mock current accounts`);
  
  // Generate movements
  const movements = generateMockMovements(accounts, 15);
  console.log(`✅ Generated ${movements.length} mock movements`);
  
  // Generate statistics
  const statistics = {
    totalAccounts: accounts.length,
    activeAccounts: accounts.filter(a => a.isActive).length,
    accountsByType: Object.values(CurrentAccountType).reduce((acc, type) => {
      acc[type] = accounts.filter(a => a.type === type).length;
      return acc;
    }, {} as Record<string, number>),
    accountsByCategory: Object.values(CurrentAccountCategory).reduce((acc, category) => {
      acc[category] = accounts.filter(a => a.category === category).length;
      return acc;
    }, {} as Record<string, number>),
    accountsByRiskLevel: Object.values(RiskLevel).reduce((acc, risk) => {
      acc[risk] = accounts.filter(a => a.riskLevel === risk).length;
      return acc;
    }, {} as Record<string, number>),
    totalMovements: movements.length,
    totalDebitAmount: movements.filter(m => m.type === MovementType.DEBIT).reduce((sum, m) => sum + m.amount, 0),
    totalCreditAmount: movements.filter(m => m.type === MovementType.CREDIT).reduce((sum, m) => sum + m.amount, 0),
    unpaidMovements: movements.filter(m => !m.isPaid).length,
    overdueMovements: movements.filter(m => m.isOverdue).length
  };
  
  const endTime = Date.now();
  console.log(`✅ Mock data generation completed in ${endTime - startTime}ms`);
  console.log('📊 Statistics:', statistics);
  
  return {
    accounts,
    movements,
    statistics,
    generatedAt: new Date(),
    generationTime: endTime - startTime
  };
}

// =====================================================
// PERFORMANCE TESTING DATA GENERATORS
// =====================================================

interface MemoryInfo {
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
}

// Extend the global Performance interface
declare global {
  interface Performance {
    memory?: MemoryInfo;
  }
}

export interface PerformanceTestConfig {
  accountCount: number;
  movementsPerAccount: number;
  enableBatching: boolean;
  batchSize: number;
  enableMemoryTracking: boolean;
  enableProgressCallback: boolean;
}

export interface PerformanceMetrics {
  dataGenerationTime: number;
  memoryUsage?: MemoryInfo;
  totalAccounts: number;
  totalMovements: number;
  averageTimePerAccount: number;
  averageTimePerMovement: number;
  peakMemoryUsage?: number;
}

export interface BatchProgress {
  currentBatch: number;
  totalBatches: number;
  itemsProcessed: number;
  totalItems: number;
  elapsedTime: number;
  estimatedTimeRemaining: number;
}

/**
 * Generate large datasets for performance testing
 * Optimized for handling 10,000+ accounts and 100,000+ movements
 */
export async function generateLargeDatasetForTesting(
  config: PerformanceTestConfig,
  progressCallback?: (progress: BatchProgress) => void
): Promise<{
  accounts: CurrentAccount[],
  movements: CurrentAccountMovement[],
  metrics: PerformanceMetrics
}> {
  console.log(`🚀 Starting large dataset generation: ${config.accountCount} accounts, ${config.movementsPerAccount} movements per account`);
  
  const startTime = Date.now();
  const initialMemory = config.enableMemoryTracking && typeof performance !== 'undefined' && performance.memory ?
    performance.memory.usedJSHeapSize : 0;
  
  let peakMemoryUsage = initialMemory;
  const accounts: CurrentAccount[] = [];
  const movements: CurrentAccountMovement[] = [];
  
  const batchSize = config.enableBatching ? config.batchSize : config.accountCount;
  const totalBatches = Math.ceil(config.accountCount / batchSize);
  
  // Generate accounts in batches
  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const batchStart = batchIndex * batchSize;
    const batchEnd = Math.min(batchStart + batchSize, config.accountCount);
    const batchCount = batchEnd - batchStart;
    
    const batchStartTime = Date.now();
    
    // Generate accounts for this batch
    const batchAccounts = generateMockCurrentAccounts(batchCount);
    
    // Update IDs to ensure uniqueness across batches
    batchAccounts.forEach((account, index) => {
      account.id = `acc_${batchStart + index + 1}`;
      account.code = generateCompanyCode(batchStart + index);
    });
    
    accounts.push(...batchAccounts);
    
    // Generate movements for batch accounts
    const batchMovements = generateMockMovements(batchAccounts, config.movementsPerAccount);
    movements.push(...batchMovements);
    
    // Track memory usage
    if (config.enableMemoryTracking && typeof performance !== 'undefined' && performance.memory) {
      const currentMemory = performance.memory.usedJSHeapSize;
      peakMemoryUsage = Math.max(peakMemoryUsage, currentMemory);
    }
    
    // Report progress
    if (config.enableProgressCallback && progressCallback) {
      const elapsedTime = Date.now() - startTime;
      const accountsProcessed = batchEnd;
      const totalMovementsExpected = config.accountCount * config.movementsPerAccount;
      const movementsProcessed = movements.length;
      
      const progress: BatchProgress = {
        currentBatch: batchIndex + 1,
        totalBatches,
        itemsProcessed: accountsProcessed,
        totalItems: config.accountCount,
        elapsedTime,
        estimatedTimeRemaining: totalBatches > batchIndex + 1 ?
          (elapsedTime / (batchIndex + 1)) * (totalBatches - batchIndex - 1) : 0
      };
      
      progressCallback(progress);
    }
    
    // Allow other tasks to run
    if (config.enableBatching) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    
    console.log(`📦 Batch ${batchIndex + 1}/${totalBatches} completed: ${batchCount} accounts, ${batchMovements.length} movements`);
  }
  
  const endTime = Date.now();
  const totalTime = endTime - startTime;
  
  const metrics: PerformanceMetrics = {
    dataGenerationTime: totalTime,
    totalAccounts: accounts.length,
    totalMovements: movements.length,
    averageTimePerAccount: totalTime / accounts.length,
    averageTimePerMovement: movements.length > 0 ? totalTime / movements.length : 0,
    peakMemoryUsage: config.enableMemoryTracking ? peakMemoryUsage : undefined,
    memoryUsage: config.enableMemoryTracking && typeof performance !== 'undefined' && performance.memory ?
      performance.memory : undefined
  };
  
  console.log(`🎯 Large dataset generation completed!`);
  console.log(`📊 Performance Metrics:`, {
    'Total Time': `${totalTime}ms`,
    'Accounts': accounts.length.toLocaleString(),
    'Movements': movements.length.toLocaleString(),
    'Avg Time/Account': `${metrics.averageTimePerAccount.toFixed(2)}ms`,
    'Avg Time/Movement': `${metrics.averageTimePerMovement.toFixed(4)}ms`,
    'Peak Memory': peakMemoryUsage ? `${(peakMemoryUsage / 1024 / 1024).toFixed(2)} MB` : 'N/A'
  });
  
  return { accounts, movements, metrics };
}

/**
 * Generate data specifically for virtual scrolling performance tests
 */
export function generateVirtualScrollingTestData(itemCount: number = 100000) {
  console.log(`🔄 Generating ${itemCount.toLocaleString()} items for virtual scrolling test...`);
  
  const startTime = Date.now();
  const accounts: CurrentAccount[] = [];
  
  for (let i = 0; i < itemCount; i++) {
    const companyName = `${getRandomElement(turkishCompanyNames)} #${i + 1}`;
    const accountType = getRandomElement(Object.values(CurrentAccountType));
    const category = getRandomElement(Object.values(CurrentAccountCategory));
    const contactInfo = generateContactInfo();
    const taxInfo = generateTaxInfo();
    const financialLimits = generateFinancialLimits(accountType);
    
    const currentBalance = getRandomFloat(-100000, 200000);
    
    const account: CurrentAccount = {
      id: `virt_${i + 1}`,
      code: `VST${(i + 1).toString().padStart(6, '0')}`,
      name: companyName,
      type: accountType,
      category,
      status: AccountStatus.ACTIVE,
      
      // Flatten contact info
      phone: contactInfo.phone,
      mobile: contactInfo.mobile,
      fax: contactInfo.fax,
      email: `test${i + 1}@virtual.test.tr`,
      website: contactInfo.website,
      contactPerson: contactInfo.contactPerson,
      contactTitle: contactInfo.contactTitle,
      contactPhone: contactInfo.contactPhone,
      contactEmail: contactInfo.contactEmail,
      
      // Flatten billing address
      ...(() => {
        const billingAddr = generateAddressInfo();
        return {
          billingStreet: billingAddr.street,
          billingDistrict: billingAddr.district,
          billingCity: billingAddr.city,
          billingPostalCode: billingAddr.postalCode,
          billingCountry: billingAddr.country,
          billingFullAddress: billingAddr.fullAddress,
        };
      })(),
      
      // Flatten tax info
      taxNumber: taxInfo.taxNumber,
      taxOffice: taxInfo.taxOffice,
      identityNumber: taxInfo.identityNumber,
      mersisNumber: taxInfo.mersisNumber,
      tradeRegisterNumber: taxInfo.tradeRegisterNumber,
      isVatExempt: taxInfo.isVatExempt,
      vatRate: taxInfo.vatRate,
      
      // Flatten financial limits
      creditLimit: financialLimits.creditLimit,
      riskLimit: financialLimits.riskLimit,
      paymentTermDays: financialLimits.paymentTermDays,
      discountRate: financialLimits.discountRate,
      earlyPaymentDiscount: financialLimits.earlyPaymentDiscount,
      latePaymentInterest: financialLimits.latePaymentInterest,
      
      currentBalance,
      riskLevel: calculateRiskLevel(currentBalance, financialLimits.creditLimit || 0),
      riskScore: getRandomFloat(0, 100),
      
      isActive: true,
      createdAt: new Date(Date.now() - i * 1000), // Spread creation times
      updatedAt: new Date(Date.now() - i * 500),
      createdBy: `user_${(i % 5) + 1}`,
      updatedBy: `user_${(i % 5) + 1}`,
      
      totalDebitAmount: getRandomFloat(0, 50000),
      totalCreditAmount: getRandomFloat(0, 50000),
      movementCount: getRandomNumber(0, 100),
      overdueAmount: Math.random() > 0.7 ? getRandomFloat(0, 10000) : 0
    };
    
    accounts.push(account);
  }
  
  const endTime = Date.now();
  console.log(`✅ Virtual scrolling test data generated in ${endTime - startTime}ms`);
  
  return accounts;
}

/**
 * Generate test data for query performance optimization
 */
export function generateQueryOptimizationTestData() {
  const configs = [
    { name: 'Small Dataset', accounts: 1000, movements: 5 },
    { name: 'Medium Dataset', accounts: 5000, movements: 10 },
    { name: 'Large Dataset', accounts: 10000, movements: 15 },
    { name: 'Extra Large Dataset', accounts: 25000, movements: 20 },
  ];
  
  return configs.map(config => ({
    name: config.name,
    config,
    generator: () => generateLargeDatasetForTesting({
      accountCount: config.accounts,
      movementsPerAccount: config.movements,
      enableBatching: true,
      batchSize: 1000,
      enableMemoryTracking: true,
      enableProgressCallback: false
    })
  }));
}

/**
 * Performance benchmark runner
 */
export async function runPerformanceBenchmark() {
  console.log('🏃‍♂️ Starting performance benchmark...');
  
  const benchmarks = [
    {
      name: 'Small Load Test',
      accountCount: 1000,
      movementsPerAccount: 10
    },
    {
      name: 'Medium Load Test',
      accountCount: 5000,
      movementsPerAccount: 12
    },
    {
      name: 'Large Load Test',
      accountCount: 10000,
      movementsPerAccount: 15
    },
    {
      name: 'Stress Test',
      accountCount: 20000,
      movementsPerAccount: 20
    }
  ];
  
  const results: any[] = [];
  
  for (const benchmark of benchmarks) {
    console.log(`\n🔄 Running ${benchmark.name}...`);
    
    try {
      const result = await generateLargeDatasetForTesting({
        accountCount: benchmark.accountCount,
        movementsPerAccount: benchmark.movementsPerAccount,
        enableBatching: true,
        batchSize: 1000,
        enableMemoryTracking: true,
        enableProgressCallback: false
      });
      
      results.push({
        name: benchmark.name,
        success: true,
        ...result.metrics
      });
      
      console.log(`✅ ${benchmark.name} completed successfully`);
    } catch (error) {
      console.error(`❌ ${benchmark.name} failed:`, error);
      results.push({
        name: benchmark.name,
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
  
  console.log('\n📊 Benchmark Results Summary:');
  console.table(results);
  
  return results;
}

/**
 * Memory usage monitor for development
 */
export function monitorMemoryUsage(intervalMs: number = 1000, durationMs: number = 30000) {
  if (typeof performance === 'undefined' || !performance.memory) {
    console.warn('Memory monitoring not available in this environment');
    return;
  }
  
  console.log(`🔍 Starting memory monitoring for ${durationMs / 1000}s...`);
  
  const startTime = Date.now();
  const measurements: Array<{ time: number; used: number; total: number }> = [];
  
  const interval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    
    if (elapsed >= durationMs) {
      clearInterval(interval);
      
      console.log('\n📈 Memory Usage Summary:');
      console.log(`Peak Usage: ${Math.max(...measurements.map(m => m.used)) / 1024 / 1024} MB`);
      console.log(`Average Usage: ${measurements.reduce((sum, m) => sum + m.used, 0) / measurements.length / 1024 / 1024} MB`);
      console.log(`Total Measurements: ${measurements.length}`);
      
      return;
    }
    
    const memory = performance.memory;
    if (memory) {
      measurements.push({
        time: elapsed,
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize
      });
      
      if (measurements.length % 10 === 0) {
        console.log(`💾 Memory: ${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB used`);
      }
    }
  }, intervalMs);
  
  return () => clearInterval(interval);
}

// =====================================================
// EXPORT DEFAULT DATA
// =====================================================

const mockData = generateCompleteMockData();

export const mockCurrentAccounts = mockData.accounts;
export const mockCurrentAccountMovements = mockData.movements;
export const mockDataStatistics = mockData.statistics;

export default {
  accounts: mockCurrentAccounts,
  movements: mockCurrentAccountMovements,
  statistics: mockDataStatistics,
  generators: {
    generateMockCurrentAccounts,
    generateMockMovements,
    generateCompleteMockData
  }
};