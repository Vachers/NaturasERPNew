# Kalan Endpoint Migration'ları

## ✅ Tamamlanan Kritik Endpoint'ler (13 dosya)
1. Authentication (2): login, me
2. Shipments (1): Full CRUD
3. Production (2): automation + production
4. Vehicles (2): Full CRUD
5. Inventory (2): stock + products
6. Test (1): database test

## 🔄 Kalan Endpoint'ler (40+ dosya)

### Yüksek Öncelik (Sık Kullanılan)
- [ ] `src/app/api/tasks/route.ts` - Görev yönetimi
- [ ] `src/app/api/laboratory/route.ts` - Lab sonuçları
- [ ] `src/app/api/laboratory/[id]/route.ts` - Lab detay
- [ ] `src/app/api/shipments/tracking/route.ts` - Sevkiyat takibi
- [ ] `src/app/api/shipments/[id]/tracking/route.ts` - Sevkiyat detay takibi

### Orta Öncelik (Logistics)
- [ ] `src/app/api/logistics/companies/route.ts` - Lojistik firmalar
- [ ] `src/app/api/logistics/drivers/route.ts` - Sürücüler
- [ ] `src/app/api/logistics/vehicles/route.ts` - Lojistik araçlar
- [ ] `src/app/api/drivers/route.ts` - Sürücü yönetimi

### Orta Öncelik (Dosage/Reçete)
- [ ] `src/app/api/dosage/recipes/route.ts` - Reçeteler
- [ ] `src/app/api/dosage/recipes/[id]/route.ts` - Reçete detay
- [ ] `src/app/api/dosage/saved-recipes/route.ts` - Kaydedilmiş reçeteler
- [ ] `src/app/api/dosage/saved-recipes/[id]/route.ts` - Kaydedilmiş reçete detay

### Düşük Öncelik (Personnel - 15+ dosya)
- [ ] `src/app/api/personnel/route.ts`
- [ ] `src/app/api/personnel/[id]/route.ts`
- [ ] `src/app/api/personnel/departments/route.ts`
- [ ] `src/app/api/personnel/departments/[id]/route.ts`
- [ ] `src/app/api/personnel/positions/route.ts`
- [ ] `src/app/api/personnel/positions/[id]/route.ts`
- [ ] `src/app/api/personnel/employees/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/leaves/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/overtime/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/payroll/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/benefits/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/activity/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/skills/route.ts`
- [ ] `src/app/api/personnel/employees/[id]/emergency-contacts/route.ts`
- [ ] `src/app/api/personnel/leaves/route.ts`
- [ ] `src/app/api/personnel/leaves/[id]/route.ts`
- [ ] `src/app/api/personnel/overtime/requests/route.ts`
- [ ] `src/app/api/personnel/overtime/approvals/route.ts`
- [ ] `src/app/api/personnel/payroll/route.ts`
- [ ] `src/app/api/personnel/salary/route.ts`
- [ ] `src/app/api/personnel/attendance/route.ts`
- [ ] `src/app/api/personnel/analytics/route.ts`
- [ ] `src/app/api/personnel/benefit-types/route.ts`

### Düşük Öncelik (Worksheets - 10+ dosya)
- [ ] `src/app/api/worksheets/route.ts`
- [ ] `src/app/api/worksheets/[id]/route.ts`
- [ ] `src/app/api/worksheets/[id]/export/route.ts`
- [ ] `src/app/api/worksheets/[id]/versions/route.ts`
- [ ] `src/app/api/worksheets/[id]/versions/[versionId]/restore/route.ts`
- [ ] `src/app/api/worksheets/[id]/sheets/[sheetId]/cells/route.ts`
- [ ] `src/app/api/worksheets/import/route.ts`
- [ ] `src/app/api/worksheets/auto-save/route.ts`

### Yardımcı Endpoint'ler
- [ ] `src/app/api/seed/route.ts` - Seed data
- [ ] `src/app/api/health/database/route.ts` - Health check

## 🚀 Hızlı Migration Stratejisi

### Adım 1: Import Değiştir
```typescript
// Eski
import { prisma } from '@/lib/prisma'

// Yeni
import { getDbClient } from '@/lib/db-direct'
```

### Adım 2: Client Pattern
```typescript
// Her fonksiyonun başında
const client = await getDbClient()

try {
  // Database operations
  const result = await client.query('SELECT ...', [params])
  await client.end()
  return NextResponse.json({ data: result.rows })
} catch (error) {
  await client.end()
  throw error
}
```

### Adım 3: Query Conversion
```typescript
// Prisma
const users = await prisma.user.findMany({
  where: { isActive: true },
  include: { profile: true }
})

// pg
const result = await client.query(`
  SELECT u.*, 
    json_build_object('id', p.id, 'bio', p.bio) as profile
  FROM users u
  LEFT JOIN profiles p ON u.id = p."userId"
  WHERE u."isActive" = true
`)
const users = result.rows
```

## 📝 Migration Önceliklendirme

1. **Şimdi Yap** (Kritik): Authentication, Shipments, Production, Vehicles, Inventory ✅
2. **Sonra Yap** (Önemli): Tasks, Laboratory, Logistics, Shipment Tracking
3. **İhtiyaç Olunca** (Opsiyonel): Personnel, Worksheets, Dosage
4. **En Son** (Yardımcı): Seed, Health

## 🎯 Deployment Stratejisi

1. **İlk Deploy**: Kritik endpoint'lerle (✅ Tamamlandı)
2. **İkinci Deploy**: Önemli endpoint'lerle
3. **Üçüncü Deploy**: Kalan tüm endpoint'ler
4. **Final**: Prisma'yı tamamen kaldır

## 💡 Notlar

- Her endpoint migration'ı bağımsız
- Prisma ve pg birlikte çalışabilir
- Kademeli migration mümkün
- Test ederek ilerle
- Hata olursa geri dön

---

**Durum**: 13/50+ endpoint migrate edildi (%26)
**Sonraki**: Tasks, Laboratory, Logistics
**Hedef**: Tüm kritik endpoint'ler çalışıyor ✅
