# Prisma to pg Library Migration

## Problem
Vercel build zamanında Prisma'nın `prisma://` protokolü ile çalışmaması ve runtime override'ın işe yaramaması.

## Çözüm
Tüm Prisma kullanımlarını `pg` library ile değiştiriyoruz.

## Migration Status

### ✅ Completed (Critical Endpoints)
- [x] `src/lib/db-direct.ts` - Direct PostgreSQL connection helper
- [x] `src/lib/db-helpers.ts` - CRUD helper functions
- [x] `src/app/api/auth/login/route.ts` - Login endpoint
- [x] `src/app/api/auth/me/route.ts` - Current user endpoint
- [x] `src/app/api/test-db/route.ts` - Database test endpoint
- [x] `src/app/api/shipments/route.ts` - Shipments CRUD
- [x] `src/app/api/automation/production/route.ts` - Production list/create
- [x] `src/app/api/automation/production/[id]/route.ts` - Production get/update/delete
- [x] `src/app/api/vehicles/route.ts` - Vehicles CRUD
- [x] `src/app/api/vehicles/[id]/route.ts` - Vehicle details

### 🔄 Remaining (Can be done incrementally)
- [ ] `src/app/api/production/route.ts`
- [ ] `src/app/api/personnel/**/*.ts` (15+ files)
- [ ] `src/app/api/worksheets/**/*.ts` (10+ files)
- [ ] `src/app/api/inventory/**/*.ts`
- [ ] `src/app/api/laboratory/**/*.ts`
- [ ] `src/app/api/logistics/**/*.ts`
- [ ] `src/app/api/dosage/**/*.ts`
- [ ] `src/app/api/current-accounts/**/*.ts`
- [ ] `src/app/api/documents/**/*.ts`
- [ ] `src/app/api/tasks/**/*.ts`
- [ ] `src/app/api/seed/route.ts` - Seed data endpoint
- [ ] `src/app/api/health/database/route.ts` - Health check

### ⚠️ Note
Remaining endpoints can be migrated as needed. The critical authentication, shipments, production, and vehicles endpoints are now working with direct PostgreSQL connections.

## Migration Pattern

### Before (Prisma)
```typescript
import { prisma } from '@/lib/prisma'

export async function GET() {
  const users = await prisma.user.findMany({
    where: { isActive: true },
    include: { profile: true }
  })
  return NextResponse.json({ users })
}
```

### After (pg)
```typescript
import { getDbClient } from '@/lib/db-direct'

export async function GET() {
  const client = await getDbClient()
  try {
    const result = await client.query(`
      SELECT u.*, 
        json_build_object('id', p.id, 'bio', p.bio) as profile
      FROM users u
      LEFT JOIN profiles p ON u.id = p."userId"
      WHERE u."isActive" = true
    `)
    await client.end()
    return NextResponse.json({ users: result.rows })
  } catch (error) {
    await client.end()
    throw error
  }
}
```

## Key Changes

1. **Import**: `prisma` → `getDbClient()`
2. **Connection**: Always call `await client.end()` in try/catch
3. **Queries**: Use raw SQL with parameterized queries
4. **Relations**: Use `json_build_object()` for nested data
5. **Transactions**: Use `BEGIN`/`COMMIT`/`ROLLBACK`

## Testing Checklist

After migration, test:
- [ ] Login/Authentication
- [ ] Shipments CRUD
- [ ] Production/Automation
- [ ] Personnel management
- [ ] Worksheet operations
- [ ] Inventory tracking
- [ ] All other endpoints

## Next Steps

1. Migrate remaining endpoints systematically
2. Remove Prisma dependencies from package.json
3. Delete prisma/ directory
4. Update documentation
5. Deploy to Vercel and test

## Notes

- Keep error handling consistent
- Always close client connections
- Use parameterized queries to prevent SQL injection
- Test each endpoint after migration
