import { z } from 'zod';

// ===================================================================
// ENUMS
// ===================================================================

export enum TransactionType {
  INCOMING_PAYMENT = 'INCOMING_PAYMENT',
  OUTGOING_PAYMENT = 'OUTGOING_PAYMENT',
  BANK_TRANSFER = 'BANK_TRANSFER',
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME',
  TAX_PAYMENT = 'TAX_PAYMENT',
  SALARY_PAYMENT = 'SALARY_PAYMENT',
  ADJUSTMENT = 'ADJUSTMENT',
}

export enum TransactionCategory {
  OPERATIONAL = 'OPERATIONAL',
  PERSONNEL = 'PERSONNEL',
  TAX = 'TAX',
  INVESTMENT = 'INVESTMENT',
  FINANCING = 'FINANCING',
  OTHER = 'OTHER',
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CREDIT_CARD = 'CREDIT_CARD',
  CHECK = 'CHECK',
  PROMISSORY_NOTE = 'PROMISSORY_NOTE',
  DIRECT_DEBIT = 'DIRECT_DEBIT',
  OTHER = 'OTHER',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  OVERDUE = 'OVERDUE',
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  NOT_REQUIRED = 'NOT_REQUIRED',
}

export enum DocumentType {
  INVOICE = 'INVOICE',
  RECEIPT = 'RECEIPT',
  WAYBILL = 'WAYBILL',
  CONTRACT = 'CONTRACT',
  OTHER = 'OTHER',
}

export enum BankAccountType {
  CHECKING = 'CHECKING',
  SAVINGS = 'SAVINGS',
  CREDIT = 'CREDIT',
  INVESTMENT = 'INVESTMENT',
}

export enum BankMovementType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRANSFER_IN = 'TRANSFER_IN',
  TRANSFER_OUT = 'TRANSFER_OUT',
  FEE = 'FEE',
  INTEREST = 'INTEREST',
  OTHER = 'OTHER',
}

export enum TransferStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ReconciliationStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  REVIEWED = 'REVIEWED',
}

export enum InvoiceType {
  SALES = 'SALES',
  PURCHASE = 'PURCHASE',
  RETURN = 'RETURN',
  PROFORMA = 'PROFORMA',
}

export enum InvoiceStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum TaxType {
  VAT_PAYABLE = 'VAT_PAYABLE',
  VAT_DEDUCTIBLE = 'VAT_DEDUCTIBLE',
  WITHHOLDING = 'WITHHOLDING',
  INCOME_TAX = 'INCOME_TAX',
  CORPORATE_TAX = 'CORPORATE_TAX',
  STAMP_TAX = 'STAMP_TAX',
}

export enum TaxStatus {
  CALCULATED = 'CALCULATED',
  DECLARED = 'DECLARED',
  PAID = 'PAID',
}

export enum CheckType {
  RECEIVED = 'RECEIVED',
  ISSUED = 'ISSUED',
}

export enum CheckStatus {
  PORTFOLIO = 'PORTFOLIO',
  BANK = 'BANK',
  COLLECTED = 'COLLECTED',
  PAID = 'PAID',
  RETURNED = 'RETURNED',
  BOUNCED = 'BOUNCED',
  ENDORSED = 'ENDORSED',
  CANCELLED = 'CANCELLED',
}

export enum NoteType {
  RECEIVED = 'RECEIVED',
  ISSUED = 'ISSUED',
}

export enum NoteStatus {
  PORTFOLIO = 'PORTFOLIO',
  BANK = 'BANK',
  COLLECTED = 'COLLECTED',
  PAID = 'PAID',
  RETURNED = 'RETURNED',
  PROTESTED = 'PROTESTED',
  ENDORSED = 'ENDORSED',
  CANCELLED = 'CANCELLED',
}

export enum CreditCardType {
  CORPORATE = 'CORPORATE',
  PERSONAL = 'PERSONAL',
}

export enum ReminderType {
  PAYMENT_DUE = 'PAYMENT_DUE',
  INVOICE_DUE = 'INVOICE_DUE',
  CHECK_DUE = 'CHECK_DUE',
  NOTE_DUE = 'NOTE_DUE',
  TAX_DECLARATION = 'TAX_DECLARATION',
  BUDGET_THRESHOLD = 'BUDGET_THRESHOLD',
}

export enum ReminderStatus {
  ACTIVE = 'ACTIVE',
  SNOOZED = 'SNOOZED',
  COMPLETED = 'COMPLETED',
  DISMISSED = 'DISMISSED',
  OVERDUE = 'OVERDUE',
}

export enum ReminderPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum PeriodType {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
}

export enum BudgetStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  REVISED = 'REVISED',
}

export enum BudgetAlertType {
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
  EXCEEDED = 'EXCEEDED',
}

export enum AlertStatus {
  ACTIVE = 'ACTIVE',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
}

export enum RateSource {
  TCMB = 'TCMB',
  MANUAL = 'MANUAL',
  API = 'API',
}

export enum PaymentPlanStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ClosureStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  REVIEWED = 'REVIEWED',
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  CANCEL = 'CANCEL',
}

export enum ReceiptStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
}

// ===================================================================
// CORE TYPES
// ===================================================================

export interface Transaction {
  id: string;
  code: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  currency: string;
  exchangeRate?: number;
  amountInTRY: number;
  transactionDate: Date;
  dueDate?: Date;
  paidDate?: Date;
  currentAccountId?: string;
  bankAccountId?: string;
  costCenterId?: string;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  documentType?: DocumentType;
  documentNumber?: string;
  documentDate?: Date;
  invoiceId?: string;
  description: string;
  reference?: string;
  notes?: string;
  requiresApproval: boolean;
  approvalStatus: ApprovalStatus;
  sourceModule?: string;
  sourceId?: string;
  isAutomatic: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy?: string;
}

export interface BankAccount {
  id: string;
  code: string;
  name: string;
  bankName: string;
  branchName?: string;
  branchCode?: string;
  accountNumber: string;
  iban?: string;
  swift?: string;
  accountType: BankAccountType;
  currency: string;
  currentBalance: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankMovement {
  id: string;
  bankAccountId: string;
  type: BankMovementType;
  amount: number;
  date: Date;
  valueDate?: Date;
  description: string;
  reference?: string;
  transactionId?: string;
  isMatched: boolean;
  matchedAt?: Date;
  matchedBy?: string;
  reconciliationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankTransfer {
  id: string;
  code: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  transferDate: Date;
  description: string;
  reference?: string;
  status: TransferStatus;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface BankReconciliation {
  id: string;
  bankAccountId: string;
  periodStart: Date;
  periodEnd: Date;
  openingBalance: number;
  closingBalance: number;
  systemBalance: number;
  difference: number;
  status: ReconciliationStatus;
  totalMatched: number;
  totalUnmatched: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  completedBy?: string;
}

export interface Invoice {
  id: string;
  code: string;
  type: InvoiceType;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate?: Date;
  currentAccountId: string;
  subtotal: number;
  vatAmount: number;
  vatRate: number;
  discountAmount?: number;
  totalAmount: number;
  currency: string;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatus;
  eInvoiceUUID?: string;
  eInvoiceStatus?: string;
  description?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
}

export interface TaxRecord {
  id: string;
  transactionId?: string;
  taxType: TaxType;
  taxRate: number;
  taxBase: number;
  taxAmount: number;
  period: string;
  year: number;
  month: number;
  status: TaxStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxPayment {
  id: string;
  taxType: TaxType;
  period: string;
  year: number;
  month: number;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  bankAccountId?: string;
  reference?: string;
  description?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface ExpenseCategory {
  id: string;
  code: string;
  name: string;
  parentId?: string;
  level: number;
  path?: string;
  hasBudget: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CostCenter {
  id: string;
  code: string;
  name: string;
  parentId?: string;
  level: number;
  managerId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Budget {
  id: string;
  code: string;
  name: string;
  periodType: PeriodType;
  year: number;
  month?: number;
  quarter?: number;
  startDate: Date;
  endDate: Date;
  categoryId?: string;
  costCenterId?: string;
  plannedAmount: number;
  actualAmount: number;
  remainingAmount: number;
  utilizationRate: number;
  warningThreshold: number;
  criticalThreshold: number;
  status: BudgetStatus;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface BudgetAlert {
  id: string;
  budgetId: string;
  alertType: BudgetAlertType;
  threshold: number;
  currentUtilization: number;
  status: AlertStatus;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  createdAt: Date;
}

export interface Check {
  id: string;
  code: string;
  type: CheckType;
  serialNumber: string;
  checkNumber: string;
  bankName: string;
  branchName?: string;
  accountNumber?: string;
  amount: number;
  currency: string;
  issueDate: Date;
  dueDate: Date;
  currentAccountId: string;
  status: CheckStatus;
  collectionDate?: Date;
  collectionBankId?: string;
  endorsements?: string;
  description?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface PromissoryNote {
  id: string;
  code: string;
  type: NoteType;
  serialNumber: string;
  noteNumber: string;
  amount: number;
  currency: string;
  issueDate: Date;
  dueDate: Date;
  drawerName: string;
  payeeName: string;
  currentAccountId: string;
  status: NoteStatus;
  collectionDate?: Date;
  collectionBankId?: string;
  endorsements?: string;
  description?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreditCard {
  id: string;
  code: string;
  name: string;
  bankName: string;
  cardNumber: string;
  cardType: CreditCardType;
  creditLimit: number;
  availableLimit: number;
  usedLimit: number;
  statementDay: number;
  paymentDay: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreditCardExpense {
  id: string;
  creditCardId: string;
  amount: number;
  currency: string;
  expenseDate: Date;
  categoryId?: string;
  merchant?: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreditCardPayment {
  id: string;
  creditCardId: string;
  amount: number;
  paymentDate: Date;
  bankAccountId?: string;
  description?: string;
  reference?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface PaymentReminder {
  id: string;
  transactionId?: string;
  invoiceId?: string;
  checkId?: string;
  noteId?: string;
  reminderType: ReminderType;
  dueDate: Date;
  amount: number;
  firstReminderDate: Date;
  secondReminderDate?: Date;
  finalReminderDate?: Date;
  status: ReminderStatus;
  priority: ReminderPriority;
  notificationSent: boolean;
  lastNotificationDate?: Date;
  notificationCount: number;
  snoozedUntil?: Date;
  description: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Approval {
  id: string;
  transactionId: string;
  level: number;
  requiredLevel: number;
  approverId: string;
  approverName: string;
  status: ApprovalStatus;
  submittedAt: Date;
  respondedAt?: Date;
  rejectionReason?: string;
  comments?: string;
}

export interface ApprovalRule {
  id: string;
  name: string;
  transactionType?: TransactionType;
  category?: TransactionCategory;
  minAmount?: number;
  maxAmount?: number;
  requiredLevels: number;
  approvers: string;
  isActive: boolean;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExchangeRate {
  id: string;
  currency: string;
  date: Date;
  buyRate: number;
  sellRate: number;
  averageRate: number;
  source: RateSource;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentPlan {
  id: string;
  code: string;
  totalAmount: number;
  installmentCount: number;
  currentAccountId: string;
  status: PaymentPlanStatus;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface PaymentInstallment {
  id: string;
  paymentPlanId: string;
  installmentNumber: number;
  amount: number;
  dueDate: Date;
  isPaid: boolean;
  paidDate?: Date;
  paidAmount?: number;
  transactionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PeriodClosure {
  id: string;
  periodType: PeriodType;
  year: number;
  month?: number;
  quarter?: number;
  startDate: Date;
  endDate: Date;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  status: ClosureStatus;
  closedAt?: Date;
  closedBy?: string;
  reopenedAt?: Date;
  reopenedBy?: string;
  reopenReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Receipt {
  id: string;
  code: string;
  receiptNumber: string;
  receiptDate: Date;
  transactionId?: string;
  amount: number;
  currency: string;
  currentAccountId: string;
  description: string;
  pdfUrl?: string;
  status: ReceiptStatus;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

// ===================================================================
// INPUT TYPES
// ===================================================================

export interface IncomingPaymentInput {
  amount: number;
  currency?: string;
  date: Date;
  currentAccountId: string;
  bankAccountId?: string;
  paymentMethod: PaymentMethod;
  description: string;
  reference?: string;
  notes?: string;
  invoiceId?: string;
  userId: string;
}

export interface OutgoingPaymentInput {
  amount: number;
  currency?: string;
  date: Date;
  category: TransactionCategory;
  currentAccountId?: string;
  bankAccountId?: string;
  costCenterId?: string;
  paymentMethod: PaymentMethod;
  description: string;
  reference?: string;
  notes?: string;
  invoiceId?: string;
  userId: string;
}

export interface BankAccountInput {
  code: string;
  name: string;
  bankName: string;
  branchName?: string;
  branchCode?: string;
  accountNumber: string;
  iban?: string;
  swift?: string;
  accountType: BankAccountType;
  currency?: string;
  currentBalance?: number;
}

export interface BankTransferInput {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  transferDate: Date;
  description: string;
  reference?: string;
  userId: string;
}

export interface InvoiceInput {
  type: InvoiceType;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate?: Date;
  currentAccountId: string;
  vatRate?: number;
  discountAmount?: number;
  currency?: string;
  description?: string;
  notes?: string;
  items: InvoiceItemInput[];
  userId: string;
}

export interface InvoiceItemInput {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  vatRate?: number;
}

export interface TaxPaymentInput {
  taxType: TaxType;
  period: string;
  year: number;
  month: number;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  bankAccountId?: string;
  reference?: string;
  description?: string;
  notes?: string;
  userId: string;
}

export interface ExpenseCategoryInput {
  code: string;
  name: string;
  parentId?: string;
  hasBudget?: boolean;
}

export interface CostCenterInput {
  code: string;
  name: string;
  parentId?: string;
  managerId?: string;
}

export interface BudgetInput {
  code: string;
  name: string;
  periodType: PeriodType;
  year: number;
  month?: number;
  quarter?: number;
  startDate: Date;
  endDate: Date;
  categoryId?: string;
  costCenterId?: string;
  plannedAmount: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  userId: string;
}

export interface CheckInput {
  type: CheckType;
  serialNumber: string;
  checkNumber: string;
  bankName: string;
  branchName?: string;
  accountNumber?: string;
  amount: number;
  currency?: string;
  issueDate: Date;
  dueDate: Date;
  currentAccountId: string;
  description?: string;
  notes?: string;
  userId: string;
}

export interface PromissoryNoteInput {
  type: NoteType;
  serialNumber: string;
  noteNumber: string;
  amount: number;
  currency?: string;
  issueDate: Date;
  dueDate: Date;
  drawerName: string;
  payeeName: string;
  currentAccountId: string;
  description?: string;
  notes?: string;
  userId: string;
}

export interface CreditCardInput {
  code: string;
  name: string;
  bankName: string;
  cardNumber: string;
  cardType: CreditCardType;
  creditLimit: number;
  statementDay: number;
  paymentDay: number;
}

export interface PaymentPlanInput {
  totalAmount: number;
  installmentCount: number;
  currentAccountId: string;
  description: string;
  startDate: Date;
  installmentFrequency: 'MONTHLY' | 'WEEKLY' | 'CUSTOM';
  customDates?: Date[];
  userId: string;
}

export interface ReminderInput {
  transactionId?: string;
  invoiceId?: string;
  checkId?: string;
  noteId?: string;
  reminderType: ReminderType;
  dueDate: Date;
  amount: number;
  description: string;
  priority?: ReminderPriority;
  notes?: string;
}

// ===================================================================
// OUTPUT/RESPONSE TYPES
// ===================================================================

export interface TransactionResponse extends Transaction {
  currentAccount?: {
    id: string;
    name: string;
    code: string;
  };
  bankAccount?: {
    id: string;
    name: string;
    code: string;
  };
  costCenter?: {
    id: string;
    name: string;
    code: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
  };
  approvals?: Approval[];
}

export interface InvoiceResponse extends Invoice {
  currentAccount: {
    id: string;
    name: string;
    code: string;
  };
  items: InvoiceItem[];
  transactions?: Transaction[];
}

export interface BankAccountResponse extends BankAccount {
  transactions?: Transaction[];
  movements?: BankMovement[];
}

export interface PaymentPlanResponse extends PaymentPlan {
  currentAccount: {
    id: string;
    name: string;
    code: string;
  };
  installments: PaymentInstallment[];
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  totalBankBalance: number;
  pendingPayments: number;
  overduePayments: number;
  upcomingReminders: number;
  budgetUtilization: number;
}

export interface CashFlowData {
  date: string;
  income: number;
  expense: number;
  balance: number;
}

export interface ExpenseByCategory {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
}

export interface AccountAgingData {
  accountId: string;
  accountName: string;
  current: number;
  days30: number;
  days60: number;
  days90: number;
  over90: number;
  total: number;
}

// ===================================================================
// ZOD VALIDATION SCHEMAS
// ===================================================================

export const IncomingPaymentSchema = z.object({
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  currency: z.string().default('TRY'),
  date: z.coerce.date(),
  currentAccountId: z.string().min(1, 'Cari hesap seçilmelidir'),
  bankAccountId: z.string().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  description: z.string().min(1, 'Açıklama girilmelidir'),
  reference: z.string().optional(),
  notes: z.string().optional(),
  invoiceId: z.string().optional(),
  userId: z.string().min(1),
});

export const OutgoingPaymentSchema = z.object({
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  currency: z.string().default('TRY'),
  date: z.coerce.date(),
  category: z.nativeEnum(TransactionCategory),
  currentAccountId: z.string().optional(),
  bankAccountId: z.string().optional(),
  costCenterId: z.string().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  description: z.string().min(1, 'Açıklama girilmelidir'),
  reference: z.string().optional(),
  notes: z.string().optional(),
  invoiceId: z.string().optional(),
  userId: z.string().min(1),
});

export const BankAccountSchema = z.object({
  code: z.string().min(1, 'Hesap kodu girilmelidir'),
  name: z.string().min(1, 'Hesap adı girilmelidir'),
  bankName: z.string().min(1, 'Banka adı girilmelidir'),
  branchName: z.string().optional(),
  branchCode: z.string().optional(),
  accountNumber: z.string().min(1, 'Hesap numarası girilmelidir'),
  iban: z.string().optional(),
  swift: z.string().optional(),
  accountType: z.nativeEnum(BankAccountType),
  currency: z.string().default('TRY'),
  currentBalance: z.number().default(0),
});

export const BankTransferSchema = z.object({
  fromAccountId: z.string().min(1, 'Kaynak hesap seçilmelidir'),
  toAccountId: z.string().min(1, 'Hedef hesap seçilmelidir'),
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  transferDate: z.coerce.date(),
  description: z.string().min(1, 'Açıklama girilmelidir'),
  reference: z.string().optional(),
  userId: z.string().min(1),
}).refine((data) => data.fromAccountId !== data.toAccountId, {
  message: 'Kaynak ve hedef hesap aynı olamaz',
  path: ['toAccountId'],
});

export const InvoiceItemSchema = z.object({
  description: z.string().min(1, 'Açıklama girilmelidir'),
  quantity: z.number().positive('Miktar pozitif olmalıdır'),
  unit: z.string().min(1, 'Birim girilmelidir'),
  unitPrice: z.number().positive('Birim fiyat pozitif olmalıdır'),
  vatRate: z.number().min(0).max(1).default(0.20),
});

export const InvoiceSchema = z.object({
  type: z.nativeEnum(InvoiceType),
  invoiceNumber: z.string().min(1, 'Fatura numarası girilmelidir'),
  invoiceDate: z.coerce.date(),
  dueDate: z.coerce.date().optional(),
  currentAccountId: z.string().min(1, 'Cari hesap seçilmelidir'),
  vatRate: z.number().min(0).max(1).default(0.20),
  discountAmount: z.number().min(0).default(0),
  currency: z.string().default('TRY'),
  description: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(InvoiceItemSchema).min(1, 'En az bir kalem girilmelidir'),
  userId: z.string().min(1),
});

export const TaxPaymentSchema = z.object({
  taxType: z.nativeEnum(TaxType),
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Geçerli dönem formatı: YYYY-MM'),
  year: z.number().int().min(2000).max(2100),
  month: z.number().int().min(1).max(12),
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  paymentDate: z.coerce.date(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  bankAccountId: z.string().optional(),
  reference: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
  userId: z.string().min(1),
});

export const ExpenseCategorySchema = z.object({
  code: z.string().min(1, 'Kategori kodu girilmelidir'),
  name: z.string().min(1, 'Kategori adı girilmelidir'),
  parentId: z.string().optional(),
  hasBudget: z.boolean().default(false),
});

export const CostCenterSchema = z.object({
  code: z.string().min(1, 'Masraf merkezi kodu girilmelidir'),
  name: z.string().min(1, 'Masraf merkezi adı girilmelidir'),
  parentId: z.string().optional(),
  managerId: z.string().optional(),
});

export const BudgetSchema = z.object({
  code: z.string().min(1, 'Bütçe kodu girilmelidir'),
  name: z.string().min(1, 'Bütçe adı girilmelidir'),
  periodType: z.nativeEnum(PeriodType),
  year: z.number().int().min(2000).max(2100),
  month: z.number().int().min(1).max(12).optional(),
  quarter: z.number().int().min(1).max(4).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  categoryId: z.string().optional(),
  costCenterId: z.string().optional(),
  plannedAmount: z.number().positive('Planlanan tutar pozitif olmalıdır'),
  warningThreshold: z.number().min(0).max(1).default(0.80),
  criticalThreshold: z.number().min(0).max(1).default(1.00),
  userId: z.string().min(1),
}).refine((data) => data.endDate > data.startDate, {
  message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır',
  path: ['endDate'],
});

export const CheckSchema = z.object({
  type: z.nativeEnum(CheckType),
  serialNumber: z.string().min(1, 'Seri numarası girilmelidir'),
  checkNumber: z.string().min(1, 'Çek numarası girilmelidir'),
  bankName: z.string().min(1, 'Banka adı girilmelidir'),
  branchName: z.string().optional(),
  accountNumber: z.string().optional(),
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  currency: z.string().default('TRY'),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  currentAccountId: z.string().min(1, 'Cari hesap seçilmelidir'),
  description: z.string().optional(),
  notes: z.string().optional(),
  userId: z.string().min(1),
});

export const PromissoryNoteSchema = z.object({
  type: z.nativeEnum(NoteType),
  serialNumber: z.string().min(1, 'Seri numarası girilmelidir'),
  noteNumber: z.string().min(1, 'Senet numarası girilmelidir'),
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  currency: z.string().default('TRY'),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  drawerName: z.string().min(1, 'Keşideci adı girilmelidir'),
  payeeName: z.string().min(1, 'Lehtar adı girilmelidir'),
  currentAccountId: z.string().min(1, 'Cari hesap seçilmelidir'),
  description: z.string().optional(),
  notes: z.string().optional(),
  userId: z.string().min(1),
});

export const CreditCardSchema = z.object({
  code: z.string().min(1, 'Kart kodu girilmelidir'),
  name: z.string().min(1, 'Kart adı girilmelidir'),
  bankName: z.string().min(1, 'Banka adı girilmelidir'),
  cardNumber: z.string().min(4, 'Son 4 hane girilmelidir').max(4),
  cardType: z.nativeEnum(CreditCardType),
  creditLimit: z.number().positive('Kredi limiti pozitif olmalıdır'),
  statementDay: z.number().int().min(1).max(31),
  paymentDay: z.number().int().min(1).max(31),
});

export const PaymentPlanSchema = z.object({
  totalAmount: z.number().positive('Toplam tutar pozitif olmalıdır'),
  installmentCount: z.number().int().min(2, 'En az 2 taksit olmalıdır'),
  currentAccountId: z.string().min(1, 'Cari hesap seçilmelidir'),
  description: z.string().min(1, 'Açıklama girilmelidir'),
  startDate: z.coerce.date(),
  installmentFrequency: z.enum(['MONTHLY', 'WEEKLY', 'CUSTOM']),
  customDates: z.array(z.coerce.date()).optional(),
  userId: z.string().min(1),
}).refine((data) => {
  if (data.installmentFrequency === 'CUSTOM') {
    return data.customDates && data.customDates.length === data.installmentCount;
  }
  return true;
}, {
  message: 'Özel tarihler taksit sayısı kadar olmalıdır',
  path: ['customDates'],
});

export const ReminderSchema = z.object({
  transactionId: z.string().optional(),
  invoiceId: z.string().optional(),
  checkId: z.string().optional(),
  noteId: z.string().optional(),
  reminderType: z.nativeEnum(ReminderType),
  dueDate: z.coerce.date(),
  amount: z.number().positive('Tutar pozitif olmalıdır'),
  description: z.string().min(1, 'Açıklama girilmelidir'),
  priority: z.nativeEnum(ReminderPriority).default(ReminderPriority.NORMAL),
  notes: z.string().optional(),
}).refine((data) => {
  const hasReference = !!(data.transactionId || data.invoiceId || data.checkId || data.noteId);
  return hasReference;
}, {
  message: 'En az bir referans (işlem, fatura, çek veya senet) seçilmelidir',
  path: ['transactionId'],
});

// ===================================================================
// FILTER & QUERY TYPES
// ===================================================================

export interface TransactionFilters {
  type?: TransactionType;
  category?: TransactionCategory;
  status?: PaymentStatus;
  currentAccountId?: string;
  bankAccountId?: string;
  costCenterId?: string;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface InvoiceFilters {
  type?: InvoiceType;
  status?: InvoiceStatus;
  currentAccountId?: string;
  startDate?: Date;
  endDate?: Date;
  overdue?: boolean;
  search?: string;
}

export interface BankAccountFilters {
  accountType?: BankAccountType;
  currency?: string;
  isActive?: boolean;
  search?: string;
}

export interface CheckFilters {
  type?: CheckType;
  status?: CheckStatus;
  currentAccountId?: string;
  startDate?: Date;
  endDate?: Date;
  overdue?: boolean;
  search?: string;
}

export interface BudgetFilters {
  periodType?: PeriodType;
  year?: number;
  status?: BudgetStatus;
  categoryId?: string;
  costCenterId?: string;
  overUtilized?: boolean;
}

export interface ReminderFilters {
  type?: ReminderType;
  status?: ReminderStatus;
  priority?: ReminderPriority;
  startDate?: Date;
  endDate?: Date;
  overdue?: boolean;
}

// ===================================================================
// PAGINATION & SORTING
// ===================================================================

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface SortParams {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===================================================================
// REPORT TYPES
// ===================================================================

export interface IncomeStatement {
  period: {
    startDate: Date;
    endDate: Date;
  };
  income: {
    total: number;
    byCategory: ExpenseByCategory[];
  };
  expenses: {
    total: number;
    byCategory: ExpenseByCategory[];
  };
  netProfit: number;
  profitMargin: number;
}

export interface CashFlowStatement {
  period: {
    startDate: Date;
    endDate: Date;
  };
  openingBalance: number;
  closingBalance: number;
  operatingActivities: {
    inflows: number;
    outflows: number;
    net: number;
  };
  investingActivities: {
    inflows: number;
    outflows: number;
    net: number;
  };
  financingActivities: {
    inflows: number;
    outflows: number;
    net: number;
  };
  netCashFlow: number;
  dailyData: CashFlowData[];
}

export interface BalanceSheet {
  date: Date;
  assets: {
    current: {
      cash: number;
      bankAccounts: number;
      receivables: number;
      total: number;
    };
    total: number;
  };
  liabilities: {
    current: {
      payables: number;
      taxes: number;
      total: number;
    };
    total: number;
  };
  equity: {
    capital: number;
    retainedEarnings: number;
    currentProfit: number;
    total: number;
  };
}

export interface ExpenseAnalysis {
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalExpense: number;
  byCategory: ExpenseByCategory[];
  byCostCenter: {
    costCenterId: string;
    costCenterName: string;
    amount: number;
    percentage: number;
  }[];
  topExpenses: {
    description: string;
    amount: number;
    date: Date;
    category: string;
  }[];
  trend: {
    date: string;
    amount: number;
  }[];
}

export interface AgingReport {
  asOfDate: Date;
  type: 'RECEIVABLE' | 'PAYABLE';
  accounts: AccountAgingData[];
  summary: {
    current: number;
    days30: number;
    days60: number;
    days90: number;
    over90: number;
    total: number;
  };
}

export interface CostCenterReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  costCenterId: string;
  costCenterName: string;
  budget?: number;
  actual: number;
  variance?: number;
  utilizationRate?: number;
  transactions: Transaction[];
  byCategory: ExpenseByCategory[];
}

export interface BudgetReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  budgets: {
    budgetId: string;
    budgetName: string;
    category?: string;
    costCenter?: string;
    planned: number;
    actual: number;
    remaining: number;
    utilizationRate: number;
    status: 'ON_TRACK' | 'WARNING' | 'CRITICAL' | 'EXCEEDED';
  }[];
  summary: {
    totalPlanned: number;
    totalActual: number;
    totalRemaining: number;
    averageUtilization: number;
  };
}

export interface VATReport {
  period: string;
  year: number;
  month: number;
  payableVAT: {
    total: number;
    transactions: Transaction[];
  };
  deductibleVAT: {
    total: number;
    transactions: Transaction[];
  };
  netVAT: number;
  status: 'PAYABLE' | 'REFUNDABLE';
}

export interface TaxSummary {
  period: {
    startDate: Date;
    endDate: Date;
  };
  byType: {
    taxType: TaxType;
    calculated: number;
    paid: number;
    remaining: number;
  }[];
  totalCalculated: number;
  totalPaid: number;
  totalRemaining: number;
}

// ===================================================================
// API RESPONSE TYPES
// ===================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    timestamp: Date;
    requestId: string;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  statusCode: number;
}

// ===================================================================
// UTILITY TYPES
// ===================================================================

export type CreateInput<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateInput<T> = Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>>;

// ===================================================================
// CONSTANTS
// ===================================================================

export const DEFAULT_CURRENCY = 'TRY';
export const DEFAULT_VAT_RATE = 0.20;
export const DEFAULT_PAGE_SIZE = 20;
export const DEFAULT_REMINDER_DAYS = 7;
export const DEFAULT_WARNING_THRESHOLD = 0.80;
export const DEFAULT_CRITICAL_THRESHOLD = 1.00;
