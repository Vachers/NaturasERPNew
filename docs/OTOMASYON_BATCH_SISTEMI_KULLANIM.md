# Otomasyon Batch Sistemi - Kullanım Kılavuzu

## Sistem Özeti

Batch bazlı üretim kayıt sistemi, her batch için bunker ağırlıklarını kaydeder ve tüm hesaplamaları otomatik yapar.

## Özellikler

### ✅ Otomatik Hesaplamalar
- **Yüzde Hesaplama**: Her bunker için otomatik % hesaplanır
- **Sapma Hesaplama**: Önceki batch'e göre sapma otomatik hesaplanır
- **Ağırlıklı Ortalama Protein**: Her batch için otomatik hesaplanır
- **Genel Özet**: Tüm batch'ler için toplam ve ortalamalar

### ✅ Excel Benzeri Arayüz
- Hızlı veri girişi
- Sadece kg değerleri girilir
- Diğer tüm değerler otomatik
- Tarih-saat otomatik eklenir

### ✅ Esnek Bunker Yapısı
- 2, 3 veya 4 bunker seçilebilir
- Öntanımlı: 3 bunker
- Her bunker için ürün adı ve protein değeri

## Kullanım Adımları

### 1. Üretim Kurulumu (Setup)

Yeni üretim kaydı oluştururken otomatik açılan popup'ta:

#### Genel Bilgiler
- **Üretim Kodu**: Otomatik oluşturulur (URE-20260204-001)
- **Üretim Tarihi**: Seçilebilir (varsayılan: bugün)
- **Bunker Sayısı**: 2, 3 veya 4 (varsayılan: 3)

#### Bunker Bilgileri
Her bunker için:
- **Ürün Adı**: Örn: Mısır, Soya Küspesi, Buğday Kepeği
- **Protein Değeri (%)**: Örn: 8.5, 44.0, 15.5

**Örnek Kurulum:**
```
Bunker 1: Mısır - 8.5% protein
Bunker 2: Soya Küspesi - 44.0% protein
Bunker 3: Buğday Kepeği - 15.5% protein
```

### 2. Batch Veri Girişi

Kurulum tamamlandıktan sonra Excel benzeri tabloda:

#### Otomatik Eklenen Bilgiler
- **Batch No**: BATCH-001, BATCH-002, ...
- **Tarih-Saat**: Otomatik sistem saati

#### Manuel Girilen Bilgiler (Sadece kg)
- **Bunker 1 kg**: Örn: 400
- **Bunker 2 kg**: Örn: 300
- **Bunker 3 kg**: Örn: 200

#### Otomatik Hesaplanan Bilgiler
- **Bunker 1 %**: 40.00%
- **Bunker 1 Sapma**: +0.00% (ilk batch için)
- **Bunker 2 %**: 30.00%
- **Bunker 2 Sapma**: +0.00%
- **Bunker 3 %**: 20.00%
- **Bunker 3 Sapma**: +0.00%
- **Toplam kg**: 900 kg
- **Ort. Protein**: 22.45%

### 3. Yeni Batch Ekleme

- "Yeni Batch" butonuna tıklayın
- Yeni satır otomatik eklenir
- Batch numarası otomatik artar
- Tarih-saat otomatik eklenir

### 4. Sapma Hesaplama

İkinci batch'ten itibaren sapma otomatik hesaplanır:

**Örnek:**
```
BATCH-001: B1=40%, B2=30%, B3=30%
BATCH-002: B1=42%, B2=28%, B3=30%

Sapmalar:
B1 Sapma: +2.00% (42 - 40)
B2 Sapma: -2.00% (28 - 30)
B3 Sapma: +0.00% (30 - 30)
```

**Sapma Renk Kodları:**
- 🟢 Yeşil: 0-1% sapma (iyi)
- 🟡 Sarı: 1-3% sapma (dikkat)
- 🔴 Kırmızı: 3%+ sapma (uyarı)

### 5. Protein Hesaplama

Ağırlıklı ortalama protein formülü:

```
Ort. Protein = Σ(Bunker Protein × Bunker Ağırlık) / Toplam Ağırlık
```

**Örnek:**
```
Bunker 1: 400 kg × 8.5% = 34.0
Bunker 2: 300 kg × 44.0% = 132.0
Bunker 3: 200 kg × 15.5% = 31.0
Toplam: 900 kg

Ort. Protein = (34.0 + 132.0 + 31.0) / 900 = 21.89%
```

## Tablo Yapısı

| Batch No | Tarih-Saat | B1 kg | B1 % | B1 Sapma | B2 kg | B2 % | B2 Sapma | B3 kg | B3 % | B3 Sapma | Toplam kg | Ort. Protein |
|----------|------------|-------|------|----------|-------|------|----------|-------|------|----------|-----------|--------------|
| BATCH-001 | 04.02.2026 10:30 | 400 | 40.00% | +0.00% | 300 | 30.00% | +0.00% | 200 | 20.00% | +0.00% | 900 | 21.89% |
| BATCH-002 | 04.02.2026 10:45 | 420 | 42.00% | +2.00% | 280 | 28.00% | -2.00% | 300 | 30.00% | +10.00% | 1000 | 22.12% |

## Üretim Özeti

Sağ panelde gerçek zamanlı özet:

### Genel Bilgiler
- **Toplam Batch**: Kaç batch girildi
- **Toplam Üretim**: Tüm batch'lerin toplamı (kg)
- **Ort. Batch**: Ortalama batch ağırlığı (kg)
- **Genel Ort. Protein**: Tüm üretimin ağırlıklı ortalama proteini

### Bunker Dağılımı
- Her bunker için genel yüzde dağılımı
- Tüm batch'ler üzerinden hesaplanır

**Örnek:**
```
Toplam Batch: 25
Toplam Üretim: 22,500 kg
Ort. Batch: 900 kg
Genel Ort. Protein: 22.15%

Bunker Dağılımı:
Bunker 1: 40.25%
Bunker 2: 29.80%
Bunker 3: 29.95%
```

## Gerçek Kullanım Senaryosu

### Senaryo: 25 Ton Tır Üretimi

**Kurulum:**
- Üretim Kodu: URE-20260204-001
- Tarih: 4 Şubat 2026
- Bunker Sayısı: 3
- Bunker 1: Mısır (8.5% protein)
- Bunker 2: Soya Küspesi (44.0% protein)
- Bunker 3: Buğday Kepeği (15.5% protein)

**Hedef:**
- 25-26 ton toplam üretim
- Ortalama batch: 900 kg
- Yaklaşık 28 batch

**Veri Girişi:**
1. Her batch için sadece kg değerlerini girin
2. Sistem otomatik hesaplar
3. Sapmaları takip edin
4. 25 ton'a ulaşınca kaydedin

**Sonuç:**
```
Toplam Batch: 28
Toplam Üretim: 25,200 kg
Ort. Batch: 900 kg
Genel Ort. Protein: 22.18%
```

## Klavye Kısayolları

- **Tab**: Sonraki hücreye geç
- **Enter**: Aynı sütunda aşağı in
- **Yeni Batch Butonu**: Yeni satır ekle

## İpuçları

### ✅ Yapılması Gerekenler
- Her batch'i hemen girin (sıcakken)
- Sapmaları takip edin
- Büyük sapmalarda nedeni not edin
- Düzenli kayıt yapın

### ❌ Yapılmaması Gerekenler
- Batch'leri biriktirmeyin
- Yüzde ve sapma alanlarını değiştirmeyin (otomatik)
- Tarih-saat alanını değiştirmeyin (otomatik)

## Hesaplama Formülleri

### 1. Yüzde Hesaplama
```
Bunker % = (Bunker Ağırlık / Toplam Ağırlık) × 100
```

### 2. Sapma Hesaplama
```
Sapma = Mevcut Batch % - Önceki Batch %
```

### 3. Ağırlıklı Ortalama Protein
```
Ort. Protein = Σ(Bunker Protein × Bunker Ağırlık) / Toplam Ağırlık
```

### 4. Genel Ortalama Protein
```
Genel Ort. = Σ(Batch Protein × Batch Ağırlık) / Toplam Ağırlık
```

## Veri Doğrulama

Sistem otomatik kontrol eder:
- ✅ Toplam yüzde her zaman %100
- ✅ Tüm ağırlıklar pozitif
- ✅ 2 ondalık hassasiyet
- ✅ Tarih-saat formatı

## Sonraki Aşamalar

### Planlanan Özellikler
- ✅ Batch veri girişi (Tamamlandı)
- ⏳ Üretim onaylama
- ⏳ Stok entegrasyonu
- ⏳ Sevkiyat takibi
- ⏳ Excel/PDF export
- ⏳ Grafik ve analitik

---

**Son Güncelleme**: 4 Şubat 2026
**Versiyon**: 1.0.0
