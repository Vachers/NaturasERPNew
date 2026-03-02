# Nakliye Operasyonları Takip Modülü

## Tarih: 2 Mart 2025

## Genel Bakış

Sevkiyatlardaki nakliye operasyonlarını, fatura ödemelerini ve lojistik bilgilerini takip etmek için yeni bir modül.

## Amaç

1. **Nakliye Faturası Takibi**: Fatura tutarı, ödeme durumu, vade tarihi
2. **Ödeme Planı**: Hangi faturaların ne zaman ödeneceği
3. **Nakliye Veritabanı**: Kullanılan nakliye firmalarının kaydı
4. **Lojistik Bilgiler**: Araç plakası, sürücü, nakliye firması
5. **Maliyet Analizi**: Nakliye maliyetlerinin raporlanması

## Önemli Notlar

- Şirketin kendi tırı yok, tüm nakliye dış firmalardan
- Araç maliyeti hesaplanmayacak, sadece nakliye bedeli
- Nakliye firması veritabanı oluşturulacak
- Ödeme takibi ve planlama önemli

## Veri Modeli

### 1. Nakliye Firmaları (Logistics Companies)

```typescript
interface LogisticsCompany {
  id: string
  name: string // Firma adı
  code: string // Firma kodu
  contactPerson: string // İletişim kişisi
  phone: string
  email: string
  address: string
  taxNumber: string
  taxOffice: string
  paymentTerms: number // Ödeme vadesi (gün)
  rating: number // 1-5 yıldız
  notes: string
  isActive: boolean
  
  // İstatistikler
  totalShipments: number
  totalAmount: number
  averageDeliveryTime: number
  onTimeDeliveryRate: number
  
  createdAt: Date
  updatedAt: Date
}
```

### 2. Nakliye Faturaları (Logistics Invoices)

```typescript
interface LogisticsInvoice {
  id: string
  shipmentId: string // İlgili sevkiyat
  logisticsCompanyId: string // Nakliye firması
  
  // Fatura Bilgileri
  invoiceNumber: string
  invoiceDate: Date
  amount: number
  currency: string // TRY, USD, EUR
  taxAmount: number
  totalAmount: number
  
  // Ödeme Bilgileri
  paymentStatus: 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'
  dueDate: Date // Vade tarihi
  paidAmount: number
  paidDate: Date | null
  paymentMethod: string // Havale, Çek, Nakit
  
  // Lojistik Detaylar
  truckPlate: string
  trailerPlate: string
  driverName: string
  driverPhone: string
  
  // Mesafe ve Süre
  distance: number // km
  duration: number // saat
  
  notes: string
  attachments: string[] // Fatura dosyaları
  
  createdAt: Date
  updatedAt: Date
}
```

### 3. Ödeme Planı (Payment Schedule)

```typescript
interface PaymentSchedule {
  id: string
  invoiceId: string
  
  // Plan Bilgileri
  installmentNumber: number // Taksit numarası
  amount: number
  dueDate: Date
  status: 'PENDING' | 'PAID' | 'OVERDUE'
  
  // Ödeme Bilgileri
  paidAmount: number
  paidDate: Date | null
  paymentMethod: string
  
  notes: string
  createdAt: Date
  updatedAt: Date
}
```

## Sayfa Yapısı

### 1. Nakliye Operasyonları Ana Sayfa
**URL**: `/dashboard/shipment/logistics`

**Özellikler**:
- Tüm nakliye operasyonlarının listesi
- Ödeme durumu filtreleri (Ödendi, Beklemede, Vadesi Geçmiş)
- Nakliye firmasına göre filtreleme
- Ay/Yıl filtreleri
- Toplam maliyet özeti
- Ödeme durumu istatistikleri

### 2. Nakliye Faturası Detay
**URL**: `/dashboard/shipment/logistics/[id]`

**Özellikler**:
- Fatura bilgileri
- İlgili sevkiyat bilgileri
- Ödeme geçmişi
- Ödeme planı
- Belge yükleme

### 3. Nakliye Firmaları
**URL**: `/dashboard/shipment/logistics/companies`

**Özellikler**:
- Nakliye firmalarının listesi
- Firma detayları
- Performans istatistikleri
- Geçmiş sevkiyatlar
- Toplam maliyet

### 4. Ödeme Planı
**URL**: `/dashboard/shipment/logistics/payments`

**Özellikler**:
- Yaklaşan ödemeler
- Vadesi geçmiş ödemeler
- Ödeme takvimi
- Aylık ödeme özeti

## Özellikler

### Dashboard Kartları

1. **Bekleyen Ödemeler**: Toplam tutar ve adet
2. **Bu Ay Ödenecek**: Toplam tutar
3. **Vadesi Geçmiş**: Toplam tutar ve adet
4. **En Çok Çalışılan Firma**: İsim ve sevkiyat sayısı

### Raporlar

1. **Aylık Nakliye Maliyeti**: Ay bazında grafik
2. **Firma Bazlı Maliyet**: Hangi firmaya ne kadar ödendi
3. **Ödeme Durumu**: Ödenen/Bekleyen/Vadesi Geçmiş
4. **Performans Raporu**: Zamanında teslimat oranı

### Bildirimler

1. Vade tarihi yaklaşan faturalar (3 gün önceden)
2. Vadesi geçmiş faturalar
3. Yeni fatura oluşturulduğunda

## Veritabanı Tabloları

### logistics_companies
```sql
CREATE TABLE logistics_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  contact_person VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  tax_number VARCHAR(50),
  tax_office VARCHAR(255),
  payment_terms INTEGER DEFAULT 30,
  rating DECIMAL(2,1) DEFAULT 0,
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### logistics_invoices
```sql
CREATE TABLE logistics_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID REFERENCES shipments(id),
  logistics_company_id UUID REFERENCES logistics_companies(id),
  
  invoice_number VARCHAR(100) NOT NULL,
  invoice_date DATE NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'TRY',
  tax_amount DECIMAL(15,2) DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  
  payment_status VARCHAR(20) DEFAULT 'PENDING',
  due_date DATE NOT NULL,
  paid_amount DECIMAL(15,2) DEFAULT 0,
  paid_date DATE,
  payment_method VARCHAR(50),
  
  truck_plate VARCHAR(20),
  trailer_plate VARCHAR(20),
  driver_name VARCHAR(255),
  driver_phone VARCHAR(50),
  
  distance DECIMAL(10,2),
  duration DECIMAL(10,2),
  
  notes TEXT,
  attachments JSONB,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### payment_schedules
```sql
CREATE TABLE payment_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES logistics_invoices(id),
  
  installment_number INTEGER NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'PENDING',
  
  paid_amount DECIMAL(15,2) DEFAULT 0,
  paid_date DATE,
  payment_method VARCHAR(50),
  
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Geliştirme Adımları

### Faz 1: Veritabanı ve API (Öncelik: Yüksek)
1. ✅ Veritabanı tablolarını oluştur
2. ✅ Type tanımlamaları
3. ✅ API endpoint'leri:
   - `/api/logistics/companies` (CRUD)
   - `/api/logistics/invoices` (CRUD)
   - `/api/logistics/payments` (CRUD)
   - `/api/logistics/dashboard` (İstatistikler)

### Faz 2: Nakliye Firmaları (Öncelik: Yüksek)
1. ✅ Firma listesi sayfası
2. ✅ Firma ekleme/düzenleme
3. ✅ Firma detay sayfası
4. ✅ Performans istatistikleri

### Faz 3: Fatura Yönetimi (Öncelik: Yüksek)
1. ✅ Fatura listesi
2. ✅ Fatura oluşturma
3. ✅ Fatura detay
4. ✅ Ödeme kaydetme

### Faz 4: Ödeme Planı (Öncelik: Orta)
1. ✅ Ödeme takvimi
2. ✅ Taksit planı oluşturma
3. ✅ Ödeme takibi

### Faz 5: Raporlar ve Dashboard (Öncelik: Orta)
1. ✅ Dashboard kartları
2. ✅ Maliyet raporları
3. ✅ Performans raporları

## Entegrasyon

### Sevkiyat Modülü ile Entegrasyon

1. Sevkiyat oluşturulduğunda nakliye firması seçilebilir
2. Sevkiyat tamamlandığında fatura oluşturulabilir
3. Sevkiyat detayında nakliye bilgileri görüntülenir

### Cari Hesap Modülü ile Entegrasyon

1. Nakliye firmaları cari hesap olarak da kaydedilebilir
2. Ödemeler cari hesap hareketlerine yansır

## Kullanıcı Rolleri

- **Lojistik Yöneticisi**: Tüm işlemler
- **Muhasebe**: Fatura ve ödeme işlemleri
- **Görüntüleyici**: Sadece raporları görüntüleme

## Sonraki Adımlar

1. Veritabanı migration scriptleri hazırla
2. Type tanımlamaları oluştur
3. API endpoint'lerini geliştir
4. UI component'lerini oluştur
5. Test et ve deploy et
