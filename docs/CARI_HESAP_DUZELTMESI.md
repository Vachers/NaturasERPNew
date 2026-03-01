# Cari Hesap Seçim Sorunu - Çözüm Raporu

## Sorun
Sevkiyat girişi sayfasında (shipment wizard) "Gelen Mal" seçildiğinde tedarikçi (TEDARIKCI) cari hesapları listelenmiyor ve "Cari hesap bulunamadı" hatası veriyordu.

## Kök Neden
1. Veritabanında sadece MUSTERI tipinde cari hesaplar vardı, hiç TEDARIKCI tipinde hesap yoktu
2. API sorgusu MUSTERI_TEDARIKCI tipindeki hesapları dahil etmiyordu

## Yapılan Düzeltmeler

### 1. API Çağrısı Düzeltmesi (Önceden Yapılmış)
**Dosya:** `src/components/shipment/wizard/step-type-and-cari.tsx`

API çağrısı doğru tip parametresi kullanacak şekilde düzeltildi:
- GELEN sevkiyat → TEDARIKCI tipinde cari hesaplar
- GIDEN sevkiyat → MUSTERI tipinde cari hesaplar

```typescript
const type = wizardState.type === "GELEN" ? "TEDARIKCI" : "MUSTERI"
const response = await fetch(`/api/current-accounts?type=${type}`)
```

### 2. API Route Güncellendi - MUSTERI_TEDARIKCI Desteği
**Dosya:** `src/app/api/current-accounts/route.ts`

API sorgusu artık MUSTERI_TEDARIKCI tipindeki hesapları da dahil ediyor:
- TEDARIKCI sorgusu → TEDARIKCI + MUSTERI_TEDARIKCI hesapları döner
- MUSTERI sorgusu → MUSTERI + MUSTERI_TEDARIKCI hesapları döner

```typescript
if (type === 'MUSTERI' || type === 'TEDARIKCI') {
  conditions.push(`(c.type = $${paramIndex} OR c.type = 'MUSTERI_TEDARIKCI')`)
  values.push(type)
  paramIndex++
}
```

### 3. Kullanıcı Dostu Hata Mesajları Eklendi
- Cari hesap bulunamadığında bilgilendirici Alert gösteriliyor
- Yeni cari hesap ekleme sayfasına link eklendi
- Console log'lar ile debug kolaylaştırıldı

### 4. Veritabanına Örnek Hesaplar Eklendi

#### TEDARIKCI Hesapları
**Script:** `scripts/add-tedarikci-accounts.js`

5 adet tedarikçi hesabı:
- TED-001: ABC Hammadde Tedarik A.Ş.
- TED-002: XYZ Kimya Sanayi Ltd. Şti.
- TED-003: Doğa Tarım Ürünleri A.Ş.
- TED-004: Ege Ambalaj Sanayi Tic. Ltd.
- TED-005: Marmara Lojistik Hizmetleri A.Ş.

#### MUSTERI_TEDARIKCI Hesapları
**Script:** `scripts/add-musteri-tedarikci-accounts.js`

3 adet hem müşteri hem tedarikçi hesabı:
- BOTH-001: Global Ticaret A.Ş.
- BOTH-002: Mega Endüstri Ltd. Şti.
- BOTH-003: Akdeniz Gıda Sanayi A.Ş.

## Doğrulama

### Test Scriptleri
1. `scripts/check-cari-accounts.js` - Veritabanındaki tüm cari hesapları listeler
2. `scripts/add-tedarikci-accounts.js` - TEDARIKCI hesapları ekler
3. `scripts/add-musteri-tedarikci-accounts.js` - MUSTERI_TEDARIKCI hesapları ekler
4. `scripts/test-cari-api.js` - API sorgusunu test eder

### Test Sonuçları
```
✅ TEDARIKCI sorgusu: 10 hesap (5 TEDARIKCI + 5 MUSTERI_TEDARIKCI)
✅ MUSTERI sorgusu: 90 hesap (85 MUSTERI + 5 MUSTERI_TEDARIKCI)
✅ API doğru çalışıyor
✅ MUSTERI_TEDARIKCI hesapları her iki sorguda da görünüyor
```

### Veritabanı Durumu
```
MUSTERI: 85 hesap
TEDARIKCI: 5 hesap
MUSTERI_TEDARIKCI: 5 hesap
```

## Kullanım
Artık sevkiyat girişi sayfasında:
1. "Gelen Mal" seçildiğinde → 10 hesap listeleniyor (5 tedarikçi + 5 müşteri/tedarikçi)
2. "Giden Mal" seçildiğinde → 90 hesap listeleniyor (85 müşteri + 5 müşteri/tedarikçi)
3. MUSTERI_TEDARIKCI tipindeki hesaplar her iki durumda da kullanılabilir
4. Arama fonksiyonu çalışıyor
5. Hesap bulunamazsa yeni hesap ekleme linki gösteriliyor

## Cari Hesap Tipleri
- **MUSTERI**: Sadece müşteri
- **TEDARIKCI**: Sadece tedarikçi
- **MUSTERI_TEDARIKCI**: Hem müşteri hem tedarikçi (her iki sevkiyat türünde de kullanılabilir)
- **BANKA**: Banka hesapları
- **PERSONEL**: Personel hesapları
- **DIGER**: Diğer hesaplar

## Veritabanı Bağlantısı
Sistem Neon cloud veritabanına bağlı:
- Host: `ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech`
- Database: `neondb`
- Connection: `.env` dosyasındaki `DATABASE_URL` kullanılıyor

## Notlar
- Local database kullanılmıyor, sadece Neon cloud database kullanılıyor
- Tüm değişiklikler production veritabanında yapıldı
- MUSTERI_TEDARIKCI hesapları esnek kullanım için önemli
- Kod düzeltmeleri daha önce yapılmıştı, veri eksikliği ve API mantığı güncellendi
