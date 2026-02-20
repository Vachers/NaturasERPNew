# Naturas Feed - Son Değişiklikler

## Tarih: 3 Şubat 2026

### 1. Menü Dikey Kayma Sorunu Düzeltildi ✅

**Sorun:** Menü öğeleri açılıp kapandığında menü yukarı doğru kayıyordu.

**Çözüm:**
- `ScrollArea` bileşeninden `overflow-y-auto` kaldırıldı
- `nav` elementinden `min-h-0` kaldırıldı
- Menü artık sabit kalıyor ve kaymıyor

**Dosya:** `src/components/layout/sidebar.tsx`

---

### 2. Satış Temsilcisi Ekleme Özelliği ✅

**Özellik:** Cari hesap oluştururken 4. sekmede (Mali Bilgiler) satış temsilcisi eklenebiliyor.

**Yeni Özellikler:**
- Satış temsilcisi seçim alanının yanında "+" butonu eklendi
- Modal dialog ile yeni temsilci eklenebiliyor
- Alanlar:
  - Ad Soyad (zorunlu)
  - Departman
  - Telefon
  - E-posta
- Eklenen temsilci otomatik olarak seçiliyor

**Dosya:** `src/components/current-accounts/forms/financial-info-form.tsx`

---

### 3. Cari Hesap Kategorileri Güncellendi ✅

**Eski Kategoriler:**
- A Sınıfı, B Sınıfı, C Sınıfı
- VIP, Normal, Riskli, Kara Liste

**Yeni Kategoriler (Eklenenler):**
- ✨ **Müşteri** - Müşteri hesabı
- ✨ **Tedarikçi** - Tedarikçi hesabı  
- ✨ **Müşteri/Tedarikçi** - Hem müşteri hem tedarikçi
- A Sınıfı, B Sınıfı, C Sınıfı
- VIP, Normal, Riskli, Kara Liste

**Değişiklikler:**
- `src/types/current-accounts.ts` - Enum güncellendi
- `src/components/current-accounts/forms/financial-info-form.tsx` - Kategori seçenekleri güncellendi

---

### 4. Sevkiyat Modülü Yeniden Tasarlandı ✅

**Eski Tasarım:**
- Lojistik şirketi odaklı
- Dış lojistik şirketleri, şoförler, araçlar
- GPS takibi
- Müşteri teslimatı odaklı

**Yeni Tasarım:**
- ✨ **İç depo operasyonları odaklı**
- Üç sevkiyat türü:
  1. **Gelen Mal** (Tedarikçiden depoya)
  2. **Giden Mal** (Depodan müşteriye)
  3. **Depo Transferi** (Depolar arası)

**Yeni Özellikler:**

#### Sevkiyat Türü Seçimi
- Görsel butonlar ile tür seçimi
- Her tür için özel ikonlar
- Seçilen türe göre form alanları değişiyor

#### Gelen Mal (INCOMING)
- Tedarikçi seçimi (zorunlu)
- Hedef depo seçimi (zorunlu)
- Stok artırma işlemi
- Tedarikçi cari hesabına borç kaydı

#### Giden Mal (OUTGOING)
- Kaynak depo seçimi (zorunlu)
- Müşteri seçimi (zorunlu)
- Stok azaltma işlemi
- Müşteri cari hesabına alacak kaydı

#### Depo Transferi (TRANSFER)
- Kaynak depo seçimi (zorunlu)
- Hedef depo seçimi (zorunlu)
- Kaynak depodan stok azaltma
- Hedef depoya stok ekleme

#### Ortak Özellikler
- Ürün ekleme/çıkarma
- Miktar ve ağırlık girişi
- Belge numarası (İrsaliye/Fatura)
- Öncelik seviyesi (Düşük/Normal/Yüksek/Acil)
- Sevkiyat tarihi ve beklenen varış tarihi
- Notlar alanı
- Özet paneli (sağ tarafta)
- Bilgilendirme paneli

**Dosya:** `src/app/dashboard/shipment/new/page.tsx`

---

## Teknik Detaylar

### Kullanılan Teknolojiler
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Lucide React icons

### Değiştirilen Dosyalar
1. `src/components/layout/sidebar.tsx` - Menü kayma düzeltmesi
2. `src/components/current-accounts/forms/financial-info-form.tsx` - Satış temsilcisi ekleme + kategori güncelleme
3. `src/types/current-accounts.ts` - Kategori enum güncelleme
4. `src/app/dashboard/shipment/new/page.tsx` - Sevkiyat modülü yeniden tasarım

### Test Kullanıcısı
- **E-posta:** admin@naturafeed.com
- **Şifre:** 123456

---

## Sonraki Adımlar

### Önerilen Geliştirmeler

1. **API Entegrasyonu**
   - Satış temsilcisi ekleme API endpoint'i
   - Sevkiyat oluşturma API endpoint'i
   - Depo ve ürün listesi API'leri

2. **Validasyon**
   - Form validasyonları güçlendirilmeli
   - Stok kontrolü eklenmeli
   - Aynı depo transferi engellemeli

3. **Bildirimler**
   - Sevkiyat oluşturulduğunda bildirim
   - Stok seviyesi uyarıları
   - Tedarikçi/müşteri bildirimleri

4. **Raporlama**
   - Sevkiyat raporları
   - Depo hareketleri raporu
   - Tedarikçi/müşteri bazlı raporlar

5. **Barkod/QR Kod**
   - Ürün barkod okuma
   - Sevkiyat QR kodu
   - Hızlı ürün ekleme

---

## Notlar

- Tüm değişiklikler Naturas Feed branding'i ile uyumlu (yeşil renk temaları)
- Türkçe dil desteği tam
- Responsive tasarım (mobil uyumlu)
- Kullanıcı dostu arayüz
- Profesyonel görünüm

---

**Hazırlayan:** Kiro AI Assistant  
**Tarih:** 3 Şubat 2026  
**Versiyon:** 1.0
