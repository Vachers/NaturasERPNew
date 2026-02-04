# Dozajlama Modülü - Yüzde & Kg Giriş Sistemi

## 📋 Genel Bakış

Dozajlama modülünde artık her bunker için **hem kg hem de %** değerlerini aynı anda görebilir ve girebilirsiniz.

---

## ✨ Özellikler

### 1. İki Ayrı Input Alanı

Her bunker için yan yana iki input:
- **Sol:** Miktar (kg)
- **Sağ:** Oran (%)

### 2. Çift Yönlü Senkronizasyon

**kg girdiğinizde:**
- % otomatik hesaplanır
- Diğer bunkerlerin %'si güncellenir

**% girdiğinizde:**
- kg otomatik hesaplanır
- Toplam hedef ağırlık varsa ona göre
- Yoksa mevcut toplama göre

### 3. Toplam Hedef Ağırlık

Sayfanın üstünde opsiyonel alan:
- Girilirse: % değerleri bu ağırlığa göre kg'a çevrilir
- Girilmezse: Mevcut kg toplamı kullanılır

---

## 🎯 Kullanım Senaryoları

### Senaryo 1: Sadece kg ile Çalışma

```
Bunker 1: 100 kg gir → Otomatik: %33.33
Bunker 2: 200 kg gir → Otomatik: %66.67
Toplam: 300 kg
```

**Sonuç:**
- Bunker 1: 100 kg (%33.33)
- Bunker 2: 200 kg (%66.67)

### Senaryo 2: Sadece % ile Çalışma

```
Toplam Hedef: 1000 kg
Bunker 1: %40 gir → Otomatik: 400 kg
Bunker 2: %60 gir → Otomatik: 600 kg
```

**Sonuç:**
- Bunker 1: 400 kg (%40)
- Bunker 2: 600 kg (%60)
- Toplam: 1000 kg

### Senaryo 3: Karışık Kullanım

```
Toplam Hedef: 500 kg
Bunker 1: 100 kg gir → Otomatik: %20
Bunker 2: %30 gir → Otomatik: 150 kg
Bunker 3: %50 gir → Otomatik: 250 kg
```

**Sonuç:**
- Bunker 1: 100 kg (%20)
- Bunker 2: 150 kg (%30)
- Bunker 3: 250 kg (%50)
- Toplam: 500 kg

### Senaryo 4: Dinamik Güncelleme

```
Başlangıç:
Bunker 1: 100 kg (%50)
Bunker 2: 100 kg (%50)
Toplam: 200 kg

Bunker 3'ü ekle: 100 kg
→ Tüm yüzdeler otomatik güncellenir:
Bunker 1: 100 kg (%33.33)
Bunker 2: 100 kg (%33.33)
Bunker 3: 100 kg (%33.33)
Toplam: 300 kg
```

---

## 🔧 Teknik Detaylar

### Hesaplama Mantığı

**kg → % Dönüşümü:**
```typescript
percentage = (bunker_weight / total_weight) × 100
```

**% → kg Dönüşümü:**
```typescript
// Toplam hedef varsa
weight = (percentage / 100) × total_target_weight

// Toplam hedef yoksa
weight = (percentage / 100) × current_total_weight
```

### Otomatik Güncelleme

**kg değiştiğinde:**
1. Yeni toplam ağırlık hesaplanır
2. Değiştirilen bunker'ın %'si hesaplanır
3. Diğer aktif bunkerlerin %'si güncellenir

**% değiştiğinde:**
1. Toplam hedef ağırlık kontrol edilir
2. Yeni kg değeri hesaplanır
3. Bunker güncellenir

---

## 🎨 Arayüz

### Bunker Kartı Yapısı

```
┌─────────────────────────────────────┐
│ Bunker 1                    [Aktif] │
├─────────────────────────────────────┤
│ Ürün Seçimi: [Dropdown]             │
│                                     │
│ Miktar (kg)    Oran (%)            │
│ [100.00]       [33.33]             │
│                                     │
│ Mevcut Stok: 3000 kg               │
├─────────────────────────────────────┤
│ Analiz Değerleri...                │
└─────────────────────────────────────┘
```

### Toplam Hedef Ağırlık Kartı

```
┌─────────────────────────────────────┐
│ Toplam Hedef Ağırlık (Opsiyonel)   │
│ [1000] kg                           │
│ ℹ️ Yüzde değerleri bu ağırlığa göre│
│    hesaplanır                       │
└─────────────────────────────────────┘
```

---

## ⚠️ Önemli Notlar

### 1. Yüzde Toplamı

Yüzde değerleri her zaman %100'e yakın olmalı:
- Sistem otomatik olarak yüzdeleri dengeler
- Manuel % girişinde toplam %100'ü aşabilir (uyarı verilir)

### 2. Toplam Hedef Ağırlık

- **Girilirse:** % değerleri bu ağırlığa göre kg'a çevrilir
- **Girilmezse:** Mevcut kg toplamı baz alınır
- **Değiştirilirse:** Tüm % değerleri yeniden hesaplanır

### 3. Hassasiyet

- kg: 2 ondalık basamak
- %: 2 ondalık basamak
- Hesaplamalar: IEEE 754 standardı

### 4. Validasyon

- kg: ≥ 0
- %: 0-100 arası
- Toplam hedef: > 0 (opsiyonel)

---

## 🐛 Sorun Giderme

### Infinite Loop Hatası

**Sorun:** "Maximum update depth exceeded"

**Çözüm:** ✅ Düzeltildi
- useEffect içinde state güncellemesi kaldırıldı
- Sadece hesaplama yapılıyor
- Senkronizasyon input onChange'de yapılıyor

### Yüzde Toplamı %100'ü Aşıyor

**Durum:** Normal
- Manuel % girişinde olabilir
- Sistem uyarı verir
- kg değerleri doğru hesaplanır

### Toplam Hedef Değişince Değerler Değişiyor

**Durum:** Beklenen davranış
- Toplam hedef değişince % değerleri sabit kalır
- kg değerleri yeni toplama göre hesaplanır

---

## 📊 Örnek Kullanım Akışı

### Adım 1: Toplam Hedef Belirle (Opsiyonel)

```
Toplam Hedef: 1000 kg
```

### Adım 2: Bunkerleri Aktif Et

```
Bunker 1: Aktif ✓
Bunker 2: Aktif ✓
Bunker 3: Aktif ✓
Bunker 4: Pasif ✗
```

### Adım 3: Ürün Seç

```
Bunker 1: Mısır
Bunker 2: Soya Küspesi
Bunker 3: Buğday Kepeği
```

### Adım 4: Miktar Gir (İstediğiniz Şekilde)

**Seçenek A: kg ile**
```
Bunker 1: 400 kg → %40
Bunker 2: 300 kg → %30
Bunker 3: 300 kg → %30
```

**Seçenek B: % ile**
```
Bunker 1: %40 → 400 kg
Bunker 2: %30 → 300 kg
Bunker 3: %30 → 300 kg
```

**Seçenek C: Karışık**
```
Bunker 1: 400 kg → %40
Bunker 2: %30 → 300 kg
Bunker 3: 300 kg → %30
```

### Adım 5: Sonuçları Gör

```
Toplam: 1000 kg
Protein: 18.5%
Yağ: 3.2%
...
```

---

## 🚀 Avantajlar

1. **Esneklik:** İstediğiniz şekilde giriş yapın
2. **Hız:** Hem kg hem % aynı anda görünür
3. **Doğruluk:** Otomatik hesaplama, hata yok
4. **Kullanım Kolaylığı:** İki input yan yana
5. **Görsellik:** Her iki değer de her zaman görünür
6. **Profesyonellik:** Endüstri standardı yaklaşım

---

## 📝 Güncelleme Geçmişi

### v1.1 (3 Şubat 2026)
- ✅ İki ayrı input alanı (kg ve %)
- ✅ Infinite loop hatası düzeltildi
- ✅ Çift yönlü senkronizasyon
- ✅ Toplam hedef ağırlık desteği
- ✅ Otomatik yüzde güncelleme

### v1.0 (3 Şubat 2026)
- ✅ İlk versiyon
- ✅ Tek input (kg veya %)
- ✅ Mod değiştirme butonu

---

**Hazırlayan:** Kiro AI Assistant  
**Tarih:** 3 Şubat 2026  
**Versiyon:** 1.1  
**Durum:** ✅ Çalışıyor ve Test Edildi
