# Task 2.5: Durum Geçiş Yönetimi Uygulaması

## Özet

Sevkiyat modülü için durum geçiş yönetimi başarıyla uygulandı. `ShipmentService.changeStatus()` metodu, geçerli durum geçişi kontrolü, zaman çizelgesi kaydı ve denetim log kaydı işlevlerini içermektedir.

## Uygulanan Özellikler

### 1. changeStatus() Metodu
- **Dosya**: `src/lib/services/shipment-service.ts`
- **İşlevler**:
  - Geçerli durum geçişi kontrolü (VALID_TRANSITIONS kurallarına göre)
  - Sevkiyat durumunu güncelleme
  - Zaman çizelgesine kayıt ekleme (shipment_trackings tablosu)
  - Denetim log kaydı oluşturma (shipment_audit_logs tablosu)
  - Transaction yönetimi (rollback desteği)

### 2. Durum Geçiş Kuralları
`VALID_TRANSITIONS` sabiti kullanılarak geçersiz durum geçişleri engellenir:
- DRAFT → PLANNED, CANCELLED
- PLANNED → PENDING_APPROVAL, APPROVED, IN_TRANSIT, CANCELLED
- PENDING_APPROVAL → APPROVED, REJECTED
- APPROVED → IN_TRANSIT, CANCELLED
- REJECTED → DRAFT
- IN_TRANSIT → DELIVERED, DELAYED
- DELAYED → IN_TRANSIT, DELIVERED
- DELIVERED → (son durum)
- CANCELLED → (son durum)

### 3. Zaman Çizelgesi Kaydı
Her durum değişikliğinde `shipment_trackings` tablosuna kayıt eklenir:
- Sevkiyat ID
- Tracking durumu (ShipmentStatus → TrackingStatus eşlemesi)
- Açıklama (durum değişikliği bilgisi)
- Zaman damgası

### 4. Denetim Log Kaydı
Her durum değişikliğinde `shipment_audit_logs` tablosuna kayıt eklenir:
- Sevkiyat ID
- İşlem türü (STATUS_CHANGE)
- Eski değerler (JSON)
- Yeni değerler (JSON)
- Kullanıcı ID ve adı
- IP adresi (opsiyonel)
- Oluşturma zamanı

## Test Kapsamı

### Unit Tests
**Dosya**: `src/__tests__/services/shipment-service.test.ts`
- ✅ Geçerli durum geçişleri (PLANNED → IN_TRANSIT, APPROVED → IN_TRANSIT, IN_TRANSIT → DELIVERED)
- ✅ Geçersiz durum geçişleri (DELIVERED → IN_TRANSIT, CANCELLED → PLANNED, DRAFT → DELIVERED)
- ✅ Zaman çizelgesi kaydı oluşturma
- ✅ Denetim log kaydı oluşturma
- ✅ Hata yönetimi ve rollback
- ✅ Sevkiyat bulunamadı hatası
- ✅ VALID_TRANSITIONS uyumluluğu

**Test Sonuçları**: 11/11 test başarılı ✅

### Property-Based Tests
**Dosya**: `src/__tests__/shipment/timeline-consistency.property.test.ts`
- Zaman çizelgesi tutarlılığı (Property 14)
- Kronolojik sıralama
- Durum değişikliği bilgilerinin eksiksizliği

## Karşılanan Gereksinimler

- ✅ **Gereksinim 5.3**: Durum değişikliklerinde zaman çizelgesine kayıt ekleme
- ✅ **Gereksinim 5.4**: Zaman çizelgesi kayıtlarının kronolojik sırada olması
- ✅ **Gereksinim 15.3**: Tüm sevkiyat işlemlerinin denetim log tablosuna kaydedilmesi

## Kullanım Örneği

```typescript
import { changeStatus } from '@/lib/services/shipment-service'

// Sevkiyat durumunu değiştir
const updatedShipment = await changeStatus(
  'shipment-id',
  'IN_TRANSIT',
  'user-id',
  'Sevkiyat yola çıktı'
)
```

## Teknik Detaylar

### Transaction Yönetimi
Tüm işlemler PostgreSQL transaction'ı içinde çalışır:
1. BEGIN
2. Sevkiyat sorgulama
3. Durum geçişi kontrolü
4. Sevkiyat güncelleme
5. Tracking kaydı ekleme
6. Audit log kaydı ekleme
7. COMMIT (veya hata durumunda ROLLBACK)

### ShipmentStatus → TrackingStatus Eşlemesi
`shipment_trackings` tablosu farklı bir enum kullandığı için eşleme yapılır:
- DRAFT, PLANNED, PENDING_APPROVAL, APPROVED → DEPARTED
- IN_TRANSIT → IN_TRANSIT
- DELAYED → DELAYED
- DELIVERED → DELIVERED
- REJECTED, CANCELLED, INTEGRATION_ERROR → PROBLEM

## Sonraki Adımlar

Bu implementasyon, sevkiyat modülünün durum yönetimi altyapısını sağlar. Gelecek görevler:
- Event tetikleme mekanizması (bildirimler, entegrasyonlar)
- Onay akışı entegrasyonu
- Otomatik durum geçişleri (zamanlayıcılar)
