/**
 * Current Accounts (Cari İşlemler) Module - TypeScript Interfaces
 * Comprehensive type definitions for Turkish ERP system
 */

// =====================================================
// ENUMS & CONSTANTS
// =====================================================

/** Current Account Types - Cari Türleri */
export enum CurrentAccountType {
  CUSTOMER = 'MUSTERI',           // Müşteri
  SUPPLIER = 'TEDARIKCI',        // Tedarikçi  
  BOTH = 'MUSTERI_TEDARIKCI',    // Müşteri/Tedarikçi
  EMPLOYEE = 'PERSONEL',         // Personel
  BANK = 'BANKA',               // Banka
  OTHER = 'DIGER'               // Diğer
}

/** Movement Types - Hareket Türleri */
export enum MovementType {
  DEBIT = 'BORC',     // Borç
  CREDIT = 'ALACAK'   // Alacak
}

/** Document Types - Belge Türleri */
export enum DocumentType {
  INVOICE = 'FATURA',           // Fatura
  RECEIPT = 'MAKBUZ',           // Makbuz
  PAYMENT_ORDER = 'ODEME_EMRI', // Ödeme Emri
  COLLECTION = 'TAHSILAT',      // Tahsilat
  CHECK = 'CEK',               // Çek
  PROMISSORY_NOTE = 'SENET',   // Senet
  BANK_TRANSFER = 'HAVALE',    // Havale
  EXPENSE = 'GIDER',           // Gider
  INCOME = 'GELIR',            // Gelir
  ADVANCE = 'AVANS',           // Avans
  OTHER = 'DIGER'              // Diğer
}

/** Payment Methods - Ödeme Yöntemleri */
export enum PaymentMethod {
  CASH = 'NAKIT',
  BANK_TRANSFER = 'BANKA_HAVALESI',
  CREDIT_CARD = 'KREDI_KARTI',
  CHECK = 'CEK',
  PROMISSORY_NOTE = 'SENET',
  OTHER = 'DIGER'
}

/** Current Account Categories - Cari Kategorileri */
export enum CurrentAccountCategory {
  CUSTOMER = 'MUSTERI',        // Müşteri
  SUPPLIER = 'TEDARIKCI',      // Tedarikçi
  BOTH = 'MUSTERI_TEDARIKCI',  // Müşteri/Tedarikçi
  A_CLASS = 'A_SINIF',         // A Sınıfı
  B_CLASS = 'B_SINIF',         // B Sınıfı
  C_CLASS = 'C_SINIF',         // C Sınıfı
  VIP = 'VIP',                 // VIP
  REGULAR = 'NORMAL',          // Normal
  RISKY = 'RISKLI',           // Riskli
  BLACKLIST = 'KARA_LISTE'     // Kara Liste
}

/** Risk Levels - Risk Seviyeleri */
export enum RiskLevel {
  LOW = 'DUSUK',      // Düşük
  MEDIUM = 'ORTA',    // Orta
  HIGH = 'YUKSEK',    // Yüksek
  CRITICAL = 'KRITIK' // Kritik
}

/** Account Status - Hesap Durumu */
export enum AccountStatus {
  ACTIVE = 'AKTIF',
  INACTIVE = 'PASIF',
  SUSPENDED = 'ASKIDA',
  CLOSED = 'KAPALI'
}

// =====================================================
// CORE INTERFACES
// =====================================================

/** Address Information - Adres Bilgileri */
export interface AddressInfo {
  street?: string;           // Sokak/Cadde
  district?: string;         // İlçe
  city: string;             // İl
  postalCode?: string;      // Posta Kodu
  country: string;          // Ülke
  fullAddress?: string;     // Tam Adres
}

/** Contact Information - İletişim Bilgileri */
export interface ContactInfo {
  phone?: string;           // Telefon
  mobile?: string;          // Cep Telefonu
  fax?: string;            // Faks
  email?: string;          // E-posta
  website?: string;        // Website
  contactPerson?: string;  // İletişim Kişisi
  contactTitle?: string;   // İletişim Kişisi Unvanı
  contactPhone?: string;   // İletişim Kişisi Telefonu
  contactEmail?: string;   // İletişim Kişisi E-postası
}

/** Tax Information - Vergi Bilgileri */
export interface TaxInfo {
  taxNumber?: string;       // Vergi Numarası
  taxOffice?: string;       // Vergi Dairesi
  identityNumber?: string;  // TC Kimlik No (Şahıs için)
  mersisNumber?: string;    // MERSİS No
  tradeRegisterNumber?: string; // Ticaret Sicil No
  isVatExempt: boolean;    // KDV Muafiyeti
  vatRate?: number;        // KDV Oranı
}

/** Financial Limits - Mali Limitler */
export interface FinancialLimits {
  creditLimit?: number;     // Kredi Limiti
  riskLimit?: number;       // Risk Limiti
  paymentTermDays?: number; // Ödeme Vadesi (gün)
  discountRate?: number;    // İndirim Oranı
  earlyPaymentDiscount?: number; // Erken Ödeme İndirimi
  latePaymentInterest?: number;  // Gecikme Faizi
}

/** Main Current Account Interface - Ana Cari Hesap Interface'i */
export interface CurrentAccount {
  id: string;
  code: string;                      // Cari Kodu (unique)
  name: string;                      // Cari Adı
  type: CurrentAccountType;          // Cari Türü
  category: CurrentAccountCategory;  // Cari Kategorisi
  status: AccountStatus;            // Hesap Durumu
  
  // Contact Information (Flat Structure)
  phone?: string;                   // Telefon
  mobile?: string;                  // Cep Telefonu
  fax?: string;                    // Faks
  email?: string;                  // E-posta
  website?: string;                // Website
  contactPerson?: string;          // İletişim Kişisi
  contactTitle?: string;           // İletişim Kişisi Unvanı
  contactPhone?: string;           // İletişim Kişisi Telefonu
  contactEmail?: string;           // İletişim Kişisi E-postası
  
  // Billing Address Information
  billingStreet?: string;          // Fatura Sokak/Cadde
  billingDistrict?: string;        // Fatura İlçe
  billingCity?: string;            // Fatura İl
  billingPostalCode?: string;      // Fatura Posta Kodu
  billingCountry?: string;         // Fatura Ülke
  billingFullAddress?: string;     // Fatura Tam Adres
  
  // Shipping Address Information
  shippingStreet?: string;         // Sevkiyat Sokak/Cadde
  shippingDistrict?: string;       // Sevkiyat İlçe
  shippingCity?: string;           // Sevkiyat İl
  shippingPostalCode?: string;     // Sevkiyat Posta Kodu
  shippingCountry?: string;        // Sevkiyat Ülke
  shippingFullAddress?: string;    // Sevkiyat Tam Adres
  
  // Tax Information
  taxNumber?: string;              // Vergi Numarası
  taxOffice?: string;              // Vergi Dairesi
  identityNumber?: string;         // TC Kimlik No
  mersisNumber?: string;           // MERSİS No
  tradeRegisterNumber?: string;    // Ticaret Sicil No
  isVatExempt?: boolean;           // KDV Muafiyeti
  vatRate?: number;                // KDV Oranı
  
  // Financial Information
  creditLimit?: number;            // Kredi Limiti
  riskLimit?: number;              // Risk Limiti
  paymentTermDays?: number;        // Ödeme Vadesi (gün)
  discountRate?: number;           // İndirim Oranı
  earlyPaymentDiscount?: number;   // Erken Ödeme İndirimi
  latePaymentInterest?: number;    // Gecikme Faizi
  currentBalance: number;          // Güncel Bakiye
  riskLevel: RiskLevel;           // Risk Seviyesi
  riskScore?: number;             // Risk Skoru (0-100)
  
  // Relationship Information
  parentAccountId?: string;        // Üst Hesap ID
  groupCode?: string;              // Grup Kodu
  salesRepresentativeId?: string;  // Satış Temsilcisi ID
  
  // Additional Information
  notes?: string;                  // Notlar
  tags?: string[] | string;       // Etiketler (can be array or JSON string)
  attachments?: AttachmentInfo[];  // Ekli Dosyalar
  
  // System Information
  isActive: boolean;               // Aktif mi?
  createdAt: Date | string;        // Oluşturma Tarihi
  updatedAt: Date | string;        // Güncelleme Tarihi
  createdBy?: string;              // Oluşturan Kullanıcı
  updatedBy?: string;              // Güncelleyen Kullanıcı
  
  // Computed Properties
  totalDebitAmount?: number;       // Toplam Borç
  totalCreditAmount?: number;      // Toplam Alacak
  movementCount?: number;          // Hareket Sayısı
  lastMovementDate?: Date | string; // Son Hareket Tarihi
  overdueAmount?: number;          // Vadesi Geçen Tutar
}

/** Current Account Movement - Cari Hesap Hareketi */
export interface CurrentAccountMovement {
  id: string;
  currentAccountId: string;         // Cari Hesap ID
  
  // Movement Information
  type: MovementType;               // Hareket Türü (Borç/Alacak)
  amount: number;                   // Tutar
  date: Date;                       // Hareket Tarihi
  dueDate?: Date;                   // Vade Tarihi
  description: string;              // Açıklama
  
  // Document Information
  documentType?: DocumentType;      // Belge Türü
  documentNumber?: string;          // Belge Numarası
  documentDate?: Date;              // Belge Tarihi
  reference?: string;               // Referans
  
  // Payment Information
  paymentMethod?: PaymentMethod;    // Ödeme Yöntemi
  isPaid: boolean;                  // Ödenmiş mi?
  paidDate?: Date;                  // Ödenme Tarihi
  paidAmount?: number;              // Ödenen Tutar
  remainingAmount?: number;         // Kalan Tutar
  
  // Categorization
  category?: string;                // Kategori
  subCategory?: string;             // Alt Kategori
  costCenter?: string;              // Masraf Merkezi
  project?: string;                 // Proje
  
  // Relationships
  originalMovementId?: string;      // Orijinal Hareket ID (Düzeltme için)
  relatedInvoiceId?: string;        // İlgili Fatura ID
  relatedOrderId?: string;          // İlgili Sipariş ID
  
  // Additional Information
  notes?: string;                   // Notlar
  tags?: string[];                 // Etiketler
  attachments?: AttachmentInfo[];  // Ekli Dosyalar
  
  // System Information
  createdAt: Date;                 // Oluşturma Tarihi
  updatedAt: Date;                 // Güncelleme Tarihi
  createdBy: string;               // Oluşturan Kullanıcı
  updatedBy: string;               // Güncelleyen Kullanıcı
  
  // Computed Properties
  runningBalance?: number;          // Kümülatif Bakiye
  agingDays?: number;              // Yaşlandırma (gün)
  isOverdue?: boolean;             // Vadesi Geçmiş mi?
}

/** Attachment Information - Ek Dosya Bilgileri */
export interface AttachmentInfo {
  id: string;
  fileName: string;                // Dosya Adı
  fileSize: number;                // Dosya Boyutu (bytes)
  fileType: string;                // Dosya Türü (mime-type)
  filePath: string;                // Dosya Yolu
  description?: string;            // Açıklama
  uploadedBy: string;              // Yükleyen Kullanıcı
  uploadedAt: Date;                // Yüklenme Tarihi
}

// =====================================================
// FILTER & SEARCH INTERFACES
// =====================================================

/** Current Account Filters - Cari Hesap Filtreleri */
export interface CurrentAccountFilters {
  search?: string;                  // Arama metni
  type?: CurrentAccountType | 'ALL'; // Hesap türü
  category?: CurrentAccountCategory | 'ALL'; // Kategori
  status?: AccountStatus | 'ALL';   // Durum
  riskLevel?: RiskLevel | 'ALL';   // Risk seviyesi
  city?: string;                   // Şehir
  salesRepresentativeId?: string;  // Satış temsilcisi
  hasOverduePayments?: boolean;    // Vadesi geçen ödemeler var mı?
  balanceMin?: number;             // Minimum bakiye
  balanceMax?: number;             // Maksimum bakiye
  createdDateFrom?: Date;          // Oluşturma tarihi başlangıç
  createdDateTo?: Date;            // Oluşturma tarihi bitiş
  lastMovementDateFrom?: Date;     // Son hareket tarihi başlangıç
  lastMovementDateTo?: Date;       // Son hareket tarihi bitiş
  tags?: string[];                 // Etiketler
}

/** Movement Filters - Hareket Filtreleri */
export interface MovementFilters {
  currentAccountId?: string;       // Cari hesap ID
  search?: string;                 // Arama metni
  type?: MovementType | 'ALL';     // Hareket türü
  documentType?: DocumentType | 'ALL'; // Belge türü
  paymentMethod?: PaymentMethod | 'ALL'; // Ödeme yöntemi
  isPaid?: boolean;                // Ödenmiş mi?
  isOverdue?: boolean;             // Vadesi geçmiş mi?
  dateFrom?: Date;                 // Tarih başlangıç
  dateTo?: Date;                   // Tarih bitiş
  dueDateFrom?: Date;              // Vade tarihi başlangıç
  dueDateTo?: Date;                // Vade tarihi bitiş
  amountMin?: number;              // Minimum tutar
  amountMax?: number;              // Maksimum tutar
  category?: string;               // Kategori
  costCenter?: string;             // Masraf merkezi
  project?: string;                // Proje
  tags?: string[];                 // Etiketler
}

// =====================================================
// PAGINATION & SORTING
// =====================================================

/** Pagination Parameters - Sayfalama Parametreleri */
export interface PaginationParams {
  page: number;                    // Sayfa numarası (1'den başlar)
  pageSize: number;                // Sayfa boyutu
  totalCount?: number;             // Toplam kayıt sayısı
  totalPages?: number;             // Toplam sayfa sayısı
}

/** Sorting Parameters - Sıralama Parametreleri */
export interface SortingParams {
  sortBy: string;                  // Sıralama alanı
  sortOrder: 'asc' | 'desc';      // Sıralama yönü
}

// =====================================================
// API RESPONSE INTERFACES
// =====================================================

/** API Response Wrapper - API Yanıt Sarmalayıcısı */
export interface ApiResponse<T> {
  success: boolean;                // Başarılı mı?
  data?: T;                        // Veri
  message?: string;                // Mesaj
  error?: string;                  // Hata mesajı
  pagination?: PaginationParams;   // Sayfalama bilgileri
  statistics?: Record<string, any>; // İstatistikler
  summary?: Record<string, any>;   // Özet bilgiler
}

/** List Response - Liste Yanıtı */
export interface ListResponse<T> extends ApiResponse<T[]> {
  filters?: Record<string, any>;   // Uygulanan filtreler
  sorting?: SortingParams;         // Uygulanan sıralama
}

// =====================================================
// STATISTICS & ANALYTICS
// =====================================================

/** Account Statistics - Hesap İstatistikleri */
export interface AccountStatistics {
  totalAccounts: number;           // Toplam hesap sayısı
  activeAccounts: number;          // Aktif hesap sayısı
  inactiveAccounts: number;        // Pasif hesap sayısı
  customerCount: number;           // Müşteri sayısı
  supplierCount: number;           // Tedarikçi sayısı
  totalBalance: number;            // Toplam bakiye
  totalDebitBalance: number;       // Toplam borç bakiyesi
  totalCreditBalance: number;      // Toplam alacak bakiyesi
  averageBalance: number;          // Ortalama bakiye
  riskyAccountCount: number;       // Riskli hesap sayısı
  overdueAccountCount: number;     // Vadesi geçen hesap sayısı
}

/** Movement Statistics - Hareket İstatistikleri */
export interface MovementStatistics {
  totalMovements: number;          // Toplam hareket sayısı
  totalDebitAmount: number;        // Toplam borç tutarı
  totalCreditAmount: number;       // Toplam alacak tutarı
  netBalance: number;              // Net bakiye
  averageMovementAmount: number;   // Ortalama hareket tutarı
  paidMovements: number;           // Ödenen hareket sayısı
  unpaidMovements: number;         // Ödenmemiş hareket sayısı
  overdueMovements: number;        // Vadesi geçen hareket sayısı
  overdueAmount: number;           // Vadesi geçen tutar
}

/** Aging Analysis - Yaşlandırma Analizi */
export interface AgingAnalysis {
  current: number;                 // Cari (vadesi gelmemiş)
  days30: number;                  // 0-30 gün
  days60: number;                  // 31-60 gün  
  days90: number;                  // 61-90 gün
  days120: number;                 // 91-120 gün
  over120: number;                 // 120+ gün
  total: number;                   // Toplam
}

/** Risk Analysis - Risk Analizi */
export interface RiskAnalysis {
  accountId: string;               // Hesap ID
  accountName: string;             // Hesap adı
  riskScore: number;               // Risk skoru (0-100)
  riskLevel: RiskLevel;           // Risk seviyesi
  riskFactors: RiskFactor[];      // Risk faktörleri
  recommendations: string[];       // Öneriler
  lastUpdated: Date;              // Son güncelleme
}

/** Risk Factor - Risk Faktörü */
export interface RiskFactor {
  type: string;                    // Faktör türü
  description: string;             // Açıklama
  impact: number;                  // Etki skoru (0-10)
  weight: number;                  // Ağırlık (0-1)
}

// =====================================================
// REPORT INTERFACES
// =====================================================

/** Report Configuration - Rapor Yapılandırması */
export interface ReportConfig {
  type: ReportType;                // Rapor türü
  filters: Record<string, any>;    // Filtreler
  dateRange: DateRange;            // Tarih aralığı
  groupBy?: string[];              // Gruplama alanları
  sortBy?: SortingParams[];        // Sıralama
  includeSubTotals?: boolean;      // Alt toplamlar dahil mi?
  includeGrandTotal?: boolean;     // Genel toplam dahil mi?
  format?: 'PDF' | 'EXCEL' | 'CSV' | 'JSON'; // Format
}

/** Report Types - Rapor Türleri */
export enum ReportType {
  BALANCE_SHEET = 'MIZAN',         // Mizan
  AGING_REPORT = 'YAŞLANDIRMA',   // Yaşlandırma Raporu
  STATEMENT = 'EKSTRE',            // Ekstre
  SUMMARY = 'OZET',                // Özet
  DETAILED = 'DETAYLI',            // Detaylı
  COMPARISON = 'KARŞILAŞTIRMA',    // Karşılaştırma
  CASH_FLOW = 'NAKIT_AKISI'        // Nakit Akışı
}

/** Date Range - Tarih Aralığı */
export interface DateRange {
  startDate: Date;                 // Başlangıç tarihi
  endDate: Date;                   // Bitiş tarihi
}

// =====================================================
// BULK OPERATIONS
// =====================================================

/** Bulk Operation - Toplu İşlem */
export interface BulkOperation {
  type: BulkOperationType;         // İşlem türü
  accountIds: string[];            // Hesap ID'leri
  data?: Record<string, any>;      // İşlem verisi
  reason?: string;                 // İşlem sebebi
  performedBy: string;             // İşlemi gerçekleştiren
  performedAt: Date;               // İşlem tarihi
}

/** Bulk Operation Types - Toplu İşlem Türleri */
export enum BulkOperationType {
  ACTIVATE = 'AKTIF_YAP',          // Aktif Yap
  DEACTIVATE = 'PASIF_YAP',        // Pasif Yap
  UPDATE_CATEGORY = 'KATEGORI_GUNCELLE', // Kategori Güncelle
  UPDATE_CREDIT_LIMIT = 'LIMIT_GUNCELLE', // Limit Güncelle
  ADD_TAG = 'ETIKET_EKLE',         // Etiket Ekle
  REMOVE_TAG = 'ETIKET_KALDIR',    // Etiket Kaldır
  DELETE = 'SIL'                   // Sil
}

// =====================================================
// IMPORT/EXPORT INTERFACES
// =====================================================

/** Import Configuration - İçe Aktarma Yapılandırması */
export interface ImportConfig {
  fileType: 'EXCEL' | 'CSV' | 'JSON'; // Dosya türü
  hasHeader: boolean;              // Başlık satırı var mı?
  delimiter?: string;              // Ayırıcı (CSV için)
  encoding?: string;               // Karakter kodlaması
  mappings: FieldMapping[];        // Alan eşleştirmeleri
  validationRules: ValidationRule[]; // Doğrulama kuralları
  skipDuplicates: boolean;         // Duplikatları atla
  updateExisting: boolean;         // Mevcut kayıtları güncelle
}

/** Field Mapping - Alan Eşleştirmesi */
export interface FieldMapping {
  sourceField: string;             // Kaynak alan
  targetField: keyof CurrentAccount; // Hedef alan
  transform?: TransformFunction;    // Dönüşüm fonksiyonu
  required: boolean;               // Zorunlu mu?
  defaultValue?: any;              // Varsayılan değer
}

/** Transform Function - Dönüşüm Fonksiyonu */
export interface TransformFunction {
  type: 'FORMAT' | 'CONVERT' | 'LOOKUP'; // Dönüşüm türü
  options: Record<string, any>;    // Seçenekler
}

/** Validation Rule - Doğrulama Kuralı */
export interface ValidationRule {
  field: string;                   // Alan adı
  rule: 'REQUIRED' | 'FORMAT' | 'RANGE' | 'UNIQUE'; // Kural türü
  parameters?: Record<string, any>; // Parametreler
  errorMessage: string;            // Hata mesajı
}

// =====================================================
// AUDIT & HISTORY
// =====================================================

/** Audit Log - Denetim Kaydı */
export interface AuditLog {
  id: string;
  entityType: 'CURRENT_ACCOUNT' | 'MOVEMENT'; // Varlık türü
  entityId: string;                // Varlık ID
  action: AuditAction;             // İşlem
  oldValues?: Record<string, any>; // Eski değerler
  newValues?: Record<string, any>; // Yeni değerler
  changes: FieldChange[];          // Değişiklikler
  userId: string;                  // Kullanıcı ID
  userEmail: string;               // Kullanıcı e-postası
  timestamp: Date;                 // Zaman damgası
  ipAddress?: string;              // IP adresi
  userAgent?: string;              // Kullanıcı aracısı
  reason?: string;                 // Sebep
}

/** Audit Actions - Denetim İşlemleri */
export enum AuditAction {
  CREATE = 'OLUSTUR',              // Oluştur
  UPDATE = 'GUNCELLE',             // Güncelle
  DELETE = 'SIL',                  // Sil
  ACTIVATE = 'AKTIF_YAP',          // Aktif Yap
  DEACTIVATE = 'PASIF_YAP',        // Pasif Yap
  RESTORE = 'GERI_YUKLE'           // Geri Yükle
}

/** Field Change - Alan Değişikliği */
export interface FieldChange {
  field: string;                   // Alan adı
  oldValue: any;                   // Eski değer
  newValue: any;                   // Yeni değer
  fieldLabel: string;              // Alan etiketi
}

// =====================================================
// INTEGRATION INTERFACES
// =====================================================

/** External System Integration - Dış Sistem Entegrasyonu */
export interface ExternalIntegration {
  systemName: string;              // Sistem adı
  accountId: string;               // Cari hesap ID
  externalId: string;              // Dış sistem ID
  lastSyncDate: Date;              // Son senkronizasyon tarihi
  syncStatus: 'SUCCESS' | 'FAILED' | 'PENDING'; // Senkronizasyon durumu
  errorMessage?: string;           // Hata mesajı
  mapping: Record<string, string>; // Alan eşleştirmesi
}

/** Webhook Configuration - Webhook Yapılandırması */
export interface WebhookConfig {
  id: string;
  name: string;                    // Webhook adı
  url: string;                     // URL
  events: WebhookEvent[];          // Dinlenecek olaylar
  isActive: boolean;               // Aktif mi?
  headers?: Record<string, string>; // HTTP başlıkları
  retryCount: number;              // Yeniden deneme sayısı
  timeout: number;                 // Zaman aşımı (ms)
}

/** Webhook Events - Webhook Olayları */
export enum WebhookEvent {
  ACCOUNT_CREATED = 'HESAP_OLUSTURULDU',
  ACCOUNT_UPDATED = 'HESAP_GUNCELLENDI',
  ACCOUNT_DELETED = 'HESAP_SILINDI',
  MOVEMENT_CREATED = 'HAREKET_OLUSTURULDU',
  MOVEMENT_UPDATED = 'HAREKET_GUNCELLENDI',
  MOVEMENT_DELETED = 'HAREKET_SILINDI',
  PAYMENT_RECEIVED = 'ODEME_ALINDI',
  INVOICE_OVERDUE = 'FATURA_VADESI_GESTI'
}