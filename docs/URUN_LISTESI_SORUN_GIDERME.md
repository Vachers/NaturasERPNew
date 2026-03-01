# Ürün Listesi Sorun Giderme

## Sorun
Sevkiyat wizard'ında 2. sekmede (Ürünler) ürünler listelenmiyor.

## Yapılan Düzeltmeler

### 1. Products API Oluşturuldu
**Dosya:** `src/app/api/definitions/products/route.ts`

- GET endpoint eklendi
- Ürünleri stok bilgileriyle birlikte döndürüyor
- Limit, sayfalama ve arama desteği var

### 2. Veritabanı Kolonları Eklendi
- `products` tablosuna `price` ve `cost` kolonları eklendi
- `shipment_items` tablosuna `unit_price`, `weight` ve `notes` kolonları eklendi

### 3. Örnek Ürünler Eklendi
15 adet örnek ürün eklendi (tahıl, protein, mineral, katkı, hazır yem, ambalaj)

### 4. Debug Logları Eklendi
`step-products.tsx` dosyasına console.log'lar eklendi:
- API çağrısı başladığında
- Response status
- API response data
- Bulunan ürün sayısı
- Hatalar

### 5. Hata Mesajları İyileştirildi
- Ürün bulunamadığında bilgilendirici mesaj
- API hatası olduğunda alert gösterimi
- Ürün tanımları sayfasına link

## Test Adımları

### 1. Browser Console Kontrolü
1. Sevkiyat ekle sayfasını aç
2. 2. sekmeye (Ürünler) geç
3. Browser console'u aç (F12)
4. Şu mesajları ara:
   ```
   Fetching products from API...
   Response status: 200
   API Response: {success: true, data: [...]}
   Found X products
   ```

### 2. Network Tab Kontrolü
1. Browser DevTools'da Network tab'ı aç
2. Sayfayı yenile
3. `/api/definitions/products?limit=200` isteğini bul
4. Status: 200 olmalı
5. Response'da `success: true` ve `data` array'i olmalı

### 3. API Direkt Test
Terminal'de:
```bash
node scripts/test-products-api.js
```

Beklenen çıktı:
```
Query returned 200 products
Sample products:
  - PRD-00001 | Buğday | KG | 12.5 ₺ | Stock: 0
  ...
```

### 4. Veritabanı Kontrolü
```bash
node scripts/check-products-schema.js
```

Beklenen kolonlar:
- id, code, name, category, unit
- price, cost (yeni eklendi)
- description, isActive
- createdAt, updatedAt

## Olası Sorunlar ve Çözümler

### Sorun 1: API 404 Hatası
**Neden:** Next.js route henüz build edilmemiş
**Çözüm:** 
```bash
npm run build
# veya development modunda
npm run dev
```

### Sorun 2: API 500 Hatası
**Neden:** Veritabanı bağlantı sorunu veya kolon eksik
**Çözüm:**
```bash
node scripts/add-product-price-columns.js
```

### Sorun 3: Ürünler Boş Array
**Neden:** Veritabanında ürün yok
**Çözüm:**
```bash
node scripts/add-sample-products.js
```

### Sorun 4: CORS Hatası
**Neden:** API farklı domain'den çağrılıyor
**Çözüm:** API ve frontend aynı domain'de olmalı

### Sorun 5: Authentication Hatası
**Neden:** API authentication gerektiriyor ama token yok
**Çözüm:** Login olduğunuzdan emin olun

## Kontrol Listesi

- [ ] API endpoint var mı? (`src/app/api/definitions/products/route.ts`)
- [ ] Veritabanında `price` kolonu var mı?
- [ ] Veritabanında ürün var mı? (en az 15 adet)
- [ ] Browser console'da API çağrısı yapılıyor mu?
- [ ] API 200 status dönüyor mu?
- [ ] Response'da `success: true` var mı?
- [ ] Response'da `data` array'i dolu mu?
- [ ] Console'da "Found X products" mesajı var mı?

## Hızlı Test Komutu

Tüm kontrolleri tek seferde yap:
```bash
# 1. Veritabanı şemasını kontrol et
node scripts/check-products-schema.js

# 2. API sorgusunu test et
node scripts/test-products-api.js

# 3. Ürün sayısını kontrol et
node -e "const {Client}=require('pg');const c=new Client({connectionString:'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'});(async()=>{await c.connect();const r=await c.query('SELECT COUNT(*) FROM products');console.log('Total products:',r.rows[0].count);await c.end();})();"
```

## Sonuç

Eğer yukarıdaki tüm kontroller başarılı ise:
1. Browser'ı tamamen kapat ve tekrar aç (cache temizliği)
2. Sayfayı hard refresh yap (Ctrl+Shift+R veya Cmd+Shift+R)
3. Console'da hata var mı kontrol et
4. Network tab'da API çağrısı başarılı mı kontrol et

Hala çalışmıyorsa, console'daki tam hata mesajını paylaş.
