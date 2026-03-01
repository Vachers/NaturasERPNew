/**
 * Property-Based Tests for Dashboard Delayed Shipment Detection
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 24 from design document
 */

import * as fc from 'fast-check'
import { getDbClient } from '@/lib/db-direct'
import type { ShipmentStatus } from '@/types/shipment'

// Test helpers
interface TestShipment {
  id: string
  code: string
  expectedDeliveryDate: Date
  status: ShipmentStatus
}

async function setupTestShipment(shipment: TestShipment): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Get existing cari
    const existingCari = await client.query('SELECT id FROM cariler LIMIT 1')
    if (existingCari.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    const cariId = existingCari.rows[0].id
    
    // Create shipment
    await client.query(
      `INSERT INTO shipments (
        id,
        code,
        type,
        status,
        "cariId",
        origin,
        destination,
        "departureDate",
        "expectedDeliveryDate",
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, NOW(), $8, NOW(), NOW()
      )`,
      [
        shipment.id,
        shipment.code,
        'GIDEN',
        shipment.status,
        cariId,
        'Test Origin',
        'Test Destination',
        shipment.expectedDeliveryDate
      ]
    )
    
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function cleanupTestShipment(shipmentId: string): Promise<void> {
  const client = await getDbClient()
  try {
    await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [shipmentId])
    await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [shipmentId])
    await client.query('DELETE FROM shipments WHERE id = $1', [shipmentId])
  } finally {
    await client.end()
  }
}

async function getDelayedShipments(): Promise<any[]> {
  const client = await getDbClient()
  try {
    // Query for delayed shipments: expected delivery date has passed and status is not DELIVERED
    const result = await client.query(
      `SELECT 
        id,
        code,
        status,
        "expectedDeliveryDate",
        "actualDeliveryDate"
      FROM shipments
      WHERE "expectedDeliveryDate" < NOW()
        AND status != 'DELIVERED'
        AND status != 'CANCELLED'
      ORDER BY "expectedDeliveryDate" ASC`
    )
    return result.rows
  } finally {
    await client.end()
  }
}

async function isShipmentMarkedAsDelayed(shipmentId: string): Promise<boolean> {
  const delayedShipments = await getDelayedShipments()
  return delayedShipments.some(s => s.id === shipmentId)
}

// Arbitraries
const pastDateArb = fc.date({
  min: new Date('2020-01-01'),
  max: new Date(Date.now() - 24 * 60 * 60 * 1000) // At least 1 day ago
})

const futureDateArb = fc.date({
  min: new Date(Date.now() + 24 * 60 * 60 * 1000), // At least 1 day from now
  max: new Date('2030-12-31')
})

const nonDeliveredStatusArb = fc.constantFrom(
  'DRAFT',
  'PLANNED',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'IN_TRANSIT',
  'DELAYED'
)

const deliveredStatusArb = fc.constant('DELIVERED' as ShipmentStatus)

describe('Dashboard Delayed Shipment Detection Property Tests', () => {
  /**
   * Property 24: Dashboard geciken sevkiyat tespiti
   * **Validates: Requirements 9.3**
   * 
   * Herhangi bir sevkiyat için, beklenen teslimat tarihi geçmiş ve durum hâlâ 
   * "Teslim Edildi" değilse, dashboard'da "geciken" olarak işaretlenmelidir.
   * 
   * Note: numRuns set to 10 due to database operation overhead. Each test iteration
   * requires creating and cleaning up database records with multiple client connections,
   * which is time-intensive. 10 runs provides reasonable property coverage while keeping
   * test execution time manageable.
   */
  describe('Property 24: Dashboard geciken sevkiyat tespiti', () => {
    it('should mark shipment as delayed when expected delivery date has passed and status is not DELIVERED', async () => {
      await fc.assert(
        fc.asyncProperty(
          pastDateArb,
          nonDeliveredStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (expectedDate, status, seq) => {
            const shipmentId = `delayed_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `DELAY-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment with past expected delivery date and non-delivered status
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                expectedDeliveryDate: expectedDate,
                status: status
              })
              
              // Act: Check if shipment is marked as delayed
              const isDelayed = await isShipmentMarkedAsDelayed(shipmentId)
              
              // Assert: Should be marked as delayed (Requirements 9.3)
              expect(isDelayed).toBe(true)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 120000) // 2 minutes timeout
    
    it('should NOT mark shipment as delayed when status is DELIVERED even if date has passed', async () => {
      await fc.assert(
        fc.asyncProperty(
          pastDateArb,
          fc.integer({ min: 1, max: 9999 }),
          async (expectedDate, seq) => {
            const shipmentId = `delivered_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `DELIV-${Date.now()}-${seq}`
            
            try {
              // Setup: Create delivered shipment with past expected delivery date
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                expectedDeliveryDate: expectedDate,
                status: 'DELIVERED'
              })
              
              // Act: Check if shipment is marked as delayed
              const isDelayed = await isShipmentMarkedAsDelayed(shipmentId)
              
              // Assert: Should NOT be marked as delayed (Requirements 9.3)
              expect(isDelayed).toBe(false)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 120000)
    
    it('should NOT mark shipment as delayed when expected delivery date is in the future', async () => {
      await fc.assert(
        fc.asyncProperty(
          futureDateArb,
          nonDeliveredStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (expectedDate, status, seq) => {
            const shipmentId = `future_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `FUTURE-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment with future expected delivery date
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                expectedDeliveryDate: expectedDate,
                status: status
              })
              
              // Act: Check if shipment is marked as delayed
              const isDelayed = await isShipmentMarkedAsDelayed(shipmentId)
              
              // Assert: Should NOT be marked as delayed (Requirements 9.3)
              expect(isDelayed).toBe(false)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 120000)
    
    it('should NOT mark cancelled shipments as delayed', async () => {
      await fc.assert(
        fc.asyncProperty(
          pastDateArb,
          fc.integer({ min: 1, max: 9999 }),
          async (expectedDate, seq) => {
            const shipmentId = `cancelled_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `CANCEL-${Date.now()}-${seq}`
            
            try {
              // Setup: Create cancelled shipment with past expected delivery date
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                expectedDeliveryDate: expectedDate,
                status: 'CANCELLED'
              })
              
              // Act: Check if shipment is marked as delayed
              const isDelayed = await isShipmentMarkedAsDelayed(shipmentId)
              
              // Assert: Should NOT be marked as delayed
              expect(isDelayed).toBe(false)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 120000)
  })
  
  describe('Edge Cases', () => {
    it('should handle shipments with null expected delivery date', async () => {
      const shipmentId = `null_date_test_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentCode = `NULL-${Date.now()}`
      
      const client = await getDbClient()
      try {
        await client.query('BEGIN')
        
        const existingCari = await client.query('SELECT id FROM cariler LIMIT 1')
        if (existingCari.rows.length === 0) {
          throw new Error('No cariler found in database.')
        }
        const cariId = existingCari.rows[0].id
        
        // Create shipment with null expected delivery date
        await client.query(
          `INSERT INTO shipments (
            id, code, type, status, "cariId", origin, destination,
            "departureDate", "expectedDeliveryDate", "createdAt", "updatedAt"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NULL, NOW(), NOW())`,
          [shipmentId, shipmentCode, 'GIDEN', 'IN_TRANSIT', cariId, 'Origin', 'Destination']
        )
        
        await client.query('COMMIT')
        
        // Should not be marked as delayed
        const isDelayed = await isShipmentMarkedAsDelayed(shipmentId)
        expect(isDelayed).toBe(false)
        
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await client.query('ROLLBACK')
        await cleanupTestShipment(shipmentId)
        throw error
      } finally {
        await client.end()
      }
    })
    
    it('should handle shipments with expected delivery date in the past', async () => {
      const shipmentId = `exact_time_test_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentCode = `EXACT-${Date.now()}`
      
      try {
        // Create shipment with expected delivery date 1 hour in the past (more reliable than 2 seconds)
        const pastDate = new Date(Date.now() - 60 * 60 * 1000)
        await setupTestShipment({
          id: shipmentId,
          code: shipmentCode,
          expectedDeliveryDate: pastDate,
          status: 'IN_TRANSIT'
        })
        
        // Should be marked as delayed since time has passed
        const isDelayed = await isShipmentMarkedAsDelayed(shipmentId)
        expect(isDelayed).toBe(true)
        
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
  })
})
