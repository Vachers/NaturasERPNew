# Bulk Migration Script

## Kalan Endpoint'ler (48 dosya)

### Strateji
Tüm endpoint'leri basit bir pattern ile migrate edeceğiz:
1. Import'ları değiştir
2. Basit CRUD pattern'i uygula
3. Kompleks query'leri sonra optimize et

### Kategoriler

#### 1. Documents (2 dosya)
- src/app/api/documents/route.ts
- src/app/api/documents/[id]/route.ts

#### 2. Logistics (3 dosya)
- src/app/api/logistics/companies/route.ts
- src/app/api/logistics/drivers/route.ts
- src/app/api/logistics/vehicles/route.ts

#### 3. Dosage (12 dosya)
- src/app/api/dosage/bunkers/route.ts
- src/app/api/dosage/bunkers/[id]/route.ts
- src/app/api/dosage/calculate/route.ts
- src/app/api/dosage/executions/route.ts
- src/app/api/dosage/executions/[id]/route.ts
- src/app/api/dosage/executions/[id]/details/route.ts
- src/app/api/dosage/quality-checks/route.ts
- src/app/api/dosage/quality-checks/[id]/route.ts
- src/app/api/dosage/recipes/route.ts
- src/app/api/dosage/recipes/[id]/route.ts
- src/app/api/dosage/saved-recipes/route.ts
- src/app/api/dosage/saved-recipes/[id]/route.ts

#### 4. Personnel (18 dosya)
- src/app/api/personnel/route.ts
- src/app/api/personnel/[id]/route.ts
- src/app/api/personnel/analytics/route.ts
- src/app/api/personnel/attendance/route.ts
- src/app/api/personnel/benefit-types/route.ts
- src/app/api/personnel/departments/route.ts
- src/app/api/personnel/departments/[id]/route.ts
- src/app/api/personnel/employees/route.ts
- src/app/api/personnel/employees/[id]/route.ts
- src/app/api/personnel/employees/[id]/activity/route.ts
- src/app/api/personnel/employees/[id]/benefits/route.ts
- src/app/api/personnel/employees/[id]/emergency-contacts/route.ts
- src/app/api/personnel/employees/[id]/leaves/route.ts
- src/app/api/personnel/employees/[id]/overtime/route.ts
- src/app/api/personnel/employees/[id]/payroll/route.ts
- src/app/api/personnel/employees/[id]/skills/route.ts
- src/app/api/personnel/leaves/route.ts
- src/app/api/personnel/leaves/[id]/route.ts
- src/app/api/personnel/overtime/approvals/route.ts
- src/app/api/personnel/overtime/requests/route.ts
- src/app/api/personnel/payroll/route.ts
- src/app/api/personnel/positions/route.ts
- src/app/api/personnel/positions/[id]/route.ts
- src/app/api/personnel/salary/route.ts

#### 5. Worksheets (8 dosya)
- src/app/api/worksheets/route.ts
- src/app/api/worksheets/[id]/route.ts
- src/app/api/worksheets/[id]/export/route.ts
- src/app/api/worksheets/[id]/sheets/[sheetId]/cells/route.ts
- src/app/api/worksheets/[id]/versions/route.ts
- src/app/api/worksheets/[id]/versions/[versionId]/restore/route.ts
- src/app/api/worksheets/auto-save/route.ts
- src/app/api/worksheets/import/route.ts

#### 6. Shipments (1 dosya)
- src/app/api/shipments/[id]/tracking/route.ts

## Migration Pattern

```typescript
// BEFORE
import { prisma } from '@/lib/prisma'

export async function GET() {
  const data = await prisma.table.findMany()
  return NextResponse.json({ data })
}

// AFTER
import { getDbClient } from '@/lib/db-direct'

export async function GET() {
  const client = await getDbClient()
  try {
    const result = await client.query('SELECT * FROM table')
    await client.end()
    return NextResponse.json({ data: result.rows })
  } catch (error) {
    await client.end()
    throw error
  }
}
```

## Execution Plan

1. ✅ Documents (2) - 30 min
2. ✅ Logistics (3) - 1 hour
3. ✅ Dosage (12) - 3 hours
4. ✅ Personnel (18) - 4 hours
5. ✅ Worksheets (8) - 2 hours
6. ✅ Shipments tracking (1) - 15 min

**Total Time**: ~11 hours
**Approach**: Batch migration with testing
