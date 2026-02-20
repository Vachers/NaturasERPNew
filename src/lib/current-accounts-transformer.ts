import { 
  cariler, 
  cari_movements, 
  CariType, 
  MovementType 
} from "@prisma/client"
import { 
  CurrentAccount, 
  CurrentAccountMovement, 
  CurrentAccountType,
  CurrentAccountCategory,
  AccountStatus,
  RiskLevel,
  DocumentType,
  PaymentMethod,
  MovementType as MovementTypeEnum
} from "@/types/current-accounts"

// =====================================================
// ENUM MAPPING FUNCTIONS
// =====================================================

/** Map database CariType to frontend CurrentAccountType */
export function mapCariTypeToFrontend(dbType: CariType | string): CurrentAccountType {
  const mapping: Record<string, CurrentAccountType> = {
    'MUSTERI': CurrentAccountType.CUSTOMER,
    'TEDARIKCI': CurrentAccountType.SUPPLIER,
    'PERSONEL': CurrentAccountType.EMPLOYEE,
    'DIGER': CurrentAccountType.OTHER,
    'MUSTERI_TEDARIKCI': CurrentAccountType.BOTH,
    'BANKA': CurrentAccountType.BANK,
  }
  return mapping[dbType as string] || CurrentAccountType.OTHER
}

/** Map database MovementType to frontend MovementTypeEnum */
export function mapMovementTypeToFrontend(dbType: MovementType): MovementTypeEnum {
  const mapping: Record<MovementType, MovementTypeEnum> = {
    'BORC': MovementTypeEnum.DEBIT,
    'ALACAK': MovementTypeEnum.CREDIT
  }
  return mapping[dbType] || MovementTypeEnum.DEBIT
}

/** Map database AccountCategory to frontend CurrentAccountCategory */
export function mapAccountCategoryToFrontend(dbCategory: any): CurrentAccountCategory {
  const mapping: Record<string, CurrentAccountCategory> = {
    'A_CLASS': CurrentAccountCategory.A_CLASS,
    'B_CLASS': CurrentAccountCategory.B_CLASS,
    'C_CLASS': CurrentAccountCategory.C_CLASS,
    'VIP': CurrentAccountCategory.VIP,
    'REGULAR': CurrentAccountCategory.REGULAR,
    'RISKY': CurrentAccountCategory.RISKY,
    'BLACKLIST': CurrentAccountCategory.BLACKLIST
  }
  return mapping[dbCategory] || CurrentAccountCategory.REGULAR
}

/** Map database AccountStatus to frontend AccountStatus */
export function mapAccountStatusToFrontend(dbStatus: any, isActive: boolean): AccountStatus {
  if (dbStatus) {
    const mapping: Record<string, AccountStatus> = {
      'ACTIVE': AccountStatus.ACTIVE,
      'INACTIVE': AccountStatus.INACTIVE,
      'SUSPENDED': AccountStatus.SUSPENDED,
      'CLOSED': AccountStatus.CLOSED,
      'AKTIF': AccountStatus.ACTIVE,
      'PASIF': AccountStatus.INACTIVE,
      'ASKIDA': AccountStatus.SUSPENDED,
      'KAPALI': AccountStatus.CLOSED
    }
    return mapping[dbStatus] || AccountStatus.ACTIVE
  }
  return isActive ? AccountStatus.ACTIVE : AccountStatus.INACTIVE
}

// =====================================================
// DATA TRANSFORMATION FUNCTIONS
// =====================================================

/** Transform database cariler record to frontend CurrentAccount */
export function transformDbAccountToFrontend(dbAccount: any): CurrentAccount {
  // Calculate dynamic risk level based on balance and credit limit
  const balance = dbAccount.currentBalance || 0
  const creditLimit = dbAccount.creditLimit || 0
  const riskLevel = calculateRiskLevel(balance, creditLimit)
  
  return {
    // Basic Information
    id: dbAccount.id,
    code: dbAccount.code,
    name: dbAccount.name,
    type: mapCariTypeToFrontend(dbAccount.type),
    category: mapAccountCategoryToFrontend(dbAccount.category),
    status: mapAccountStatusToFrontend(dbAccount.status, dbAccount.isActive),
    
    // Contact Information
    phone: dbAccount.phone || undefined,
    mobile: dbAccount.mobile || undefined,
    fax: dbAccount.fax || undefined,
    email: dbAccount.email || undefined,
    website: dbAccount.website || undefined,
    contactPerson: dbAccount.contactPerson || undefined,
    contactTitle: dbAccount.contactTitle || undefined,
    contactPhone: dbAccount.contactPhone || undefined,
    contactEmail: dbAccount.contactEmail || undefined,
    
    // Billing Address Information
    billingStreet: dbAccount.billingStreet || undefined,
    billingDistrict: dbAccount.billingDistrict || undefined,
    billingCity: dbAccount.billingCity || undefined,
    billingPostalCode: dbAccount.billingPostalCode || undefined,
    billingCountry: dbAccount.billingCountry || 'Türkiye',
    billingFullAddress: dbAccount.billingFullAddress || undefined,
    
    // Shipping Address Information
    shippingStreet: dbAccount.shippingStreet || undefined,
    shippingDistrict: dbAccount.shippingDistrict || undefined,
    shippingCity: dbAccount.shippingCity || undefined,
    shippingPostalCode: dbAccount.shippingPostalCode || undefined,
    shippingCountry: dbAccount.shippingCountry || 'Türkiye',
    shippingFullAddress: dbAccount.shippingFullAddress || undefined,
    
    // Tax Information
    taxNumber: dbAccount.taxNumber || undefined,
    taxOffice: dbAccount.taxOffice || undefined,
    identityNumber: dbAccount.identityNumber || undefined,
    mersisNumber: dbAccount.mersisNumber || undefined,
    tradeRegisterNumber: dbAccount.tradeRegisterNumber || undefined,
    isVatExempt: dbAccount.isVatExempt || false,
    vatRate: dbAccount.vatRate || 0.20,
    
    // Financial Information
    creditLimit: dbAccount.creditLimit || 0,
    riskLimit: dbAccount.riskLimit || 0,
    paymentTermDays: dbAccount.paymentTermDays || 30,
    discountRate: dbAccount.discountRate || 0,
    earlyPaymentDiscount: dbAccount.earlyPaymentDiscount || 0,
    latePaymentInterest: dbAccount.latePaymentInterest || 0,
    currentBalance: balance,
    riskLevel,
    riskScore: dbAccount.riskScore || 0,
    
    // Relationship Information
    parentAccountId: dbAccount.parentAccountId || undefined,
    groupCode: dbAccount.groupCode || undefined,
    salesRepresentativeId: dbAccount.salesRepresentativeId || undefined,
    
    // Additional Information
    notes: dbAccount.notes || undefined,
    tags: dbAccount.tags ? parseTagsString(String(dbAccount.tags)) : [],
    
    // System Information
    isActive: dbAccount.isActive,
    createdAt: dbAccount.createdAt,
    updatedAt: dbAccount.updatedAt,
    createdBy: dbAccount.createdBy || 'system',
    updatedBy: dbAccount.updatedBy || 'system',
    
    // Computed Properties
    totalDebitAmount: dbAccount.totalDebitAmount || 0,
    totalCreditAmount: dbAccount.totalCreditAmount || 0,
    movementCount: dbAccount._count?.cari_movements || 0,
    lastMovementDate: dbAccount.lastMovementDate || undefined,
    overdueAmount: dbAccount.overdueAmount || 0
  }
}

/** Calculate risk level based on balance and credit limit */
function calculateRiskLevel(balance: number, creditLimit: number): RiskLevel {
  if (creditLimit <= 0) return RiskLevel.LOW
  
  const utilizationRatio = Math.abs(balance) / creditLimit
  
  if (utilizationRatio > 1.2) return RiskLevel.CRITICAL
  if (utilizationRatio > 0.8) return RiskLevel.HIGH
  if (utilizationRatio > 0.5) return RiskLevel.MEDIUM
  return RiskLevel.LOW
}

/** Parse tags string to array */
function parseTagsString(tagsString: string): string[] {
  try {
    return JSON.parse(tagsString) || []
  } catch {
    return tagsString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
  }
}

/** Transform database cari_movements record to frontend CurrentAccountMovement */
export function transformDbMovementToFrontend(
  dbMovement: cari_movements & { cariler?: cariler }
): CurrentAccountMovement {
  return {
    id: dbMovement.id,
    currentAccountId: dbMovement.cariId,
    
    // Movement Information
    type: mapMovementTypeToFrontend(dbMovement.type),
    amount: dbMovement.amount,
    date: dbMovement.date,
    dueDate: undefined, // Not in current schema
    description: dbMovement.description,
    
    // Document Information
    documentType: DocumentType.OTHER, // Default
    documentNumber: undefined, // Not in current schema
    documentDate: undefined, // Not in current schema
    reference: dbMovement.reference || undefined,
    
    // Payment Information
    paymentMethod: PaymentMethod.OTHER, // Default
    isPaid: false, // Default
    paidDate: undefined, // Not in current schema
    paidAmount: undefined, // Not in current schema
    remainingAmount: dbMovement.amount, // Default to full amount
    
    // Categorization
    category: undefined, // Not in current schema
    subCategory: undefined, // Not in current schema
    costCenter: undefined, // Not in current schema
    project: undefined, // Not in current schema
    
    // Relations
    originalMovementId: undefined, // Not in current schema
    relatedInvoiceId: undefined, // Not in current schema
    relatedOrderId: undefined, // Not in current schema
    
    // Additional Information
    notes: undefined, // Not in current schema
    tags: [], // Default empty array
    
    // System Information
    createdAt: dbMovement.createdAt,
    updatedAt: dbMovement.createdAt, // Use createdAt as fallback
    createdBy: 'system', // Default
    updatedBy: 'system', // Default
    
    // Computed Properties
    runningBalance: undefined, // Will be calculated
    agingDays: 0, // Will be calculated
    isOverdue: false, // Will be calculated
    
    // Account Information is handled by the currentAccountId field above
  }
}

/** Transform array of database accounts to frontend format */
export function transformDbAccountsToFrontend(dbAccounts: any[]): CurrentAccount[] {
  return dbAccounts.map(transformDbAccountToFrontend)
}

/** Transform array of database movements to frontend format */
export function transformDbMovementsToFrontend(
  dbMovements: (cari_movements & { cariler?: cariler })[]
): CurrentAccountMovement[] {
  return dbMovements.map(transformDbMovementToFrontend)
}