# Implementation Plan: Gelişmiş Muhasebe Modülü

## Overview

Bu implementasyon planı, gelişmiş muhasebe modülünün Next.js 15, TypeScript, Prisma ORM ve PostgreSQL kullanılarak geliştirilmesini kapsar. Sistem, gelen/giden ödemeler, kategori bazlı giderler, personel giderleri, operasyonel giderler, cari hesap entegrasyonu, banka takibi, vergi ödemeleri ve ödeme hatırlatmaları gibi kapsamlı muhasebe işlevlerini içerir.

## Tasks

- [x] 1. Veritabanı Şeması ve Migrasyonlar
  - Prisma schema dosyasına tüm muhasebe modellerini ekle
  - Transaction, BankAccount, Invoice, TaxRecord, ExpenseCategory, CostCenter, Budget modellerini tanımla
  - Check, PromissoryNote, CreditCard, PaymentReminder, Approval modellerini tanımla
  - ExchangeRate, PaymentPlan, PeriodClosure, Receipt modellerini tanımla
  - Audit log ve attachment modellerini tanımla
  - Enum tiplerini (TransactionType, PaymentStatus, ApprovalStatus, vb.) tanımla
  - İlişkileri (relations) ve indeksleri doğru şekilde yapılandır
  - Migration dosyalarını oluştur ve test et
  - _Requirements: 1.1, 2.1, 3.1, 6.1, 7.1, 8.1, 11.1, 13.1, 14.1, 17.1, 18.1, 19.1, 20.1, 25.1, 28.1_
  - _Estimated Time: 4 hours_
  - _Priority: Critical_
  - _Dependencies: None_


- [-] 2. Type Tanımları ve Arayüzler
  - src/types/accounting.ts dosyasını oluştur
  - Transaction, Payment, Invoice, BankAccount için type tanımları
  - TaxRecord, ExpenseCategory, CostCenter, Budget için type tanımları
  - Check, PromissoryNote, CreditCard için type tanımları
  - PaymentReminder, Approval, Receipt için type tanımları
  - Input ve Output type'larını tanımla (IncomingPaymentInput, OutgoingPaymentInput, vb.)
  - API response type'larını tanımla
  - Zod validation schema'larını oluştur
  - _Requirements: 1.1, 2.1, 3.1, 6.1, 7.1, 8.1, 11.1, 13.1, 14.1, 17.1, 18.1, 19.1, 20.1_
  - _Estimated Time: 3 hours_
  - _Priority: Critical_
  - _Dependencies: Task 1_

- [ ] 3. Core Service Layer - PaymentService
  - [~] 3.1 PaymentService temel yapısını oluştur
    - src/lib/services/accounting/payment-service.ts dosyasını oluştur
    - PaymentService class'ını tanımla
    - Prisma client entegrasyonunu yap
    - Transaction code generator implementasyonu
    - _Requirements: 1.1, 1.3, 2.1, 2.3_
    - _Estimated Time: 2 hours_
    - _Priority: Critical_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 3.2 Gelen ödeme işlemleri
    - createIncomingPayment metodunu implement et
    - Cari hesap bakiye güncellemesi
    - Banka hesap bakiye güncellemesi
    - Fatura eşleştirme fonksiyonalitesi
    - Transaction içinde tüm işlemleri yap
    - _Requirements: 1.1, 1.2, 1.4, 1.5, 1.6_
    - _Estimated Time: 3 hours_
    - _Priority: Critical_
    - _Dependencies: Task 3.1_
  
  - [~] 3.3 Giden ödeme işlemleri
    - createOutgoingPayment metodunu implement et
    - Onay kontrolü entegrasyonu
    - Kategori bazlı sınıflandırma
    - Banka hesap ilişkilendirmesi
    - Ödeme durumu yönetimi
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_
    - _Estimated Time: 3 hours_
    - _Priority: Critical_
    - _Dependencies: Task 3.1_
  
  - [~] 3.4 Ödeme planı yönetimi
    - createPaymentPlan metodunu implement et
    - Taksit oluşturma ve yönetimi
    - processInstallment metodunu implement et
    - Ödeme planı güncelleme ve iptal
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7, 20.8_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 3.1_
  
  - [~] 3.5 PaymentService property testleri
    - **Property 1: Gelen ödeme cari hesap bakiyesini artırır**
    - **Validates: Requirements 1.2**
    - fast-check ile property test yaz
    - Arbitrary payment data generator oluştur
    - Bakiye artış doğrulaması
    - _Estimated Time: 1.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 3.2_
  
  - [~] 3.6 PaymentService unit testleri
    - createIncomingPayment test senaryoları
    - createOutgoingPayment test senaryoları
    - createPaymentPlan test senaryoları
    - Error handling testleri
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 3.2, 3.3, 3.4_

- [ ] 4. Core Service Layer - TaxCalculationService
  - [~] 4.1 TaxCalculationService temel yapısını oluştur
    - src/lib/services/accounting/tax-calculation-service.ts dosyasını oluştur
    - TaxCalculationService class'ını tanımla
    - Vergi oranları yönetimi
    - _Requirements: 8.1, 8.2, 8.8_
    - _Estimated Time: 1.5 hours_
    - _Priority: Critical_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 4.2 KDV hesaplama fonksiyonları
    - calculateVAT metodunu implement et
    - calculateDeductibleVAT metodunu implement et
    - calculatePayableVAT metodunu implement et
    - KDV dahil/hariç dönüşüm fonksiyonları
    - _Requirements: 8.2, 8.3_
    - _Estimated Time: 2 hours_
    - _Priority: Critical_
    - _Dependencies: Task 4.1_
  
  - [~] 4.3 Stopaj hesaplama fonksiyonları
    - calculateWithholding metodunu implement et
    - Stopaj türlerine göre hesaplama
    - Personel ödemesi stopaj entegrasyonu
    - _Requirements: 8.5_
    - _Estimated Time: 1.5 hours_
    - _Priority: High_
    - _Dependencies: Task 4.1_
  
  - [~] 4.4 Vergi raporlama
    - generateVATReport metodunu implement et
    - generateWithholdingReport metodunu implement et
    - Dönemsel vergi özeti
    - _Requirements: 8.4, 8.7_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 4.2, 4.3_
  
  - [~] 4.5 Vergi ödeme kaydı
    - recordTaxPayment metodunu implement et
    - getTaxPaymentsByPeriod metodunu implement et
    - Vergi ödeme hatırlatma entegrasyonu
    - _Requirements: 8.6, 8.10_
    - _Estimated Time: 1.5 hours_
    - _Priority: High_
    - _Dependencies: Task 4.1_
  
  - [~] 4.6 TaxCalculationService property testleri
    - **Property 2: KDV hesaplama tutarlılığı**
    - **Validates: Requirements 8.2**
    - KDV dahil → KDV hariç → KDV dahil round-trip testi
    - Arbitrary tutar ve oran generator
    - _Estimated Time: 1 hour_
    - _Priority: Medium_
    - _Dependencies: Task 4.2_


- [ ] 5. Core Service Layer - BankReconciliationService
  - [~] 5.1 BankReconciliationService temel yapısını oluştur
    - src/lib/services/accounting/bank-reconciliation-service.ts dosyasını oluştur
    - BankReconciliationService class'ını tanımla
    - Banka hesap yönetimi metodları
    - _Requirements: 7.1, 7.2_
    - _Estimated Time: 1.5 hours_
    - _Priority: High_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 5.2 Banka hesap işlemleri
    - createBankAccount metodunu implement et
    - updateBankBalance metodunu implement et
    - getBankAccountBalance metodunu implement et
    - Banka hesapları arası transfer
    - _Requirements: 7.1, 7.2, 7.3, 7.6, 7.7_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 5.1_
  
  - [~] 5.3 Banka mutabakat sistemi
    - importBankStatement metodunu implement et
    - matchTransactions metodunu implement et
    - manualMatch metodunu implement et
    - Otomatik eşleştirme algoritması
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5_
    - _Estimated Time: 4 hours_
    - _Priority: High_
    - _Dependencies: Task 5.2_
  
  - [~] 5.4 Mutabakat raporlama
    - getReconciliationReport metodunu implement et
    - Mutabakat farkı analizi
    - Eşleşmeyen hareketler raporu
    - _Requirements: 21.6, 21.7_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 5.3_
  
  - [~] 5.5 BankReconciliationService property testleri
    - **Property 3: Banka transferi bakiye tutarlılığı**
    - **Validates: Requirements 7.7**
    - Transfer sonrası toplam bakiye değişmez
    - Arbitrary transfer data generator
    - _Estimated Time: 1 hour_
    - _Priority: Medium_
    - _Dependencies: Task 5.2_

- [ ] 6. Core Service Layer - ReminderService
  - [~] 6.1 ReminderService temel yapısını oluştur
    - src/lib/services/accounting/reminder-service.ts dosyasını oluştur
    - ReminderService class'ını tanımla
    - Hatırlatma zamanlama mantığı
    - _Requirements: 9.1, 9.2_
    - _Estimated Time: 1.5 hours_
    - _Priority: High_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 6.2 Hatırlatma oluşturma ve zamanlama
    - createReminder metodunu implement et
    - scheduleReminder metodunu implement et
    - Otomatik hatırlatma oluşturma (transaction'dan)
    - _Requirements: 9.1, 9.5_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 6.1_
  
  - [~] 6.3 Hatırlatma gönderme sistemi
    - sendReminders metodunu implement et
    - sendReminderNotification metodunu implement et
    - E-posta ve sistem bildirimi entegrasyonu
    - Hatırlatma sıklığı ve zamanlama
    - _Requirements: 9.2, 9.3, 9.4, 9.7_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 6.2_
  
  - [~] 6.4 Hatırlatma yönetimi
    - getUpcomingReminders metodunu implement et
    - getOverdueReminders metodunu implement et
    - dismissReminder metodunu implement et
    - snoozeReminder metodunu implement et
    - Otomatik hatırlatma kapatma (ödeme yapıldığında)
    - _Requirements: 9.6, 9.8, 9.9_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 6.2_
  
  - [~] 6.5 ReminderService property testleri
    - **Property 4: Hatırlatma zamanlama tutarlılığı**
    - **Validates: Requirements 9.2, 9.3**
    - Vade tarihine göre hatırlatma tarihleri doğru hesaplanır
    - Arbitrary vade tarihi generator
    - _Estimated Time: 1 hour_
    - _Priority: Medium_
    - _Dependencies: Task 6.2_

- [ ] 7. Core Service Layer - ApprovalService
  - [~] 7.1 ApprovalService temel yapısını oluştur
    - src/lib/services/accounting/approval-service.ts dosyasını oluştur
    - ApprovalService class'ını tanımla
    - Onay kuralları yönetimi
    - _Requirements: 23.1, 23.2_
    - _Estimated Time: 1.5 hours_
    - _Priority: High_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 7.2 Onay kuralları ve kontrol
    - createApprovalRule metodunu implement et
    - checkApprovalRequired metodunu implement et
    - Tutar ve kategori bazlı kural kontrolü
    - Çok seviyeli onay desteği
    - _Requirements: 23.1, 23.3_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 7.1_
  
  - [~] 7.3 Onay süreci yönetimi
    - submitForApproval metodunu implement et
    - approveTransaction metodunu implement et
    - rejectTransaction metodunu implement et
    - Onay bildirimleri
    - _Requirements: 23.2, 23.4, 23.5, 23.6_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 7.2_
  
  - [~] 7.4 Onay sorgulama ve raporlama
    - getPendingApprovals metodunu implement et
    - getApprovalHistory metodunu implement et
    - Onay süresi aşımı kontrolü
    - _Requirements: 23.4, 23.7, 23.8_
    - _Estimated Time: 1.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 7.3_
  
  - [~] 7.5 ApprovalService property testleri
    - **Property 5: Onay kuralı tutarlılığı**
    - **Validates: Requirements 23.1**
    - Aynı kriterlere sahip işlem her zaman aynı onay gereksinimini döner
    - Arbitrary transaction data generator
    - _Estimated Time: 1 hour_
    - _Priority: Medium_
    - _Dependencies: Task 7.2_


- [ ] 8. Core Service Layer - BudgetService ve ReportingService
  - [~] 8.1 BudgetService implementasyonu
    - src/lib/services/accounting/budget-service.ts dosyasını oluştur
    - createBudget, updateBudget metodları
    - checkBudgetLimit metodunu implement et
    - getBudgetUtilization metodunu implement et
    - checkBudgetThresholds metodunu implement et
    - Bütçe uyarı sistemi
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 8.2 ReportingService implementasyonu
    - src/lib/services/accounting/reporting-service.ts dosyasını oluştur
    - generateIncomeStatement metodunu implement et
    - generateCashFlowStatement metodunu implement et
    - generateExpenseAnalysis metodunu implement et
    - generateAccountAgingReport metodunu implement et
    - generateBudgetVsActual metodunu implement et
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.6, 16.9_
    - _Estimated Time: 4 hours_
    - _Priority: High_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 8.3 Rapor dışa aktarma
    - exportToPDF metodunu implement et (jsPDF kullanarak)
    - exportToExcel metodunu implement et (xlsx kullanarak)
    - Rapor şablonları
    - _Requirements: 16.7, 31.1_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 8.2_
  
  - [~] 8.4 BudgetService property testleri
    - **Property 6: Bütçe kullanım oranı tutarlılığı**
    - **Validates: Requirements 14.4**
    - Gerçekleşen / Planlanan = Kullanım oranı
    - Arbitrary budget data generator
    - _Estimated Time: 1 hour_
    - _Priority: Medium_
    - _Dependencies: Task 8.1_

- [ ] 9. Core Service Layer - CurrencyService
  - [~] 9.1 CurrencyService implementasyonu
    - src/lib/services/accounting/currency-service.ts dosyasını oluştur
    - fetchExchangeRates metodunu implement et (TCMB API)
    - getExchangeRate metodunu implement et
    - setManualRate metodunu implement et
    - convertAmount metodunu implement et
    - calculateExchangeDifference metodunu implement et
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.7_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 1, Task 2_
  
  - [~] 9.2 CurrencyService property testleri
    - **Property 7: Döviz çevirme tutarlılığı**
    - **Validates: Requirements 19.4**
    - TRY → USD → TRY round-trip testi
    - Arbitrary amount ve currency generator
    - _Estimated Time: 1 hour_
    - _Priority: Medium_
    - _Dependencies: Task 9.1_

- [~] 10. Checkpoint - Core Services Tamamlandı
  - Tüm core service'lerin unit testlerini çalıştır
  - Service entegrasyonlarını doğrula
  - Kullanıcıya ilerleme raporu sun
  - Varsa sorunları kullanıcıyla tartış

- [ ] 11. API Endpoints - Transaction Management
  - [~] 11.1 Transaction CRUD endpoints
    - src/app/api/accounting/transactions/route.ts oluştur
    - POST /api/accounting/transactions (yeni işlem)
    - GET /api/accounting/transactions (liste, filtreleme, pagination)
    - src/app/api/accounting/transactions/[id]/route.ts oluştur
    - GET /api/accounting/transactions/:id (detay)
    - PUT /api/accounting/transactions/:id (güncelleme)
    - DELETE /api/accounting/transactions/:id (silme)
    - Request validation (Zod)
    - Error handling
    - _Requirements: 1.1, 1.4, 1.8, 2.1, 2.8_
    - _Estimated Time: 3 hours_
    - _Priority: Critical_
    - _Dependencies: Task 3_
  
  - [~] 11.2 Transaction onay ve durum endpoints
    - src/app/api/accounting/transactions/[id]/approve/route.ts
    - src/app/api/accounting/transactions/[id]/reject/route.ts
    - src/app/api/accounting/transactions/[id]/cancel/route.ts
    - src/app/api/accounting/transactions/pending/route.ts
    - src/app/api/accounting/transactions/overdue/route.ts
    - _Requirements: 2.4, 2.8, 23.5, 23.6_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 11.1, Task 7_
  
  - [~] 11.3 Transaction API integration testleri
    - POST /api/accounting/transactions test senaryoları
    - GET /api/accounting/transactions filtreleme testleri
    - Onay süreci end-to-end testleri
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 11.1, 11.2_

- [ ] 12. API Endpoints - Invoice Management
  - [~] 12.1 Invoice CRUD endpoints
    - src/app/api/accounting/invoices/route.ts oluştur
    - POST /api/accounting/invoices (yeni fatura)
    - GET /api/accounting/invoices (liste, filtreleme)
    - src/app/api/accounting/invoices/[id]/route.ts oluştur
    - GET /api/accounting/invoices/:id (detay)
    - PUT /api/accounting/invoices/:id (güncelleme)
    - DELETE /api/accounting/invoices/:id (silme)
    - _Requirements: 11.1, 11.2, 11.5_
    - _Estimated Time: 2.5 hours_
    - _Priority: Critical_
    - _Dependencies: Task 3_
  
  - [~] 12.2 Invoice items ve payment endpoints
    - src/app/api/accounting/invoices/[id]/items/route.ts
    - POST /api/accounting/invoices/:id/items (kalem ekle)
    - PUT /api/accounting/invoices/:id/items/:itemId (kalem güncelle)
    - DELETE /api/accounting/invoices/:id/items/:itemId (kalem sil)
    - src/app/api/accounting/invoices/[id]/payment/route.ts
    - POST /api/accounting/invoices/:id/payment (ödeme kaydet)
    - _Requirements: 11.3, 11.4_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 12.1_
  
  - [~] 12.3 Invoice PDF ve overdue endpoints
    - src/app/api/accounting/invoices/[id]/pdf/route.ts
    - src/app/api/accounting/invoices/overdue/route.ts
    - PDF oluşturma (jsPDF)
    - _Requirements: 11.6, 11.7_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 12.1_


- [ ] 13. API Endpoints - Bank Management
  - [~] 13.1 Bank account CRUD endpoints
    - src/app/api/accounting/banks/route.ts oluştur
    - POST /api/accounting/banks (yeni banka hesabı)
    - GET /api/accounting/banks (liste)
    - src/app/api/accounting/banks/[id]/route.ts oluştur
    - GET /api/accounting/banks/:id (detay)
    - PUT /api/accounting/banks/:id (güncelleme)
    - DELETE /api/accounting/banks/:id (silme)
    - _Requirements: 7.1, 7.2_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 5_
  
  - [~] 13.2 Bank movements ve transfer endpoints
    - src/app/api/accounting/banks/[id]/movements/route.ts
    - GET /api/accounting/banks/:id/movements (hareketler)
    - POST /api/accounting/banks/:id/movements (hareket ekle)
    - src/app/api/accounting/banks/transfer/route.ts
    - POST /api/accounting/banks/transfer (hesaplar arası transfer)
    - _Requirements: 7.4, 7.6_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 13.1_
  
  - [~] 13.3 Bank reconciliation endpoints
    - src/app/api/accounting/banks/[id]/reconciliation/route.ts
    - POST /api/accounting/banks/:id/reconciliation (mutabakat başlat)
    - src/app/api/accounting/banks/[id]/reconciliation/match/route.ts
    - POST /api/accounting/banks/:id/reconciliation/match (eşleştir)
    - src/app/api/accounting/banks/[id]/balance/route.ts
    - GET /api/accounting/banks/:id/balance (bakiye)
    - _Requirements: 21.1, 21.2, 21.4, 21.5_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 13.1, Task 5.3_

- [ ] 14. API Endpoints - Tax, Expense, Cost Center, Budget
  - [~] 14.1 Tax management endpoints
    - src/app/api/accounting/taxes/vat/route.ts (KDV özeti)
    - src/app/api/accounting/taxes/vat/report/route.ts (KDV raporu)
    - src/app/api/accounting/taxes/payments/route.ts
    - POST /api/accounting/taxes/payments (vergi ödemesi)
    - GET /api/accounting/taxes/payments (vergi ödemeleri)
    - src/app/api/accounting/taxes/withholding/route.ts (stopaj)
    - _Requirements: 8.4, 8.6, 8.7_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 4_
  
  - [~] 14.2 Expense category endpoints
    - src/app/api/accounting/expenses/categories/route.ts
    - POST, GET /api/accounting/expenses/categories
    - src/app/api/accounting/expenses/categories/[id]/route.ts
    - PUT, DELETE /api/accounting/expenses/categories/:id
    - src/app/api/accounting/expenses/analysis/route.ts
    - src/app/api/accounting/expenses/by-category/route.ts
    - _Requirements: 3.1, 3.2, 3.5_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 1_
  
  - [~] 14.3 Cost center endpoints
    - src/app/api/accounting/cost-centers/route.ts
    - POST, GET /api/accounting/cost-centers
    - src/app/api/accounting/cost-centers/[id]/route.ts
    - GET, PUT, DELETE /api/accounting/cost-centers/:id
    - src/app/api/accounting/cost-centers/[id]/expenses/route.ts
    - src/app/api/accounting/cost-centers/[id]/report/route.ts
    - _Requirements: 13.1, 13.6, 13.7_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 1_
  
  - [~] 14.4 Budget endpoints
    - src/app/api/accounting/budgets/route.ts
    - POST, GET /api/accounting/budgets
    - src/app/api/accounting/budgets/[id]/route.ts
    - GET, PUT, DELETE /api/accounting/budgets/:id
    - src/app/api/accounting/budgets/[id]/utilization/route.ts
    - src/app/api/accounting/budgets/[id]/alerts/route.ts
    - src/app/api/accounting/budgets/performance/route.ts
    - _Requirements: 14.1, 14.4, 14.5, 14.7, 14.9_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 8.1_

- [ ] 15. API Endpoints - Check, Note, Credit Card
  - [~] 15.1 Check management endpoints
    - src/app/api/accounting/checks/route.ts
    - POST, GET /api/accounting/checks
    - src/app/api/accounting/checks/[id]/route.ts
    - GET, PUT /api/accounting/checks/:id
    - src/app/api/accounting/checks/[id]/status/route.ts
    - PUT /api/accounting/checks/:id/status (durum güncelle)
    - src/app/api/accounting/checks/[id]/endorse/route.ts
    - POST /api/accounting/checks/:id/endorse (ciro)
    - src/app/api/accounting/checks/aging/route.ts
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.8_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 1_
  
  - [~] 15.2 Promissory note endpoints
    - src/app/api/accounting/notes/route.ts
    - POST, GET /api/accounting/notes
    - src/app/api/accounting/notes/[id]/route.ts
    - GET, PUT /api/accounting/notes/:id
    - src/app/api/accounting/notes/[id]/status/route.ts
    - src/app/api/accounting/notes/[id]/endorse/route.ts
    - src/app/api/accounting/notes/aging/route.ts
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.8_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 1_
  
  - [~] 15.3 Credit card endpoints
    - src/app/api/accounting/credit-cards/route.ts
    - POST, GET /api/accounting/credit-cards
    - src/app/api/accounting/credit-cards/[id]/route.ts
    - GET, PUT /api/accounting/credit-cards/:id
    - src/app/api/accounting/credit-cards/[id]/expenses/route.ts
    - POST, GET /api/accounting/credit-cards/:id/expenses
    - src/app/api/accounting/credit-cards/[id]/payment/route.ts
    - POST /api/accounting/credit-cards/:id/payment
    - src/app/api/accounting/credit-cards/[id]/statement/route.ts
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.8, 18.9_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 1_


- [ ] 16. API Endpoints - Reminders, Approvals, Reports
  - [~] 16.1 Payment reminder endpoints
    - src/app/api/accounting/reminders/route.ts
    - POST, GET /api/accounting/reminders
    - src/app/api/accounting/reminders/upcoming/route.ts
    - src/app/api/accounting/reminders/overdue/route.ts
    - src/app/api/accounting/reminders/[id]/dismiss/route.ts
    - PUT /api/accounting/reminders/:id/dismiss
    - src/app/api/accounting/reminders/[id]/snooze/route.ts
    - PUT /api/accounting/reminders/:id/snooze
    - src/app/api/accounting/reminders/send/route.ts
    - _Requirements: 9.1, 9.6, 9.7_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 6_
  
  - [~] 16.2 Approval endpoints
    - src/app/api/accounting/approvals/pending/route.ts
    - src/app/api/accounting/approvals/[id]/approve/route.ts
    - POST /api/accounting/approvals/:id/approve
    - src/app/api/accounting/approvals/[id]/reject/route.ts
    - POST /api/accounting/approvals/:id/reject
    - src/app/api/accounting/approvals/history/route.ts
    - src/app/api/accounting/approvals/rules/route.ts
    - POST, GET /api/accounting/approvals/rules
    - _Requirements: 23.2, 23.4, 23.5, 23.6, 23.7_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 7_
  
  - [~] 16.3 Reporting endpoints
    - src/app/api/accounting/reports/dashboard/route.ts
    - src/app/api/accounting/reports/income-statement/route.ts
    - src/app/api/accounting/reports/cash-flow/route.ts
    - src/app/api/accounting/reports/expense-analysis/route.ts
    - src/app/api/accounting/reports/account-aging/route.ts
    - src/app/api/accounting/reports/cost-center/route.ts
    - src/app/api/accounting/reports/budget-vs-actual/route.ts
    - src/app/api/accounting/reports/tax-summary/route.ts
    - src/app/api/accounting/reports/export/route.ts
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 8.2_

- [ ] 17. API Endpoints - Currency, Period, Settings
  - [~] 17.1 Currency endpoints
    - src/app/api/accounting/currencies/rates/route.ts
    - GET, POST /api/accounting/currencies/rates
    - src/app/api/accounting/currencies/rates/[currency]/route.ts
    - GET /api/accounting/currencies/rates/:currency
    - src/app/api/accounting/currencies/fetch/route.ts
    - POST /api/accounting/currencies/fetch (kurları güncelle)
    - src/app/api/accounting/currencies/convert/route.ts
    - POST /api/accounting/currencies/convert
    - _Requirements: 19.1, 19.2, 19.3, 19.4_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 9_
  
  - [~] 17.2 Period closure endpoints
    - src/app/api/accounting/periods/close/route.ts
    - POST /api/accounting/periods/close
    - src/app/api/accounting/periods/reopen/route.ts
    - POST /api/accounting/periods/reopen
    - src/app/api/accounting/periods/route.ts
    - GET /api/accounting/periods
    - src/app/api/accounting/periods/[id]/route.ts
    - GET /api/accounting/periods/:id
    - _Requirements: 28.1, 28.2, 28.3, 28.4, 28.7_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 1_
  
  - [~] 17.3 Settings endpoints
    - src/app/api/accounting/settings/route.ts
    - GET, PUT /api/accounting/settings
    - Muhasebe ayarları yönetimi
    - _Requirements: Genel sistem ayarları_
    - _Estimated Time: 1 hour_
    - _Priority: Low_
    - _Dependencies: Task 1_

- [~] 18. Checkpoint - API Endpoints Tamamlandı
  - Tüm API endpoint'lerin testlerini çalıştır
  - Postman/Thunder Client ile manuel test
  - API dokümantasyonu kontrol
  - Kullanıcıya ilerleme raporu sun

- [ ] 19. UI Components - Dashboard ve Genel Bileşenler
  - [~] 19.1 Accounting Dashboard sayfası
    - src/app/dashboard/accounting/dashboard/page.tsx oluştur
    - Dashboard metrikleri (toplam gelir, gider, kar/zarar)
    - Güncel banka bakiyeleri widget
    - Yaklaşan ödemeler widget
    - Kategori bazlı gider dağılımı (pasta grafiği)
    - Aylık gelir-gider trendi (çizgi grafiği)
    - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7_
    - _Estimated Time: 4 hours_
    - _Priority: Critical_
    - _Dependencies: Task 16.3_
  
  - [~] 19.2 Shared accounting components
    - src/components/accounting/shared/amount-input.tsx
    - src/components/accounting/shared/currency-selector.tsx
    - src/components/accounting/shared/date-range-picker.tsx
    - src/components/accounting/shared/account-selector.tsx
    - src/components/accounting/shared/category-selector.tsx
    - src/components/accounting/shared/status-badge.tsx
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 2_
  
  - [~] 19.3 Navigation ve layout güncellemeleri
    - src/components/layout/sidebar.tsx'e muhasebe menüsü ekle
    - Muhasebe alt menü yapısı
    - İkon ve etiketler
    - _Estimated Time: 1 hour_
    - _Priority: High_
    - _Dependencies: None_


- [ ] 20. UI Components - Transaction Management
  - [~] 20.1 Transaction list sayfası
    - src/app/dashboard/accounting/transactions/page.tsx oluştur
    - Transaction listesi (DataTable)
    - Filtreleme (tarih, tutar, kategori, cari hesap, durum)
    - Sıralama ve pagination
    - Arama fonksiyonalitesi
    - Toplu işlem seçenekleri
    - _Requirements: 1.8, 2.8, 32.1, 32.2, 32.3, 32.4, 32.6_
    - _Estimated Time: 4 hours_
    - _Priority: Critical_
    - _Dependencies: Task 11, Task 19.2_
  
  - [~] 20.2 Transaction form bileşenleri
    - src/components/accounting/transactions/transaction-form.tsx
    - Gelen ödeme formu
    - Giden ödeme formu
    - Form validation (Zod + React Hook Form)
    - Cari hesap seçimi
    - Banka hesap seçimi
    - Kategori seçimi
    - Dosya yükleme
    - _Requirements: 1.1, 1.4, 2.1, 2.5_
    - _Estimated Time: 4 hours_
    - _Priority: Critical_
    - _Dependencies: Task 11, Task 19.2_
  
  - [~] 20.3 Transaction detail sayfası
    - src/app/dashboard/accounting/transactions/[id]/page.tsx
    - Transaction detay görünümü
    - Onay durumu ve geçmişi
    - İlişkili fatura bilgisi
    - Cari hesap hareketi
    - Audit log
    - Düzenleme ve silme butonları
    - _Requirements: 1.1, 2.3, 24.2, 24.3_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 11, Task 20.1_
  
  - [~] 20.4 Transaction onay bileşenleri
    - src/components/accounting/transactions/approval-panel.tsx
    - Onay bekleyen işlemler listesi
    - Onaylama/Reddetme butonları
    - Red nedeni modal
    - Onay geçmişi timeline
    - _Requirements: 23.2, 23.4, 23.5, 23.6, 23.7_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 11.2, Task 19.2_

- [ ] 21. UI Components - Invoice Management
  - [~] 21.1 Invoice list sayfası
    - src/app/dashboard/accounting/invoices/page.tsx oluştur
    - Fatura listesi (DataTable)
    - Filtreleme (tarih, cari hesap, durum, vade)
    - Vadesi geçmiş faturalar vurgulama
    - Fatura durumu badge'leri
    - _Requirements: 11.2, 11.5, 11.6_
    - _Estimated Time: 3 hours_
    - _Priority: Critical_
    - _Dependencies: Task 12, Task 19.2_
  
  - [~] 21.2 Invoice form ve detail
    - src/app/dashboard/accounting/invoices/new/page.tsx
    - src/app/dashboard/accounting/invoices/[id]/page.tsx
    - Fatura oluşturma formu
    - Fatura kalemleri yönetimi (dinamik form array)
    - KDV hesaplama
    - Toplam tutar hesaplama
    - Fatura detay görünümü
    - PDF önizleme ve indirme
    - _Requirements: 11.1, 11.2, 11.3, 11.7_
    - _Estimated Time: 4 hours_
    - _Priority: Critical_
    - _Dependencies: Task 12, Task 19.2_
  
  - [~] 21.3 Invoice payment bileşeni
    - src/components/accounting/invoices/payment-modal.tsx
    - Faturaya ödeme kaydetme modal
    - Kısmi ödeme desteği
    - Ödeme yöntemi seçimi
    - Kalan tutar hesaplama
    - _Requirements: 11.4_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 12.2, Task 19.2_

- [ ] 22. UI Components - Bank Management
  - [~] 22.1 Bank accounts list sayfası
    - src/app/dashboard/accounting/banks/page.tsx oluştur
    - Banka hesapları listesi
    - Hesap bakiyeleri özeti
    - Toplam bakiye gösterimi
    - Yeni hesap ekleme butonu
    - _Requirements: 7.1, 7.2, 7.8_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 13, Task 19.2_
  
  - [~] 22.2 Bank account detail ve movements
    - src/app/dashboard/accounting/banks/[id]/page.tsx
    - Hesap detay bilgileri
    - Banka hareketleri listesi
    - Hareket ekleme formu
    - Bakiye grafiği
    - _Requirements: 7.4, 7.9_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 13, Task 19.2_
  
  - [~] 22.3 Bank transfer bileşeni
    - src/components/accounting/banks/transfer-modal.tsx
    - Hesaplar arası transfer formu
    - Kaynak ve hedef hesap seçimi
    - Tutar ve açıklama
    - Transfer onay
    - _Requirements: 7.6, 7.7_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 13.2, Task 19.2_
  
  - [~] 22.4 Bank reconciliation bileşenleri
    - src/app/dashboard/accounting/banks/[id]/reconciliation/page.tsx
    - Mutabakat sayfası
    - Banka hareketleri import
    - Otomatik eşleştirme sonuçları
    - Manuel eşleştirme arayüzü
    - Eşleşmeyen hareketler listesi
    - Mutabakat raporu
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6_
    - _Estimated Time: 4 hours_
    - _Priority: High_
    - _Dependencies: Task 13.3, Task 19.2_


- [ ] 23. UI Components - Tax Management
  - [~] 23.1 Tax dashboard sayfası
    - src/app/dashboard/accounting/taxes/page.tsx oluştur
    - KDV özeti (hesaplanan, indirilecek, ödenecek)
    - Stopaj özeti
    - Vergi ödeme geçmişi
    - Beyanname dönemleri
    - _Requirements: 8.3, 8.4, 8.7_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 14.1, Task 19.2_
  
  - [~] 23.2 Tax reports bileşenleri
    - src/components/accounting/taxes/vat-report.tsx
    - src/components/accounting/taxes/withholding-report.tsx
    - KDV raporu tablosu
    - Stopaj raporu tablosu
    - Dönem seçici
    - Rapor dışa aktarma
    - _Requirements: 8.4, 8.7_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 14.1, Task 19.2_
  
  - [~] 23.3 Tax payment form
    - src/components/accounting/taxes/payment-form.tsx
    - Vergi ödemesi kaydetme formu
    - Vergi türü seçimi
    - Dönem seçimi
    - Tutar ve ödeme yöntemi
    - _Requirements: 8.6_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 14.1, Task 19.2_

- [ ] 24. UI Components - Expense, Cost Center, Budget
  - [~] 24.1 Expense categories sayfası
    - src/app/dashboard/accounting/expenses/categories/page.tsx
    - Kategori listesi (hiyerarşik tree view)
    - Kategori ekleme/düzenleme modal
    - Kategori bazlı gider özeti
    - _Requirements: 3.1, 3.2, 3.4_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 14.2, Task 19.2_
  
  - [~] 24.2 Expense analysis sayfası
    - src/app/dashboard/accounting/expenses/analysis/page.tsx
    - Kategori bazlı gider analizi
    - Gider dağılımı grafikleri (pasta, bar)
    - Dönemsel karşılaştırma
    - Trend analizi
    - _Requirements: 3.5, 3.8_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 14.2, Task 19.2_
  
  - [~] 24.3 Cost centers sayfası
    - src/app/dashboard/accounting/cost-centers/page.tsx
    - Masraf merkezi listesi
    - Masraf merkezi ekleme/düzenleme
    - Masraf merkezi bazlı gider özeti
    - _Requirements: 13.1, 13.2, 13.6_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 14.3, Task 19.2_
  
  - [~] 24.4 Cost center detail ve reports
    - src/app/dashboard/accounting/cost-centers/[id]/page.tsx
    - Masraf merkezi detayları
    - Masraf merkezi giderleri
    - Masraf merkezi raporu
    - Bütçe vs gerçekleşen karşılaştırması
    - _Requirements: 13.6, 13.7, 13.8_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 14.3, Task 19.2_
  
  - [~] 24.5 Budget management sayfası
    - src/app/dashboard/accounting/budgets/page.tsx
    - Bütçe listesi
    - Bütçe oluşturma/düzenleme formu
    - Bütçe kullanım oranları
    - Bütçe uyarıları
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_
    - _Estimated Time: 3.5 hours_
    - _Priority: High_
    - _Dependencies: Task 14.4, Task 19.2_
  
  - [~] 24.6 Budget performance bileşenleri
    - src/components/accounting/budgets/performance-chart.tsx
    - src/components/accounting/budgets/utilization-gauge.tsx
    - Bütçe performans grafikleri
    - Kullanım oranı göstergesi
    - Bütçe vs gerçekleşen karşılaştırma
    - _Requirements: 14.7, 14.9_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 14.4, Task 19.2_

- [ ] 25. UI Components - Check, Note, Credit Card
  - [~] 25.1 Checks management sayfası
    - src/app/dashboard/accounting/checks/page.tsx
    - Çek listesi (alınan/verilen)
    - Çek durumu filtreleme
    - Vadesi yaklaşan çekler
    - Çek ekleme/düzenleme formu
    - _Requirements: 17.1, 17.2, 17.3, 17.7_
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 15.1, Task 19.2_
  
  - [~] 25.2 Check detail ve operations
    - src/app/dashboard/accounting/checks/[id]/page.tsx
    - Çek detayları
    - Durum güncelleme
    - Ciro işlemi
    - Çek geçmişi
    - _Requirements: 17.3, 17.4, 17.5_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 15.1, Task 19.2_
  
  - [~] 25.3 Promissory notes sayfası
    - src/app/dashboard/accounting/notes/page.tsx
    - Senet listesi (alınan/verilen)
    - Senet durumu filtreleme
    - Vadesi yaklaşan senetler
    - Senet ekleme/düzenleme formu
    - _Requirements: 17.1, 17.2, 17.3, 17.7_
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 15.2, Task 19.2_
  
  - [~] 25.4 Credit cards sayfası
    - src/app/dashboard/accounting/credit-cards/page.tsx
    - Kredi kartı listesi
    - Kart limitleri ve kullanım oranları
    - Kart ekleme/düzenleme
    - _Requirements: 18.1, 18.2, 18.6_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 15.3, Task 19.2_
  
  - [~] 25.5 Credit card detail ve expenses
    - src/app/dashboard/accounting/credit-cards/[id]/page.tsx
    - Kart detayları
    - Harcama listesi
    - Harcama ekleme formu
    - Ödeme kaydetme
    - Aylık ekstre
    - _Requirements: 18.3, 18.4, 18.5, 18.8, 18.9_
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 15.3, Task 19.2_


- [ ] 26. UI Components - Reminders ve Reports
  - [~] 26.1 Payment reminders sayfası
    - src/app/dashboard/accounting/reminders/page.tsx
    - Hatırlatma listesi
    - Yaklaşan hatırlatmalar
    - Gecikmiş hatırlatmalar
    - Hatırlatma oluşturma formu
    - Hatırlatma kapatma/erteleme
    - _Requirements: 9.1, 9.6, 9.8_
    - _Estimated Time: 3 hours_
    - _Priority: High_
    - _Dependencies: Task 16.1, Task 19.2_
  
  - [~] 26.2 Reports sayfası
    - src/app/dashboard/accounting/reports/page.tsx
    - Rapor kategorileri menüsü
    - Gelir-gider tablosu
    - Nakit akış raporu
    - Gider analizi
    - Cari hesap yaşlandırma
    - Masraf merkezi raporu
    - Bütçe vs gerçekleşen
    - Vergi özeti
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6_
    - _Estimated Time: 5 hours_
    - _Priority: High_
    - _Dependencies: Task 16.3, Task 19.2_
  
  - [~] 26.3 Report export bileşenleri
    - src/components/accounting/reports/export-menu.tsx
    - PDF dışa aktarma
    - Excel dışa aktarma
    - Rapor önizleme
    - _Requirements: 16.7, 31.1_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 16.3, Task 19.2_

- [ ] 27. UI Components - Settings ve Period Closure
  - [~] 27.1 Accounting settings sayfası
    - src/app/dashboard/accounting/settings/page.tsx
    - Genel ayarlar (varsayılan para birimi, mali yıl başlangıcı)
    - KDV ayarları (varsayılan oran)
    - Onay ayarları (onay eşiği)
    - Hatırlatma ayarları
    - Bütçe ayarları
    - Döviz ayarları
    - _Requirements: Sistem ayarları_
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 17.3, Task 19.2_
  
  - [~] 27.2 Period closure sayfası
    - src/app/dashboard/accounting/periods/page.tsx
    - Dönem listesi
    - Dönem kapama formu
    - Dönem açma (yeniden açma)
    - Dönem özeti
    - Kapama kontrolleri
    - _Requirements: 28.1, 28.2, 28.3, 28.4, 28.5, 28.7_
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 17.2, Task 19.2_

- [~] 28. Checkpoint - UI Components Tamamlandı
  - Tüm UI component'lerin görsel testlerini yap
  - Responsive tasarım kontrolü (mobil, tablet, desktop)
  - Accessibility kontrolü
  - Kullanıcıya demo sun

- [ ] 29. Entegrasyon ve Otomasyon
  - [~] 29.1 Cari hesap entegrasyonu
    - Mevcut cariler tablosu ile entegrasyon
    - Transaction oluşturulduğunda cari_movements'a kayıt
    - Cari hesap bakiye güncelleme
    - Cari hesap profil sayfasına muhasebe sekmesi ekleme
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.8_
    - _Estimated Time: 3 hours_
    - _Priority: Critical_
    - _Dependencies: Task 3_
  
  - [~] 29.2 Sevkiyat modülü entegrasyonu
    - Sevkiyat faturası oluşturulduğunda otomatik muhasebe kaydı
    - Fatura tutarı ve KDV hesaplama
    - Cari hesap otomatik ilişkilendirme
    - _Requirements: 22.1_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 3, Task 12_
  
  - [~] 29.3 Personel modülü entegrasyonu
    - Maaş ödemesi yapıldığında otomatik muhasebe kaydı
    - Personel gideri kategorisi
    - Stopaj hesaplama
    - _Requirements: 4.1, 4.2, 4.3, 22.1_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 3, Task 4_
  
  - [~] 29.4 Hatırlatma cron job
    - Günlük hatırlatma kontrolü cron job
    - Vade tarihine göre hatırlatma gönderme
    - E-posta ve bildirim entegrasyonu
    - _Requirements: 9.2, 9.3, 9.4_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 6_
  
  - [~] 29.5 Döviz kuru otomatik güncelleme
    - Günlük döviz kuru çekme cron job
    - TCMB API entegrasyonu
    - Hata durumunda bildirim
    - _Requirements: 19.1_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 9_
  
  - [~] 29.6 Entegrasyon testleri
    - Cari hesap entegrasyon testleri
    - Sevkiyat modülü entegrasyon testleri
    - Personel modülü entegrasyon testleri
    - End-to-end entegrasyon senaryoları
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 29.1, 29.2, 29.3_

- [ ] 30. Güvenlik ve Yetkilendirme
  - [~] 30.1 Rol bazlı yetkilendirme
    - Muhasebe modülü için rol tanımları
    - Permission middleware oluştur
    - API endpoint'lere yetki kontrolü ekle
    - UI'da yetki bazlı görünürlük kontrolü
    - _Requirements: 34.1, 34.2, 34.3, 34.4, 34.5, 34.8_
    - _Estimated Time: 3 hours_
    - _Priority: Critical_
    - _Dependencies: Task 11-17_
  
  - [~] 30.2 Audit logging sistemi
    - Transaction audit log implementasyonu
    - Kullanıcı, IP, tarih bilgisi kaydetme
    - Değişiklik geçmişi (old/new values)
    - Audit log görüntüleme UI
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.7_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 3_
  
  - [~] 30.3 Veri şifreleme
    - Hassas finansal verilerin şifrelenmesi
    - Banka hesap numarası şifreleme
    - Kredi kartı bilgileri şifreleme
    - _Requirements: 24.8, 27.1_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 1_


- [ ] 31. Performans Optimizasyonu
  - [~] 31.1 Database indexing
    - Transaction tablosu için indeksler (date, status, currentAccountId)
    - Invoice tablosu için indeksler (date, status, currentAccountId)
    - BankAccount ve BankMovement indeksleri
    - Composite indeksler
    - _Requirements: 33.3_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 1_
  
  - [~] 31.2 Query optimization
    - Prisma query optimizasyonu
    - Select field'ları optimize et
    - Include/select stratejisi
    - Pagination implementasyonu (cursor-based)
    - _Requirements: 33.1, 33.4_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 11-17_
  
  - [~] 31.3 Caching stratejisi
    - Redis entegrasyonu (opsiyonel)
    - Dashboard metrikleri cache
    - Döviz kurları cache
    - Cache invalidation stratejisi
    - _Requirements: 33.5_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 8, Task 9_
  
  - [~] 31.4 Background jobs
    - Büyük raporlar için background job
    - Rapor hazır olduğunda bildirim
    - Job queue implementasyonu
    - _Requirements: 33.2_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 8.2_

- [ ] 32. Bildirim Sistemi
  - [~] 32.1 Bildirim servisi
    - src/lib/services/accounting/notification-service.ts oluştur
    - E-posta bildirim fonksiyonu
    - Sistem içi bildirim fonksiyonu
    - Bildirim şablonları
    - _Requirements: 29.1, 29.2_
    - _Estimated Time: 2.5 hours_
    - _Priority: High_
    - _Dependencies: Task 1_
  
  - [~] 32.2 Bildirim tetikleyicileri
    - Bütçe aşımı bildirimi
    - Ödeme vadesi bildirimi
    - Onay bekleyen işlem bildirimi
    - Büyük tutarlı işlem bildirimi
    - _Requirements: 29.3, 29.4, 29.5_
    - _Estimated Time: 2 hours_
    - _Priority: High_
    - _Dependencies: Task 32.1_
  
  - [~] 32.3 Bildirim tercihleri UI
    - Kullanıcı bildirim ayarları sayfası
    - Bildirim kanalları (e-posta, sistem)
    - Bildirim türleri seçimi
    - _Requirements: 29.2, 29.8_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 32.1_

- [ ] 33. Arama ve Filtreleme
  - [~] 33.1 Gelişmiş arama implementasyonu
    - Full-text search (PostgreSQL)
    - Transaction'larda arama
    - Invoice'larda arama
    - Arama sonuçları highlight
    - _Requirements: 32.1_
    - _Estimated Time: 2.5 hours_
    - _Priority: Medium_
    - _Dependencies: Task 11, Task 12_
  
  - [~] 33.2 Filtreleme sistemi
    - Çoklu kriter filtreleme
    - Tutar aralığı filtresi
    - Tarih aralığı filtresi (preset'ler)
    - Kayıtlı filtreler
    - Filtre geçmişi
    - _Requirements: 32.2, 32.3, 32.4, 32.5, 32.8_
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 20.1, Task 21.1_
  
  - [~] 33.3 Sıralama ve dışa aktarma
    - Sıralama fonksiyonalitesi
    - Arama sonuçlarını dışa aktarma
    - _Requirements: 32.6, 32.7_
    - _Estimated Time: 1.5 hours_
    - _Priority: Low_
    - _Dependencies: Task 33.1, Task 33.2_

- [ ] 34. Dokümantasyon ve Yardım
  - [~] 34.1 API dokümantasyonu
    - API endpoint'lerin dokümantasyonu
    - Request/Response örnekleri
    - Error code'lar ve açıklamaları
    - Postman collection
    - _Requirements: 35.2_
    - _Estimated Time: 2 hours_
    - _Priority: Medium_
    - _Dependencies: Task 11-17_
  
  - [~] 34.2 Kullanıcı dokümantasyonu
    - Kullanım kılavuzu (Markdown)
    - Ekran görüntüleri
    - Adım adım rehberler
    - FAQ bölümü
    - _Requirements: 35.1, 35.2, 35.3_
    - _Estimated Time: 3 hours_
    - _Priority: Low_
    - _Dependencies: Task 19-27_
  
  - [~] 34.3 Contextual help
    - Her ekran için yardım butonları
    - Tooltip'ler
    - Onboarding tour (intro.js veya benzeri)
    - _Requirements: 35.1, 35.4, 35.5_
    - _Estimated Time: 2 hours_
    - _Priority: Low_
    - _Dependencies: Task 19-27_

- [ ] 35. Test Coverage ve Quality Assurance
  - [~] 35.1 Unit test coverage
    - Tüm service'ler için unit test
    - Edge case testleri
    - Error handling testleri
    - Test coverage %80+ hedefi
    - _Estimated Time: 4 hours_
    - _Priority: Medium_
    - _Dependencies: Task 3-9_
  
  - [~] 35.2 Integration test suite
    - API endpoint integration testleri
    - Database transaction testleri
    - Modül arası entegrasyon testleri
    - _Estimated Time: 3 hours_
    - _Priority: Medium_
    - _Dependencies: Task 11-17, Task 29_
  
  - [~] 35.3 E2E test senaryoları
    - Kritik kullanıcı akışları için E2E testler
    - Ödeme oluşturma → Onay → Tamamlama
    - Fatura oluşturma → Ödeme → Kapama
    - Banka mutabakat akışı
    - _Estimated Time: 3 hours_
    - _Priority: Low_
    - _Dependencies: Task 19-27_

- [~] 36. Final Checkpoint ve Deployment Hazırlığı
  - Tüm testleri çalıştır (unit, integration, E2E)
  - Code review ve refactoring
  - Performance testleri
  - Security audit
  - Database migration'ları production'a hazırla
  - Environment variables kontrolü
  - Deployment checklist oluştur
  - Kullanıcıya final demo sun
  - Feedback topla ve gerekli düzeltmeleri yap

## Notes

- **Kritik Bağımlılıklar**: Task 1 (Database Schema) tüm diğer task'lar için temel oluşturur
- **Paralel Çalışma**: Task 11-17 (API Endpoints) birbirinden bağımsız olarak paralel geliştirilebilir
- **Paralel Çalışma**: Task 19-27 (UI Components) API'ler tamamlandıktan sonra paralel geliştirilebilir
- **Test Task'ları**: "*" ile işaretli task'lar opsiyoneldir ve MVP için atlanabilir
- **Checkpoint'ler**: Task 10, 18, 28, 36 kullanıcı ile etkileşim ve ilerleme kontrolü için kritiktir
- **Tahmini Toplam Süre**: ~180-200 saat (test task'ları dahil)
- **MVP Süresi**: ~140-160 saat (test task'ları hariç)

## Priority Levels

- **Critical**: Sistemin temel işlevselliği için gerekli
- **High**: Önemli özellikler, erken tamamlanmalı
- **Medium**: İkincil özellikler, MVP sonrası eklenebilir
- **Low**: Nice-to-have özellikler, son aşamada eklenebilir

## Success Criteria

Her task için başarı kriterleri:
- Kod hatasız çalışıyor
- Type safety sağlanmış (TypeScript)
- Validation yapılmış (Zod)
- Error handling eklenmiş
- Temel testler yazılmış (opsiyonel task'lar hariç)
- Dokümantasyon eklenmiş (JSDoc comments)
- Code review yapılmış
