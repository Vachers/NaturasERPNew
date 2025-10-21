# 🚚 SEVKIYAT & STOK MODÜLÜ - KAPSAMLI MIMARI PLANI

## 📋 PROJE GENEL BAKIŞ

**Amaç**: Profesyonel sevkiyat yönetimi ve otomatik stok entegrasyonu sistemi
**Hedef**: Lojistik süreçlerin dijitalleştirilmesi ve stok hareketlerinin otomatizasyonu
**Kapsam**: Gelen/Giden sevkiyat, dış lojistik firma yönetimi, otomatik stok güncelleme

---

## 🏗️ DATABASE SCHEMA GENİŞLETMELERİ

### 1️⃣ YENİ TABLOLAR

```sql
-- Lojistik Firmaları
model LogisticCompany {
  id              String    @id @default(cuid())
  code            String    @unique
  name            String
  contactPerson   String?
  phone           String?
  email           String?
  address         String?
  taxNumber       String?
  contractStart   DateTime?
  contractEnd     DateTime?
  isActive        Boolean   @default(true)
  rating          Float?    @default(5.0)
  
  // İlişkiler
  drivers         LogisticDriver[]
  vehicles        LogisticVehicle[]
  shipments       Shipment[]
  costs           ShipmentCost[]
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  @@map("logistic_companies")
}

-- Dış Lojistik Şoförleri
model LogisticDriver {
  id              String          @id @default(cuid())
  companyId       String
  licenseNumber   String          @unique
  firstName       String
  lastName        String
  phone           String?
  email           String?
  isActive        Boolean         @default(true)
  rating          Float?          @default(5.0)
  
  // İlişkiler
  company         LogisticCompany @relation(fields: [companyId], references: [id])
  shipments       Shipment[]
  trackings       ShipmentTracking[]
  
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
  
  @@map("logistic_drivers")
}

-- Dış Lojistik Araçları  
model LogisticVehicle {
  id              String          @id @default(cuid())
  companyId       String
  plate           String          @unique
  brand           String?
  model           String?
  year            Int?
  capacity        Float?
  vehicleType     VehicleType     @default(TRUCK)
  isActive        Boolean         @default(true)
  
  // İlişkiler
  company         LogisticCompany @relation(fields: [companyId], references: [id])
  shipments       Shipment[]
  
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
  
  @@map("logistic_vehicles")
}

-- Sevkiyat Takip
model ShipmentTracking {
  id              String          @id @default(cuid())
  shipmentId      String
  driverId        String?
  
  // Konum Bilgileri
  latitude        Float?
  longitude       Float?
  address         String?
  
  // Durum Bilgileri  
  status          TrackingStatus
  description     String?
  
  // Zaman Bilgileri
  timestamp       DateTime        @default(now())
  estimatedTime   DateTime?
  
  // İlişkiler
  shipment        Shipment        @relation(fields: [shipmentId], references: [id], onDelete: Cascade)
  driver          LogisticDriver? @relation(fields: [driverId], references: [id])
  
  @@map("shipment_trackings")
}

-- Sevkiyat Onayları
model ShipmentApproval {
  id              String          @id @default(cuid())
  shipmentId      String
  approverUserId  String
  approverName    String
  
  // Onay Bilgileri
  approvalType    ApprovalType
  status          ApprovalStatus  @default(PENDING)
  notes           String?
  
  // Zaman Bilgileri
  requestedAt     DateTime        @default(now())
  approvedAt      DateTime?
  
  // İlişkiler
  shipment        Shipment        @relation(fields: [shipmentId], references: [id], onDelete: Cascade)
  
  @@map("shipment_approvals")
}

-- Sevkiyat Maliyetleri
model ShipmentCost {
  id              String          @id @default(cuid())
  shipmentId      String
  companyId       String?
  
  // Maliyet Detayları
  costType        CostType
  amount          Float
  currency        String          @default("TRY")
  description     String?
  
  // Fatura Bilgileri
  invoiceNumber   String?
  invoiceDate     DateTime?
  isPaid          Boolean         @default(false)
  paidDate        DateTime?
  
  // İlişkiler
  shipment        Shipment        @relation(fields: [shipmentId], references: [id], onDelete: Cascade)
  company         LogisticCompany? @relation(fields: [companyId], references: [id])
  
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
  
  @@map("shipment_costs")
}

-- Stok Rezervasyonu (Kritik Entegrasyon)
model StockReservation {
  id              String          @id @default(cuid())
  shipmentId      String
  productId       String
  warehouseId     String
  
  // Rezervasyon Detayları
  quantity        Float
  unit            String
  reservationType ReservationType
  
  // Durum Bilgileri
  status          ReservationStatus @default(RESERVED)
  reservedAt      DateTime        @default(now())
  expiredAt       DateTime?
  releasedAt      DateTime?
  
  // İlişkiler
  shipment        Shipment        @relation(fields: [shipmentId], references: [id], onDelete: Cascade)
  product         Product         @relation(fields: [productId], references: [id])
  warehouse       Warehouse       @relation(fields: [warehouseId], references: [id])
  
  @@unique([shipmentId, productId, warehouseId])
  @@map("stock_reservations")
}
```

### 2️⃣ MEVCUT TABLOLARA EKLEMELERİ

```sql
-- Shipment tablosuna eklemeler
model Shipment {
  // ... mevcut alanlar
  
  // YENİ ALANLAR
  logisticCompanyId String?
  logisticDriverId  String?
  logisticVehicleId String?
  
  // Sevkiyat Detayları
  priority          ShipmentPriority @default(NORMAL)
  urgencyLevel      UrgencyLevel     @default(STANDARD)
  specialInstructions String?
  
  // Onay Süreci
  requiresApproval  Boolean         @default(false)
  isApproved        Boolean         @default(false)
  approvedAt        DateTime?
  approvedBy        String?
  
  // Maliyet Takibi
  estimatedCost     Float?
  actualCost        Float?
  
  // Entegrasyon Alanları
  stockProcessed    Boolean         @default(false)
  stockProcessedAt  DateTime?
  
  // YENİ İLİŞKİLER
  logisticCompany   LogisticCompany? @relation(fields: [logisticCompanyId], references: [id])
  logisticDriver    LogisticDriver?  @relation(fields: [logisticDriverId], references: [id])
  logisticVehicle   LogisticVehicle? @relation(fields: [logisticVehicleId], references: [id])
  
  trackings         ShipmentTracking[]
  approvals         ShipmentApproval[]
  costs             ShipmentCost[]
  reservations      StockReservation[]
}

-- Product tablosuna ekleme
model Product {
  // ... mevcut alanlar
  reservations      StockReservation[]
}

-- Warehouse tablosuna ekleme  
model Warehouse {
  // ... mevcut alanlar
  reservations      StockReservation[]
}
```

### 3️⃣ YENİ ENUMLAR

```sql
enum VehicleType {
  TRUCK
  VAN  
  PICKUP
  TRAILER
  CONTAINER
}

enum TrackingStatus {
  DEPARTED
  IN_TRANSIT
  REST_STOP
  CUSTOMS
  ARRIVED_DESTINATION
  DELIVERED
  DELAYED
  PROBLEM
}

enum ApprovalType {
  SHIPMENT_CREATE
  SHIPMENT_MODIFY
  COST_APPROVAL
  ROUTE_CHANGE
  EMERGENCY
}

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}

enum CostType {
  TRANSPORT
  FUEL
  TOLL
  INSURANCE
  LOADING
  UNLOADING
  STORAGE
  CUSTOMS
  OTHER
}

enum ReservationType {
  INCOMING_SHIPMENT
  OUTGOING_SHIPMENT
  TRANSFER
}

enum ReservationStatus {
  RESERVED
  CONFIRMED
  RELEASED
  EXPIRED
  CANCELLED
}

enum ShipmentPriority {
  LOW
  NORMAL
  HIGH
  URGENT
  CRITICAL
}

enum UrgencyLevel {
  STANDARD
  EXPRESS
  SAME_DAY
  IMMEDIATE
}
```

---

## 🎯 SAYFA YAPILANMASI

### 📁 Klasör Yapısı

```
src/app/dashboard/
├── shipment/
│   ├── page.tsx                    # Ana Dashboard
│   ├── list/page.tsx              # Sevkiyat Listesi  
│   ├── create/page.tsx            # Yeni Sevkiyat
│   ├── [id]/
│   │   ├── page.tsx               # Sevkiyat Detayı
│   │   ├── edit/page.tsx          # Düzenleme
│   │   ├── tracking/page.tsx      # Takip Sayfası
│   │   └── costs/page.tsx         # Maliyet Yönetimi
│   ├── logistics/
│   │   ├── companies/
│   │   │   ├── page.tsx           # Lojistik Firmalar
│   │   │   ├── [id]/page.tsx      # Firma Detayı
│   │   │   └── create/page.tsx    # Yeni Firma
│   │   ├── drivers/page.tsx       # Şoför Yönetimi
│   │   └── vehicles/page.tsx      # Araç Yönetimi
│   ├── approvals/page.tsx         # Onay Süreçleri
│   └── reports/
│       ├── page.tsx               # Genel Raporlar
│       ├── performance/page.tsx   # Performans
│       └── costs/page.tsx         # Maliyet Analizi
│
└── inventory/
    ├── page.tsx                   # Ana Stok Dashboard
    ├── products/
    │   ├── page.tsx               # Ürün Listesi
    │   ├── [id]/page.tsx          # Ürün Detayı
    │   └── create/page.tsx        # Yeni Ürün
    ├── warehouses/
    │   ├── page.tsx               # Depo Listesi  
    │   ├── [id]/page.tsx          # Depo Detayı
    │   └── create/page.tsx        # Yeni Depo
    ├── movements/page.tsx         # Stok Hareketleri
    ├── reservations/page.tsx      # Rezervasyonlar
    ├── alerts/page.tsx            # Stok Uyarıları
    └── reports/page.tsx           # Stok Raporları
```

### 🎨 Sayfa İçerik Planlaması

#### Sevkiyat Ana Dashboard
- **KPI Kartları**: Toplam sevkiyat, yolda olan, beklemede, tamamlanan
- **Harita Görünümü**: Aktif sevkiyatların gerçek zamanlı takibi
- **Son Aktiviteler**: Güncel sevkiyat durumları
- **Hızlı Aksiyonlar**: Yeni sevkiyat, acil sevkiyat, onay bekleyenler

#### Sevkiyat Detay Sayfası
- **Genel Bilgiler**: Sevkiyat kodu, tür, durum, tarihler
- **Ürün Detayları**: Sevk edilen ürünler, miktarlar, birimler
- **Lojistik Bilgileri**: Firma, şoför, araç, rota
- **Takip Bilgileri**: Gerçek zamanlı konum, geçmiş rotalar
- **Maliyet Analizi**: Tahmini vs gerçek maliyetler
- **Stok Etkileri**: Rezervasyonlar, stok hareketleri
- **Onay Süreci**: Onay durumu, onaylayan kişiler, notlar

---

## 🔗 API ENDPOINT'LERİ

### Sevkiyat API'leri
```
# Ana Sevkiyat CRUD
GET    /api/shipments                    # Sevkiyat listesi
POST   /api/shipments                    # Yeni sevkiyat
GET    /api/shipments/[id]              # Sevkiyat detayı
PUT    /api/shipments/[id]              # Sevkiyat güncelle
DELETE /api/shipments/[id]              # Sevkiyat sil

# Sevkiyat Durumu
PUT    /api/shipments/[id]/status       # Durum güncelle
POST   /api/shipments/[id]/track        # Takip noktası ekle
GET    /api/shipments/[id]/tracking     # Takip geçmişi

# Sevkiyat Onayları
GET    /api/shipments/[id]/approvals    # Onay listesi
POST   /api/shipments/[id]/approvals    # Onay isteği
PUT    /api/shipments/[id]/approvals/[approvalId] # Onay ver/reddet

# Sevkiyat Maliyetleri
GET    /api/shipments/[id]/costs        # Maliyet listesi
POST   /api/shipments/[id]/costs        # Maliyet ekle
PUT    /api/shipments/[id]/costs/[costId] # Maliyet güncelle

# Lojistik Yönetimi
GET    /api/logistics/companies         # Lojistik firmalar
POST   /api/logistics/companies         # Yeni firma
GET    /api/logistics/drivers           # Şoförler
GET    /api/logistics/vehicles          # Araçlar
```

### Stok API'leri
```
# Stok Yönetimi
GET    /api/inventory/stocks            # Stok listesi
GET    /api/inventory/stocks/[productId]/[warehouseId] # Spesifik stok
POST   /api/inventory/movements         # Stok hareketi
GET    /api/inventory/movements         # Hareket geçmişi

# Stok Rezervasyonları  
GET    /api/inventory/reservations      # Rezervasyon listesi
POST   /api/inventory/reservations      # Yeni rezervasyon
PUT    /api/inventory/reservations/[id] # Rezervasyon güncelle
DELETE /api/inventory/reservations/[id] # Rezervasyon iptal

# Stok Uyarıları
GET    /api/inventory/alerts            # Düşük stok uyarıları
GET    /api/inventory/alerts/critical   # Kritik stok durumları
```

### Entegrasyon API'leri
```
# Stok-Sevkiyat Entegrasyonu
POST   /api/integrations/process-shipment-stock # Sevkiyat stok işlemi
POST   /api/integrations/reserve-stock         # Otomatik stok rezervasyonu  
POST   /api/integrations/release-reservation   # Rezervasyon serbest bırakma
GET    /api/integrations/stock-impact/[shipmentId] # Sevkiyatın stok etkisi
```

---

## ⚡ OTOMATİK STOK ENTEGRASYONU

### Gelen Sevkiyat İş Akışı

```mermaid
sequenceDiagram
    participant U as Kullanıcı
    participant SA as Shipment API
    participant SR as Reservation API
    participant SI as Stock Integration
    participant SM as Stock Movement
    participant WA as Warehouse API

    Note over U,WA: GELEN SEVKİYAT - STOK GİRİŞİ
    U->>SA: Gelen sevkiyat oluştur (PLANNED)
    SA->>SR: Gelen ürünler için rezervasyon oluştur
    Note over SA: Sevkiyat durumu: PLANNED
    
    U->>SA: Durumu IN_TRANSIT yap  
    Note over SA: Araç yola çıktı
    
    U->>SA: Durumu DELIVERED yap
    SA->>SI: Stok entegrasyon tetikle
    SI->>SM: Stok giriş hareketi oluştur (+)
    SM->>WA: Warehouse stok miktarları güncelle
    SI->>SR: Rezervasyonu kapat (CONFIRMED)
    SA->>SA: stockProcessed = true olarak işaretle
    
    Note over U,WA: Tüm stok işlemleri otomatik tamamlandı
```

### Giden Sevkiyat İş Akışı

```mermaid  
sequenceDiagram
    participant U as Kullanıcı
    participant SA as Shipment API
    participant SR as Reservation API
    participant SI as Stock Integration
    participant SM as Stock Movement
    participant WA as Warehouse API

    Note over U,WA: GİDEN SEVKİYAT - STOK ÇIKIŞI
    U->>SA: Giden sevkiyat oluştur (PLANNED)
    SA->>SR: Giden ürünler için rezervasyon oluştur (-)
    SR->>WA: Stok kontrolü yap (yeterli stok var mı?)
    WA-->>SR: Stok durumu döndür
    
    alt Yeterli stok varsa
        SR->>SM: Geçici rezervasyon oluştur
        SM->>WA: Available stock güncelle
        Note over SA: Sevkiyat durumu: PLANNED - RESERVED
    else Yetersiz stok
        SR-->>SA: Hata: Yetersiz stok
        SA-->>U: Uyarı göster
    end
    
    U->>SA: Durumu IN_TRANSIT yap
    SA->>SI: Stok entegrasyon tetikle
    SI->>SM: Kesin stok çıkış hareketi oluştur (-)
    SM->>WA: Warehouse gerçek stok güncelle
    SI->>SR: Rezervasyonu kapat (CONFIRMED)
    SA->>SA: stockProcessed = true olarak işaretle
    
    Note over U,WA: Stok otomatik olarak düştü
```

### Otomatik İş Kuralları

1. **Stok Rezervasyonu**: 
   - Gelen sevkiyat: Depo kapasitesi kontrolü
   - Giden sevkiyat: Mevcut stok kontrolü
   - Rezervasyon süresi: 48 saat (ayarlanabilir)

2. **Otomatik Stok Hareketleri**:
   - Sevkiyat durumu `DELIVERED` olduğunda tetiklenir
   - Hareket tipi otomatik belirlenir (IN/OUT)
   - Referans olarak sevkiyat ID'si kaydedilir

3. **Stok Uyarıları**:
   - Minimum stok seviyesi altına düşünce uyarı
   - Rezervasyon sonrası kritik stok uyarısı
   - Otomatik mail bildirimleri

4. **Rollback Mekanizması**:
   - Sevkiyat iptal edilirse stok hareketleri geri alınır
   - Hatalı işlemler için manuel müdahale imkanı

---

## 🔧 COMPONENT YAPISI

### Ortak Componentler
```typescript
// Sevkiyat Kartı
<ShipmentCard 
  shipment={shipment}
  showTracking={true}
  showCosts={false}
  onStatusChange={handleStatusChange}
/>

// Stok Durumu Göstergesi  
<StockIndicator
  productId={productId}
  warehouseId={warehouseId}
  showReservations={true}
/>

// Takip Haritası
<TrackingMap
  shipmentId={shipmentId}
  realTime={true}
  showRoute={true}
/>

// Onay Süreci Componenti
<ApprovalWorkflow
  shipmentId={shipmentId}
  currentUser={user}
  onApprove={handleApprove}
/>

// Maliyet Analizi
<CostAnalysis
  shipmentId={shipmentId}
  showComparison={true}
  editable={false}
/>
```

### Form Componentleri
```typescript
// Sevkiyat Oluşturma Formu
<CreateShipmentForm
  type="GELEN|GIDEN"
  onSubmit={handleSubmit}
  validation={shipmentSchema}
/>

// Ürün Seçimi
<ProductSelector
  multiple={true}
  onSelectionChange={handleProductChange}
  warehouseFilter={warehouseId}
/>

// Lojistik Firma Seçimi
<LogisticCompanySelector
  onCompanyChange={handleCompanyChange}
  includeDrivers={true}
  includeVehicles={true}
/>
```

---

## 📊 RAPORLAMA & ANALİTİK

### Sevkiyat Raporları
- **Performans Raporu**: Zamanında teslimat oranları, gecikme sebepleri
- **Maliyet Analizi**: Lojistik firma karşılaştırması, maliyet trendleri  
- **Yol Optimizasyonu**: En verimli rotalar, zaman tasarrufu
- **Şoför/Araç Performansı**: Rating sistemine dayalı değerlendirme

### Stok Raporları
- **Stok Hareket Raporu**: Giriş/çıkış trendleri, dönem karşılaştırması
- **ABC Analizi**: Ürünlerin stok değeri ve hareket hızına göre sınıflandırma
- **Stok Yaşlandırma**: Eski stoklarının tespiti ve analizi
- **Rezervasyon Raporu**: Rezerve edilen stokların analizi

### Dashboard Metrikleri
- **Gerçek Zamanlı KPI'lar**: Aktif sevkiyat, stok seviyesi, rezervasyonlar
- **Trend Grafikleri**: 30/90/365 günlük trendler
- **Uyarı Paneli**: Kritik durumlar, aksiyona ihtiyaç duyanlar
- **Operasyonel Metrikler**: Ortalama teslimat süresi, maliyet per kg

---

## 🚀 UYGULAMA SIRASI

### Faz 1: Database & Backend (1 hafta)
1. Schema genişletmeleri ve migrasyonlar
2. API endpoint'lerin oluşturulması
3. Otomatik stok entegrasyon logic
4. Test veriler ve seed'ler

### Faz 2: Core Pages (1 hafta) 
1. Sevkiyat ana dashboard
2. Sevkiyat listesi ve detay sayfaları
3. Stok ana dashboard ve listeler
4. Temel CRUD operasyonlar

### Faz 3: Advanced Features (1 hafta)
1. Takip sistemi ve harita entegrasyonu
2. Onay süreçleri workflow
3. Maliyet yönetimi
4. Lojistik firma yönetimi

### Faz 4: Raporlama & Optimizasyon (3 gün)
1. Rapor sayfaları
2. Dashboard widget'ları
3. Performans optimizasyonları
4. Test ve debugging

---

## ✅ KALİTE KRİTERLERİ

### Fonksiyonel Gereksinimler
- ✅ Otomatik stok güncelleme %100 doğru çalışmalı
- ✅ Rezervasyon sistemi stok çakışmasını önlemeli  
- ✅ Sevkiyat durumu değişiklikleri real-time yansımalı
- ✅ Maliyet hesaplamaları tutarlı olmalı
- ✅ Onay süreçleri güvenli ve denetlenebilir olmalı

### Performance Gereksinimleri  
- ✅ Sayfa yüklenme süreleri <2 saniye
- ✅ API response time'ları <500ms
- ✅ Büyük veri setleri için pagination
- ✅ Real-time güncellemeler için WebSocket
- ✅ Mobil uyumluluk %100

### Güvenlik Gereksinimleri
- ✅ Role-based access control
- ✅ Tüm kritik işlemler log'lanmalı  
- ✅ Stok hareketleri audit trail
- ✅ API rate limiting
- ✅ Input validation ve sanitization

---

Bu kapsamlı plan, tüm ihtiyaçları karşılayan ve gelecekte genişletilebilir professional bir sevkiyat-stok entegrasyonu sistemi sağlayacak. Plan onayınızı aldıktan sonra implementation'a geçebiliriz.