# Dashboard Recent Activities Enhancement

## Tarih: 2 Mart 2025

## Yapılan Değişiklikler

### 1. Dashboard Son Sevkiyat Listesi Geliştirmesi

Dashboard'daki son sevkiyat listesi aşağıdaki bilgilerle zenginleştirildi:

- **Cari Adı**: Hangi cariden/cariye sevk edildiği
- **Tonaj**: Toplam ağırlık (Karşı Kantar + Naturas Kantar toplamı)
- **Ürün Cinsleri**: Sevkiyattaki tüm ürünlerin listesi
- **Sevkiyat Türü**: Gelen/Giden mal bilgisi

### 2. Yapılandırılabilir Limit

Dashboard'a sevkiyat sayısını seçebilme özelliği eklendi:
- Son 5 sevkiyat
- Son 10 sevkiyat (varsayılan)
- Son 20 sevkiyat
- Son 50 sevkiyat

### 3. Liste Sayfası Hatası Düzeltildi

`listShipments` metodundaki parameterized query hatası düzeltildi:
- **Önceki**: `${paramIndex}` (string interpolation - hatalı)
- **Sonraki**: `$${paramIndex}` (PostgreSQL parameterized query - doğru)

Bu hata liste sayfasında hiç sevkiyat gösterilmemesine neden oluyordu.

## Değiştirilen Dosyalar

### 1. `src/lib/services/shipment-service.ts`

#### getDashboardStats Metodu
```typescript
export async function getDashboardStats(limit: number = 10): Promise<any>
```

**Değişiklikler:**
- `limit` parametresi eklendi (varsayılan: 10)
- Recent activities sorgusu geliştirildi:
  - Cari adı (cariler tablosundan JOIN)
  - Toplam ağırlık (supplierWeighbridge + naturasWeighbridge)
  - Ürün cinsleri (shipment_items ve products tablolarından STRING_AGG)
  - Sevkiyat türü (GELEN/GIDEN)

**Yeni Sorgu:**
```sql
SELECT 
  s.id,
  s.code as "shipmentCode",
  s.type,
  s.status,
  s."updatedAt" as timestamp,
  c.name as "cariName",
  COALESCE(s."supplierWeighbridge", 0) + COALESCE(s."naturasWeighbridge", 0) as "totalWeight",
  (
    SELECT STRING_AGG(DISTINCT p.name, ', ')
    FROM shipment_items si
    LEFT JOIN products p ON si."productId" = p.id
    WHERE si."shipmentId" = s.id
  ) as "productTypes",
  u.name as "userName"
FROM shipments s
LEFT JOIN cariler c ON s."cariId" = c.id
LEFT JOIN users u ON s."createdBy" = u.id
ORDER BY s."updatedAt" DESC
LIMIT $1
```

**Dönen Veri Formatı:**
```typescript
{
  id: string
  shipmentCode: string
  action: 'STATUS_CHANGE'
  description: string // "Gelen - Tedarikçi A - 25000 kg - Buğday, Arpa"
  timestamp: Date
  userName: string
  cariName: string
  totalWeight: number
  productTypes: string
}
```

#### listShipments Metodu
- Parameterized query hatası düzeltildi
- `${paramIndex}` → `$${paramIndex}` değişikliği yapıldı

### 2. `src/app/api/shipments/dashboard/route.ts`

```typescript
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get('limit') || '10')
  
  const stats = await ShipmentService.getDashboardStats(limit)
  
  return NextResponse.json({
    success: true,
    data: stats
  })
}
```

**Değişiklikler:**
- `limit` query parametresi desteği eklendi
- Varsayılan değer: 10

### 3. `src/app/dashboard/shipment/page.tsx`

**State Değişiklikleri:**
```typescript
const [activityLimit, setActivityLimit] = useState(10)
```

**useEffect Güncelleme:**
```typescript
useEffect(() => {
  fetchDashboardStats()
}, [activityLimit]) // activityLimit değiştiğinde yeniden fetch
```

**API Çağrısı:**
```typescript
const res = await fetch(`/api/shipments/dashboard?limit=${activityLimit}`)
```

**UI Değişiklikleri:**
- Limit seçici dropdown eklendi
- Sevkiyat detayları zenginleştirildi:
  - Cari adı
  - Tonaj bilgisi
  - Ürün cinsleri
  - Sevkiyat türü (Gelen/Giden)

## Kullanım

### Dashboard'da Limit Değiştirme

1. Dashboard sayfasına git: `/dashboard/shipment`
2. "Son Sevkiyat Hareketleri" kartının sağ üst köşesindeki dropdown'dan istediğin limiti seç
3. Liste otomatik olarak güncellenecek

### API'den Veri Çekme

```typescript
// Varsayılan (10 sevkiyat)
fetch('/api/shipments/dashboard')

// Özel limit (20 sevkiyat)
fetch('/api/shipments/dashboard?limit=20')
```

## Test Edilmesi Gerekenler

1. ✅ Dashboard sayfası açılıyor mu?
2. ✅ Son sevkiyatlar listesi görünüyor mu?
3. ✅ Cari adları doğru görünüyor mu?
4. ✅ Tonaj bilgileri doğru hesaplanıyor mu?
5. ✅ Ürün cinsleri doğru listeleniyor mu?
6. ✅ Limit değiştirme çalışıyor mu?
7. ✅ Liste sayfası (`/dashboard/shipment/list`) sevkiyatları gösteriyor mu?

## Notlar

- Kantar bilgisi olmayan sevkiyatlar için "Kantar bilgisi yok" mesajı gösterilir
- Ürün bilgisi olmayan sevkiyatlar için "Ürün bilgisi yok" mesajı gösterilir
- Cari bilgisi olmayan sevkiyatlar için "N/A" gösterilir
- Tonaj hesaplaması: `supplierWeighbridge + naturasWeighbridge`
- Ürün cinsleri virgülle ayrılmış liste olarak gösterilir (örn: "Buğday, Arpa, Mısır")
