# API Migration Plan: Prisma → Direct PostgreSQL

## Helper Functions Created
✅ `src/lib/db-helpers.ts` - Common database operations
✅ `src/lib/db-direct.ts` - Database client factory

## Migration Priority

### Phase 1: Critical (DONE)
- ✅ `/api/auth/login`
- ✅ `/api/auth/me`

### Phase 2: High Priority (NEXT)
1. `/api/current-accounts/route.ts` - List accounts
2. `/api/current-accounts/[id]/route.ts` - Account details
3. `/api/shipments/route.ts` - List shipments
4. `/api/production/route.ts` - List production

### Phase 3: Medium Priority
- `/api/inventory/*` - Inventory management
- `/api/personnel/*` - Personnel management
- `/api/documents/*` - Document management

### Phase 4: Low Priority
- All other endpoints

## Migration Template

```typescript
import { getDbClient } from '@/lib/db-direct'
import { findMany, count } from '@/lib/db-helpers'

export async function GET(req: NextRequest) {
  try {
    // Use helper functions
    const data = await findMany('table_name', {
      where: { isActive: true },
      orderBy: { field: 'createdAt', direction: 'DESC' },
      limit: 50
    })
    
    const totalCount = await count('table_name', { isActive: true })
    
    return NextResponse.json({
      success: true,
      data,
      pagination: { totalCount }
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
```

## Current Status
- **Working:** Login, Logout, User authentication
- **Pending:** All other features
- **Catch-all:** Returns "migration in progress" message

## Next Session Tasks
1. Migrate `/api/current-accounts` endpoints
2. Test with real data
3. Continue with shipments and production
4. Remove Prisma dependency when all done
