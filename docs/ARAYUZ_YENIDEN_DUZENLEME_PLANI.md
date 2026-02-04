# Otomasyon Üretimi Arayüzü Yeniden Düzenleme Planı

## Mevcut Problem
- Arayüz düzensiz ve kullanıcı dostu değil
- Gereksiz gradient'ler ve dekoratif elementler var
- Layout referans sayfaya (automation/data) benzemekten uzak
- Excel grid yapısı kullanıcının beklediği gibi değil
- Bunker kartları karmaşık

## Referans Sayfa Analizi: `/dashboard/automation/data`
Referans sayfa şu özelliklere sahip:
- Temiz, minimal header
- `space-y-6` ile düzenli bölümler arası boşluk
- Sadece gerekli card'lar ve düz renkler
- Gradient yok, sadece temiz beyaz card'lar
- Basit grid yapısı
- Professional görünüm

## Yeniden Düzenleme Adımları

### 1. Ana Sayfa Layout'u - `src/app/dashboard/automation/production/new/page.tsx`
**YAPILACAKLAR:**
- Header'ı referans sayfaya benzer şekilde sadeleştir
- `space-y-6` ile bölümler arası boşluk
- Tüm gradient'leri kaldır
- Üretim Bilgileri card'ını sadeleştir
- Toplu Tarih Uygula özelliğini normal input'a çevir
- Gereksiz dekoratif elementleri kaldır

**YENİ YAPISI:**
```tsx
<div className="space-y-6">
  {/* Header */}
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Yeni Otomasyon Üretimi</h1>
      <p className="text-gray-600 mt-1">Otomasyon verileri girişi ve batch takibi</p>
    </div>
    <div className="flex items-center gap-3">
      <Button variant="outline">Bunker Bilgileri</Button>
      <Button>Kaydet</Button>
    </div>
  </div>

  {/* Üretim Bilgileri - Sadeleştirilmiş */}
  <Card>
    <CardHeader>
      <CardTitle>Üretim Bilgileri</CardTitle>
      <CardDescription>Batch bilgileri ve üretim parametreleri</CardDescription>
    </CardHeader>
    <CardContent>
      {/* Basit 4 kolon grid */}
    </CardContent>
  </Card>

  {/* Bunker Konfigürasyonu */}
  <BunkerGrid />

  {/* Excel Tablosu */}
  <ExcelDataGrid />
</div>
```

### 2. Excel Data Grid - `src/components/automation/production/ExcelDataGrid.tsx`
**YAPILACAKLAR:**
- Excel'e benzer görünüm
- Border'ları ince ve grid-like yap
- Header'ları referans resimde olduğu gibi düzenle
- Renk kodlamaları sadeleştir
- Table'ı daha kompakt yap

**YENİ HEADER YAPISI (Referans Resimden):**
```
Tarih | B1 Miktar | B1 % | B1 Sigma | B2 Miktar | B2 % | B2 Sigma | B3 Miktar | B3 % | B3 Sigma | B4 Miktar | B4 % | B4 Sigma | Toplam | Protein
```

### 3. Bunker Grid - `src/components/automation/production/BunkerGrid.tsx`
**YAPILACAKLAR:**
- 4 bunker'ı sadece renkleri ile ayır (mavi, yeşil, sarı, kırmızı)
- Gradient'leri kaldır
- Basit card yapısı
- Ürün seçimi dropdown'ları sadeleştir

### 4. Bunker Info Modal - `src/components/automation/production/BunkerInfoModal.tsx`
**YAPILACAKLAR:**
- Modal'ı referans resimde olduğu gibi 4 kolon düzenle
- Her bunker için analiz değerleri form'ları
- Temiz ve düzenli layout

## Referans Stillemeler

### Renk Paleti (Sadeleştirilmiş)
- Bunker 1: `blue-600` (mavi)
- Bunker 2: `green-600` (yeşil)
- Bunker 3: `yellow-600` (sarı)
- Bunker 4: `red-600` (kırmızı)
- Temel Card: `bg-white border border-gray-200`
- Header: `text-gray-900`
- Açıklama: `text-gray-600`

### Layout Prensipleri
1. **Minimal Design**: Gereksiz dekorasyon yok
2. **Temiz Boşluklar**: `space-y-6` sistemli kullanım
3. **Tutarlı Card'lar**: Tüm card'lar aynı stil
4. **Professional**: İş ortamına uygun görünüm
5. **Excel-like Grid**: Gerçek excel deneyimi

## Önemli Noktalar
- Fonksiyonellik korunacak, sadece görünüm düzenlenecek
- Enter ile satır ekleme özelliği kalacak
- Otomatik hesaplamalar çalışmaya devam edecek
- API entegrasyonları bozulmayacak

## Sonuç
Bu düzenleme ile kullanıcının beklediği temiz, professional ve fonksiyonel arayüz elde edilecek.