# Ürün Fiyat Sistemi - Sevkiyat Modülü

## Genel Bakış
Sevkiyat modülünde ürün fiyatları esnek bir şekilde yönetilir. Her sevkiyatta ürün fiyatları değişebileceği için, fiyatlar sevkiyat kaydı içinde tutulur.

## Fiyat Yönetimi

### 1. Ürün Tanımlarında Varsayılan Fiyat
**Tablo:** `products`
**Kolon:** `price` (DOUBLE PRECISION)

- Ürün tanımlarında saklanan fiyat sadece **varsayılan/referans** fiyattır
- Yeni sevkiyat oluştururken bu fiyat otomatik olarak getirilir
- Kullanıcı bu fiyatı sevkiyat sırasında değiştirebilir

### 2. Sevkiyat Kalemlerinde Gerçek Fiyat
**Tablo:** `shipment_items`
**Kolon:** `unit_price` (DOUBLE PRECISION)

- Her sevkiyat kaleminde o anki gerçek alış/satış fiyatı saklanır
- Bu fiyat sevkiyata özeldir ve değiştirilebilir
- Fiyat geçmişi bu sayede korunur

## Kullanım Akışı

### Sevkiyat Oluşturma
1. Kullanıcı ürün seçer
2. Sistem ürünün varsayılan fiyatını (`products.price`) getirir
3. Fiyat input alanında gösterilir (düzenlenebilir)
4. Kullanıcı fiyatı değiştirebilir veya olduğu gibi bırakabilir
5. Sevkiyat kaydedildiğinde `shipment_items.unit_price` alanına yazılır

### Fiyat Düzenleme
- Ürün eklendikten sonra tabloda birim fiyat düzenlenebilir
- Her ürün için farklı fiyat girilebilir
- Toplam tutar otomatik hesaplanır: `quantity × unit_price`

## Veritabanı Yapısı

### Products Tablosu
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE,
  name TEXT,
  category TEXT,
  unit TEXT,
  price DOUBLE PRECISION DEFAULT 0,  -- Varsayılan fiyat
  cost DOUBLE PRECISION DEFAULT 0,   -- Maliyet
  description TEXT,
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

### Shipment Items Tablosu
```sql
CREATE TABLE shipment_items (
  id TEXT PRIMARY KEY,
  shipmentId TEXT,
  productId TEXT,
  quantity DOUBLE PRECISION,
  unit TEXT,
  unit_price DOUBLE PRECISION DEFAULT 0,  -- Sevkiyata özel fiyat
  weight DOUBLE PRECISION DEFAULT 0,
  notes TEXT,
  manufacturerName VARCHAR,
  manufacturerCompany VARCHAR
);
```

## Avantajlar

1. **Fiyat Geçmişi**: Her sevkiyattaki fiyatlar korunur
2. **Esneklik**: Fiyatlar sevkiyat bazında değiştirilebilir
3. **Doğru Raporlama**: Geçmiş sevkiyatların tutarları doğru hesaplanır
4. **Hızlı Giriş**: Varsayılan fiyat otomatik gelir, gerekirse değiştirilir

## Örnek Senaryo

### Senaryo 1: Fiyat Değişikliği
```
Ürün: Buğday
Varsayılan Fiyat: 12.50 ₺/KG

Sevkiyat 1 (Ocak): 12.50 ₺/KG (varsayılan kullanıldı)
Sevkiyat 2 (Şubat): 13.00 ₺/KG (fiyat artışı, manuel değiştirildi)
Sevkiyat 3 (Mart): 12.80 ₺/KG (indirim yapıldı)
```

Her sevkiyat kendi fiyatını korur, geçmiş raporlar doğru kalır.

### Senaryo 2: Toplu Alım İndirimi
```
Ürün: Soya Küspesi
Varsayılan Fiyat: 25.00 ₺/KG

Normal Alım (100 KG): 25.00 ₺/KG
Toplu Alım (1000 KG): 23.50 ₺/KG (indirimli fiyat girildi)
```

## API Endpoints

### Ürünleri Listele
```
GET /api/definitions/products?limit=200
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "code": "PRD-00001",
      "name": "Buğday",
      "unit": "KG",
      "unitPrice": 12.50,  // Varsayılan fiyat
      "currentStock": 1500,
      "category": "Tahıl"
    }
  ]
}
```

### Sevkiyat Oluştur
```
POST /api/shipments
```

Request:
```json
{
  "type": "GELEN",
  "cariId": "...",
  "items": [
    {
      "productId": "...",
      "quantity": 100,
      "unit": "KG",
      "unitPrice": 13.00  // Sevkiyata özel fiyat
    }
  ]
}
```

## UI Özellikleri

### Ürün Seçimi
- Ürün seçildiğinde varsayılan fiyat gösterilir
- Altında "(Varsayılan, düzenlenebilir)" notu vardır
- Kullanıcı fiyatın değiştirilebileceğini anlar

### Ürün Tablosu
- Birim Fiyat kolonu input alanıdır
- Kullanıcı her ürün için farklı fiyat girebilir
- Toplam tutar otomatik güncellenir

### Özet Bilgiler
- Toplam Tutar: Tüm kalemlerin `quantity × unitPrice` toplamı
- Her kalem kendi fiyatıyla hesaplanır

## Notlar
- Ürün tanımlarındaki `price` alanı sadece referans içindir
- Gerçek fiyat her zaman `shipment_items.unit_price` alanındadır
- Fiyat değişiklikleri ürün tanımını etkilemez
- Geçmiş sevkiyatlar kendi fiyatlarını korur
