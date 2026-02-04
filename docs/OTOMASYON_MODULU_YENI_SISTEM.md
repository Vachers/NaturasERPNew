# Otomasyon Modülü - Yeni Üretim Yönetim Sistemi

## Genel Bakış

Otomasyon modülü, batch bazlı üretim kayıtlarını Excel benzeri bir arayüzle yönetmek için yeniden tasarlandı. Sistem, gerçek üretim verilerini kaydetmek, takip etmek ve stok entegrasyonu sağlamak için geliştirilmiştir.

## Özellikler

### 1. Üretim Listesi (`/dashboard/automation`)

**Özellikler:**
- Tüm üretim kayıtlarının listelenmesi
- Durum bazlı filtreleme (Bekleyen, Onaylanan, Reddedilen)
- Arama fonksiyonu (kod, ürün adı, batch numarası)
- İstatistik kartları:
  - Toplam üretim sayısı
  - Onaylanan üretimler
  - Bekleyen üretimler
  - Toplam üretim ağırlığı (kg)
- Excel'e aktarma özelliği

**Durum Yönetimi:**
- `PENDING`: Bekleyen (sarı badge)
- `APPROVED`: Onaylandı (yeşil badge) - Stok işlemleri yapılır
- `REJECTED`: Reddedildi (kırmızı badge)

### 2. Yeni Üretim Kaydı (`/dashboard/automation/production/new`)

**Excel Benzeri Sheet Yapısı:**

#### Genel Bilgiler
- **Üretim Kodu**: Otomatik oluşturulur
  - Format: `URE-YYYYMMDD-XXX`
  - Örnek: `URE-20260204-001`
  - Tarih bazlı, kolay takip edilebilir
- **Üretim Tarihi**: Seçilebilir
- **Ürün Adı**: Manuel giriş (zorunlu)
- **Batch Numarası**: Manuel giriş (zorunlu)
- **Notlar**: Opsiyonel açıklama alanı

#### Bunker Verileri Tablosu

| Bunker | Ürün/Hammadde Adı | Ağırlık (kg) | Oran (%) |
|--------|-------------------|--------------|----------|
| 1      | [Manuel Giriş]    | [Manuel]     | [Otomatik] |
| 2      | [Manuel Giriş]    | [Manuel]     | [Otomatik] |
| 3      | [Manuel Giriş]    | [Manuel]     | [Otomatik] |
| 4      | [Manuel Giriş]    | [Manuel]     | [Otomatik] |
| **TOPLAM** | | **[Otomatik]** | **100.00%** |

**Otomatik Hesaplamalar:**
- Ağırlık girildiğinde yüzdeler otomatik hesaplanır
- Formül: `Yüzde = (Bunker Ağırlığı / Toplam Ağırlık) × 100`
- Toplam yüzde her zaman %100
- 2 ondalık hassasiyet

**Validasyon Kuralları:**
- Ürün adı zorunlu
- Batch numarası zorunlu
- En az bir bunker için veri girilmeli
- Toplam ağırlık > 0 olmalı

### 3. Üretim Özeti Paneli

Sağ tarafta gerçek zamanlı özet:
- Üretim kodu
- Ürün adı
- Batch numarası
- Toplam ağırlık
- Aktif bunker sayısı
- Bunker dağılımı (%)
- Form durumu (tamamlandı/eksik)

## Üretim Kodu Sistemi

### Format
```
URE-YYYYMMDD-XXX
```

### Açıklama
- `URE`: Üretim kısaltması
- `YYYY`: Yıl (4 haneli)
- `MM`: Ay (2 haneli)
- `DD`: Gün (2 haneli)
- `XXX`: Sıra numarası (3 haneli, 001-999)

### Örnekler
- `URE-20260204-001`: 4 Şubat 2026, ilk üretim
- `URE-20260204-002`: 4 Şubat 2026, ikinci üretim
- `URE-20260205-001`: 5 Şubat 2026, ilk üretim

### Avantajlar
- Tarih bazlı kolay sıralama
- Hızlı görsel tanıma
- Günlük üretim takibi
- Raporlama kolaylığı

## Planlanan Özellikler (Sonraki Aşamalar)

### Aşama 2: Üretim Detay Sayfası
- Üretim kaydı görüntüleme
- Onaylama/Reddetme işlemleri
- Düzenleme özelliği
- Yazdırma/PDF çıktısı

### Aşama 3: Stok Entegrasyonu
- Onay ile hammadde stoklarını düşürme
- Üretilen ürünü stoğa ekleme
- Stok hareketleri kaydı
- Stok uyarıları

### Aşama 4: Sevkiyat Takibi
- Üretim-sevkiyat ilişkilendirme
- Hangi üretim hangi sevkiyata gitti
- Sevkiyat durumu takibi
- Müşteri bazlı raporlama

### Aşama 5: Raporlama ve Analitik
- Günlük/haftalık/aylık üretim raporları
- Bunker kullanım analizi
- Maliyet analizi
- Verimlilik metrikleri
- Excel/PDF export

### Aşama 6: Gelişmiş Özellikler
- Üretim planlaması
- Reçete entegrasyonu (dozajlama modülü ile)
- Kalite kontrol entegrasyonu
- Otomatik bildirimler
- Mobil uygulama desteği

## API Endpoints (Planlanıyor)

```typescript
// Üretim listesi
GET /api/automation/productions
Query: ?status=PENDING&search=URE-2026&limit=50&offset=0

// Yeni üretim
POST /api/automation/productions
Body: { code, productName, batchNumber, date, bunkers, notes }

// Üretim detayı
GET /api/automation/productions/:id

// Üretim güncelle
PUT /api/automation/productions/:id

// Üretim onayla (stok işlemleri)
POST /api/automation/productions/:id/approve

// Üretim reddet
POST /api/automation/productions/:id/reject

// Üretim sil
DELETE /api/automation/productions/:id
```

## Veritabanı Yapısı

Mevcut Prisma schema'da `AutomationProduction` modeli kullanılacak:

```prisma
model AutomationProduction {
  id                String   @id @default(cuid())
  code              String   @unique
  productName       String
  batchNumber       String
  productionDate    DateTime
  totalWeight       Float
  status            String   // PENDING, APPROVED, REJECTED
  
  // Bunker verileri
  bunker1ProductName String?
  bunker1Weight      Float?
  bunker1Percentage  Float?
  
  bunker2ProductName String?
  bunker2Weight      Float?
  bunker2Percentage  Float?
  
  bunker3ProductName String?
  bunker3Weight      Float?
  bunker3Percentage  Float?
  
  bunker4ProductName String?
  bunker4Weight      Float?
  bunker4Percentage  Float?
  
  notes             String?
  createdBy         String?
  approvedBy        String?
  approvedAt        DateTime?
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

## Kullanıcı Akışı

### Yeni Üretim Kaydı Oluşturma

1. **Başlangıç**
   - "Yeni Üretim Kaydı" butonuna tıkla
   - Üretim kodu otomatik oluşturulur

2. **Genel Bilgileri Doldur**
   - Üretim tarihi seç (varsayılan: bugün)
   - Ürün adı gir
   - Batch numarası gir
   - İsteğe bağlı notlar ekle

3. **Bunker Verilerini Gir**
   - Her bunker için ürün/hammadde adı yaz
   - Ağırlık (kg) gir
   - Yüzdeler otomatik hesaplanır
   - Toplam ağırlık görüntülenir

4. **Kontrol ve Kaydet**
   - Sağ panelde özeti kontrol et
   - Form geçerliliğini kontrol et
   - "Kaydet" butonuna tıkla
   - Üretim listesine yönlendirilir

### Üretim Onaylama (Gelecek Aşama)

1. Üretim listesinden kaydı seç
2. Detay sayfasında verileri kontrol et
3. "Onayla" butonuna tıkla
4. Sistem otomatik olarak:
   - Hammadde stoklarını düşürür
   - Üretilen ürünü stoğa ekler
   - Stok hareketlerini kaydeder
   - Durumu "APPROVED" yapar

## Teknik Detaylar

### Teknolojiler
- **Frontend**: Next.js 14, React, TypeScript
- **UI**: Tailwind CSS, shadcn/ui
- **State Management**: React Hooks
- **Form Validation**: Client-side validation
- **Database**: Prisma ORM (SQLite/PostgreSQL)

### Performans
- Otomatik hesaplamalar client-side
- Debounce kullanımı (gelecek)
- Lazy loading (gelecek)
- Pagination (gelecek)

### Güvenlik
- Form validasyonu
- SQL injection koruması (Prisma)
- XSS koruması
- CSRF token (gelecek)
- Role-based access control (gelecek)

## Değişiklik Geçmişi

### v1.0.0 (2026-02-04)
- ✅ Üretim listesi sayfası
- ✅ Yeni üretim kaydı sayfası
- ✅ Excel benzeri sheet yapısı
- ✅ Otomatik yüzde hesaplama
- ✅ Tarih bazlı üretim kodu
- ✅ Form validasyonu
- ✅ Üretim özeti paneli
- ✅ Durum yönetimi (PENDING, APPROVED, REJECTED)

### Sonraki Sürümler
- ⏳ Üretim detay sayfası
- ⏳ Onaylama/Reddetme işlemleri
- ⏳ Stok entegrasyonu
- ⏳ Sevkiyat takibi
- ⏳ Raporlama sistemi
- ⏳ API endpoints
- ⏳ Gerçek veritabanı entegrasyonu

## Notlar

- Şu anda mock data kullanılıyor
- API endpoints henüz implement edilmedi
- Stok entegrasyonu sonraki aşamada
- Sevkiyat takibi sonraki aşamada
- Tüm hesaplamalar client-side yapılıyor
- 2 ondalık hassasiyet kullanılıyor

---

**Son Güncelleme**: 4 Şubat 2026
**Versiyon**: 1.0.0
**Durum**: Aktif Geliştirme
