# Gelişmiş Muhasebe Modülü - Teknik Tasarım Dokümanı

## Overview

Bu doküman, işletmelerin tüm finansal işlemlerini yönetebileceği gelişmiş bir muhasebe modülünün teknik tasarımını tanımlar. Sistem, Next.js 15, TypeScript, Prisma ORM ve PostgreSQL teknolojileri kullanılarak geliştirilecektir.

### Temel Özellikler

- Gelen/Giden ödeme yönetimi
- Kategori bazlı gider takibi
- Personel ve operasyonel gider yönetimi
- Cari hesap entegrasyonu
- Banka hesap yönetimi ve mutabakat
- Vergi hesaplama ve takip
- Ödeme hatırlatma sistemi
- Fatura ve makbuz yönetimi
- Çek/Senet takibi
- Kredi kartı yönetimi
- Döviz desteği
- Masraf merkezi ve bütçe yönetimi
- Nakit akış analizi
- Kapsamlı raporlama
- Onay mekanizması
- Denetim izi

### Teknoloji Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Framework**: Tailwind CSS, Shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **State Management**: Zustand
- **Form Management**: React Hook Form + Zod
- **Charts**: Recharts
- **PDF Generation**: jsPDF
- **Excel Export**: xlsx
- **Testing**: Jest, fast-check (Property-Based Testing)


## Architecture

### Sistem Mimarisi

Sistem, katmanlı mimari (layered architecture) prensiplerine göre tasarlanmıştır:

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  (Next.js Pages, React Components, Forms, Dashboards)       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                      API Layer                               │
│         (Next.js API Routes, Request Validation)            │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Service Layer                             │
│  (Business Logic, Calculations, Integrations)               │
│  - PaymentService                                            │
│  - TaxCalculationService                                     │
│  - BankReconciliationService                                 │
│  - ReminderService                                           │
│  - ReportingService                                          │
│  - ApprovalService                                           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Data Access Layer                         │
│              (Prisma ORM, Database Queries)                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Database Layer                            │
│                  (PostgreSQL - Neon)                         │
└─────────────────────────────────────────────────────────────┘
```

### Modül Yapısı

```
src/
├── app/
│   ├── api/
│   │   └── accounting/
│   │       ├── transactions/
│   │       ├── payments/
│   │       ├── invoices/
│   │       ├── banks/
│   │       ├── taxes/
│   │       ├── expenses/
│   │       ├── cost-centers/
│   │       ├── budgets/
│   │       ├── checks/
│   │       ├── credit-cards/
│   │       ├── reminders/
│   │       ├── reports/
│   │       └── approvals/
│   └── dashboard/
│       └── accounting/
│           ├── dashboard/
│           ├── transactions/
│           ├── payments/
│           ├── invoices/
│           ├── banks/
│           ├── taxes/
│           ├── expenses/
│           ├── cost-centers/
│           ├── budgets/
│           ├── checks/
│           ├── credit-cards/
│           ├── reminders/
│           ├── reports/
│           └── settings/
├── lib/
│   └── services/
│       └── accounting/
│           ├── payment-service.ts
│           ├── tax-calculation-service.ts
│           ├── bank-reconciliation-service.ts
│           ├── reminder-service.ts
│           ├── reporting-service.ts
│           ├── approval-service.ts
│           ├── budget-service.ts
│           └── currency-service.ts
├── components/
│   └── accounting/
│       ├── transactions/
│       ├── payments/
│       ├── invoices/
│       ├── banks/
│       ├── taxes/
│       ├── expenses/
│       ├── reports/
│       └── shared/
└── types/
    └── accounting.ts
```


## Components and Interfaces

### Core Services

#### 1. PaymentService

Ödeme işlemlerini yöneten servis.

```typescript
interface PaymentService {
  // Gelen ödeme işlemleri
  createIncomingPayment(data: IncomingPaymentInput): Promise<Transaction>;
  processIncomingPayment(transactionId: string): Promise<void>;
  matchPaymentWithInvoice(transactionId: string, invoiceId: string): Promise<void>;
  
  // Giden ödeme işlemleri
  createOutgoingPayment(data: OutgoingPaymentInput): Promise<Transaction>;
  processOutgoingPayment(transactionId: string): Promise<void>;
  
  // Ödeme planı
  createPaymentPlan(data: PaymentPlanInput): Promise<PaymentPlan>;
  processInstallment(installmentId: string): Promise<void>;
  
  // Sorgulama
  getPaymentsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]>;
  getPaymentsByAccount(accountId: string): Promise<Transaction[]>;
  getPendingPayments(): Promise<Transaction[]>;
}
```

#### 2. TaxCalculationService

Vergi hesaplama ve yönetim servisi.

```typescript
interface TaxCalculationService {
  // KDV hesaplama
  calculateVAT(amount: number, rate: number): TaxCalculation;
  calculateDeductibleVAT(transactions: Transaction[]): number;
  calculatePayableVAT(transactions: Transaction[]): number;
  
  // Stopaj hesaplama
  calculateWithholding(amount: number, type: WithholdingType): TaxCalculation;
  
  // Vergi raporları
  generateVATReport(period: FinancialPeriod): VATReport;
  generateWithholdingReport(period: FinancialPeriod): WithholdingReport;
  
  // Vergi ödemeleri
  recordTaxPayment(data: TaxPaymentInput): Promise<TaxPayment>;
  getTaxPaymentsByPeriod(period: FinancialPeriod): Promise<TaxPayment[]>;
}
```

#### 3. BankReconciliationService

Banka mutabakat servisi.

```typescript
interface BankReconciliationService {
  // Banka hesap yönetimi
  createBankAccount(data: BankAccountInput): Promise<BankAccount>;
  updateBankBalance(accountId: string, amount: number): Promise<void>;
  
  // Mutabakat
  importBankStatement(accountId: string, file: File): Promise<BankStatement>;
  matchTransactions(statementId: string): Promise<ReconciliationResult>;
  manualMatch(statementItemId: string, transactionId: string): Promise<void>;
  
  // Transfer
  createBankTransfer(data: BankTransferInput): Promise<BankTransfer>;
  
  // Raporlama
  getReconciliationReport(accountId: string, period: FinancialPeriod): Promise<ReconciliationReport>;
}
```

#### 4. ReminderService

Ödeme hatırlatma servisi.

```typescript
interface ReminderService {
  // Hatırlatma oluşturma
  createReminder(data: ReminderInput): Promise<PaymentReminder>;
  scheduleReminder(transactionId: string, dueDate: Date): Promise<void>;
  
  // Hatırlatma gönderme
  sendReminders(): Promise<void>;
  sendReminderNotification(reminderId: string): Promise<void>;
  
  // Hatırlatma yönetimi
  getUpcomingReminders(days: number): Promise<PaymentReminder[]>;
  getOverdueReminders(): Promise<PaymentReminder[]>;
  dismissReminder(reminderId: string): Promise<void>;
  snoozeReminder(reminderId: string, until: Date): Promise<void>;
}
```

#### 5. ReportingService

Raporlama servisi.

```typescript
interface ReportingService {
  // Finansal raporlar
  generateIncomeStatement(period: FinancialPeriod): Promise<IncomeStatement>;
  generateCashFlowStatement(period: FinancialPeriod): Promise<CashFlowStatement>;
  generateBalanceSheet(date: Date): Promise<BalanceSheet>;
  
  // Analiz raporları
  generateExpenseAnalysis(period: FinancialPeriod): Promise<ExpenseAnalysis>;
  generateAccountAgingReport(): Promise<AgingReport>;
  generateCostCenterReport(period: FinancialPeriod): Promise<CostCenterReport>;
  
  // Bütçe raporları
  generateBudgetVsActual(period: FinancialPeriod): Promise<BudgetReport>;
  
  // Dışa aktarma
  exportToPDF(report: any): Promise<Buffer>;
  exportToExcel(report: any): Promise<Buffer>;
}
```

#### 6. ApprovalService

Onay mekanizması servisi.

```typescript
interface ApprovalService {
  // Onay kuralları
  createApprovalRule(data: ApprovalRuleInput): Promise<ApprovalRule>;
  checkApprovalRequired(transaction: Transaction): Promise<boolean>;
  
  // Onay süreci
  submitForApproval(transactionId: string): Promise<Approval>;
  approveTransaction(approvalId: string, userId: string): Promise<void>;
  rejectTransaction(approvalId: string, userId: string, reason: string): Promise<void>;
  
  // Sorgulama
  getPendingApprovals(userId: string): Promise<Approval[]>;
  getApprovalHistory(transactionId: string): Promise<Approval[]>;
}
```

#### 7. BudgetService

Bütçe yönetim servisi.

```typescript
interface BudgetService {
  // Bütçe oluşturma
  createBudget(data: BudgetInput): Promise<Budget>;
  updateBudget(budgetId: string, data: Partial<BudgetInput>): Promise<Budget>;
  
  // Bütçe kontrolü
  checkBudgetLimit(categoryId: string, amount: number): Promise<BudgetCheckResult>;
  getBudgetUtilization(budgetId: string): Promise<BudgetUtilization>;
  
  // Uyarılar
  checkBudgetThresholds(): Promise<BudgetAlert[]>;
  
  // Raporlama
  getBudgetPerformance(period: FinancialPeriod): Promise<BudgetPerformance>;
}
```

#### 8. CurrencyService

Döviz yönetim servisi.

```typescript
interface CurrencyService {
  // Kur yönetimi
  fetchExchangeRates(): Promise<void>;
  getExchangeRate(currency: string, date: Date): Promise<number>;
  setManualRate(currency: string, rate: number, date: Date): Promise<void>;
  
  // Dönüşüm
  convertAmount(amount: number, from: string, to: string, date: Date): Promise<number>;
  
  // Kur farkı
  calculateExchangeDifference(transactionId: string): Promise<number>;
}
```


## Data Models

### Veritabanı Şeması

#### 1. Transaction (Ana İşlem Tablosu)

```prisma
model Transaction {
  id                    String              @id @default(cuid())
  code                  String              @unique
  type                  TransactionType
  category              TransactionCategory
  
  // Tutar bilgileri
  amount                Float
  currency              String              @default("TRY")
  exchangeRate          Float?              @default(1.0)
  amountInTRY           Float
  
  // Tarih bilgileri
  transactionDate       DateTime            @default(now())
  dueDate               DateTime?
  paidDate              DateTime?
  
  // İlişkili hesaplar
  currentAccountId      String?
  bankAccountId         String?
  costCenterId          String?
  
  // Ödeme bilgileri
  paymentMethod         PaymentMethod?
  paymentStatus         PaymentStatus       @default(PENDING)
  
  // Döküman bilgileri
  documentType          DocumentType?
  documentNumber        String?
  documentDate          DateTime?
  invoiceId             String?
  
  // Açıklama ve referans
  description           String
  reference             String?
  notes                 String?
  
  // Onay süreci
  requiresApproval      Boolean             @default(false)
  approvalStatus        ApprovalStatus      @default(PENDING)
  
  // Entegrasyon
  sourceModule          String?
  sourceId              String?
  isAutomatic           Boolean             @default(false)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  updatedBy             String?
  
  // İlişkiler
  currentAccount        cariler?            @relation(fields: [currentAccountId], references: [id])
  bankAccount           BankAccount?        @relation(fields: [bankAccountId], references: [id])
  costCenter            CostCenter?         @relation(fields: [costCenterId], references: [id])
  invoice               Invoice?            @relation(fields: [invoiceId], references: [id])
  
  approvals             Approval[]
  taxRecords            TaxRecord[]
  attachments           TransactionAttachment[]
  auditLogs             TransactionAuditLog[]
  
  @@map("transactions")
}

enum TransactionType {
  INCOMING_PAYMENT      // Gelen ödeme
  OUTGOING_PAYMENT      // Giden ödeme
  BANK_TRANSFER         // Banka transferi
  EXPENSE               // Gider
  INCOME                // Gelir
  TAX_PAYMENT           // Vergi ödemesi
  SALARY_PAYMENT        // Maaş ödemesi
  ADJUSTMENT            // Düzeltme
}

enum TransactionCategory {
  OPERATIONAL           // Operasyonel
  PERSONNEL             // Personel
  TAX                   // Vergi
  INVESTMENT            // Yatırım
  FINANCING             // Finansman
  OTHER                 // Diğer
}

enum PaymentMethod {
  CASH                  // Nakit
  BANK_TRANSFER         // Havale/EFT
  CREDIT_CARD           // Kredi Kartı
  CHECK                 // Çek
  PROMISSORY_NOTE       // Senet
  DIRECT_DEBIT          // Otomatik Ödeme
  OTHER                 // Diğer
}

enum PaymentStatus {
  PENDING               // Beklemede
  PARTIAL               // Kısmi Ödendi
  PAID                  // Ödendi
  CANCELLED             // İptal
  OVERDUE               // Vadesi Geçmiş
}

enum ApprovalStatus {
  PENDING               // Onay Bekliyor
  APPROVED              // Onaylandı
  REJECTED              // Reddedildi
  NOT_REQUIRED          // Onay Gerekmiyor
}

enum DocumentType {
  INVOICE               // Fatura
  RECEIPT               // Makbuz
  WAYBILL               // İrsaliye
  CONTRACT              // Sözleşme
  OTHER                 // Diğer
}
```

#### 2. BankAccount (Banka Hesabı)

```prisma
model BankAccount {
  id                    String              @id @default(cuid())
  code                  String              @unique
  name                  String
  
  // Banka bilgileri
  bankName              String
  branchName            String?
  branchCode            String?
  accountNumber         String
  iban                  String?
  swift                 String?
  
  // Hesap bilgileri
  accountType           BankAccountType     @default(CHECKING)
  currency              String              @default("TRY")
  currentBalance        Float               @default(0)
  
  // Durum
  isActive              Boolean             @default(true)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  transactions          Transaction[]
  bankMovements         BankMovement[]
  bankTransfersFrom     BankTransfer[]      @relation("FromAccount")
  bankTransfersTo       BankTransfer[]      @relation("ToAccount")
  reconciliations       BankReconciliation[]
  
  @@map("bank_accounts")
}

enum BankAccountType {
  CHECKING              // Vadesiz
  SAVINGS               // Vadeli
  CREDIT                // Kredi
  INVESTMENT            // Yatırım
}
```

#### 3. BankMovement (Banka Hareketi)

```prisma
model BankMovement {
  id                    String              @id @default(cuid())
  bankAccountId         String
  
  // Hareket bilgileri
  type                  BankMovementType
  amount                Float
  date                  DateTime
  valueDate             DateTime?
  
  // Açıklama
  description           String
  reference             String?
  
  // Eşleştirme
  transactionId         String?
  isMatched             Boolean             @default(false)
  matchedAt             DateTime?
  matchedBy             String?
  
  // Mutabakat
  reconciliationId      String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  bankAccount           BankAccount         @relation(fields: [bankAccountId], references: [id])
  reconciliation        BankReconciliation? @relation(fields: [reconciliationId], references: [id])
  
  @@map("bank_movements")
}

enum BankMovementType {
  DEPOSIT               // Yatırma
  WITHDRAWAL            // Çekme
  TRANSFER_IN           // Gelen Transfer
  TRANSFER_OUT          // Giden Transfer
  FEE                   // Masraf
  INTEREST              // Faiz
  OTHER                 // Diğer
}
```


#### 4. BankTransfer (Banka Transferi)

```prisma
model BankTransfer {
  id                    String              @id @default(cuid())
  code                  String              @unique
  
  // Transfer bilgileri
  fromAccountId         String
  toAccountId           String
  amount                Float
  transferDate          DateTime            @default(now())
  
  // Açıklama
  description           String
  reference             String?
  
  // Durum
  status                TransferStatus      @default(PENDING)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  fromAccount           BankAccount         @relation("FromAccount", fields: [fromAccountId], references: [id])
  toAccount             BankAccount         @relation("ToAccount", fields: [toAccountId], references: [id])
  
  @@map("bank_transfers")
}

enum TransferStatus {
  PENDING               // Beklemede
  COMPLETED             // Tamamlandı
  CANCELLED             // İptal
}
```

#### 5. BankReconciliation (Banka Mutabakat)

```prisma
model BankReconciliation {
  id                    String              @id @default(cuid())
  bankAccountId         String
  
  // Dönem bilgileri
  periodStart           DateTime
  periodEnd             DateTime
  
  // Bakiye bilgileri
  openingBalance        Float
  closingBalance        Float
  systemBalance         Float
  difference            Float
  
  // Durum
  status                ReconciliationStatus @default(IN_PROGRESS)
  
  // İstatistikler
  totalMatched          Int                 @default(0)
  totalUnmatched        Int                 @default(0)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  completedAt           DateTime?
  completedBy           String?
  
  // İlişkiler
  bankAccount           BankAccount         @relation(fields: [bankAccountId], references: [id])
  movements             BankMovement[]
  
  @@map("bank_reconciliations")
}

enum ReconciliationStatus {
  IN_PROGRESS           // Devam Ediyor
  COMPLETED             // Tamamlandı
  REVIEWED              // Gözden Geçirildi
}
```

#### 6. Invoice (Fatura)

```prisma
model Invoice {
  id                    String              @id @default(cuid())
  code                  String              @unique
  type                  InvoiceType
  
  // Fatura bilgileri
  invoiceNumber         String
  invoiceDate           DateTime
  dueDate               DateTime?
  
  // Cari hesap
  currentAccountId      String
  
  // Tutar bilgileri
  subtotal              Float
  vatAmount             Float
  vatRate               Float               @default(0.20)
  discountAmount        Float?              @default(0)
  totalAmount           Float
  currency              String              @default("TRY")
  
  // Ödeme durumu
  paidAmount            Float               @default(0)
  remainingAmount       Float
  status                InvoiceStatus       @default(PENDING)
  
  // E-Fatura
  eInvoiceUUID          String?
  eInvoiceStatus        String?
  
  // Açıklama
  description           String?
  notes                 String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  currentAccount        cariler             @relation(fields: [currentAccountId], references: [id])
  items                 InvoiceItem[]
  transactions          Transaction[]
  attachments           InvoiceAttachment[]
  
  @@map("invoices")
}

enum InvoiceType {
  SALES                 // Satış Faturası
  PURCHASE              // Alış Faturası
  RETURN                // İade Faturası
  PROFORMA              // Proforma Fatura
}

enum InvoiceStatus {
  PENDING               // Beklemede
  PARTIAL               // Kısmi Ödendi
  PAID                  // Ödendi
  OVERDUE               // Vadesi Geçmiş
  CANCELLED             // İptal
}
```

#### 7. InvoiceItem (Fatura Kalemi)

```prisma
model InvoiceItem {
  id                    String              @id @default(cuid())
  invoiceId             String
  
  // Ürün/Hizmet bilgileri
  description           String
  quantity              Float
  unit                  String
  unitPrice             Float
  
  // Vergi
  vatRate               Float               @default(0.20)
  vatAmount             Float
  
  // Toplam
  totalAmount           Float
  
  // İlişkiler
  invoice               Invoice             @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  
  @@map("invoice_items")
}
```

#### 8. TaxRecord (Vergi Kaydı)

```prisma
model TaxRecord {
  id                    String              @id @default(cuid())
  transactionId         String?
  
  // Vergi bilgileri
  taxType               TaxType
  taxRate               Float
  taxBase               Float
  taxAmount             Float
  
  // Dönem
  period                String              // YYYY-MM format
  year                  Int
  month                 Int
  
  // Durum
  status                TaxStatus           @default(CALCULATED)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  transaction           Transaction?        @relation(fields: [transactionId], references: [id])
  
  @@map("tax_records")
}

enum TaxType {
  VAT_PAYABLE           // Hesaplanan KDV
  VAT_DEDUCTIBLE        // İndirilecek KDV
  WITHHOLDING           // Stopaj
  INCOME_TAX            // Gelir Vergisi
  CORPORATE_TAX         // Kurumlar Vergisi
  STAMP_TAX             // Damga Vergisi
}

enum TaxStatus {
  CALCULATED            // Hesaplandı
  DECLARED              // Beyan Edildi
  PAID                  // Ödendi
}
```


#### 9. TaxPayment (Vergi Ödemesi)

```prisma
model TaxPayment {
  id                    String              @id @default(cuid())
  
  // Vergi bilgileri
  taxType               TaxType
  period                String              // YYYY-MM format
  year                  Int
  month                 Int
  
  // Tutar bilgileri
  amount                Float
  paymentDate           DateTime
  
  // Ödeme bilgileri
  paymentMethod         PaymentMethod
  bankAccountId         String?
  reference             String?
  
  // Açıklama
  description           String?
  notes                 String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  bankAccount           BankAccount?        @relation(fields: [bankAccountId], references: [id])
  
  @@map("tax_payments")
}
```

#### 10. ExpenseCategory (Gider Kategorisi)

```prisma
model ExpenseCategory {
  id                    String              @id @default(cuid())
  code                  String              @unique
  name                  String
  
  // Hiyerarşi
  parentId              String?
  level                 Int                 @default(1)
  path                  String?             // Hierarchical path
  
  // Bütçe
  hasBudget             Boolean             @default(false)
  
  // Durum
  isActive              Boolean             @default(true)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  parent                ExpenseCategory?    @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children              ExpenseCategory[]   @relation("CategoryHierarchy")
  budgets               Budget[]
  
  @@map("expense_categories")
}
```

#### 11. CostCenter (Masraf Merkezi)

```prisma
model CostCenter {
  id                    String              @id @default(cuid())
  code                  String              @unique
  name                  String
  
  // Hiyerarşi
  parentId              String?
  level                 Int                 @default(1)
  
  // Yönetici
  managerId             String?
  
  // Durum
  isActive              Boolean             @default(true)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  parent                CostCenter?         @relation("CostCenterHierarchy", fields: [parentId], references: [id])
  children              CostCenter[]        @relation("CostCenterHierarchy")
  transactions          Transaction[]
  budgets               Budget[]
  
  @@map("cost_centers")
}
```

#### 12. Budget (Bütçe)

```prisma
model Budget {
  id                    String              @id @default(cuid())
  code                  String              @unique
  name                  String
  
  // Dönem
  periodType            PeriodType
  year                  Int
  month                 Int?
  quarter               Int?
  startDate             DateTime
  endDate               DateTime
  
  // Kategori ve masraf merkezi
  categoryId            String?
  costCenterId          String?
  
  // Bütçe tutarları
  plannedAmount         Float
  actualAmount          Float               @default(0)
  remainingAmount       Float
  utilizationRate       Float               @default(0)
  
  // Uyarı eşikleri
  warningThreshold      Float               @default(0.80)
  criticalThreshold     Float               @default(1.00)
  
  // Durum
  status                BudgetStatus        @default(ACTIVE)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  category              ExpenseCategory?    @relation(fields: [categoryId], references: [id])
  costCenter            CostCenter?         @relation(fields: [costCenterId], references: [id])
  alerts                BudgetAlert[]
  
  @@map("budgets")
}

enum PeriodType {
  MONTHLY               // Aylık
  QUARTERLY             // Çeyreklik
  YEARLY                // Yıllık
}

enum BudgetStatus {
  DRAFT                 // Taslak
  ACTIVE                // Aktif
  CLOSED                // Kapalı
  REVISED               // Revize Edildi
}
```

#### 13. BudgetAlert (Bütçe Uyarısı)

```prisma
model BudgetAlert {
  id                    String              @id @default(cuid())
  budgetId              String
  
  // Uyarı bilgileri
  alertType             BudgetAlertType
  threshold             Float
  currentUtilization    Float
  
  // Durum
  status                AlertStatus         @default(ACTIVE)
  acknowledgedAt        DateTime?
  acknowledgedBy        String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  
  // İlişkiler
  budget                Budget              @relation(fields: [budgetId], references: [id])
  
  @@map("budget_alerts")
}

enum BudgetAlertType {
  WARNING               // Uyarı (%80)
  CRITICAL              // Kritik (%100)
  EXCEEDED              // Aşıldı (>%100)
}

enum AlertStatus {
  ACTIVE                // Aktif
  ACKNOWLEDGED          // Onaylandı
  RESOLVED              // Çözüldü
}
```


#### 14. Check (Çek)

```prisma
model Check {
  id                    String              @id @default(cuid())
  code                  String              @unique
  type                  CheckType
  
  // Çek bilgileri
  serialNumber          String
  checkNumber           String
  bankName              String
  branchName            String?
  accountNumber         String?
  
  // Tutar ve tarih
  amount                Float
  currency              String              @default("TRY")
  issueDate             DateTime
  dueDate               DateTime
  
  // Cari hesap
  currentAccountId      String
  
  // Durum
  status                CheckStatus         @default(PORTFOLIO)
  
  // Tahsilat/Ödeme bilgileri
  collectionDate        DateTime?
  collectionBankId      String?
  
  // Ciro bilgileri
  endorsements          String?             // JSON array
  
  // Açıklama
  description           String?
  notes                 String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  currentAccount        cariler             @relation(fields: [currentAccountId], references: [id])
  collectionBank        BankAccount?        @relation(fields: [collectionBankId], references: [id])
  
  @@map("checks")
}

enum CheckType {
  RECEIVED              // Alınan Çek
  ISSUED                // Verilen Çek
}

enum CheckStatus {
  PORTFOLIO             // Portföyde
  BANK                  // Bankada
  COLLECTED             // Tahsil Edildi
  PAID                  // Ödendi
  RETURNED              // İade
  BOUNCED               // Karşılıksız
  ENDORSED              // Ciro Edildi
  CANCELLED             // İptal
}
```

#### 15. PromissoryNote (Senet)

```prisma
model PromissoryNote {
  id                    String              @id @default(cuid())
  code                  String              @unique
  type                  NoteType
  
  // Senet bilgileri
  serialNumber          String
  noteNumber            String
  
  // Tutar ve tarih
  amount                Float
  currency              String              @default("TRY")
  issueDate             DateTime
  dueDate               DateTime
  
  // Taraflar
  drawerName            String              // Keşideci
  payeeName             String              // Lehtar
  currentAccountId      String
  
  // Durum
  status                NoteStatus          @default(PORTFOLIO)
  
  // Tahsilat/Ödeme bilgileri
  collectionDate        DateTime?
  collectionBankId      String?
  
  // Ciro bilgileri
  endorsements          String?             // JSON array
  
  // Açıklama
  description           String?
  notes                 String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  currentAccount        cariler             @relation(fields: [currentAccountId], references: [id])
  collectionBank        BankAccount?        @relation(fields: [collectionBankId], references: [id])
  
  @@map("promissory_notes")
}

enum NoteType {
  RECEIVED              // Alınan Senet
  ISSUED                // Verilen Senet
}

enum NoteStatus {
  PORTFOLIO             // Portföyde
  BANK                  // Bankada
  COLLECTED             // Tahsil Edildi
  PAID                  // Ödendi
  RETURNED              // İade
  PROTESTED             // Protestolu
  ENDORSED              // Ciro Edildi
  CANCELLED             // İptal
}
```

#### 16. CreditCard (Kredi Kartı)

```prisma
model CreditCard {
  id                    String              @id @default(cuid())
  code                  String              @unique
  name                  String
  
  // Kart bilgileri
  bankName              String
  cardNumber            String              // Son 4 hane
  cardType              CreditCardType
  
  // Limit bilgileri
  creditLimit           Float
  availableLimit        Float
  usedLimit             Float               @default(0)
  
  // Dönem bilgileri
  statementDay          Int                 // Hesap kesim günü
  paymentDay            Int                 // Son ödeme günü
  
  // Durum
  isActive              Boolean             @default(true)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  expenses              CreditCardExpense[]
  payments              CreditCardPayment[]
  
  @@map("credit_cards")
}

enum CreditCardType {
  CORPORATE             // Kurumsal
  PERSONAL              // Bireysel
}
```

#### 17. CreditCardExpense (Kredi Kartı Harcaması)

```prisma
model CreditCardExpense {
  id                    String              @id @default(cuid())
  creditCardId          String
  
  // Harcama bilgileri
  amount                Float
  currency              String              @default("TRY")
  expenseDate           DateTime
  
  // Kategori
  categoryId            String?
  
  // Açıklama
  merchant              String?
  description           String
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  creditCard            CreditCard          @relation(fields: [creditCardId], references: [id])
  
  @@map("credit_card_expenses")
}
```

#### 18. CreditCardPayment (Kredi Kartı Ödemesi)

```prisma
model CreditCardPayment {
  id                    String              @id @default(cuid())
  creditCardId          String
  
  // Ödeme bilgileri
  amount                Float
  paymentDate           DateTime
  
  // Banka hesabı
  bankAccountId         String?
  
  // Açıklama
  description           String?
  reference             String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  creditCard            CreditCard          @relation(fields: [creditCardId], references: [id])
  bankAccount           BankAccount?        @relation(fields: [bankAccountId], references: [id])
  
  @@map("credit_card_payments")
}
```


#### 19. PaymentReminder (Ödeme Hatırlatması)

```prisma
model PaymentReminder {
  id                    String              @id @default(cuid())
  transactionId         String?
  invoiceId             String?
  checkId               String?
  noteId                String?
  
  // Hatırlatma bilgileri
  reminderType          ReminderType
  dueDate               DateTime
  amount                Float
  
  // Hatırlatma zamanları
  firstReminderDate     DateTime
  secondReminderDate    DateTime?
  finalReminderDate     DateTime?
  
  // Durum
  status                ReminderStatus      @default(ACTIVE)
  priority              ReminderPriority    @default(NORMAL)
  
  // Bildirim
  notificationSent      Boolean             @default(false)
  lastNotificationDate  DateTime?
  notificationCount     Int                 @default(0)
  
  // Erteleme
  snoozedUntil          DateTime?
  
  // Açıklama
  description           String
  notes                 String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  @@map("payment_reminders")
}

enum ReminderType {
  PAYMENT_DUE           // Ödeme Vadesi
  INVOICE_DUE           // Fatura Vadesi
  CHECK_DUE             // Çek Vadesi
  NOTE_DUE              // Senet Vadesi
  TAX_DECLARATION       // Vergi Beyanı
  BUDGET_THRESHOLD      // Bütçe Eşiği
}

enum ReminderStatus {
  ACTIVE                // Aktif
  SNOOZED               // Ertelendi
  COMPLETED             // Tamamlandı
  DISMISSED             // Kapatıldı
  OVERDUE               // Vadesi Geçti
}

enum ReminderPriority {
  LOW                   // Düşük
  NORMAL                // Normal
  HIGH                  // Yüksek
  URGENT                // Acil
}
```

#### 20. Approval (Onay)

```prisma
model Approval {
  id                    String              @id @default(cuid())
  transactionId         String
  
  // Onay bilgileri
  level                 Int                 @default(1)
  requiredLevel         Int
  
  // Onaylayıcı
  approverId            String
  approverName          String
  
  // Durum
  status                ApprovalStatus
  
  // Tarihler
  submittedAt           DateTime            @default(now())
  respondedAt           DateTime?
  
  // Red nedeni
  rejectionReason       String?
  
  // Açıklama
  comments              String?
  
  // İlişkiler
  transaction           Transaction         @relation(fields: [transactionId], references: [id])
  
  @@map("approvals")
}
```

#### 21. ApprovalRule (Onay Kuralı)

```prisma
model ApprovalRule {
  id                    String              @id @default(cuid())
  name                  String
  
  // Kural kriterleri
  transactionType       TransactionType?
  category              TransactionCategory?
  minAmount             Float?
  maxAmount             Float?
  
  // Onay seviyeleri
  requiredLevels        Int                 @default(1)
  approvers             String              // JSON array of user IDs
  
  // Durum
  isActive              Boolean             @default(true)
  priority              Int                 @default(1)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  @@map("approval_rules")
}
```

#### 22. ExchangeRate (Döviz Kuru)

```prisma
model ExchangeRate {
  id                    String              @id @default(cuid())
  
  // Döviz bilgileri
  currency              String
  date                  DateTime
  
  // Kurlar
  buyRate               Float
  sellRate              Float
  averageRate           Float
  
  // Kaynak
  source                RateSource          @default(MANUAL)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  @@unique([currency, date])
  @@map("exchange_rates")
}

enum RateSource {
  TCMB                  // Merkez Bankası
  MANUAL                // Manuel Giriş
  API                   // API
}
```

#### 23. PaymentPlan (Ödeme Planı)

```prisma
model PaymentPlan {
  id                    String              @id @default(cuid())
  code                  String              @unique
  
  // Plan bilgileri
  totalAmount           Float
  installmentCount      Int
  
  // Cari hesap
  currentAccountId      String
  
  // Durum
  status                PaymentPlanStatus   @default(ACTIVE)
  
  // Açıklama
  description           String
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  currentAccount        cariler             @relation(fields: [currentAccountId], references: [id])
  installments          PaymentInstallment[]
  
  @@map("payment_plans")
}

enum PaymentPlanStatus {
  ACTIVE                // Aktif
  COMPLETED             // Tamamlandı
  CANCELLED             // İptal
}
```

#### 24. PaymentInstallment (Taksit)

```prisma
model PaymentInstallment {
  id                    String              @id @default(cuid())
  paymentPlanId         String
  
  // Taksit bilgileri
  installmentNumber     Int
  amount                Float
  dueDate               DateTime
  
  // Ödeme durumu
  isPaid                Boolean             @default(false)
  paidDate              DateTime?
  paidAmount            Float?
  transactionId         String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  // İlişkiler
  paymentPlan           PaymentPlan         @relation(fields: [paymentPlanId], references: [id], onDelete: Cascade)
  
  @@map("payment_installments")
}
```


#### 25. PeriodClosure (Dönem Kapama)

```prisma
model PeriodClosure {
  id                    String              @id @default(cuid())
  
  // Dönem bilgileri
  periodType            PeriodType
  year                  Int
  month                 Int?
  quarter               Int?
  startDate             DateTime
  endDate               DateTime
  
  // Finansal özetler
  totalIncome           Float
  totalExpense          Float
  netProfit             Float
  
  // Durum
  status                ClosureStatus       @default(OPEN)
  
  // Kapama bilgileri
  closedAt              DateTime?
  closedBy              String?
  reopenedAt            DateTime?
  reopenedBy            String?
  reopenReason          String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  @@map("period_closures")
}

enum ClosureStatus {
  OPEN                  // Açık
  CLOSED                // Kapalı
  REVIEWED              // Gözden Geçirildi
}
```

#### 26. TransactionAuditLog (İşlem Denetim Kaydı)

```prisma
model TransactionAuditLog {
  id                    String              @id @default(cuid())
  transactionId         String
  
  // Aksiyon bilgileri
  action                AuditAction
  
  // Değişiklikler
  oldValues             String?             // JSON
  newValues             String?             // JSON
  
  // Kullanıcı bilgileri
  userId                String
  userName              String
  ipAddress             String?
  userAgent             String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  
  // İlişkiler
  transaction           Transaction         @relation(fields: [transactionId], references: [id])
  
  @@map("transaction_audit_logs")
}

enum AuditAction {
  CREATE                // Oluşturma
  UPDATE                // Güncelleme
  DELETE                // Silme
  APPROVE               // Onaylama
  REJECT                // Reddetme
  CANCEL                // İptal
}
```

#### 27. TransactionAttachment (İşlem Eki)

```prisma
model TransactionAttachment {
  id                    String              @id @default(cuid())
  transactionId         String
  
  // Dosya bilgileri
  fileName              String
  fileType              String
  fileSize              Int
  fileUrl               String
  
  // Açıklama
  description           String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  uploadedBy            String
  
  // İlişkiler
  transaction           Transaction         @relation(fields: [transactionId], references: [id], onDelete: Cascade)
  
  @@map("transaction_attachments")
}
```

#### 28. InvoiceAttachment (Fatura Eki)

```prisma
model InvoiceAttachment {
  id                    String              @id @default(cuid())
  invoiceId             String
  
  // Dosya bilgileri
  fileName              String
  fileType              String
  fileSize              Int
  fileUrl               String
  
  // Açıklama
  description           String?
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  uploadedBy            String
  
  // İlişkiler
  invoice               Invoice             @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  
  @@map("invoice_attachments")
}
```

#### 29. AccountingSettings (Muhasebe Ayarları)

```prisma
model AccountingSettings {
  id                    String              @id @default(cuid())
  
  // Genel ayarlar
  defaultCurrency       String              @default("TRY")
  fiscalYearStart       Int                 @default(1)  // Ay (1-12)
  
  // KDV ayarları
  defaultVATRate        Float               @default(0.20)
  
  // Onay ayarları
  approvalEnabled       Boolean             @default(false)
  approvalThreshold     Float?
  
  // Hatırlatma ayarları
  reminderDaysBefore    Int                 @default(7)
  reminderEnabled       Boolean             @default(true)
  
  // Bütçe ayarları
  budgetWarningThreshold    Float           @default(0.80)
  budgetCriticalThreshold   Float           @default(1.00)
  
  // Döviz ayarları
  autoFetchRates        Boolean             @default(true)
  rateSource            RateSource          @default(TCMB)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  
  @@map("accounting_settings")
}
```

#### 30. Receipt (Makbuz)

```prisma
model Receipt {
  id                    String              @id @default(cuid())
  code                  String              @unique
  
  // Makbuz bilgileri
  receiptNumber         String
  receiptDate           DateTime            @default(now())
  
  // İşlem bilgisi
  transactionId         String?
  
  // Tutar
  amount                Float
  currency              String              @default("TRY")
  
  // Cari hesap
  currentAccountId      String
  
  // Açıklama
  description           String
  
  // PDF
  pdfUrl                String?
  
  // Durum
  status                ReceiptStatus       @default(ACTIVE)
  
  // Sistem bilgileri
  createdAt             DateTime            @default(now())
  updatedAt             DateTime            @updatedAt
  createdBy             String
  
  // İlişkiler
  currentAccount        cariler             @relation(fields: [currentAccountId], references: [id])
  
  @@map("receipts")
}

enum ReceiptStatus {
  ACTIVE                // Aktif
  CANCELLED             // İptal
}
```


## API Endpoints

### Transaction Management

```typescript
// Gelen/Giden Ödemeler
POST   /api/accounting/transactions                    // Yeni işlem oluştur
GET    /api/accounting/transactions                    // İşlem listesi
GET    /api/accounting/transactions/:id                // İşlem detayı
PUT    /api/accounting/transactions/:id                // İşlem güncelle
DELETE /api/accounting/transactions/:id                // İşlem sil
POST   /api/accounting/transactions/:id/approve        // İşlem onayla
POST   /api/accounting/transactions/:id/reject         // İşlem reddet
POST   /api/accounting/transactions/:id/cancel         // İşlem iptal
GET    /api/accounting/transactions/pending            // Bekleyen işlemler
GET    /api/accounting/transactions/overdue            // Vadesi geçmiş işlemler
```

### Invoice Management

```typescript
POST   /api/accounting/invoices                        // Yeni fatura oluştur
GET    /api/accounting/invoices                        // Fatura listesi
GET    /api/accounting/invoices/:id                    // Fatura detayı
PUT    /api/accounting/invoices/:id                    // Fatura güncelle
DELETE /api/accounting/invoices/:id                    // Fatura sil
POST   /api/accounting/invoices/:id/items              // Fatura kalemi ekle
PUT    /api/accounting/invoices/:id/items/:itemId      // Fatura kalemi güncelle
DELETE /api/accounting/invoices/:id/items/:itemId      // Fatura kalemi sil
POST   /api/accounting/invoices/:id/payment            // Faturaya ödeme kaydet
GET    /api/accounting/invoices/overdue                // Vadesi geçmiş faturalar
POST   /api/accounting/invoices/:id/pdf                // Fatura PDF oluştur
```

### Bank Management

```typescript
POST   /api/accounting/banks                           // Yeni banka hesabı
GET    /api/accounting/banks                           // Banka hesap listesi
GET    /api/accounting/banks/:id                       // Banka hesap detayı
PUT    /api/accounting/banks/:id                       // Banka hesap güncelle
DELETE /api/accounting/banks/:id                       // Banka hesap sil
GET    /api/accounting/banks/:id/movements             // Banka hareketleri
POST   /api/accounting/banks/:id/movements             // Banka hareketi ekle
POST   /api/accounting/banks/transfer                  // Hesaplar arası transfer
POST   /api/accounting/banks/:id/reconciliation        // Mutabakat başlat
POST   /api/accounting/banks/:id/reconciliation/match  // Hareket eşleştir
GET    /api/accounting/banks/:id/balance               // Hesap bakiyesi
```

### Tax Management

```typescript
GET    /api/accounting/taxes/vat                       // KDV özeti
GET    /api/accounting/taxes/vat/report                // KDV raporu
POST   /api/accounting/taxes/payments                  // Vergi ödemesi kaydet
GET    /api/accounting/taxes/payments                  // Vergi ödemeleri
GET    /api/accounting/taxes/withholding               // Stopaj özeti
GET    /api/accounting/taxes/declaration               // Beyanname bilgileri
```

### Expense Management

```typescript
GET    /api/accounting/expenses/categories             // Gider kategorileri
POST   /api/accounting/expenses/categories             // Kategori oluştur
PUT    /api/accounting/expenses/categories/:id         // Kategori güncelle
DELETE /api/accounting/expenses/categories/:id         // Kategori sil
GET    /api/accounting/expenses/analysis               // Gider analizi
GET    /api/accounting/expenses/by-category            // Kategori bazlı giderler
GET    /api/accounting/expenses/by-cost-center         // Masraf merkezi bazlı
```

### Cost Center Management

```typescript
POST   /api/accounting/cost-centers                    // Masraf merkezi oluştur
GET    /api/accounting/cost-centers                    // Masraf merkezi listesi
GET    /api/accounting/cost-centers/:id                // Masraf merkezi detayı
PUT    /api/accounting/cost-centers/:id                // Masraf merkezi güncelle
DELETE /api/accounting/cost-centers/:id                // Masraf merkezi sil
GET    /api/accounting/cost-centers/:id/expenses       // Masraf merkezi giderleri
GET    /api/accounting/cost-centers/:id/report         // Masraf merkezi raporu
```

### Budget Management

```typescript
POST   /api/accounting/budgets                         // Bütçe oluştur
GET    /api/accounting/budgets                         // Bütçe listesi
GET    /api/accounting/budgets/:id                     // Bütçe detayı
PUT    /api/accounting/budgets/:id                     // Bütçe güncelle
DELETE /api/accounting/budgets/:id                     // Bütçe sil
GET    /api/accounting/budgets/:id/utilization         // Bütçe kullanım oranı
GET    /api/accounting/budgets/:id/alerts              // Bütçe uyarıları
GET    /api/accounting/budgets/performance             // Bütçe performansı
```

### Check & Promissory Note Management

```typescript
POST   /api/accounting/checks                          // Çek oluştur
GET    /api/accounting/checks                          // Çek listesi
GET    /api/accounting/checks/:id                      // Çek detayı
PUT    /api/accounting/checks/:id                      // Çek güncelle
PUT    /api/accounting/checks/:id/status               // Çek durumu güncelle
POST   /api/accounting/checks/:id/endorse              // Çek ciro et
GET    /api/accounting/checks/aging                    // Çek yaşlandırma

POST   /api/accounting/notes                           // Senet oluştur
GET    /api/accounting/notes                           // Senet listesi
GET    /api/accounting/notes/:id                       // Senet detayı
PUT    /api/accounting/notes/:id                       // Senet güncelle
PUT    /api/accounting/notes/:id/status                // Senet durumu güncelle
POST   /api/accounting/notes/:id/endorse               // Senet ciro et
GET    /api/accounting/notes/aging                     // Senet yaşlandırma
```

### Credit Card Management

```typescript
POST   /api/accounting/credit-cards                    // Kredi kartı oluştur
GET    /api/accounting/credit-cards                    // Kredi kartı listesi
GET    /api/accounting/credit-cards/:id                // Kredi kartı detayı
PUT    /api/accounting/credit-cards/:id                // Kredi kartı güncelle
POST   /api/accounting/credit-cards/:id/expenses       // Harcama ekle
GET    /api/accounting/credit-cards/:id/expenses       // Harcamalar
POST   /api/accounting/credit-cards/:id/payment        // Ödeme kaydet
GET    /api/accounting/credit-cards/:id/statement      // Ekstre
```

### Payment Reminder Management

```typescript
POST   /api/accounting/reminders                       // Hatırlatma oluştur
GET    /api/accounting/reminders                       // Hatırlatma listesi
GET    /api/accounting/reminders/upcoming              // Yaklaşan hatırlatmalar
GET    /api/accounting/reminders/overdue               // Gecikmiş hatırlatmalar
PUT    /api/accounting/reminders/:id/dismiss           // Hatırlatma kapat
PUT    /api/accounting/reminders/:id/snooze            // Hatırlatma ertele
POST   /api/accounting/reminders/send                  // Hatırlatma gönder
```

### Approval Management

```typescript
GET    /api/accounting/approvals/pending               // Bekleyen onaylar
POST   /api/accounting/approvals/:id/approve           // Onayla
POST   /api/accounting/approvals/:id/reject            // Reddet
GET    /api/accounting/approvals/history               // Onay geçmişi
POST   /api/accounting/approvals/rules                 // Onay kuralı oluştur
GET    /api/accounting/approvals/rules                 // Onay kuralları
```

### Reporting

```typescript
GET    /api/accounting/reports/dashboard               // Dashboard özeti
GET    /api/accounting/reports/income-statement        // Gelir-gider tablosu
GET    /api/accounting/reports/cash-flow               // Nakit akış raporu
GET    /api/accounting/reports/balance-sheet           // Bilanço
GET    /api/accounting/reports/expense-analysis        // Gider analizi
GET    /api/accounting/reports/account-aging           // Cari hesap yaşlandırma
GET    /api/accounting/reports/cost-center             // Masraf merkezi raporu
GET    /api/accounting/reports/budget-vs-actual        // Bütçe vs gerçekleşen
GET    /api/accounting/reports/tax-summary             // Vergi özeti
POST   /api/accounting/reports/export                  // Rapor dışa aktar
```

### Currency Management

```typescript
GET    /api/accounting/currencies/rates                // Döviz kurları
POST   /api/accounting/currencies/rates                // Manuel kur gir
GET    /api/accounting/currencies/rates/:currency      // Belirli döviz kuru
POST   /api/accounting/currencies/fetch                // Kurları güncelle
POST   /api/accounting/currencies/convert              // Döviz çevir
```

### Period Closure

```typescript
POST   /api/accounting/periods/close                   // Dönem kapat
POST   /api/accounting/periods/reopen                  // Dönem aç
GET    /api/accounting/periods                         // Dönem listesi
GET    /api/accounting/periods/:id                     // Dönem detayı
```

### Settings

```typescript
GET    /api/accounting/settings                        // Ayarlar
PUT    /api/accounting/settings                        // Ayarları güncelle
```


## Service Layer Design

### 1. PaymentService Implementation

```typescript
// src/lib/services/accounting/payment-service.ts

export class PaymentService {
  private prisma: PrismaClient;
  private taxService: TaxCalculationService;
  private approvalService: ApprovalService;
  
  async createIncomingPayment(data: IncomingPaymentInput): Promise<Transaction> {
    return await this.prisma.$transaction(async (tx) => {
      // 1. İşlem kaydı oluştur
      const transaction = await tx.transaction.create({
        data: {
          code: await this.generateTransactionCode(),
          type: 'INCOMING_PAYMENT',
          amount: data.amount,
          currency: data.currency || 'TRY',
          exchangeRate: await this.getExchangeRate(data.currency, data.date),
          amountInTRY: await this.convertToTRY(data.amount, data.currency, data.date),
          transactionDate: data.date,
          currentAccountId: data.currentAccountId,
          bankAccountId: data.bankAccountId,
          paymentMethod: data.paymentMethod,
          description: data.description,
          createdBy: data.userId,
        },
      });
      
      // 2. Cari hesap bakiyesini güncelle
      await this.updateCurrentAccountBalance(
        tx,
        data.currentAccountId,
        data.amount,
        'CREDIT'
      );
      
      // 3. Banka hesap bakiyesini güncelle
      if (data.bankAccountId) {
        await this.updateBankAccountBalance(
          tx,
          data.bankAccountId,
          data.amount,
          'INCREASE'
        );
      }
      
      // 4. Fatura ile eşleştir (varsa)
      if (data.invoiceId) {
        await this.matchPaymentWithInvoice(tx, transaction.id, data.invoiceId);
      }
      
      // 5. Audit log oluştur
      await this.createAuditLog(tx, transaction.id, 'CREATE', data.userId);
      
      return transaction;
    });
  }
  
  async createOutgoingPayment(data: OutgoingPaymentInput): Promise<Transaction> {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Onay kontrolü
      const requiresApproval = await this.approvalService.checkApprovalRequired({
        type: 'OUTGOING_PAYMENT',
        amount: data.amount,
        category: data.category,
      });
      
      // 2. İşlem kaydı oluştur
      const transaction = await tx.transaction.create({
        data: {
          code: await this.generateTransactionCode(),
          type: 'OUTGOING_PAYMENT',
          amount: data.amount,
          currency: data.currency || 'TRY',
          exchangeRate: await this.getExchangeRate(data.currency, data.date),
          amountInTRY: await this.convertToTRY(data.amount, data.currency, data.date),
          transactionDate: data.date,
          currentAccountId: data.currentAccountId,
          bankAccountId: data.bankAccountId,
          costCenterId: data.costCenterId,
          paymentMethod: data.paymentMethod,
          description: data.description,
          requiresApproval,
          approvalStatus: requiresApproval ? 'PENDING' : 'NOT_REQUIRED',
          createdBy: data.userId,
        },
      });
      
      // 3. Onay gerekiyorsa onay süreci başlat
      if (requiresApproval) {
        await this.approvalService.submitForApproval(transaction.id);
      } else {
        // 4. Onay gerekmiyorsa direkt işle
        await this.processOutgoingPayment(tx, transaction.id);
      }
      
      return transaction;
    });
  }
  
  private async processOutgoingPayment(tx: any, transactionId: string): Promise<void> {
    const transaction = await tx.transaction.findUnique({
      where: { id: transactionId },
    });
    
    // 1. Cari hesap bakiyesini güncelle
    if (transaction.currentAccountId) {
      await this.updateCurrentAccountBalance(
        tx,
        transaction.currentAccountId,
        transaction.amount,
        'DEBIT'
      );
    }
    
    // 2. Banka hesap bakiyesini güncelle
    if (transaction.bankAccountId) {
      await this.updateBankAccountBalance(
        tx,
        transaction.bankAccountId,
        transaction.amount,
        'DECREASE'
      );
    }
    
    // 3. Bütçe kontrolü
    if (transaction.costCenterId) {
      await this.checkBudgetLimit(
        tx,
        transaction.costCenterId,
        transaction.category,
        transaction.amount
      );
    }
  }
  
  async createPaymentPlan(data: PaymentPlanInput): Promise<PaymentPlan> {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Ödeme planı oluştur
      const plan = await tx.paymentPlan.create({
        data: {
          code: await this.generatePaymentPlanCode(),
          totalAmount: data.totalAmount,
          installmentCount: data.installmentCount,
          currentAccountId: data.currentAccountId,
          description: data.description,
          createdBy: data.userId,
        },
      });
      
      // 2. Taksitleri oluştur
      const installmentAmount = data.totalAmount / data.installmentCount;
      const installments = [];
      
      for (let i = 1; i <= data.installmentCount; i++) {
        const dueDate = new Date(data.startDate);
        dueDate.setMonth(dueDate.getMonth() + i - 1);
        
        installments.push({
          paymentPlanId: plan.id,
          installmentNumber: i,
          amount: installmentAmount,
          dueDate,
        });
      }
      
      await tx.paymentInstallment.createMany({
        data: installments,
      });
      
      // 3. Hatırlatmalar oluştur
      for (const installment of installments) {
        await this.reminderService.scheduleReminder(
          plan.id,
          installment.dueDate
        );
      }
      
      return plan;
    });
  }
}
```

### 2. TaxCalculationService Implementation

```typescript
// src/lib/services/accounting/tax-calculation-service.ts

export class TaxCalculationService {
  private prisma: PrismaClient;
  
  calculateVAT(amount: number, rate: number): TaxCalculation {
    const vatAmount = amount * rate;
    const totalAmount = amount + vatAmount;
    
    return {
      baseAmount: amount,
      taxRate: rate,
      taxAmount: vatAmount,
      totalAmount,
    };
  }
  
  async calculateDeductibleVAT(period: FinancialPeriod): Promise<number> {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        type: 'OUTGOING_PAYMENT',
        transactionDate: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      include: {
        taxRecords: {
          where: {
            taxType: 'VAT_DEDUCTIBLE',
          },
        },
      },
    });
    
    return transactions.reduce((sum, t) => {
      return sum + t.taxRecords.reduce((s, r) => s + r.taxAmount, 0);
    }, 0);
  }
  
  async calculatePayableVAT(period: FinancialPeriod): Promise<number> {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        type: 'INCOMING_PAYMENT',
        transactionDate: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      include: {
        taxRecords: {
          where: {
            taxType: 'VAT_PAYABLE',
          },
        },
      },
    });
    
    return transactions.reduce((sum, t) => {
      return sum + t.taxRecords.reduce((s, r) => s + r.taxAmount, 0);
    }, 0);
  }
  
  async generateVATReport(period: FinancialPeriod): Promise<VATReport> {
    const payableVAT = await this.calculatePayableVAT(period);
    const deductibleVAT = await this.calculateDeductibleVAT(period);
    const netVAT = payableVAT - deductibleVAT;
    
    return {
      period,
      payableVAT,
      deductibleVAT,
      netVAT,
      status: netVAT > 0 ? 'PAYABLE' : 'REFUNDABLE',
    };
  }
  
  calculateWithholding(amount: number, type: WithholdingType): TaxCalculation {
    const rates = {
      SALARY: 0.15,
      SERVICE: 0.20,
      RENT: 0.20,
      PROFESSIONAL: 0.20,
    };
    
    const rate = rates[type] || 0;
    const taxAmount = amount * rate;
    const netAmount = amount - taxAmount;
    
    return {
      baseAmount: amount,
      taxRate: rate,
      taxAmount,
      totalAmount: netAmount,
    };
  }
}
```


### 3. BankReconciliationService Implementation

```typescript
// src/lib/services/accounting/bank-reconciliation-service.ts

export class BankReconciliationService {
  private prisma: PrismaClient;
  
  async importBankStatement(
    accountId: string,
    file: File
  ): Promise<BankStatement> {
    // 1. Dosyayı parse et (Excel/CSV)
    const movements = await this.parseBankStatementFile(file);
    
    // 2. Mutabakat kaydı oluştur
    const reconciliation = await this.prisma.bankReconciliation.create({
      data: {
        bankAccountId: accountId,
        periodStart: movements[0].date,
        periodEnd: movements[movements.length - 1].date,
        openingBalance: movements[0].balance,
        closingBalance: movements[movements.length - 1].balance,
        systemBalance: await this.getSystemBalance(accountId),
        status: 'IN_PROGRESS',
      },
    });
    
    // 3. Hareketleri kaydet
    await this.prisma.bankMovement.createMany({
      data: movements.map(m => ({
        bankAccountId: accountId,
        reconciliationId: reconciliation.id,
        type: m.type,
        amount: m.amount,
        date: m.date,
        description: m.description,
        reference: m.reference,
      })),
    });
    
    // 4. Otomatik eşleştirme yap
    await this.autoMatchTransactions(reconciliation.id);
    
    return reconciliation;
  }
  
  async autoMatchTransactions(reconciliationId: string): Promise<ReconciliationResult> {
    const movements = await this.prisma.bankMovement.findMany({
      where: {
        reconciliationId,
        isMatched: false,
      },
    });
    
    const reconciliation = await this.prisma.bankReconciliation.findUnique({
      where: { id: reconciliationId },
    });
    
    let matchedCount = 0;
    
    for (const movement of movements) {
      // Aynı tutar ve tarihe yakın işlemleri bul
      const potentialMatches = await this.prisma.transaction.findMany({
        where: {
          bankAccountId: reconciliation.bankAccountId,
          amount: movement.amount,
          transactionDate: {
            gte: new Date(movement.date.getTime() - 2 * 24 * 60 * 60 * 1000),
            lte: new Date(movement.date.getTime() + 2 * 24 * 60 * 60 * 1000),
          },
        },
      });
      
      // En iyi eşleşmeyi bul
      if (potentialMatches.length === 1) {
        await this.matchMovementWithTransaction(
          movement.id,
          potentialMatches[0].id
        );
        matchedCount++;
      }
    }
    
    // İstatistikleri güncelle
    await this.prisma.bankReconciliation.update({
      where: { id: reconciliationId },
      data: {
        totalMatched: matchedCount,
        totalUnmatched: movements.length - matchedCount,
      },
    });
    
    return {
      totalMovements: movements.length,
      matched: matchedCount,
      unmatched: movements.length - matchedCount,
    };
  }
  
  async manualMatch(
    movementId: string,
    transactionId: string
  ): Promise<void> {
    await this.prisma.bankMovement.update({
      where: { id: movementId },
      data: {
        transactionId,
        isMatched: true,
        matchedAt: new Date(),
      },
    });
  }
  
  async createBankTransfer(data: BankTransferInput): Promise<BankTransfer> {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Transfer kaydı oluştur
      const transfer = await tx.bankTransfer.create({
        data: {
          code: await this.generateTransferCode(),
          fromAccountId: data.fromAccountId,
          toAccountId: data.toAccountId,
          amount: data.amount,
          transferDate: data.date,
          description: data.description,
          status: 'COMPLETED',
          createdBy: data.userId,
        },
      });
      
      // 2. Kaynak hesaptan düş
      await tx.bankAccount.update({
        where: { id: data.fromAccountId },
        data: {
          currentBalance: {
            decrement: data.amount,
          },
        },
      });
      
      // 3. Hedef hesaba ekle
      await tx.bankAccount.update({
        where: { id: data.toAccountId },
        data: {
          currentBalance: {
            increment: data.amount,
          },
        },
      });
      
      // 4. Banka hareketleri oluştur
      await tx.bankMovement.createMany({
        data: [
          {
            bankAccountId: data.fromAccountId,
            type: 'TRANSFER_OUT',
            amount: data.amount,
            date: data.date,
            description: `Transfer to ${data.toAccountId}`,
            reference: transfer.code,
          },
          {
            bankAccountId: data.toAccountId,
            type: 'TRANSFER_IN',
            amount: data.amount,
            date: data.date,
            description: `Transfer from ${data.fromAccountId}`,
            reference: transfer.code,
          },
        ],
      });
      
      return transfer;
    });
  }
}
```

### 4. ReminderService Implementation

```typescript
// src/lib/services/accounting/reminder-service.ts

export class ReminderService {
  private prisma: PrismaClient;
  private notificationService: NotificationService;
  
  async scheduleReminder(
    transactionId: string,
    dueDate: Date
  ): Promise<void> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
    });
    
    // Hatırlatma tarihlerini hesapla
    const firstReminderDate = new Date(dueDate);
    firstReminderDate.setDate(firstReminderDate.getDate() - 7);
    
    const secondReminderDate = new Date(dueDate);
    secondReminderDate.setDate(secondReminderDate.getDate() - 3);
    
    await this.prisma.paymentReminder.create({
      data: {
        transactionId,
        reminderType: 'PAYMENT_DUE',
        dueDate,
        amount: transaction.amount,
        firstReminderDate,
        secondReminderDate,
        finalReminderDate: dueDate,
        description: transaction.description,
        status: 'ACTIVE',
      },
    });
  }
  
  async sendReminders(): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Bugün gönderilmesi gereken hatırlatmaları bul
    const reminders = await this.prisma.paymentReminder.findMany({
      where: {
        status: 'ACTIVE',
        OR: [
          { firstReminderDate: today },
          { secondReminderDate: today },
          { finalReminderDate: today },
        ],
      },
      include: {
        transaction: {
          include: {
            currentAccount: true,
          },
        },
      },
    });
    
    for (const reminder of reminders) {
      await this.sendReminderNotification(reminder);
    }
  }
  
  private async sendReminderNotification(reminder: PaymentReminder): Promise<void> {
    const daysUntilDue = Math.ceil(
      (reminder.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    
    let priority: ReminderPriority = 'NORMAL';
    if (daysUntilDue <= 0) {
      priority = 'URGENT';
    } else if (daysUntilDue <= 3) {
      priority = 'HIGH';
    }
    
    await this.notificationService.send({
      type: 'PAYMENT_REMINDER',
      title: `Ödeme Hatırlatması: ${reminder.description}`,
      message: `${reminder.amount} TL tutarındaki ödemenin vadesi ${daysUntilDue} gün sonra.`,
      priority,
      data: {
        reminderId: reminder.id,
        transactionId: reminder.transactionId,
        amount: reminder.amount,
        dueDate: reminder.dueDate,
      },
    });
    
    // Hatırlatma sayacını artır
    await this.prisma.paymentReminder.update({
      where: { id: reminder.id },
      data: {
        notificationSent: true,
        lastNotificationDate: new Date(),
        notificationCount: {
          increment: 1,
        },
      },
    });
  }
  
  async getUpcomingReminders(days: number): Promise<PaymentReminder[]> {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    
    return await this.prisma.paymentReminder.findMany({
      where: {
        status: 'ACTIVE',
        dueDate: {
          lte: endDate,
        },
      },
      include: {
        transaction: {
          include: {
            currentAccount: true,
          },
        },
      },
      orderBy: {
        dueDate: 'asc',
      },
    });
  }
  
  async getOverdueReminders(): Promise<PaymentReminder[]> {
    return await this.prisma.paymentReminder.findMany({
      where: {
        status: 'ACTIVE',
        dueDate: {
          lt: new Date(),
        },
      },
      include: {
        transaction: {
          include: {
            currentAccount: true,
          },
        },
      },
      orderBy: {
        dueDate: 'asc',
      },
    });
  }
}
```


### 5. ReportingService Implementation

```typescript
// src/lib/services/accounting/reporting-service.ts

export class ReportingService {
  private prisma: PrismaClient;
  
  async generateIncomeStatement(period: FinancialPeriod): Promise<IncomeStatement> {
    // Gelirler
    const incomeTransactions = await this.prisma.transaction.findMany({
      where: {
        type: 'INCOMING_PAYMENT',
        transactionDate: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
    });
    
    const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amountInTRY, 0);
    
    // Giderler
    const expenseTransactions = await this.prisma.transaction.findMany({
      where: {
        type: { in: ['OUTGOING_PAYMENT', 'EXPENSE', 'SALARY_PAYMENT'] },
        transactionDate: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      include: {
        costCenter: true,
      },
    });
    
    const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amountInTRY, 0);
    
    // Kategori bazlı giderler
    const expensesByCategory = await this.groupExpensesByCategory(expenseTransactions);
    
    return {
      period,
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      expensesByCategory,
      profitMargin: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0,
    };
  }
  
  async generateCashFlowStatement(period: FinancialPeriod): Promise<CashFlowStatement> {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      orderBy: {
        transactionDate: 'asc',
      },
    });
    
    let runningBalance = 0;
    const dailyCashFlow = [];
    
    for (const transaction of transactions) {
      if (transaction.type === 'INCOMING_PAYMENT') {
        runningBalance += transaction.amountInTRY;
      } else if (['OUTGOING_PAYMENT', 'EXPENSE', 'SALARY_PAYMENT'].includes(transaction.type)) {
        runningBalance -= transaction.amountInTRY;
      }
      
      dailyCashFlow.push({
        date: transaction.transactionDate,
        inflow: transaction.type === 'INCOMING_PAYMENT' ? transaction.amountInTRY : 0,
        outflow: ['OUTGOING_PAYMENT', 'EXPENSE', 'SALARY_PAYMENT'].includes(transaction.type) 
          ? transaction.amountInTRY : 0,
        balance: runningBalance,
      });
    }
    
    return {
      period,
      openingBalance: 0,
      closingBalance: runningBalance,
      totalInflow: dailyCashFlow.reduce((sum, d) => sum + d.inflow, 0),
      totalOutflow: dailyCashFlow.reduce((sum, d) => sum + d.outflow, 0),
      netCashFlow: runningBalance,
      dailyCashFlow,
    };
  }
  
  async generateAccountAgingReport(): Promise<AgingReport> {
    const currentAccounts = await this.prisma.cariler.findMany({
      include: {
        cari_movements: {
          where: {
            isPaid: false,
          },
        },
      },
    });
    
    const agingBuckets = {
      current: 0,      // 0-30 gün
      days30: 0,       // 31-60 gün
      days60: 0,       // 61-90 gün
      days90: 0,       // 91+ gün
    };
    
    const accountDetails = [];
    
    for (const account of currentAccounts) {
      const unpaidMovements = account.cari_movements;
      let accountTotal = 0;
      
      for (const movement of unpaidMovements) {
        const agingDays = Math.floor(
          (Date.now() - movement.dueDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        accountTotal += movement.amount;
        
        if (agingDays <= 30) {
          agingBuckets.current += movement.amount;
        } else if (agingDays <= 60) {
          agingBuckets.days30 += movement.amount;
        } else if (agingDays <= 90) {
          agingBuckets.days60 += movement.amount;
        } else {
          agingBuckets.days90 += movement.amount;
        }
      }
      
      if (accountTotal > 0) {
        accountDetails.push({
          accountId: account.id,
          accountName: account.name,
          totalAmount: accountTotal,
          movementCount: unpaidMovements.length,
        });
      }
    }
    
    return {
      generatedAt: new Date(),
      agingBuckets,
      accountDetails,
      totalOutstanding: Object.values(agingBuckets).reduce((sum, v) => sum + v, 0),
    };
  }
  
  async generateBudgetVsActual(period: FinancialPeriod): Promise<BudgetReport> {
    const budgets = await this.prisma.budget.findMany({
      where: {
        startDate: {
          lte: period.endDate,
        },
        endDate: {
          gte: period.startDate,
        },
      },
      include: {
        category: true,
        costCenter: true,
      },
    });
    
    const comparisons = [];
    
    for (const budget of budgets) {
      // Gerçekleşen giderleri hesapla
      const actualExpenses = await this.prisma.transaction.findMany({
        where: {
          type: { in: ['OUTGOING_PAYMENT', 'EXPENSE'] },
          costCenterId: budget.costCenterId,
          transactionDate: {
            gte: budget.startDate,
            lte: budget.endDate,
          },
        },
      });
      
      const actualAmount = actualExpenses.reduce((sum, t) => sum + t.amountInTRY, 0);
      const variance = actualAmount - budget.plannedAmount;
      const variancePercent = (variance / budget.plannedAmount) * 100;
      
      comparisons.push({
        budgetId: budget.id,
        budgetName: budget.name,
        categoryName: budget.category?.name,
        costCenterName: budget.costCenter?.name,
        plannedAmount: budget.plannedAmount,
        actualAmount,
        variance,
        variancePercent,
        status: variance > 0 ? 'OVER_BUDGET' : 'UNDER_BUDGET',
      });
    }
    
    return {
      period,
      comparisons,
      totalPlanned: comparisons.reduce((sum, c) => sum + c.plannedAmount, 0),
      totalActual: comparisons.reduce((sum, c) => sum + c.actualAmount, 0),
    };
  }
  
  async exportToPDF(report: any): Promise<Buffer> {
    const { jsPDF } = require('jspdf');
    const doc = new jsPDF();
    
    // PDF içeriğini oluştur
    doc.setFontSize(16);
    doc.text(report.title || 'Finansal Rapor', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Tarih: ${new Date().toLocaleDateString('tr-TR')}`, 20, 30);
    
    // Rapor içeriğini ekle
    // ... (detaylı PDF oluşturma mantığı)
    
    return Buffer.from(doc.output('arraybuffer'));
  }
  
  async exportToExcel(report: any): Promise<Buffer> {
    const XLSX = require('xlsx');
    
    // Excel workbook oluştur
    const wb = XLSX.utils.book_new();
    
    // Rapor verilerini worksheet'e dönüştür
    const ws = XLSX.utils.json_to_sheet(report.data || []);
    
    XLSX.utils.book_append_sheet(wb, ws, 'Rapor');
    
    // Buffer olarak dönüştür
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }
}
```

### 6. ApprovalService Implementation

```typescript
// src/lib/services/accounting/approval-service.ts

export class ApprovalService {
  private prisma: PrismaClient;
  private notificationService: NotificationService;
  
  async checkApprovalRequired(transaction: Partial<Transaction>): Promise<boolean> {
    const rules = await this.prisma.approvalRule.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        priority: 'asc',
      },
    });
    
    for (const rule of rules) {
      // Kural kriterlerini kontrol et
      if (rule.transactionType && rule.transactionType !== transaction.type) {
        continue;
      }
      
      if (rule.category && rule.category !== transaction.category) {
        continue;
      }
      
      if (rule.minAmount && transaction.amount < rule.minAmount) {
        continue;
      }
      
      if (rule.maxAmount && transaction.amount > rule.maxAmount) {
        continue;
      }
      
      // Kural eşleşti, onay gerekli
      return true;
    }
    
    return false;
  }
  
  async submitForApproval(transactionId: string): Promise<Approval> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
    });
    
    // Uygun onay kuralını bul
    const rule = await this.findMatchingRule(transaction);
    
    if (!rule) {
      throw new Error('No matching approval rule found');
    }
    
    // Onaylayıcıları belirle
    const approvers = JSON.parse(rule.approvers);
    
    // Onay kayıtları oluştur
    const approvals = [];
    for (let level = 1; level <= rule.requiredLevels; level++) {
      const approverId = approvers[level - 1];
      
      const approval = await this.prisma.approval.create({
        data: {
          transactionId,
          level,
          requiredLevel: rule.requiredLevels,
          approverId,
          approverName: await this.getUserName(approverId),
          status: level === 1 ? 'PENDING' : 'PENDING',
        },
      });
      
      approvals.push(approval);
      
      // İlk seviye onaylayıcıya bildirim gönder
      if (level === 1) {
        await this.notificationService.send({
          userId: approverId,
          type: 'APPROVAL_REQUEST',
          title: 'Onay Bekleyen İşlem',
          message: `${transaction.amount} TL tutarındaki işlem onayınızı bekliyor.`,
          data: {
            transactionId,
            approvalId: approval.id,
          },
        });
      }
    }
    
    return approvals[0];
  }
  
  async approveTransaction(
    approvalId: string,
    userId: string
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Onay kaydını güncelle
      const approval = await tx.approval.update({
        where: { id: approvalId },
        data: {
          status: 'APPROVED',
          respondedAt: new Date(),
        },
      });
      
      // Tüm onaylar tamamlandı mı kontrol et
      const allApprovals = await tx.approval.findMany({
        where: {
          transactionId: approval.transactionId,
        },
      });
      
      const allApproved = allApprovals.every(a => a.status === 'APPROVED');
      
      if (allApproved) {
        // İşlemi onayla ve işle
        await tx.transaction.update({
          where: { id: approval.transactionId },
          data: {
            approvalStatus: 'APPROVED',
          },
        });
        
        // İşlemi gerçekleştir
        await this.processApprovedTransaction(tx, approval.transactionId);
      } else {
        // Sonraki seviye onaylayıcıya bildirim gönder
        const nextApproval = allApprovals.find(
          a => a.level === approval.level + 1
        );
        
        if (nextApproval) {
          await this.notificationService.send({
            userId: nextApproval.approverId,
            type: 'APPROVAL_REQUEST',
            title: 'Onay Bekleyen İşlem',
            message: 'Bir işlem onayınızı bekliyor.',
            data: {
              transactionId: approval.transactionId,
              approvalId: nextApproval.id,
            },
          });
        }
      }
    });
  }
  
  async rejectTransaction(
    approvalId: string,
    userId: string,
    reason: string
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Onay kaydını güncelle
      const approval = await tx.approval.update({
        where: { id: approvalId },
        data: {
          status: 'REJECTED',
          respondedAt: new Date(),
          rejectionReason: reason,
        },
      });
      
      // İşlemi reddet
      await tx.transaction.update({
        where: { id: approval.transactionId },
        data: {
          approvalStatus: 'REJECTED',
        },
      });
      
      // Oluşturucuya bildirim gönder
      const transaction = await tx.transaction.findUnique({
        where: { id: approval.transactionId },
      });
      
      await this.notificationService.send({
        userId: transaction.createdBy,
        type: 'APPROVAL_REJECTED',
        title: 'İşlem Reddedildi',
        message: `İşleminiz reddedildi. Neden: ${reason}`,
        data: {
          transactionId: approval.transactionId,
        },
      });
    });
  }
}
```


## Cari Hesap Entegrasyonu Detayları

### Mevcut Cari Hesap Sistemi ile Entegrasyon

Sistem, mevcut `cariler` ve `cari_movements` tablolarını kullanarak entegre çalışacaktır:

```typescript
// Cari hesap bakiye güncelleme
async function updateCurrentAccountBalance(
  tx: PrismaTransaction,
  accountId: string,
  amount: number,
  type: 'CREDIT' | 'DEBIT'
): Promise<void> {
  // 1. Cari hareket kaydı oluştur
  await tx.cari_movements.create({
    data: {
      cariId: accountId,
      type: type === 'CREDIT' ? 'ALACAK' : 'BORC',
      amount,
      date: new Date(),
      description: 'Muhasebe modülü otomatik kaydı',
      documentType: 'PAYMENT',
      isPaid: true,
      paidDate: new Date(),
      paidAmount: amount,
      remainingAmount: 0,
    },
  });
  
  // 2. Cari hesap bakiyesini güncelle
  await tx.cariler.update({
    where: { id: accountId },
    data: {
      currentBalance: {
        [type === 'CREDIT' ? 'increment' : 'decrement']: amount,
      },
      lastMovementDate: new Date(),
      movementCount: {
        increment: 1,
      },
    },
  });
}
```

### Sevkiyat Modülü Entegrasyonu

Sevkiyat modülünden gelen faturalar otomatik olarak muhasebe kayıtlarına dönüştürülür:

```typescript
// Sevkiyat faturası oluşturulduğunda
async function onShipmentInvoiceCreated(shipment: Shipment): Promise<void> {
  // 1. Fatura kaydı oluştur
  const invoice = await prisma.invoice.create({
    data: {
      code: `INV-${shipment.code}`,
      type: shipment.type === 'OUTGOING' ? 'SALES' : 'PURCHASE',
      invoiceNumber: generateInvoiceNumber(),
      invoiceDate: new Date(),
      dueDate: calculateDueDate(shipment.cariId),
      currentAccountId: shipment.cariId,
      subtotal: shipment.cost || 0,
      vatRate: 0.20,
      vatAmount: (shipment.cost || 0) * 0.20,
      totalAmount: (shipment.cost || 0) * 1.20,
      status: 'PENDING',
      createdBy: 'SYSTEM',
    },
  });
  
  // 2. Muhasebe işlemi oluştur
  await prisma.transaction.create({
    data: {
      code: `TRX-${shipment.code}`,
      type: shipment.type === 'OUTGOING' ? 'INCOMING_PAYMENT' : 'OUTGOING_PAYMENT',
      category: 'OPERATIONAL',
      amount: shipment.cost || 0,
      currency: 'TRY',
      amountInTRY: shipment.cost || 0,
      transactionDate: new Date(),
      currentAccountId: shipment.cariId,
      invoiceId: invoice.id,
      description: `Sevkiyat: ${shipment.code}`,
      sourceModule: 'SHIPMENT',
      sourceId: shipment.id,
      isAutomatic: true,
      paymentStatus: 'PENDING',
      createdBy: 'SYSTEM',
    },
  });
  
  // 3. Vergi kaydı oluştur
  await prisma.taxRecord.create({
    data: {
      taxType: shipment.type === 'OUTGOING' ? 'VAT_PAYABLE' : 'VAT_DEDUCTIBLE',
      taxRate: 0.20,
      taxBase: shipment.cost || 0,
      taxAmount: (shipment.cost || 0) * 0.20,
      period: format(new Date(), 'yyyy-MM'),
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      status: 'CALCULATED',
    },
  });
}
```

### Personel Modülü Entegrasyonu

Personel maaş ödemeleri otomatik olarak muhasebe kayıtlarına aktarılır:

```typescript
async function onSalaryPayment(payment: SalaryPayment): Promise<void> {
  // 1. Maaş ödemesi işlemi
  const transaction = await prisma.transaction.create({
    data: {
      code: generateTransactionCode(),
      type: 'SALARY_PAYMENT',
      category: 'PERSONNEL',
      amount: payment.netAmount,
      currency: 'TRY',
      amountInTRY: payment.netAmount,
      transactionDate: payment.paymentDate,
      bankAccountId: payment.bankAccountId,
      description: `Maaş ödemesi: ${payment.employeeName}`,
      sourceModule: 'PERSONNEL',
      sourceId: payment.id,
      isAutomatic: true,
      paymentStatus: 'PAID',
      createdBy: 'SYSTEM',
    },
  });
  
  // 2. Stopaj kaydı
  if (payment.withholdingAmount > 0) {
    await prisma.taxRecord.create({
      data: {
        transactionId: transaction.id,
        taxType: 'WITHHOLDING',
        taxRate: payment.withholdingRate,
        taxBase: payment.grossAmount,
        taxAmount: payment.withholdingAmount,
        period: format(payment.paymentDate, 'yyyy-MM'),
        year: payment.paymentDate.getFullYear(),
        month: payment.paymentDate.getMonth() + 1,
        status: 'CALCULATED',
      },
    });
  }
}
```

## Banka Hesap Yönetimi

### Banka Hesap Bakiye Takibi

```typescript
class BankAccountManager {
  async updateBalance(
    accountId: string,
    amount: number,
    operation: 'INCREASE' | 'DECREASE'
  ): Promise<void> {
    await prisma.bankAccount.update({
      where: { id: accountId },
      data: {
        currentBalance: {
          [operation === 'INCREASE' ? 'increment' : 'decrement']: amount,
        },
      },
    });
  }
  
  async getBalance(accountId: string): Promise<number> {
    const account = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });
    return account?.currentBalance || 0;
  }
  
  async getBalanceHistory(
    accountId: string,
    startDate: Date,
    endDate: Date
  ): Promise<BalanceHistory[]> {
    const movements = await prisma.bankMovement.findMany({
      where: {
        bankAccountId: accountId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        date: 'asc',
      },
    });
    
    let runningBalance = await this.getOpeningBalance(accountId, startDate);
    const history = [];
    
    for (const movement of movements) {
      if (['DEPOSIT', 'TRANSFER_IN'].includes(movement.type)) {
        runningBalance += movement.amount;
      } else {
        runningBalance -= movement.amount;
      }
      
      history.push({
        date: movement.date,
        description: movement.description,
        amount: movement.amount,
        type: movement.type,
        balance: runningBalance,
      });
    }
    
    return history;
  }
}
```

## Vergi Hesaplama Motoru

### KDV Hesaplama

```typescript
class VATCalculator {
  // KDV dahil fiyattan KDV'yi ayır
  extractVAT(totalAmount: number, vatRate: number): VATBreakdown {
    const baseAmount = totalAmount / (1 + vatRate);
    const vatAmount = totalAmount - baseAmount;
    
    return {
      baseAmount,
      vatAmount,
      vatRate,
      totalAmount,
    };
  }
  
  // KDV hariç fiyata KDV ekle
  addVAT(baseAmount: number, vatRate: number): VATBreakdown {
    const vatAmount = baseAmount * vatRate;
    const totalAmount = baseAmount + vatAmount;
    
    return {
      baseAmount,
      vatAmount,
      vatRate,
      totalAmount,
    };
  }
  
  // Dönemsel KDV hesaplama
  async calculatePeriodVAT(period: FinancialPeriod): Promise<PeriodVAT> {
    // Hesaplanan KDV (Satışlar)
    const salesVAT = await this.calculateSalesVAT(period);
    
    // İndirilecek KDV (Alışlar)
    const purchaseVAT = await this.calculatePurchaseVAT(period);
    
    // Net KDV
    const netVAT = salesVAT - purchaseVAT;
    
    return {
      period,
      salesVAT,
      purchaseVAT,
      netVAT,
      status: netVAT > 0 ? 'PAYABLE' : 'REFUNDABLE',
    };
  }
}
```

### Stopaj Hesaplama

```typescript
class WithholdingCalculator {
  private rates = {
    SALARY: 0.15,
    SERVICE: 0.20,
    RENT: 0.20,
    PROFESSIONAL: 0.20,
    DIVIDEND: 0.15,
  };
  
  calculate(amount: number, type: WithholdingType): WithholdingCalculation {
    const rate = this.rates[type] || 0;
    const withholdingAmount = amount * rate;
    const netAmount = amount - withholdingAmount;
    
    return {
      grossAmount: amount,
      withholdingRate: rate,
      withholdingAmount,
      netAmount,
    };
  }
  
  async generateWithholdingReport(period: FinancialPeriod): Promise<WithholdingReport> {
    const records = await prisma.taxRecord.findMany({
      where: {
        taxType: 'WITHHOLDING',
        year: period.year,
        month: period.month,
      },
      include: {
        transaction: {
          include: {
            currentAccount: true,
          },
        },
      },
    });
    
    const byType = records.reduce((acc, record) => {
      const type = this.determineWithholdingType(record);
      if (!acc[type]) {
        acc[type] = {
          count: 0,
          totalBase: 0,
          totalWithholding: 0,
        };
      }
      acc[type].count++;
      acc[type].totalBase += record.taxBase;
      acc[type].totalWithholding += record.taxAmount;
      return acc;
    }, {});
    
    return {
      period,
      byType,
      totalWithholding: records.reduce((sum, r) => sum + r.taxAmount, 0),
    };
  }
}
```


## Ödeme Hatırlatma Sistemi

### Hatırlatma Zamanlama

```typescript
class ReminderScheduler {
  // Cron job ile günlük çalışır
  async scheduleDailyReminders(): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 7 gün sonrası için hatırlatma
    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    
    const upcomingTransactions = await prisma.transaction.findMany({
      where: {
        dueDate: sevenDaysLater,
        paymentStatus: { in: ['PENDING', 'PARTIAL'] },
      },
    });
    
    for (const transaction of upcomingTransactions) {
      await this.createReminder(transaction, 'FIRST');
    }
    
    // 3 gün sonrası için hatırlatma
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);
    
    const urgentTransactions = await prisma.transaction.findMany({
      where: {
        dueDate: threeDaysLater,
        paymentStatus: { in: ['PENDING', 'PARTIAL'] },
      },
    });
    
    for (const transaction of urgentTransactions) {
      await this.createReminder(transaction, 'SECOND');
    }
    
    // Vadesi geçmiş işlemler
    const overdueTransactions = await prisma.transaction.findMany({
      where: {
        dueDate: { lt: today },
        paymentStatus: { in: ['PENDING', 'PARTIAL'] },
      },
    });
    
    for (const transaction of overdueTransactions) {
      await this.createReminder(transaction, 'OVERDUE');
    }
  }
  
  private async createReminder(
    transaction: Transaction,
    stage: 'FIRST' | 'SECOND' | 'OVERDUE'
  ): Promise<void> {
    const priority = stage === 'OVERDUE' ? 'URGENT' : stage === 'SECOND' ? 'HIGH' : 'NORMAL';
    
    await notificationService.send({
      type: 'PAYMENT_REMINDER',
      priority,
      title: this.getReminderTitle(stage),
      message: this.getReminderMessage(transaction, stage),
      recipients: await this.getReminderRecipients(transaction),
      data: {
        transactionId: transaction.id,
        amount: transaction.amount,
        dueDate: transaction.dueDate,
      },
    });
  }
}
```

## Raporlama Motoru

### Rapor Şablonları

```typescript
interface ReportTemplate {
  id: string;
  name: string;
  type: ReportType;
  parameters: ReportParameter[];
  columns: ReportColumn[];
  filters: ReportFilter[];
  groupBy?: string[];
  orderBy?: string[];
}

class ReportEngine {
  async generateReport(template: ReportTemplate, params: any): Promise<Report> {
    // 1. Verileri çek
    const data = await this.fetchReportData(template, params);
    
    // 2. Filtreleri uygula
    const filteredData = this.applyFilters(data, template.filters, params);
    
    // 3. Gruplama yap
    const groupedData = template.groupBy 
      ? this.groupData(filteredData, template.groupBy)
      : filteredData;
    
    // 4. Sıralama yap
    const sortedData = template.orderBy
      ? this.sortData(groupedData, template.orderBy)
      : groupedData;
    
    // 5. Hesaplamaları yap
    const calculations = this.performCalculations(sortedData, template);
    
    return {
      template,
      data: sortedData,
      calculations,
      generatedAt: new Date(),
      parameters: params,
    };
  }
  
  async exportReport(report: Report, format: 'PDF' | 'EXCEL' | 'CSV'): Promise<Buffer> {
    switch (format) {
      case 'PDF':
        return await this.exportToPDF(report);
      case 'EXCEL':
        return await this.exportToExcel(report);
      case 'CSV':
        return await this.exportToCSV(report);
    }
  }
}
```

### Dashboard Metrikleri

```typescript
class DashboardService {
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const today = new Date();
    const thisMonth = {
      startDate: startOfMonth(today),
      endDate: endOfMonth(today),
    };
    
    // Toplam gelir
    const totalIncome = await this.calculateTotalIncome(thisMonth);
    
    // Toplam gider
    const totalExpense = await this.calculateTotalExpense(thisMonth);
    
    // Kar/Zarar
    const netProfit = totalIncome - totalExpense;
    
    // Banka bakiyeleri
    const bankBalances = await this.getBankBalances();
    
    // Yaklaşan ödemeler
    const upcomingPayments = await this.getUpcomingPayments(7);
    
    // Vadesi geçmiş ödemeler
    const overduePayments = await this.getOverduePayments();
    
    // Bütçe kullanımı
    const budgetUtilization = await this.getBudgetUtilization(thisMonth);
    
    // Kategori bazlı giderler
    const expensesByCategory = await this.getExpensesByCategory(thisMonth);
    
    return {
      period: thisMonth,
      totalIncome,
      totalExpense,
      netProfit,
      profitMargin: totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0,
      bankBalances,
      totalCash: bankBalances.reduce((sum, b) => sum + b.balance, 0),
      upcomingPayments,
      overduePayments,
      budgetUtilization,
      expensesByCategory,
    };
  }
}
```

## Güvenlik ve Yetkilendirme

### Rol Bazlı Erişim Kontrolü

```typescript
enum AccountingPermission {
  // Görüntüleme
  VIEW_TRANSACTIONS = 'accounting:transactions:view',
  VIEW_REPORTS = 'accounting:reports:view',
  VIEW_BANKS = 'accounting:banks:view',
  
  // Oluşturma
  CREATE_TRANSACTION = 'accounting:transactions:create',
  CREATE_INVOICE = 'accounting:invoices:create',
  CREATE_BUDGET = 'accounting:budgets:create',
  
  // Düzenleme
  EDIT_TRANSACTION = 'accounting:transactions:edit',
  EDIT_INVOICE = 'accounting:invoices:edit',
  EDIT_BUDGET = 'accounting:budgets:edit',
  
  // Silme
  DELETE_TRANSACTION = 'accounting:transactions:delete',
  DELETE_INVOICE = 'accounting:invoices:delete',
  
  // Onay
  APPROVE_TRANSACTION = 'accounting:transactions:approve',
  APPROVE_BUDGET = 'accounting:budgets:approve',
  
  // Özel yetkiler
  CLOSE_PERIOD = 'accounting:periods:close',
  MANAGE_SETTINGS = 'accounting:settings:manage',
  VIEW_AUDIT_LOGS = 'accounting:audit:view',
}

class AccountingAuthService {
  async checkPermission(
    userId: string,
    permission: AccountingPermission
  ): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    
    // Admin her şeyi yapabilir
    if (user.role === 'ADMIN') {
      return true;
    }
    
    // Kullanıcının rolüne göre yetki kontrolü
    const rolePermissions = await this.getRolePermissions(user.role);
    return rolePermissions.includes(permission);
  }
  
  async checkAmountLimit(
    userId: string,
    amount: number
  ): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    
    const limits = {
      ADMIN: Infinity,
      MANAGER: 100000,
      USER: 10000,
      VIEWER: 0,
    };
    
    return amount <= (limits[user.role] || 0);
  }
}
```

### Veri Şifreleme

```typescript
class DataEncryptionService {
  private algorithm = 'aes-256-gcm';
  private key: Buffer;
  
  constructor() {
    this.key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  }
  
  encrypt(data: string): EncryptedData {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
    };
  }
  
  decrypt(encryptedData: EncryptedData): string {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      this.key,
      Buffer.from(encryptedData.iv, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

### Audit Logging

```typescript
class AuditLogger {
  async log(event: AuditEvent): Promise<void> {
    await prisma.transactionAuditLog.create({
      data: {
        transactionId: event.transactionId,
        action: event.action,
        oldValues: event.oldValues ? JSON.stringify(event.oldValues) : null,
        newValues: event.newValues ? JSON.stringify(event.newValues) : null,
        userId: event.userId,
        userName: event.userName,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
      },
    });
  }
  
  async getAuditTrail(transactionId: string): Promise<AuditLog[]> {
    return await prisma.transactionAuditLog.findMany({
      where: { transactionId },
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async getUserActivity(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<AuditLog[]> {
    return await prisma.transactionAuditLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```


## Performans Optimizasyonları

### Database Indexing

```prisma
// Önemli indeksler
@@index([transactionDate, type])
@@index([currentAccountId, transactionDate])
@@index([bankAccountId, transactionDate])
@@index([dueDate, paymentStatus])
@@index([period, taxType])
@@index([year, month])
```

### Caching Strategy

```typescript
class CacheService {
  private redis: Redis;
  
  async getCachedReport(key: string): Promise<any | null> {
    const cached = await this.redis.get(key);
    return cached ? JSON.parse(cached) : null;
  }
  
  async cacheReport(key: string, data: any, ttl: number = 3600): Promise<void> {
    await this.redis.setex(key, ttl, JSON.stringify(data));
  }
  
  async invalidateCache(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}
```

### Query Optimization

```typescript
// Pagination için cursor-based pagination
async function getTransactions(cursor?: string, limit: number = 50) {
  return await prisma.transaction.findMany({
    take: limit,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      currentAccount: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
      bankAccount: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

// Aggregate queries için
async function getExpenseSummary(period: FinancialPeriod) {
  return await prisma.transaction.groupBy({
    by: ['category'],
    where: {
      type: { in: ['OUTGOING_PAYMENT', 'EXPENSE'] },
      transactionDate: {
        gte: period.startDate,
        lte: period.endDate,
      },
    },
    _sum: {
      amountInTRY: true,
    },
    _count: true,
  });
}
```

### Background Jobs

```typescript
// Arka plan işleri için
class BackgroundJobService {
  // Günlük hatırlatma gönderimi
  async sendDailyReminders() {
    const reminders = await reminderService.getUpcomingReminders(1);
    for (const reminder of reminders) {
      await reminderService.sendReminderNotification(reminder.id);
    }
  }
  
  // Döviz kurlarını güncelle
  async updateExchangeRates() {
    await currencyService.fetchExchangeRates();
  }
  
  // Bütçe uyarılarını kontrol et
  async checkBudgetAlerts() {
    await budgetService.checkBudgetThresholds();
  }
  
  // Aylık raporları oluştur
  async generateMonthlyReports() {
    const lastMonth = {
      startDate: startOfMonth(subMonths(new Date(), 1)),
      endDate: endOfMonth(subMonths(new Date(), 1)),
    };
    
    await reportingService.generateIncomeStatement(lastMonth);
    await reportingService.generateCashFlowStatement(lastMonth);
  }
}
```


## Error Handling

### Error Types

```typescript
enum AccountingErrorCode {
  // Validation Errors
  INVALID_AMOUNT = 'INVALID_AMOUNT',
  INVALID_DATE = 'INVALID_DATE',
  INVALID_CURRENCY = 'INVALID_CURRENCY',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  
  // Business Logic Errors
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  BUDGET_EXCEEDED = 'BUDGET_EXCEEDED',
  PERIOD_CLOSED = 'PERIOD_CLOSED',
  APPROVAL_REQUIRED = 'APPROVAL_REQUIRED',
  DUPLICATE_TRANSACTION = 'DUPLICATE_TRANSACTION',
  
  // Authorization Errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  AMOUNT_LIMIT_EXCEEDED = 'AMOUNT_LIMIT_EXCEEDED',
  
  // Integration Errors
  CURRENT_ACCOUNT_NOT_FOUND = 'CURRENT_ACCOUNT_NOT_FOUND',
  BANK_ACCOUNT_NOT_FOUND = 'BANK_ACCOUNT_NOT_FOUND',
  INVOICE_NOT_FOUND = 'INVOICE_NOT_FOUND',
  
  // System Errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_API_ERROR = 'EXTERNAL_API_ERROR',
  FILE_PROCESSING_ERROR = 'FILE_PROCESSING_ERROR',
}

class AccountingError extends Error {
  constructor(
    public code: AccountingErrorCode,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AccountingError';
  }
}
```

### Error Handling Strategy

```typescript
class ErrorHandler {
  handle(error: Error): ErrorResponse {
    if (error instanceof AccountingError) {
      return this.handleAccountingError(error);
    }
    
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return this.handlePrismaError(error);
    }
    
    // Unknown error
    console.error('Unexpected error:', error);
    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Bir hata oluştu. Lütfen tekrar deneyin.',
      },
    };
  }
  
  private handleAccountingError(error: AccountingError): ErrorResponse {
    const statusCode = this.getStatusCode(error.code);
    
    return {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
      statusCode,
    };
  }
  
  private handlePrismaError(error: Prisma.PrismaClientKnownRequestError): ErrorResponse {
    switch (error.code) {
      case 'P2002':
        return {
          success: false,
          error: {
            code: 'DUPLICATE_ENTRY',
            message: 'Bu kayıt zaten mevcut.',
          },
          statusCode: 409,
        };
      
      case 'P2025':
        return {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Kayıt bulunamadı.',
          },
          statusCode: 404,
        };
      
      default:
        return {
          success: false,
          error: {
            code: 'DATABASE_ERROR',
            message: 'Veritabanı hatası oluştu.',
          },
          statusCode: 500,
        };
    }
  }
}
```

### Validation

```typescript
import { z } from 'zod';

// Transaction validation schema
const transactionSchema = z.object({
  type: z.enum(['INCOMING_PAYMENT', 'OUTGOING_PAYMENT', 'EXPENSE', 'SALARY_PAYMENT']),
  category: z.enum(['OPERATIONAL', 'PERSONNEL', 'TAX', 'INVESTMENT', 'FINANCING', 'OTHER']),
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  currency: z.string().length(3, 'Geçersiz para birimi'),
  transactionDate: z.date(),
  dueDate: z.date().optional(),
  currentAccountId: z.string().optional(),
  bankAccountId: z.string().optional(),
  description: z.string().min(1, 'Açıklama gereklidir'),
});

// Invoice validation schema
const invoiceSchema = z.object({
  type: z.enum(['SALES', 'PURCHASE', 'RETURN', 'PROFORMA']),
  invoiceNumber: z.string().min(1, 'Fatura numarası gereklidir'),
  invoiceDate: z.date(),
  dueDate: z.date().optional(),
  currentAccountId: z.string(),
  subtotal: z.number().positive(),
  vatRate: z.number().min(0).max(1),
  items: z.array(z.object({
    description: z.string(),
    quantity: z.number().positive(),
    unitPrice: z.number().positive(),
  })).min(1, 'En az bir kalem gereklidir'),
});

// Validation middleware
async function validateRequest(schema: z.ZodSchema, data: any) {
  try {
    return await schema.parseAsync(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new AccountingError(
        AccountingErrorCode.MISSING_REQUIRED_FIELD,
        'Geçersiz veri',
        error.errors
      );
    }
    throw error;
  }
}
```

### Transaction Rollback

```typescript
class TransactionManager {
  async executeWithRollback<T>(
    operation: (tx: PrismaTransaction) => Promise<T>
  ): Promise<T> {
    try {
      return await prisma.$transaction(async (tx) => {
        return await operation(tx);
      });
    } catch (error) {
      // Transaction otomatik olarak rollback edilir
      console.error('Transaction failed, rolling back:', error);
      throw error;
    }
  }
}
```


## Testing Strategy

### Dual Testing Approach

Sistem, hem unit testler hem de property-based testler kullanılarak kapsamlı şekilde test edilecektir:

**Unit Tests**: Belirli örnekler, edge case'ler ve hata durumları için
**Property Tests**: Evrensel özellikler ve tüm girdiler için

### Property-Based Testing Configuration

- **Library**: fast-check (JavaScript/TypeScript için)
- **Minimum Iterations**: 100 per property test
- **Tag Format**: `Feature: advanced-accounting-module, Property {number}: {property_text}`

### Test Coverage Areas

1. **Payment Processing**
   - Gelen/giden ödeme işlemleri
   - Cari hesap entegrasyonu
   - Banka hesap güncellemeleri
   - Fatura eşleştirme

2. **Tax Calculations**
   - KDV hesaplama
   - Stopaj hesaplama
   - Vergi kayıtları

3. **Bank Operations**
   - Hesap bakiye güncellemeleri
   - Hesaplar arası transferler
   - Mutabakat işlemleri

4. **Reminders**
   - Hatırlatma zamanlaması
   - Bildirim gönderimi
   - Hatırlatma kapanışı

5. **Approvals**
   - Onay kuralları
   - Onay süreci
   - Durum güncellemeleri

6. **Budget Management**
   - Bütçe kontrolü
   - Eşik uyarıları
   - Kullanım hesaplama

### Example Test Structure

```typescript
import fc from 'fast-check';

describe('Payment Service', () => {
  // Unit test example
  it('should create incoming payment with valid data', async () => {
    const payment = await paymentService.createIncomingPayment({
      amount: 1000,
      currency: 'TRY',
      date: new Date(),
      currentAccountId: 'account-1',
      description: 'Test payment',
      userId: 'user-1',
    });
    
    expect(payment).toBeDefined();
    expect(payment.type).toBe('INCOMING_PAYMENT');
    expect(payment.amount).toBe(1000);
  });
  
  // Property test example
  it('Property 1: All incoming payments create transaction records', async () => {
    // Feature: advanced-accounting-module, Property 1: For any incoming payment, a transaction record must be created
    
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          amount: fc.float({ min: 0.01, max: 1000000 }),
          currency: fc.constantFrom('TRY', 'USD', 'EUR'),
          date: fc.date(),
          description: fc.string({ minLength: 1, maxLength: 200 }),
        }),
        async (paymentData) => {
          const payment = await paymentService.createIncomingPayment({
            ...paymentData,
            currentAccountId: 'test-account',
            userId: 'test-user',
          });
          
          const transaction = await prisma.transaction.findUnique({
            where: { id: payment.id },
          });
          
          expect(transaction).toBeDefined();
          expect(transaction.type).toBe('INCOMING_PAYMENT');
          expect(transaction.amount).toBe(paymentData.amount);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Tests

```typescript
describe('Current Account Integration', () => {
  it('should update current account balance when payment is created', async () => {
    const initialBalance = await getCurrentAccountBalance('account-1');
    
    await paymentService.createIncomingPayment({
      amount: 1000,
      currentAccountId: 'account-1',
      // ... other fields
    });
    
    const newBalance = await getCurrentAccountBalance('account-1');
    expect(newBalance).toBe(initialBalance + 1000);
  });
});
```

### Performance Tests

```typescript
describe('Performance', () => {
  it('should handle 1000 transactions within 5 seconds', async () => {
    const startTime = Date.now();
    
    const promises = Array.from({ length: 1000 }, (_, i) =>
      paymentService.createIncomingPayment({
        amount: 100,
        description: `Test payment ${i}`,
        // ... other fields
      })
    );
    
    await Promise.all(promises);
    
    const duration = Date.now() - startTime;
    expect(duration).toBeLessThan(5000);
  });
});
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Transaction Creation for Incoming Payments

*For any* incoming payment with valid data, the system should create a Transaction record with type 'INCOMING_PAYMENT' and all payment details correctly stored.

**Validates: Requirements 1.1, 1.4**

### Property 2: Current Account Credit Update

*For any* incoming payment with a current account, the system should update the current account balance by adding the payment amount (credit direction) and create a corresponding cari_movement record.

**Validates: Requirements 1.2, 6.2**

### Property 3: Unique Transaction Codes

*For any* set of transactions created in the system, all transaction codes must be unique with no duplicates.

**Validates: Requirements 1.3**

### Property 4: Invoice Status Update on Payment Match

*For any* payment that is matched with an invoice, the system should automatically update the invoice status based on the payment amount (PARTIAL if partial payment, PAID if full payment).

**Validates: Requirements 1.6**

### Property 5: Transaction Creation for Outgoing Payments

*For any* outgoing payment with valid data, the system should create a Transaction record with type 'OUTGOING_PAYMENT' and all payment details correctly stored.

**Validates: Requirements 2.1**

### Property 6: Current Account Debit Update

*For any* outgoing payment with a current account, the system should update the current account balance by subtracting the payment amount (debit direction) and create a corresponding cari_movement record.

**Validates: Requirements 2.2, 6.3**

### Property 7: Approval Status Tracking

*For any* outgoing payment, the system should track approval status and set it to PENDING if approval is required based on approval rules, or NOT_REQUIRED otherwise.

**Validates: Requirements 2.3**

### Property 8: Approval Status Update

*For any* outgoing payment that is approved, the system should update the payment's approval status to APPROVED and process the payment (update balances).

**Validates: Requirements 2.4**

### Property 9: Bank Balance Update on Payment

*For any* outgoing payment that is processed with a bank account, the system should decrease the bank account balance by the payment amount.

**Validates: Requirements 2.7, 7.3**

### Property 10: Expense Categorization

*For any* expense transaction created, the system should associate it with at least one payment category.

**Validates: Requirements 3.3**

### Property 11: Budget Warning Threshold

*For any* expense category with a budget, when the total expenses reach 80% or more of the budget limit, the system should generate a budget alert.

**Validates: Requirements 3.7**

### Property 12: Salary Payment Personnel Link

*For any* salary payment transaction, the system should link it to a personnel record through the sourceModule and sourceId fields.

**Validates: Requirements 4.2**

### Property 13: Tax Calculation for Personnel Expenses

*For any* personnel expense (salary payment), the system should automatically calculate and create tax records for withholding tax.

**Validates: Requirements 4.6**

### Property 14: Cost Center Association for Operational Expenses

*For any* operational expense transaction, the system should associate it with a cost center.

**Validates: Requirements 5.3**

### Property 15: Recurring Expense Reminders

*For any* recurring expense with a due date, the system should create payment reminders at appropriate intervals (7 days, 3 days, and on due date).

**Validates: Requirements 5.5**

### Property 16: Current Account Movement Creation

*For any* transaction with a current account, the system should automatically create a cari_movement record with the correct type (BORC or ALACAK) and amount.

**Validates: Requirements 6.1**

### Property 17: Current Account Movement Details

*For any* cari_movement created, the system should store detailed description and reference information linking back to the source transaction.

**Validates: Requirements 6.4**

### Property 18: Transaction Cancellation Reversal

*For any* transaction that is cancelled and has a current account, the system should create a reversal cari_movement that negates the original movement.

**Validates: Requirements 6.8**

### Property 19: Bank Account Required Fields

*For any* bank account created, the system should store all required fields: name, bankName, accountNumber, and accountType.

**Validates: Requirements 7.2**

### Property 20: Bank Transfer Balance Updates

*For any* bank transfer between two accounts, the system should decrease the source account balance and increase the destination account balance by the same amount atomically.

**Validates: Requirements 7.7**

### Property 21: VAT Calculation on Invoice

*For any* invoice created, the system should automatically calculate the VAT amount based on the subtotal and VAT rate, and store it in the vatAmount field.

**Validates: Requirements 8.2**

### Property 22: Withholding Tax Calculation

*For any* personnel payment, the system should calculate withholding tax based on the payment type and amount, creating a tax record with the correct rate and amount.

**Validates: Requirements 8.5**

### Property 23: Tax Payment Recording

*For any* tax payment made, the system should create a TaxPayment record with the tax type, period, amount, and payment date.

**Validates: Requirements 8.6**

### Property 24: Tax Declaration Reminders

*For any* tax declaration period approaching its deadline, the system should create and send reminder notifications.

**Validates: Requirements 8.10**

### Property 25: Seven-Day Payment Reminder

*For any* transaction with a due date exactly 7 days in the future, the system should create and send a payment reminder notification.

**Validates: Requirements 9.2**

### Property 26: Three-Day Payment Reminder

*For any* transaction with a due date exactly 3 days in the future, the system should create and send a second payment reminder notification.

**Validates: Requirements 9.3**

### Property 27: Overdue Payment Alert

*For any* transaction with a due date in the past and payment status not PAID, the system should create and send an overdue payment alert.

**Validates: Requirements 9.4**

### Property 28: Reminder Closure on Payment

*For any* transaction that is marked as paid, the system should automatically close (set status to COMPLETED) all active reminders associated with that transaction.

**Validates: Requirements 9.9**

### Property 29: Invoice Payment Allocation

*For any* payment allocated to an invoice, the invoice's paidAmount should increase by the payment amount and remainingAmount should decrease by the same amount.

**Validates: Requirements 11.4**

### Property 30: Check Status Transitions

*For any* check, status transitions should follow valid state machine rules (e.g., PORTFOLIO → BANK → COLLECTED, or PORTFOLIO → ENDORSED).

**Validates: Requirements 17.3**

### Property 31: Credit Card Limit Tracking

*For any* credit card expense, the card's usedLimit should increase and availableLimit should decrease by the expense amount.

**Validates: Requirements 18.6**

### Property 32: Payment Plan Installment Creation

*For any* payment plan created, the system should generate the exact number of installments specified, with due dates properly spaced and amounts summing to the total amount.

**Validates: Requirements 20.2, 20.4**

### Property 33: Exchange Rate Conversion

*For any* transaction in a foreign currency, the system should convert the amount to TRY using the exchange rate for the transaction date and store both amounts.

**Validates: Requirements 19.4, 19.5**

### Property 34: Budget Utilization Calculation

*For any* budget, the utilization rate should equal (actualAmount / plannedAmount) * 100, and should be recalculated whenever a related expense is added.

**Validates: Requirements 14.5, 14.7**

### Property 35: Period Closure Immutability

*For any* financial period that is closed, all transactions within that period should become immutable (cannot be edited or deleted) unless the period is reopened by an authorized user.

**Validates: Requirements 28.4**

### Property 36: Audit Log Creation

*For any* transaction that is created, updated, or deleted, the system should create an audit log entry recording the action, user, timestamp, and changes made.

**Validates: Requirements 24.1, 24.2, 24.3**

### Property 37: Approval Rule Matching

*For any* transaction that matches an approval rule's criteria (type, category, amount range), the transaction should require approval and be assigned to the appropriate approvers.

**Validates: Requirements 23.1, 23.2**

### Property 38: Multi-Level Approval Sequence

*For any* transaction requiring multi-level approval, approvals must be completed in sequence (level 1 before level 2, etc.) and all levels must approve before the transaction is processed.

**Validates: Requirements 23.3, 23.5**

### Property 39: Bank Reconciliation Matching

*For any* bank movement that exactly matches a transaction (same amount, date within 2 days, same bank account), the system should suggest or auto-match them.

**Validates: Requirements 21.4**

### Property 40: Cash Flow Calculation

*For any* period, the net cash flow should equal total incoming payments minus total outgoing payments, and the closing balance should equal opening balance plus net cash flow.

**Validates: Requirements 15.1, 15.2**


## Implementation Priorities

### Phase 1: Core Payment System (Weeks 1-3)
- Transaction model and basic CRUD operations
- Payment service implementation
- Current account integration
- Bank account management
- Basic validation and error handling

### Phase 2: Tax and Compliance (Weeks 4-5)
- Tax calculation service
- VAT and withholding calculations
- Tax record management
- Invoice management
- Receipt generation

### Phase 3: Approval and Workflow (Week 6)
- Approval service implementation
- Approval rules engine
- Multi-level approval workflow
- Notification integration

### Phase 4: Budget and Cost Management (Week 7)
- Budget service implementation
- Cost center management
- Expense categorization
- Budget alerts and monitoring

### Phase 5: Banking Features (Week 8)
- Bank reconciliation service
- Bank statement import
- Transaction matching
- Bank transfers

### Phase 6: Reminders and Notifications (Week 9)
- Reminder service implementation
- Scheduled reminder jobs
- Payment plan management
- Check and promissory note tracking

### Phase 7: Reporting and Analytics (Week 10)
- Reporting service implementation
- Dashboard metrics
- Financial statements
- Export functionality (PDF, Excel)

### Phase 8: Advanced Features (Weeks 11-12)
- Currency management
- Credit card tracking
- Period closure
- Audit logging
- Performance optimization

### Phase 9: Testing and Quality Assurance (Weeks 13-14)
- Unit tests
- Property-based tests
- Integration tests
- Performance tests
- Security testing

### Phase 10: Documentation and Deployment (Week 15)
- API documentation
- User documentation
- Deployment scripts
- Training materials

## Success Metrics

### Performance Metrics
- Page load time < 3 seconds
- API response time < 500ms for 95% of requests
- Report generation < 10 seconds for 10,000 records
- Support for 100+ concurrent users

### Quality Metrics
- Test coverage > 80%
- Zero critical security vulnerabilities
- < 5 bugs per 1000 lines of code
- All property tests passing with 100 iterations

### Business Metrics
- 50% reduction in manual data entry
- 90% accuracy in tax calculations
- 100% audit trail coverage
- 95% user satisfaction score

## Risk Mitigation

### Technical Risks
- **Database Performance**: Implement proper indexing, caching, and query optimization
- **Data Integrity**: Use database transactions and validation at multiple layers
- **Scalability**: Design for horizontal scaling from the start

### Business Risks
- **Regulatory Compliance**: Regular updates for tax law changes
- **Data Migration**: Careful planning and testing of data migration from existing systems
- **User Adoption**: Comprehensive training and gradual rollout

### Security Risks
- **Data Breach**: Encryption at rest and in transit, regular security audits
- **Unauthorized Access**: Role-based access control, audit logging
- **Data Loss**: Regular backups, disaster recovery plan

## Conclusion

This design document provides a comprehensive blueprint for implementing an advanced accounting module that meets all specified requirements. The system is designed to be scalable, maintainable, and secure, with a strong focus on data integrity and user experience. The phased implementation approach allows for iterative development and testing, ensuring high quality at each stage.

