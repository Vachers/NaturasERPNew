/**
 * Property Test: Sevkiyat kodu benzersizliği ve format doğruluğu
 * 
 * **Validates: Requirements 1.6**
 * 
 * Herhangi bir sevkiyat oluşturulduğunda, üretilen sevkiyat kodu
 * SEV-YYYYMMDD-XXXX formatına uygun olmalı ve aynı gün içinde
 * oluşturulan tüm sevkiyat kodları birbirinden farklı olmalıdır.
 */

import * as fc from 'fast-check'
import { generateShipmentCode } from '@/lib/services/shipment-service'

// SEV-YYYYMMDD-XXXX format regex
const SHIPMENT_CODE_REGEX = /^SEV-\d{4}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])-\d{4}$/

/**
 * Creates a mock DB client that returns a controlled count value.
 */
function createMockClient(existingCount: number) {
  return {
    query: jest.fn().mockResolvedValue({
      rows: [{ count: String(existingCount) }],
    }),
    end: jest.fn().mockResolvedValue(undefined),
  }
}

describe('Property 1: Sevkiyat kodu benzersizliği ve format doğruluğu', () => {
  /**
   * Property 1a: Format doğruluğu
   * 
   * Herhangi bir mevcut sevkiyat sayısı (0-9998) için üretilen kod
   * SEV-YYYYMMDD-XXXX formatına uygun olmalıdır.
   * 
   * **Validates: Requirements 1.6**
   */
  it('should always produce codes matching SEV-YYYYMMDD-XXXX format', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 9998 }),
        async (existingCount) => {
          const mockClient = createMockClient(existingCount)
          const code = await generateShipmentCode(mockClient)

          expect(code).toMatch(SHIPMENT_CODE_REGEX)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1b: Sıra numarası doğruluğu
   * 
   * Mevcut sevkiyat sayısı N ise, üretilen kodun sıra numarası N+1 olmalıdır.
   * 
   * **Validates: Requirements 1.6**
   */
  it('should produce sequential codes based on existing count', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 9998 }),
        async (existingCount) => {
          const mockClient = createMockClient(existingCount)
          const code = await generateShipmentCode(mockClient)

          const expectedSeq = String(existingCount + 1).padStart(4, '0')
          expect(code.endsWith(`-${expectedSeq}`)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1c: Benzersizlik
   * 
   * Aynı gün içinde farklı sıra numaralarıyla üretilen kodlar
   * birbirinden farklı olmalıdır.
   * 
   * **Validates: Requirements 1.6**
   */
  it('should produce unique codes for different sequence numbers on the same day', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate two distinct existing counts to simulate two different calls
        fc.integer({ min: 0, max: 9997 }),
        fc.integer({ min: 0, max: 9997 }),
        async (countA, countB) => {
          fc.pre(countA !== countB)

          const mockClientA = createMockClient(countA)
          const mockClientB = createMockClient(countB)

          const codeA = await generateShipmentCode(mockClientA)
          const codeB = await generateShipmentCode(mockClientB)

          expect(codeA).not.toBe(codeB)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1d: Tarih kısmı bugünün tarihini yansıtmalı
   * 
   * Üretilen kodun tarih kısmı, kodun üretildiği günün tarihiyle eşleşmelidir.
   * 
   * **Validates: Requirements 1.6**
   */
  it('should embed today\'s date in the code', async () => {
    const mockClient = createMockClient(0)
    const code = await generateShipmentCode(mockClient)

    const now = new Date()
    const expectedDate = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`

    expect(code).toBe(`SEV-${expectedDate}-0001`)
  })
})


// =====================================================
// Property 3: Zorunlu alan doğrulaması
// =====================================================

import { validateCreateShipmentInput } from '@/lib/services/shipment-service'
import type { CreateShipmentInput } from '@/types/shipment'

/**
 * Arbitrary: Generates a valid CreateShipmentInput with all required fields present.
 */
const validShipmentInputArb: fc.Arbitrary<CreateShipmentInput> = fc.record({
  type: fc.constantFrom('GELEN' as const, 'GIDEN' as const),
  cariId: fc.uuid(),
  origin: fc.string({ minLength: 1 }),
  destination: fc.string({ minLength: 1 }),
  departureDate: fc.integer({ min: 1577836800000, max: 1924905600000 }).map(ts => new Date(ts).toISOString()),
  items: fc.array(
    fc.record({
      productId: fc.uuid(),
      quantity: fc.integer({ min: 1, max: 10000 }),
      unit: fc.constantFrom('kg', 'adet', 'litre', 'ton'),
    }),
    { minLength: 1, maxLength: 5 }
  ),
})

/**
 * The 6 required field names that must be present for a valid shipment.
 */
const REQUIRED_FIELDS = ['type', 'cariId', 'origin', 'destination', 'departureDate', 'items'] as const

describe('Property 3: Zorunlu alan doğrulaması', () => {
  /**
   * Property 3a: Tüm zorunlu alanlar doluysa doğrulama hatası olmamalı
   *
   * Herhangi bir geçerli sevkiyat verisi için, tüm zorunlu alanlar
   * (tür, cari, çıkış noktası, varış noktası, sevk tarihi, en az bir ürün)
   * doluysa, doğrulama hatası dönmemelidir.
   *
   * **Validates: Requirements 1.5**
   */
  it('should return no errors when all required fields are present', () => {
    fc.assert(
      fc.property(
        validShipmentInputArb,
        (input) => {
          const errors = validateCreateShipmentInput(input)
          expect(errors).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 3b: Herhangi bir zorunlu alan boşsa doğrulama hatası dönmeli
   *
   * Herhangi bir sevkiyat verisi için, zorunlu alanlardan herhangi biri
   * boş/eksik yapıldığında, doğrulama en az bir hata dönmelidir.
   *
   * **Validates: Requirements 1.5**
   */
  it('should return errors when any single required field is missing', () => {
    fc.assert(
      fc.property(
        validShipmentInputArb,
        fc.constantFrom(...REQUIRED_FIELDS),
        (input, fieldToRemove) => {
          const modified = { ...input } as Record<string, unknown>

          if (fieldToRemove === 'items') {
            modified.items = []
          } else {
            modified[fieldToRemove] = ''
          }

          const errors = validateCreateShipmentInput(modified as unknown as CreateShipmentInput)
          expect(errors.length).toBeGreaterThan(0)

          // The error should reference the removed field
          const fieldNames = errors.map(e => e.field)
          expect(fieldNames).toContain(fieldToRemove)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 3c: Birden fazla zorunlu alan boşsa, her biri için hata dönmeli
   *
   * Herhangi bir sevkiyat verisi için, birden fazla zorunlu alan boş yapıldığında,
   * her boş alan için ayrı bir doğrulama hatası dönmelidir.
   *
   * **Validates: Requirements 1.5**
   */
  it('should return an error for each missing required field', () => {
    fc.assert(
      fc.property(
        validShipmentInputArb,
        fc.subarray(REQUIRED_FIELDS as unknown as string[], { minLength: 1 }),
        (input, fieldsToRemove) => {
          const modified = { ...input } as Record<string, unknown>

          for (const field of fieldsToRemove) {
            if (field === 'items') {
              modified.items = []
            } else {
              modified[field] = ''
            }
          }

          const errors = validateCreateShipmentInput(modified as unknown as CreateShipmentInput)
          expect(errors.length).toBeGreaterThanOrEqual(fieldsToRemove.length)

          const errorFields = errors.map(e => e.field)
          for (const field of fieldsToRemove) {
            expect(errorFields).toContain(field)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})


// =====================================================
// Property 33: Aktif sevkiyat silme engeli
// =====================================================

import { deleteShipment, ShipmentBusinessError } from '@/lib/services/shipment-service'
import { getDbClient } from '@/lib/db-direct'

jest.mock('@/lib/db-direct', () => ({
  getDbClient: jest.fn(),
}))

const mockedGetDbClient = getDbClient as jest.MockedFunction<typeof getDbClient>

/**
 * Creates a mock DB client that returns a shipment with the given status.
 * The mock simulates the SELECT query returning a single shipment row,
 * and supports BEGIN/COMMIT/ROLLBACK + DELETE queries for non-blocked statuses.
 */
function createDeleteMockClient(shipmentId: string, status: string) {
  return {
    query: jest.fn().mockImplementation((sql: string) => {
      if (sql.startsWith('SELECT')) {
        return Promise.resolve({
          rows: [{ id: shipmentId, status, code: `SEV-20250101-0001` }],
        })
      }
      // BEGIN, COMMIT, ROLLBACK, DELETE queries
      return Promise.resolve({ rows: [], rowCount: 1 })
    }),
    end: jest.fn().mockResolvedValue(undefined),
  }
}

/**
 * Property 33: Aktif sevkiyat silme engeli
 *
 * *Herhangi bir* sevkiyat 'IN_TRANSIT' veya 'DELIVERED' durumundaysa,
 * silme işlemi reddedilmeli ve sevkiyat kaydı değişmeden kalmalıdır.
 *
 * **Validates: Requirements 15.4**
 */
describe('Property 33: Aktif sevkiyat silme engeli', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  /**
   * Property 33a: IN_TRANSIT veya DELIVERED durumundaki sevkiyatlar silinemez
   *
   * Herhangi bir sevkiyat ID'si için, sevkiyat IN_TRANSIT veya DELIVERED
   * durumundaysa, deleteShipment ShipmentBusinessError fırlatmalıdır.
   *
   * **Validates: Requirements 15.4**
   */
  it('should throw ShipmentBusinessError when status is IN_TRANSIT or DELIVERED', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.constantFrom('IN_TRANSIT', 'DELIVERED'),
        async (shipmentId, blockedStatus) => {
          const mockClient = createDeleteMockClient(shipmentId, blockedStatus)
          mockedGetDbClient.mockResolvedValue(mockClient as any)

          await expect(deleteShipment(shipmentId)).rejects.toThrow(ShipmentBusinessError)
          await expect(deleteShipment(shipmentId)).rejects.toThrow('Bu durumdaki sevkiyat silinemez')

          // Verify no BEGIN was called (no transaction started = record unchanged)
          const queryCalls = mockClient.query.mock.calls.map((c: any[]) => c[0])
          const hasBegin = queryCalls.some((sql: string) => sql === 'BEGIN')
          expect(hasBegin).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 33b: Aktif olmayan durumlardaki sevkiyatlar silinebilir
   *
   * Herhangi bir sevkiyat ID'si için, sevkiyat DRAFT, PLANNED, PENDING_APPROVAL,
   * APPROVED, REJECTED, DELAYED, CANCELLED veya INTEGRATION_ERROR durumundaysa,
   * deleteShipment ShipmentBusinessError fırlatmamalıdır.
   *
   * **Validates: Requirements 15.4**
   */
  it('should NOT throw ShipmentBusinessError for non-active statuses', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.constantFrom(
          'DRAFT',
          'PLANNED',
          'PENDING_APPROVAL',
          'APPROVED',
          'REJECTED',
          'DELAYED',
          'CANCELLED',
          'INTEGRATION_ERROR'
        ),
        async (shipmentId, allowedStatus) => {
          const mockClient = createDeleteMockClient(shipmentId, allowedStatus)
          mockedGetDbClient.mockResolvedValue(mockClient as any)

          // Should not throw ShipmentBusinessError
          await expect(deleteShipment(shipmentId)).resolves.toBeUndefined()

          // Verify transaction was started (BEGIN was called = deletion proceeded)
          const queryCalls = mockClient.query.mock.calls.map((c: any[]) => c[0])
          const hasBegin = queryCalls.some((sql: string) => sql === 'BEGIN')
          expect(hasBegin).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 33c: Silme engeli sonrası sevkiyat kaydı değişmez
   *
   * IN_TRANSIT veya DELIVERED durumundaki bir sevkiyat silinmeye çalışıldığında,
   * veritabanında hiçbir DELETE sorgusu çalıştırılmamalıdır.
   *
   * **Validates: Requirements 15.4**
   */
  it('should not execute any DELETE queries when deletion is blocked', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.constantFrom('IN_TRANSIT', 'DELIVERED'),
        async (shipmentId, blockedStatus) => {
          const mockClient = createDeleteMockClient(shipmentId, blockedStatus)
          mockedGetDbClient.mockResolvedValue(mockClient as any)

          try {
            await deleteShipment(shipmentId)
          } catch {
            // Expected to throw
          }

          const queryCalls = mockClient.query.mock.calls.map((c: any[]) => c[0])
          const deleteQueries = queryCalls.filter((sql: string) =>
            typeof sql === 'string' && sql.startsWith('DELETE')
          )
          expect(deleteQueries).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })
})
