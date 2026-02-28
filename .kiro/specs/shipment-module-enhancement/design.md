# Tasarım Dokümanı — Sevkiyat Modülü Geliştirme

## Genel Bakış

Bu tasarım, ParetoERP'nin mevcut sevkiyat modülünü temel CRUD yapısından profesyonel düzeyde bir merkezi veri dağıtım hub'ına dönüştürmeyi hedefler. Mevcut sistem zaten `Shipment`, `ShipmentItem`, `ShipmentTracking`, `ShipmentApproval`, `ShipmentCost`, `StockReservation` modellerini ve temel stok/cari entegrasyonunu (`processShipmentIntegration`) içermektedir.

Geliştirme kapsamında:
- Mevcut tek sayfalık form → 5 adımlı wizard arayüzüne dönüştürülecek
- Mevcut `processShipmentIntegration` fonksiyonu → kapsamlı `EntegrasyonServisi` servis katmanına genişletilecek
- Onay akışı, otomatik belge üretimi, maliyet analizi, planlama takvimi, bildirim sistemi eklenecek
- Toplu işlem, şablon, gelişmiş filtreleme ve dashboard özellikleri eklenecek

### Temel Tasarım Kararları

1. **Servis Katmanı Mimarisi**: API route'ları doğrudan DB sorguları yerine servis fonksiyonları çağıracak. Bu sayede iş mantığı yeniden kullanılabilir ve test edilebilir olacak.
2. **Transaction-First Yaklaşım**: Tüm çapraz modül işlemleri PostgreSQL transaction'ları içinde çalışacak. Mevcut `getDbClient()` + raw SQL pattern'i korunacak.
3. **Event-Driven Entegrasyon**: Sevkiyat durum değişiklikleri bir `ShipmentEventHandler` üzerinden tetiklenecek, her modül entegrasyonu bağımsız olarak çalışacak.
4. **Mevcut Yapıya Uyum**: Prisma schema'daki mevcut modeller (ShipmentTracking, ShipmentApproval, ShipmentCost, StockReservation) korunacak ve genişletilecek.

## Mimari

### Katmanlı Mimari

```mermaid
graph TB
    subgraph "Frontend - Next.js App Router"
        WZ[Wizard Bileşeni<br/>5 Adım]
        DP[Detay Sayfası<br/>7 Sekme]
        DB[Dashboard]
        CAL[Takvim Görünümü]
        LST[Liste & Filtre]
    end

    subgraph "API Katmanı - Route Handlers"
        SA[/api/shipments]
        SAP[/api/shipments/approve]
        SB[/api/shipments/bulk]
        ST[/api/shipments/templates]
        SD[/api/shipments/dashboard]
        SR[/api/shipments/reports]
        SC[/api/shipments/calendar]
    end

    subgraph "Servis Katmanı"
        SS[ShipmentService]
        ES[EntegrasyonServisi]
        AS[OnayServisi]
        BU[BelgeUretici]
        MH[MaliyetHesaplayici]
        BS[BildirimServisi]
        SM[StokMotoru]
    end

    subgraph "Veritabanı - PostgreSQL/Neon"
        SHP[(shipments)]
        SI[(shipment_items)]
        STR[(shipment_trackings)]
        SAT[(shipment_approvals)]
        SCT[(shipment_costs)]
        SRV[(stock_reservations)]
        IL[(integration_logs)]
        NL[(notification_logs)]
        AL[(audit_logs)]
        TPL[(shipment_templates)]
        WB[(waybills)]
    end

    WZ --> SA
    DP --> SA
    DB --> SD
    CAL --> SC
    LST --> SA

    SA --> SS
    SAP --> AS
    SB --> SS
    ST --> SS
    SD --> SS
    SR --> SS
    SC --> SS

    SS --> ES
    SS --> AS
    SS --> BU
    SS --> MH
    SS --> BS
    SS --> SM

    SS --> SHP
    SS --> SI
    ES --> IL
    AS --> SAT
    BU --> WB
    MH --> SCT
    BS --> NL
    SM --> SRV
    SS --> AL
    SS --> STR
    SS --> TPL
```

### Durum Makinesi

Sevkiyat yaşam döngüsü aşağıdaki durum makinesini takip eder:

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Oluşturuldu
    DRAFT --> PLANNED: Kaydedildi
    PLANNED --> PENDING_APPROVAL: Onay Gerekli
    PLANNED --> APPROVED: Onay Gerekmez
    PENDING_APPROVAL --> APPROVED: Onaylandı
    PENDING_APPROVAL --> REJECTED: Reddedildi
    REJECTED --> DRAFT: Düzenlendi
    APPROVED --> IN_TRANSIT: Yola Çıktı
    IN_TRANSIT --> DELIVERED: Teslim Edildi
    IN_TRANSIT --> DELAYED: Gecikti
    DELAYED --> IN_TRANSIT: Devam Etti
    DELAYED --> DELIVERED: Teslim Edildi
    PLANNED --> CANCELLED: İptal
    APPROVED --> CANCELLED: İptal
    DELIVERED --> [*]
    CANCELLED --> [*]
```

**Not**: Mevcut `ShipmentStatus` enum'u (`PLANNED`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED`) genişletilerek `DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `DELAYED` durumları eklenecektir.


## Bileşenler ve Arayüzler

### 1. ShipmentService (`src/lib/services/shipment-service.ts`)

Ana sevkiyat iş mantığı servisi. Tüm CRUD ve durum geçiş işlemlerini yönetir.

```typescript
interface ShipmentService {
  // CRUD
  createShipment(data: CreateShipmentInput): Promise<Shipment>
  updateShipment(id: string, data: UpdateShipmentInput): Promise<Shipment>
  deleteShipment(id: string): Promise<void>
  getShipment(id: string): Promise<ShipmentDetail>
  listShipments(filters: ShipmentFilters): Promise<PaginatedResult<Shipment>>

  // Durum Yönetimi
  changeStatus(id: string, newStatus: ShipmentStatus, userId: string, notes?: string): Promise<Shipment>

  // Toplu İşlemler
  bulkChangeStatus(ids: string[], newStatus: ShipmentStatus, userId: string): Promise<BulkOperationResult>

  // Şablonlar
  saveAsTemplate(shipmentId: string, templateName: string): Promise<ShipmentTemplate>
  createFromTemplate(templateId: string, overrides: Partial<CreateShipmentInput>): Promise<Shipment>
  listTemplates(): Promise<ShipmentTemplate[]>
  deleteTemplate(id: string): Promise<void>

  // Dashboard & Raporlama
  getDashboardStats(): Promise<DashboardStats>
  getCalendarData(startDate: Date, endDate: Date): Promise<CalendarEvent[]>
  getFilteredReport(filters: ShipmentFilters): Promise<ReportData>
  getAccountReport(cariId: string): Promise<AccountShipmentReport>
  getMonthlyPerformance(year: number, month: number): Promise<MonthlyPerformance>
}
```

### 2. EntegrasyonServisi (`src/lib/services/integration-service.ts`)

Çapraz modül entegrasyonlarını yöneten servis. Mevcut `processShipmentIntegration` fonksiyonunun genişletilmiş hali.

```typescript
interface EntegrasyonServisi {
  // Stok Entegrasyonu
  processStockMovement(shipment: Shipment, items: ShipmentItem[]): Promise<IntegrationResult>

  // Cari Hesap Entegrasyonu
  processCariMovement(shipment: Shipment): Promise<IntegrationResult>

  // Üretim Entegrasyonu
  updateProductionStatus(shipment: Shipment, productionId: string): Promise<IntegrationResult>

  // Laboratuvar Entegrasyonu
  createLabTestRequest(shipment: Shipment, items: ShipmentItem[]): Promise<IntegrationResult>

  // Araç/Sürücü Entegrasyonu
  updateVehicleStatus(vehicleId: string, status: string): Promise<IntegrationResult>
  updateDriverHistory(driverId: string, shipment: Shipment): Promise<IntegrationResult>

  // Toplu Entegrasyon
  processAllIntegrations(shipment: Shipment, newStatus: ShipmentStatus): Promise<IntegrationResult[]>

  // Log
  getIntegrationLogs(shipmentId: string): Promise<IntegrationLog[]>
}
```

### 3. OnayServisi (`src/lib/services/approval-service.ts`)

```typescript
interface OnayServisi {
  checkApprovalRequired(shipment: Shipment): boolean
  requestApproval(shipmentId: string, approverUserId: string): Promise<ShipmentApproval>
  approve(approvalId: string, userId: string, notes?: string): Promise<ShipmentApproval>
  reject(approvalId: string, userId: string, reason: string): Promise<ShipmentApproval>
  getApprovalStatus(shipmentId: string): Promise<ShipmentApproval[]>
  checkEscalation(): Promise<void> // 24 saat kontrolü
}
```

### 4. BelgeUretici (`src/lib/services/document-generator.ts`)

```typescript
interface BelgeUretici {
  generateWaybill(shipment: Shipment, type: 'GIRIS' | 'CIKIS'): Promise<WaybillRecord>
  generateDeliveryReceipt(shipment: Shipment): Promise<DocumentRecord>
  generatePDF(documentId: string): Promise<Buffer>
  getShipmentDocuments(shipmentId: string): Promise<DocumentRecord[]>
}
```

### 5. MaliyetHesaplayici (`src/lib/services/cost-calculator.ts`)

```typescript
interface MaliyetHesaplayici {
  addCostItem(shipmentId: string, cost: CostInput): Promise<ShipmentCost>
  calculateTotals(shipmentId: string): Promise<CostSummary>
  calculateDeviation(shipmentId: string): Promise<CostDeviation>
  getCostBreakdown(shipmentId: string): Promise<CostBreakdown>
}

interface CostSummary {
  totalCost: number
  costPerUnit: number
  costPerKg: number
  items: ShipmentCost[]
}

interface CostDeviation {
  estimatedCost: number
  actualCost: number
  difference: number
  deviationPercentage: number
}
```

### 6. BildirimServisi (`src/lib/services/notification-service.ts`)

```typescript
interface BildirimServisi {
  notifyStatusChange(shipment: Shipment, oldStatus: string, newStatus: string): Promise<void>
  notifyDelay(shipment: Shipment): Promise<void>
  notifyApprovalRequired(shipment: Shipment, approverIds: string[]): Promise<void>
  notifyRejection(shipment: Shipment, reason: string): Promise<void>
  notifyEscalation(shipment: Shipment, escalationUserId: string): Promise<void>
  getNotificationLog(shipmentId: string): Promise<NotificationLog[]>
}
```

### 7. StokMotoru (`src/lib/services/stock-engine.ts`)

```typescript
interface StokMotoru {
  createReservation(shipmentId: string, items: ReservationInput[]): Promise<StockReservation[]>
  releaseReservation(shipmentId: string): Promise<void>
  convertReservationToMovement(shipmentId: string): Promise<void>
  getAvailableStock(productId: string, warehouseId?: string): Promise<StockAvailability>
  checkStockSufficiency(items: StockCheckInput[]): Promise<StockCheckResult[]>
}

interface StockAvailability {
  totalStock: number
  reservedStock: number
  availableStock: number
}
```

### Frontend Bileşenleri

#### Wizard Bileşeni (`src/components/shipment/wizard/`)

```
shipment-wizard.tsx          - Ana wizard container, adım yönetimi
step-type-and-cari.tsx       - Adım 1: Tür ve Cari Seçimi
step-products.tsx            - Adım 2: Ürün Ekleme (stok bilgisi ile)
step-logistics.tsx           - Adım 3: Lojistik Bilgileri
step-documents-cost.tsx      - Adım 4: Belge ve Maliyet
step-summary.tsx             - Adım 5: Özet ve Onay
```

#### Detay Sayfası (`src/components/shipment/detail/`)

```
shipment-detail.tsx          - Ana detay container, sekme yönetimi
tab-general.tsx              - Genel Bilgiler sekmesi
tab-products.tsx             - Ürünler sekmesi
tab-logistics.tsx            - Lojistik sekmesi
tab-documents.tsx            - Belgeler sekmesi
tab-cost.tsx                 - Maliyet sekmesi
tab-timeline.tsx             - Zaman Çizelgesi sekmesi
tab-integration-logs.tsx     - Entegrasyon Logları sekmesi
```

#### Dashboard ve Takvim

```
shipment-dashboard.tsx       - Dashboard kartları ve grafikler
shipment-calendar.tsx        - Takvim görünümü (günlük/haftalık/aylık)
shipment-filters.tsx         - Gelişmiş filtreleme paneli
```

## Veri Modelleri

### Mevcut Modellerin Genişletilmesi

#### ShipmentStatus Enum Genişletme

Mevcut enum'a yeni durumlar eklenir:

```prisma
enum ShipmentStatus {
  DRAFT              // Yeni: Taslak
  PLANNED
  PENDING_APPROVAL   // Yeni: Onay Bekliyor
  APPROVED           // Yeni: Onaylandı
  REJECTED           // Yeni: Reddedildi
  IN_TRANSIT
  DELAYED            // Yeni: Gecikmiş
  DELIVERED
  CANCELLED
  INTEGRATION_ERROR  // Yeni: Entegrasyon Hatası
}
```

#### Shipment Modeli Genişletme

Mevcut `Shipment` modeline eklenen alanlar:

```prisma
model Shipment {
  // ... mevcut alanlar korunur ...

  // Yeni Alanlar
  templateId          String?           // Şablondan oluşturulduysa
  productionId        String?           // Bağlı üretim emri
  rejectionReason     String?           // Red nedeni
  expectedDeliveryDate DateTime?        // Beklenen teslimat tarihi
  actualDeliveryDate  DateTime?         // Gerçek teslimat tarihi
  createdBy           String?           // Oluşturan kullanıcı

  // Yeni İlişkiler
  template            ShipmentTemplate? @relation(fields: [templateId], references: [id])
  production          Production?       @relation(fields: [productionId], references: [id])
  documents           ShipmentDocument[]
  auditLogs           ShipmentAuditLog[]
  notifications       NotificationLog[]
}
```

### Yeni Modeller

#### ShipmentTemplate

```prisma
model ShipmentTemplate {
  id              String    @id @default(cuid())
  name            String
  description     String?
  type            ShipmentType
  cariId          String?
  origin          String?
  destination     String?
  vehicleId       String?
  logisticCompanyId String?
  priority        ShipmentPriority @default(NORMAL)
  items           Json?     // Ürün listesi JSON olarak
  costItems       Json?     // Maliyet kalemleri JSON olarak
  isActive        Boolean   @default(true)
  usageCount      Int       @default(0)
  createdBy       String
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  shipments       Shipment[]

  @@map("shipment_templates")
}
```

#### IntegrationLog

```prisma
model IntegrationLog {
  id              String    @id @default(cuid())
  shipmentId      String
  module          String    // 'stock', 'cari', 'production', 'laboratory', 'vehicle', 'personnel'
  action          String    // 'stock_movement', 'cari_movement', 'lab_request', vb.
  status          IntegrationStatus // SUCCESS, FAILED, PENDING, RETRYING
  requestData     Json?
  responseData    Json?
  errorMessage    String?
  retryCount      Int       @default(0)
  maxRetries      Int       @default(3)
  lastRetryAt     DateTime?
  createdAt       DateTime  @default(now())
  shipment        Shipment  @relation(fields: [shipmentId], references: [id], onDelete: Cascade)

  @@map("integration_logs")
}

enum IntegrationStatus {
  SUCCESS
  FAILED
  PENDING
  RETRYING
}
```

#### NotificationLog

```prisma
model NotificationLog {
  id              String    @id @default(cuid())
  shipmentId      String?
  userId          String
  type            NotificationType
  title           String
  message         String
  isRead          Boolean   @default(false)
  readAt          DateTime?
  createdAt       DateTime  @default(now())
  shipment        Shipment? @relation(fields: [shipmentId], references: [id])

  @@map("notification_logs")
}

enum NotificationType {
  STATUS_CHANGE
  DELAY_WARNING
  APPROVAL_REQUEST
  APPROVAL_RESULT
  ESCALATION
  INTEGRATION_ERROR
}
```

#### ShipmentAuditLog

```prisma
model ShipmentAuditLog {
  id              String    @id @default(cuid())
  shipmentId      String
  action          String    // 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE'
  oldValues       Json?
  newValues       Json?
  userId          String
  userName        String
  ipAddress       String?
  createdAt       DateTime  @default(now())
  shipment        Shipment  @relation(fields: [shipmentId], references: [id], onDelete: Cascade)

  @@map("shipment_audit_logs")
}
```

#### ShipmentDocument

```prisma
model ShipmentDocument {
  id              String    @id @default(cuid())
  shipmentId      String
  documentType    ShipmentDocumentType // WAYBILL, DELIVERY_RECEIPT, DISPATCH_NOTE
  documentNumber  String    @unique
  title           String
  filePath        String?
  status          DocumentStatus @default(DRAFT)
  generatedAt     DateTime  @default(now())
  shipment        Shipment  @relation(fields: [shipmentId], references: [id], onDelete: Cascade)

  @@map("shipment_documents")
}

enum ShipmentDocumentType {
  WAYBILL
  DELIVERY_RECEIPT
  DISPATCH_NOTE
}
```

### API Route Yapısı

| Route | Method | Açıklama |
|-------|--------|----------|
| `/api/shipments` | GET | Filtrelenmiş sevkiyat listesi |
| `/api/shipments` | POST | Yeni sevkiyat oluştur |
| `/api/shipments/[id]` | GET | Sevkiyat detayı |
| `/api/shipments/[id]` | PUT | Sevkiyat güncelle |
| `/api/shipments/[id]` | DELETE | Sevkiyat sil |
| `/api/shipments/[id]/status` | PUT | Durum değiştir |
| `/api/shipments/[id]/approve` | POST | Onayla/Reddet |
| `/api/shipments/[id]/documents` | GET | Belgeleri listele |
| `/api/shipments/[id]/documents/pdf` | GET | PDF indir |
| `/api/shipments/[id]/costs` | GET/POST | Maliyet kalemleri |
| `/api/shipments/[id]/timeline` | GET | Zaman çizelgesi |
| `/api/shipments/[id]/integration-logs` | GET | Entegrasyon logları |
| `/api/shipments/bulk` | POST | Toplu durum güncelleme |
| `/api/shipments/templates` | GET/POST | Şablon CRUD |
| `/api/shipments/templates/[id]` | PUT/DELETE | Şablon güncelle/sil |
| `/api/shipments/dashboard` | GET | Dashboard istatistikleri |
| `/api/shipments/calendar` | GET | Takvim verileri |
| `/api/shipments/reports/account` | GET | Cari bazlı rapor |
| `/api/shipments/reports/monthly` | GET | Aylık performans raporu |
| `/api/shipments/reports/export` | GET | Excel/PDF dışa aktarma |

### Sayfa Yapısı

| Sayfa | Route | Açıklama |
|-------|-------|----------|
| Dashboard | `/dashboard/shipment` | Ana sayfa, dashboard kartları |
| Liste | `/dashboard/shipment/list` | Filtrelenmiş sevkiyat listesi |
| Yeni Sevkiyat | `/dashboard/shipment/new` | 5 adımlı wizard |
| Detay | `/dashboard/shipment/[id]` | 7 sekmeli detay sayfası |
| Takvim | `/dashboard/shipment/calendar` | Planlama takvimi |
| Şablonlar | `/dashboard/shipment/templates` | Şablon yönetimi |
| Raporlar | `/dashboard/shipment/reports` | Raporlama sayfası |

## Doğruluk Özellikleri (Correctness Properties)

*Bir doğruluk özelliği (property), sistemin tüm geçerli çalışmalarında doğru olması gereken bir davranış veya karakteristiktir. Özellikler, insan tarafından okunabilir spesifikasyonlar ile makine tarafından doğrulanabilir doğruluk garantileri arasında köprü görevi görür.*

### Property 1: Sevkiyat kodu benzersizliği ve format doğruluğu

*Herhangi bir* sevkiyat oluşturulduğunda, üretilen sevkiyat kodu `SEV-YYYYMMDD-XXXX` formatına uygun olmalı ve aynı gün içinde oluşturulan tüm sevkiyat kodları birbirinden farklı olmalıdır.

**Validates: Requirements 1.6**

### Property 2: Giden mal stok yeterliliği doğrulaması

*Herhangi bir* giden mal (GIDEN) sevkiyatında, *herhangi bir* ürün için girilen miktar o ürünün kullanılabilir stok miktarını aşıyorsa, sistem sevkiyat oluşturmayı reddetmeli veya uyarı döndürmelidir.

**Validates: Requirements 1.3**

### Property 3: Zorunlu alan doğrulaması

*Herhangi bir* sevkiyat verisi için, zorunlu alanlardan (tür, cari, çıkış noktası, varış noktası, sevk tarihi, en az bir ürün) herhangi biri boşsa, kaydetme işlemi reddedilmelidir.

**Validates: Requirements 1.5**

### Property 4: Teslimde stok hareketi ve cari hareket oluşturma

*Herhangi bir* sevkiyat "Teslim Edildi" durumuna geçtiğinde, (a) stok modülünde doğru yönde (gelen=giriş, giden=çıkış) stok hareketi oluşturulmalı, (b) cari hesaplar modülünde doğru türde (gelen=borç, giden=alacak) hareket oluşturulmalı, ve (c) varsa stok rezervasyonu kaldırılmalıdır.

**Validates: Requirements 2.1, 2.2, 14.3**

### Property 5: Üretim emri bağlantısında durum güncelleme

*Herhangi bir* sevkiyat bir üretim emrine bağlı olarak oluşturulduğunda, üretim modülündeki ilgili üretim emrinin sevkiyat durumu güncellenmelidir.

**Validates: Requirements 2.3**

### Property 6: Kalite kontrol gerektiren gelen mal tesliminde lab talebi

*Herhangi bir* gelen mal sevkiyatı teslim edildiğinde, kalite kontrol gerektiren ürünler varsa, laboratuvar modülünde otomatik test talebi oluşturulmalıdır.

**Validates: Requirements 2.4**

### Property 7: Araç atandığında durum güncelleme

*Herhangi bir* sevkiyata araç atandığında, araç modülünde ilgili aracın durumu "Görevde" olarak güncellenmelidir.

**Validates: Requirements 2.5**

### Property 8: Entegrasyon log kaydı

*Herhangi bir* entegrasyon işlemi (başarılı veya hatalı) sonrasında, integration_logs tablosuna modül adı, işlem türü, durum ve detay bilgilerini içeren bir kayıt eklenmelidir.

**Validates: Requirements 2.7, 15.2**

### Property 9: Onay gereksinimi kontrolü

*Herhangi bir* sevkiyat için, toplam tutar eşik değerini aşıyorsa VEYA öncelik seviyesi "Acil" veya "Kritik" ise, sevkiyat durumu "Onay Bekliyor" olarak ayarlanmalıdır.

**Validates: Requirements 3.1, 3.2**

### Property 10: Onay/Red durum geçişi

*Herhangi bir* onay bekleyen sevkiyat için, (a) onaylandığında durum "Onaylandı" olmalı ve onay tarihi/kullanıcı bilgisi kaydedilmeli, (b) reddedildiğinde durum "Reddedildi" olmalı ve red nedeni kaydedilmelidir.

**Validates: Requirements 3.3, 3.4**

### Property 11: Durum değişikliğinde otomatik belge üretimi

*Herhangi bir* sevkiyat "Onaylandı" veya "Teslim Edildi" durumuna geçtiğinde, doğru türde irsaliye belgesi (gelen=giriş, giden=çıkış) otomatik oluşturulmalı ve teslim durumunda ek olarak teslimat makbuzu oluşturulmalıdır.

**Validates: Requirements 4.1, 4.2**

### Property 12: Belge numarası benzersizliği

*Herhangi bir* oluşturulan belge için, belge numarası sistemdeki tüm belgeler arasında benzersiz olmalıdır.

**Validates: Requirements 4.3**

### Property 13: İrsaliye round-trip

*Herhangi bir* sevkiyat için oluşturulan irsaliye, waybills tablosuna kaydedildikten sonra sorgulandığında, orijinal sevkiyat bilgileriyle (cari, tür, kalem bilgileri) tutarlı olmalıdır.

**Validates: Requirements 4.5**

### Property 14: Zaman çizelgesi tutarlılığı

*Herhangi bir* sevkiyatın durumu değiştiğinde, zaman çizelgesine tarih, saat, kullanıcı, eski durum ve yeni durum bilgilerini içeren bir kayıt eklenmeli ve tüm kayıtlar kronolojik sırada olmalıdır.

**Validates: Requirements 5.3, 5.4**

### Property 15: Maliyet hesaplama doğruluğu

*Herhangi bir* maliyet kalemi seti için, toplam maliyet = kalemlerin toplamı, birim başına maliyet = toplam / toplam miktar, kg başına maliyet = toplam / toplam ağırlık olmalıdır.

**Validates: Requirements 6.2**

### Property 16: Maliyet sapma hesaplama

*Herhangi bir* tamamlanmış sevkiyat için, sapma oranı = ((gerçekleşen maliyet - tahmini maliyet) / tahmini maliyet) * 100 formülüne uygun hesaplanmalıdır.

**Validates: Requirements 6.3**

### Property 17: Maliyet bazlı sıralama

*Herhangi bir* sevkiyat listesi maliyet bazlı sıralandığında, sonuçlar artan veya azalan sırada doğru şekilde sıralanmış olmalıdır.

**Validates: Requirements 6.4**

### Property 18: Takvim tarih filtreleme

*Herhangi bir* tarih için takvim verileri sorgulandığında, dönen sevkiyatların tamamının sevk tarihi o tarih aralığında olmalıdır.

**Validates: Requirements 7.2**

### Property 19: Durum-renk eşleme tutarlılığı

*Herhangi bir* sevkiyat durumu için, renk eşleme fonksiyonu her zaman aynı duruma aynı rengi döndürmelidir (planlandı=mavi, yolda=sarı, teslim=yeşil, iptal=kırmızı).

**Validates: Requirements 7.3**

### Property 20: Araç/sürücü müsaitlik kontrolü

*Herhangi bir* tarih için, o tarihte başka bir aktif sevkiyata atanmış araç veya sürücü "müsait değil" olarak işaretlenmelidir.

**Validates: Requirements 7.5**

### Property 21: Filtrelenmiş sonuç istatistikleri

*Herhangi bir* filtre seti uygulandığında, dönen özet istatistikler (toplam sevkiyat sayısı, toplam ağırlık, toplam maliyet) filtrelenmiş sonuç kümesinin gerçek toplamlarıyla eşleşmelidir.

**Validates: Requirements 8.2**

### Property 22: Cari hesap bazlı rapor doğruluğu

*Herhangi bir* cari hesap için üretilen raporda, toplam sevkiyat sayısı ve toplam tutar, o cariye ait sevkiyatların gerçek toplamlarıyla eşleşmelidir.

**Validates: Requirements 8.4**

### Property 23: Aylık performans raporu doğruluğu

*Herhangi bir* ay için üretilen performans raporunda, zamanında teslimat oranı = (beklenen tarihte veya öncesinde teslim edilen sevkiyat sayısı / toplam teslim edilen sevkiyat sayısı) formülüne uygun olmalıdır.

**Validates: Requirements 8.5**

### Property 24: Dashboard geciken sevkiyat tespiti

*Herhangi bir* sevkiyat için, beklenen teslimat tarihi geçmiş ve durum hâlâ "Teslim Edildi" değilse, dashboard'da "geciken" olarak işaretlenmelidir.

**Validates: Requirements 9.3**

### Property 25: Toplu işlem hata toleransı

*Herhangi bir* toplu durum güncelleme işleminde, bir sevkiyat hata verirse diğer sevkiyatlar işlenmeye devam etmeli, sonuçta başarılı ve hatalı sevkiyatların listesi dönmelidir.

**Validates: Requirements 10.3, 10.4**

### Property 26: Şablon round-trip

*Herhangi bir* sevkiyat şablon olarak kaydedilip, o şablondan yeni sevkiyat oluşturulduğunda, yeni sevkiyat şablondaki verileri (cari, ürünler, çıkış/varış, lojistik bilgileri) içermelidir.

**Validates: Requirements 11.1, 11.2**

### Property 27: Bildirim gönderimi ve log kaydı

*Herhangi bir* sevkiyat durum değişikliğinde, ilgili kullanıcılara bildirim gönderilmeli ve gönderilen her bildirim notification_logs tablosuna kaydedilmelidir.

**Validates: Requirements 12.1, 12.4**

### Property 28: Tamamlanmamış üretim emri uyarısı

*Herhangi bir* sevkiyat, durumu "COMPLETED" olmayan bir üretim emrine bağlandığında, sistem uyarı döndürmelidir.

**Validates: Requirements 13.3**

### Property 29: Stok rezervasyonu round-trip

*Herhangi bir* giden mal sevkiyatı planlandığında stok rezervasyonu oluşturulmalı ve kullanılabilir stok azalmalı; sevkiyat iptal edildiğinde rezervasyon serbest bırakılmalı ve kullanılabilir stok eski değerine dönmelidir.

**Validates: Requirements 14.1, 14.2**

### Property 30: Kullanılabilir stok hesaplama

*Herhangi bir* ürün için, kullanılabilir stok = mevcut stok - rezerve stok olmalıdır.

**Validates: Requirements 14.4**

### Property 31: Transaction rollback tutarlılığı

*Herhangi bir* sevkiyat oluşturma veya güncelleme işlemi sırasında hata oluşursa, tüm işlem geri alınmalı (rollback) ve veritabanı durumu işlem öncesi haliyle aynı olmalıdır.

**Validates: Requirements 15.1, 15.5**

### Property 32: Denetim log kaydı

*Herhangi bir* sevkiyat işlemi (oluşturma, güncelleme, silme, durum değişikliği) sonrasında, shipment_audit_logs tablosuna işlem detaylarını içeren bir kayıt eklenmelidir.

**Validates: Requirements 15.3**

### Property 33: Aktif sevkiyat silme engeli

*Herhangi bir* sevkiyat "IN_TRANSIT" veya "DELIVERED" durumundaysa, silme işlemi reddedilmeli ve sevkiyat kaydı değişmeden kalmalıdır.

**Validates: Requirements 15.4**

## Hata Yönetimi

### Hata Kategorileri

| Kategori | Açıklama | Strateji |
|----------|----------|----------|
| Doğrulama Hatası | Zorunlu alan eksik, geçersiz veri formatı, stok yetersizliği | HTTP 400, kullanıcıya anlamlı hata mesajı, ilgili adıma yönlendirme |
| İş Kuralı Hatası | Aktif sevkiyat silme, yetkisiz onay, geçersiz durum geçişi | HTTP 409/403, işlem engellenir, hata mesajı döner |
| Entegrasyon Hatası | Stok/cari/üretim/lab modülüne veri gönderilememe | Hata loglanır, sevkiyat "INTEGRATION_ERROR" olarak işaretlenir, yeniden deneme mekanizması sunulur |
| Veritabanı Hatası | Connection timeout, constraint violation, deadlock | Transaction rollback, HTTP 500, hata loglanır |
| Yetkilendirme Hatası | Yetkisiz kullanıcı işlemi | HTTP 403, işlem engellenir |

### Transaction Yönetimi

Tüm çapraz modül işlemleri PostgreSQL transaction'ları içinde çalışır:

```typescript
// Mevcut pattern korunur
const client = await getDbClient()
try {
  await client.query('BEGIN')
  // ... işlemler ...
  await client.query('COMMIT')
} catch (error) {
  await client.query('ROLLBACK')
  // Hata logla ve kullanıcıya bildir
} finally {
  await client.end()
}
```

### Entegrasyon Hata Yönetimi

1. Her entegrasyon işlemi bağımsız try-catch bloğu içinde çalışır
2. Hata durumunda `integration_logs` tablosuna kayıt eklenir
3. Sevkiyat durumu `INTEGRATION_ERROR` olarak işaretlenir
4. Yeniden deneme: Maksimum 3 deneme, artan bekleme süresi (1s, 5s, 15s)
5. Tüm denemeler başarısız olursa, kullanıcıya bildirim gönderilir

### Durum Geçiş Kuralları

Geçersiz durum geçişleri engellenir. İzin verilen geçişler:

```typescript
const VALID_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  DRAFT: ['PLANNED', 'CANCELLED'],
  PLANNED: ['PENDING_APPROVAL', 'APPROVED', 'IN_TRANSIT', 'CANCELLED'],
  PENDING_APPROVAL: ['APPROVED', 'REJECTED'],
  APPROVED: ['IN_TRANSIT', 'CANCELLED'],
  REJECTED: ['DRAFT'],
  IN_TRANSIT: ['DELIVERED', 'DELAYED'],
  DELAYED: ['IN_TRANSIT', 'DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  INTEGRATION_ERROR: ['PLANNED', 'CANCELLED'],
}
```

## Test Stratejisi

### Genel Yaklaşım

İki katmanlı test stratejisi uygulanır:

1. **Birim Testleri (Unit Tests)**: Belirli örnekler, kenar durumlar ve hata koşulları için
2. **Özellik Tabanlı Testler (Property-Based Tests)**: Evrensel kuralların tüm girdiler üzerinde doğrulanması için

### Kullanılacak Araçlar

- **Test Framework**: Jest (mevcut projede kullanılıyor)
- **Property-Based Testing**: `fast-check` (TypeScript için en yaygın PBT kütüphanesi)
- **Minimum İterasyon**: Her property test için minimum 100 iterasyon

### Birim Test Kapsamı

Birim testleri aşağıdaki alanlara odaklanır:

- Wizard adımları arası geçiş doğrulaması
- Belirli entegrasyon senaryoları (örn: belirli bir gelen mal sevkiyatının tesliminde stok girişi)
- Kenar durumlar: boş ürün listesi, sıfır maliyet, null araç/sürücü
- API endpoint'lerinin HTTP durum kodları
- PDF belge üretimi
- Dashboard istatistik hesaplamaları için belirli örnekler
- 24 saat eskalasyon zamanlama testi

### Özellik Tabanlı Test Kapsamı

Her doğruluk özelliği (Property 1-33) bir property-based test ile doğrulanır. Her test:

- `fast-check` kütüphanesi ile yazılır
- Minimum 100 iterasyon çalıştırılır
- Tasarım dokümanındaki ilgili property'ye referans verir
- Aşağıdaki formatta etiketlenir:

```typescript
// Feature: shipment-module-enhancement, Property 1: Sevkiyat kodu benzersizliği ve format doğruluğu
fc.assert(
  fc.property(
    fc.date(), fc.integer({ min: 1, max: 9999 }),
    (date, seq) => {
      const code = generateShipmentCode(date, seq)
      return /^SEV-\d{8}-\d{4}$/.test(code)
    }
  ),
  { numRuns: 100 }
)
```

### Test Dosya Yapısı

```
src/__tests__/
  services/
    shipment-service.test.ts          - ShipmentService birim testleri
    shipment-service.property.test.ts - ShipmentService property testleri
    integration-service.test.ts       - EntegrasyonServisi birim testleri
    integration-service.property.test.ts - EntegrasyonServisi property testleri
    approval-service.test.ts          - OnayServisi birim testleri
    approval-service.property.test.ts - OnayServisi property testleri
    cost-calculator.test.ts           - MaliyetHesaplayıcı birim testleri
    cost-calculator.property.test.ts  - MaliyetHesaplayıcı property testleri
    stock-engine.test.ts              - StokMotoru birim testleri
    stock-engine.property.test.ts     - StokMotoru property testleri
    document-generator.test.ts        - BelgeÜretici birim testleri
    notification-service.test.ts      - BildirimServisi birim testleri
```

### Property Test Eşleme Tablosu

| Property | Test Dosyası | Açıklama |
|----------|-------------|----------|
| 1 | shipment-service.property.test.ts | Kod format ve benzersizlik |
| 2-3 | shipment-service.property.test.ts | Stok ve alan doğrulama |
| 4-8 | integration-service.property.test.ts | Çapraz modül entegrasyonları |
| 9-10 | approval-service.property.test.ts | Onay akışı |
| 11-13 | document-generator.property.test.ts | Belge üretimi |
| 14 | shipment-service.property.test.ts | Zaman çizelgesi |
| 15-17 | cost-calculator.property.test.ts | Maliyet hesaplamaları |
| 18-20 | shipment-service.property.test.ts | Takvim ve müsaitlik |
| 21-24 | shipment-service.property.test.ts | Raporlama ve dashboard |
| 25 | shipment-service.property.test.ts | Toplu işlem |
| 26 | shipment-service.property.test.ts | Şablon round-trip |
| 27 | notification-service.property.test.ts | Bildirim |
| 28 | shipment-service.property.test.ts | Üretim emri uyarısı |
| 29-30 | stock-engine.property.test.ts | Stok rezervasyonu |
| 31-33 | shipment-service.property.test.ts | Transaction ve denetim |
