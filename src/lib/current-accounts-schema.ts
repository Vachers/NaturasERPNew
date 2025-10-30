/**
 * Current Accounts Database Schema Design
 * Enhanced schema structure for comprehensive current accounts module
 */

/**
 * ENHANCED PRISMA SCHEMA FOR CURRENT ACCOUNTS
 * 
 * This file provides the enhanced Prisma schema design that should be integrated 
 * into the main prisma/schema.prisma file to support the comprehensive 
 * Current Accounts module functionality.
 */

export const enhancedCurrentAccountsSchema = `
// =====================================================
// ENHANCED CURRENT ACCOUNTS SCHEMA
// =====================================================

// Enhanced Cari (Current Account) model
model Cari {
  id                    String                 @id @default(cuid())
  code                  String                 @unique
  name                  String
  type                  CariType
  category              CariCategory           @default(REGULAR)
  status                CariStatus             @default(ACTIVE)
  
  // Contact Information
  phone                 String?
  mobile                String?
  fax                   String?
  email                 String?
  website               String?
  contactPerson         String?
  contactTitle          String?
  contactPhone          String?
  contactEmail          String?
  
  // Address Information (JSON fields for flexibility)
  billingAddress        Json?                  // AddressInfo type
  shippingAddress       Json?                  // AddressInfo type
  
  // Tax Information
  taxNumber             String?
  taxOffice             String?
  identityNumber        String?
  mersisNumber          String?
  tradeRegisterNumber   String?
  isVatExempt           Boolean                @default(false)
  vatRate               Float?
  
  // Financial Information
  creditLimit           Float?
  riskLimit             Float?
  paymentTermDays       Int?
  discountRate          Float?
  earlyPaymentDiscount  Float?
  latePaymentInterest   Float?
  currentBalance        Float                  @default(0)
  riskLevel             RiskLevel              @default(LOW)
  riskScore             Float?
  
  // Relationship Information
  parentAccountId       String?
  parentAccount         Cari?                  @relation("ParentChild", fields: [parentAccountId], references: [id])
  childAccounts         Cari[]                 @relation("ParentChild")
  groupCode             String?
  salesRepresentativeId String?
  
  // Additional Information
  notes                 String?
  tags                  String[]               @default([])
  
  // System Information
  isActive              Boolean                @default(true)
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt
  createdBy             String
  updatedBy             String
  
  // Relations
  movements             CariHareket[]
  shipments             Shipment[]
  documents             Document[]
  attachments           CariAttachment[]
  riskAnalysis          RiskAnalysis[]
  auditLogs             AuditLog[]
  externalIntegrations  ExternalIntegration[]
  
  // Indexes
  @@index([type])
  @@index([category])
  @@index([status])
  @@index([riskLevel])
  @@index([createdAt])
  @@index([currentBalance])
  @@map("cariler")
}

// Enhanced CariHareket (Current Account Movement) model  
model CariHareket {
  id                    String                 @id @default(cuid())
  cariId                String
  
  // Movement Information
  type                  MovementType
  amount                Float
  date                  DateTime               @default(now())
  dueDate               DateTime?
  description           String
  
  // Document Information
  documentType          DocumentType?
  documentNumber        String?
  documentDate          DateTime?
  reference             String?
  
  // Payment Information
  paymentMethod         PaymentMethod?
  isPaid                Boolean                @default(false)
  paidDate              DateTime?
  paidAmount            Float?
  remainingAmount       Float?
  
  // Categorization
  category              String?
  subCategory           String?
  costCenter            String?
  project               String?
  
  // Relationships
  originalMovementId    String?
  originalMovement      CariHareket?           @relation("OriginalCorrection", fields: [originalMovementId], references: [id])
  corrections           CariHareket[]          @relation("OriginalCorrection")
  relatedInvoiceId      String?
  relatedOrderId        String?
  
  // Additional Information
  notes                 String?
  tags                  String[]               @default([])
  
  // System Information
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt
  createdBy             String
  updatedBy             String
  
  // Relations
  cari                  Cari                   @relation(fields: [cariId], references: [id], onDelete: Cascade)
  attachments           MovementAttachment[]
  auditLogs             AuditLog[]
  
  // Indexes
  @@index([cariId])
  @@index([type])
  @@index([date])
  @@index([dueDate])
  @@index([isPaid])
  @@index([documentType])
  @@index([paymentMethod])
  @@index([createdAt])
  @@map("cari_hareketler")
}

// Current Account Categories
model CariCategory {
  id          String   @id @default(cuid())
  name        String   @unique
  code        String   @unique  
  description String?
  color       String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@map("cari_categories")
}

// Attachment models
model CariAttachment {
  id          String   @id @default(cuid())
  cariId      String
  fileName    String
  fileSize    Int
  fileType    String
  filePath    String
  description String?
  uploadedBy  String
  uploadedAt  DateTime @default(now())
  
  cari        Cari     @relation(fields: [cariId], references: [id], onDelete: Cascade)
  
  @@map("cari_attachments")
}

model MovementAttachment {
  id          String      @id @default(cuid())
  movementId  String
  fileName    String
  fileSize    Int
  fileType    String
  filePath    String
  description String?
  uploadedBy  String
  uploadedAt  DateTime    @default(now())
  
  movement    CariHareket @relation(fields: [movementId], references: [id], onDelete: Cascade)
  
  @@map("movement_attachments")
}

// Risk Analysis model
model RiskAnalysis {
  id              String       @id @default(cuid())
  cariId          String
  riskScore       Float
  riskLevel       RiskLevel
  riskFactors     Json         // Array of RiskFactor
  recommendations String[]     @default([])
  calculatedAt    DateTime     @default(now())
  validUntil      DateTime?
  calculatedBy    String
  
  cari            Cari         @relation(fields: [cariId], references: [id], onDelete: Cascade)
  
  @@index([cariId])
  @@index([calculatedAt])
  @@map("risk_analysis")
}

// Audit Log model
model AuditLog {
  id          String      @id @default(cuid())
  entityType  EntityType
  entityId    String
  action      AuditAction
  oldValues   Json?
  newValues   Json?
  changes     Json        // Array of FieldChange
  userId      String
  userEmail   String
  timestamp   DateTime    @default(now())
  ipAddress   String?
  userAgent   String?
  reason      String?
  
  // Relations
  cari        Cari?       @relation(fields: [entityId], references: [id]) 
  movement    CariHareket? @relation(fields: [entityId], references: [id])
  
  @@index([entityType, entityId])
  @@index([action])
  @@index([timestamp])
  @@index([userId])
  @@map("audit_logs")
}

// External Integration model
model ExternalIntegration {
  id           String            @id @default(cuid())
  systemName   String
  cariId       String
  externalId   String
  lastSyncDate DateTime?
  syncStatus   SyncStatus        @default(PENDING)
  errorMessage String?
  mapping      Json              // Record<string, string>
  createdAt    DateTime          @default(now())
  updatedAt    DateTime          @updatedAt
  
  cari         Cari              @relation(fields: [cariId], references: [id], onDelete: Cascade)
  
  @@unique([systemName, externalId])
  @@index([cariId])
  @@index([syncStatus])
  @@map("external_integrations")
}

// Webhook Configuration model
model WebhookConfig {
  id          String         @id @default(cuid())
  name        String
  url         String
  events      WebhookEvent[] @default([])
  isActive    Boolean        @default(true)
  headers     Json?          // Record<string, string>
  retryCount  Int            @default(3)
  timeout     Int            @default(30000)
  secret      String?
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
  
  @@map("webhook_configs")
}

// Bulk Operation Log model
model BulkOperationLog {
  id           String            @id @default(cuid())
  type         BulkOperationType
  affectedIds  String[]          @default([])
  data         Json?
  reason       String?
  performedBy  String
  performedAt  DateTime          @default(now())
  success      Boolean           @default(false)
  errorMessage String?
  
  @@index([type])
  @@index([performedAt])
  @@map("bulk_operation_logs")
}

// =====================================================
// ENHANCED ENUMS
// =====================================================

enum CariType {
  MUSTERI              // Customer
  TEDARIKCI           // Supplier  
  MUSTERI_TEDARIKCI   // Both
  PERSONEL            // Employee
  BANKA               // Bank
  DIGER               // Other
}

enum CariCategory {
  A_SINIF
  B_SINIF
  C_SINIF
  VIP
  REGULAR
  RISKY
  BLACKLIST
}

enum CariStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  CLOSED
}

enum MovementType {
  BORC    // Debit
  ALACAK  // Credit
}

enum DocumentType {
  FATURA           // Invoice
  MAKBUZ          // Receipt
  ODEME_EMRI      // Payment Order
  TAHSILAT        // Collection
  CEK             // Check
  SENET           // Promissory Note
  HAVALE          // Bank Transfer
  GIDER           // Expense
  GELIR           // Income
  AVANS           // Advance
  DIGER           // Other
}

enum PaymentMethod {
  NAKIT
  BANKA_HAVALESI
  KREDI_KARTI
  CEK
  SENET
  DIGER
}

enum RiskLevel {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum EntityType {
  CURRENT_ACCOUNT
  MOVEMENT
}

enum AuditAction {
  CREATE
  UPDATE
  DELETE
  ACTIVATE
  DEACTIVATE
  RESTORE
}

enum SyncStatus {
  SUCCESS
  FAILED
  PENDING
}

enum WebhookEvent {
  ACCOUNT_CREATED
  ACCOUNT_UPDATED
  ACCOUNT_DELETED
  MOVEMENT_CREATED
  MOVEMENT_UPDATED
  MOVEMENT_DELETED
  PAYMENT_RECEIVED
  INVOICE_OVERDUE
}

enum BulkOperationType {
  ACTIVATE
  DEACTIVATE
  UPDATE_CATEGORY
  UPDATE_CREDIT_LIMIT
  ADD_TAG
  REMOVE_TAG
  DELETE
}
`;

/**
 * DATABASE INDEXES AND CONSTRAINTS RECOMMENDATIONS
 */
export const databaseOptimizations = {
  indexes: [
    // Performance critical indexes
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cari_balance ON cariler (currentBalance)',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cari_risk_level ON cariler (riskLevel)',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cari_type_status ON cariler (type, status)',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cari_created_at ON cariler (createdAt)',
    
    // Movement indexes
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movement_cari_date ON cari_hareketler (cariId, date DESC)',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movement_due_date ON cari_hareketler (dueDate) WHERE dueDate IS NOT NULL',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movement_unpaid ON cari_hareketler (cariId, isPaid, dueDate)',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movement_type_date ON cari_hareketler (type, date DESC)',
    
    // Full text search indexes
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cari_search ON cariler USING gin(to_tsvector(\'turkish\', name || \' \' || COALESCE(code, \'\')))',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movement_search ON cari_hareketler USING gin(to_tsvector(\'turkish\', description))',
    
    // Composite indexes for common queries
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cari_type_active ON cariler (type, isActive)',
    'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movement_paid_type ON cari_hareketler (isPaid, type, amount)',
  ],
  
  constraints: [
    // Business logic constraints
    'ALTER TABLE cariler ADD CONSTRAINT chk_credit_limit_positive CHECK (creditLimit IS NULL OR creditLimit >= 0)',
    'ALTER TABLE cariler ADD CONSTRAINT chk_risk_score_range CHECK (riskScore IS NULL OR (riskScore >= 0 AND riskScore <= 100))',
    'ALTER TABLE cari_hareketler ADD CONSTRAINT chk_amount_positive CHECK (amount > 0)',
    'ALTER TABLE cari_hareketler ADD CONSTRAINT chk_paid_amount_valid CHECK (paidAmount IS NULL OR (paidAmount >= 0 AND paidAmount <= amount))',
    'ALTER TABLE cari_hareketler ADD CONSTRAINT chk_due_date_after_date CHECK (dueDate IS NULL OR dueDate >= date)',
    
    // Data integrity constraints  
    'ALTER TABLE cariler ADD CONSTRAINT chk_vat_rate_valid CHECK (vatRate IS NULL OR (vatRate >= 0 AND vatRate <= 1))',
    'ALTER TABLE cariler ADD CONSTRAINT chk_payment_term_positive CHECK (paymentTermDays IS NULL OR paymentTermDays >= 0)',
  ]
};

/**
 * MIGRATION STRATEGIES
 */
export const migrationStrategies = {
  // Strategy for migrating existing data to enhanced schema
  dataMigration: {
    step1: 'Backup existing cari and cari_movements data',
    step2: 'Create new enhanced tables with temporary names',
    step3: 'Migrate data with default values for new fields',
    step4: 'Validate data integrity',
    step5: 'Rename tables to final names',
    step6: 'Create indexes and constraints',
    step7: 'Update application code to use new schema'
  },
  
  // Rollback strategy
  rollbackPlan: {
    step1: 'Disable new features in application',
    step2: 'Export enhanced data to backup',
    step3: 'Restore original schema',
    step4: 'Import compatible data back',
    step5: 'Verify system functionality'
  }
};

/**
 * PERFORMANCE CONSIDERATIONS
 */
export const performanceGuidelines = {
  queryOptimization: [
    'Use pagination for large datasets',
    'Implement proper filtering on indexed columns',
    'Use materialized views for complex reports',
    'Cache frequently accessed calculations',
    'Implement database connection pooling'
  ],
  
  dataArchiving: [
    'Archive old movements to separate tables',
    'Implement data retention policies',
    'Use partitioning for large movement tables',
    'Regular cleanup of audit logs'
  ],
  
  monitoring: [
    'Monitor query execution times',
    'Track index usage statistics',
    'Set up alerts for slow queries',
    'Regular database maintenance'
  ]
};

/**
 * SECURITY CONSIDERATIONS
 */
export const securityGuidelines = {
  dataProtection: [
    'Encrypt sensitive fields (tax numbers, contact info)',
    'Implement field-level access control',
    'Use row-level security for multi-tenant scenarios',
    'Regular security audits'
  ],
  
  auditRequirements: [
    'Log all data modifications',
    'Track user access patterns',
    'Maintain data lineage',
    'Implement change approval workflows'
  ]
};

/**
 * INTEGRATION POINTS
 */
export const integrationPoints = {
  existingModules: [
    'User management (createdBy, updatedBy fields)',
    'Document management (related documents)',
    'Shipment tracking (cari relations)',
    'Employee management (sales representatives)'
  ],
  
  externalSystems: [
    'Accounting software integration',
    'CRM system synchronization',
    'Bank API connections',
    'Tax authority reporting'
  ]
};

const currentAccountsConfig = {
  schema: enhancedCurrentAccountsSchema,
  optimizations: databaseOptimizations,
  migration: migrationStrategies,
  performance: performanceGuidelines,
  security: securityGuidelines,
  integration: integrationPoints
};

export default currentAccountsConfig;