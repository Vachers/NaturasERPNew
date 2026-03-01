/**
 * Property-Based Tests for Cost-Based Sorting
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 17 from design document
 */

import * as fc from 'fast-check'
import { getDbClient } from '@/lib/db-direct'
import type { ShipmentStatus, ShipmentType } from '@/types/shipment'

// Test helpers
interface TestShipment {
  id: string
  code: string
  type: ShipmentType
  status: ShipmentStatus
  cariId: string
  cost: number
  departureDate: Date
}

async function setupTestShipments(shipments: TestShipment[]): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    for (const shipment of shipments) {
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
          cost,
          "createdAt",
          "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW()
        )`,
        [
          shipment.id,
          shipment.code,
          shipment.type,
          shipment.status,
          shipment.cariId,
          'Test Origin',
          'Test Destination',
          shipment.departureDate,
          shipment.cost
        ]
      )
    }
    
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function cleanupTestShipments(shipmentIds: string[]): Promise<void> {
  const client = await getDbClient()
  try {
    for (const id of shipmentIds) {
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipments WHERE id = $1', [id])
    }
  } finally {
    await client.end()
  }
}

async function getShipmentsSortedByCost(order: 'ASC' | 'DESC'): Promise<TestShipment[]> {
  const client = await getDbClient()
  try {
    const query = `
      SELECT 
        id,
        code,
        type,
        status,
        "cariId",
        cost,
        "departureDate"
      FROM shipments
      ORDER BY cost ${order}
    `
    
    const result = await client.query(query)
    return result.rows
  } finally {
    await client.end()
  }
}

function isSortedAscending(costs: number[]): boolean {
  for (let i = 1; i < costs.length; i++) {
    if (costs[i] < costs[i - 1]) {
      return false
    }
  }
  return true
}

function isSortedDescending(costs: number[]): boolean {
  for (let i = 1; i < costs.length; i++) {
    if (costs[i] > costs[i - 1]) {
      return false
    }
  }
  return true
}

// Arbitraries
const shipmentStatusArb = fc.constantFrom<ShipmentStatus>(
  'DRAFT',
  'PLANNED',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'IN_TRANSIT',
  'DELAYED',
  'DELIVERED',
  'CANCELLED',
  'INTEGRATION_ERROR'
)

const shipmentTypeArb = fc.constantFrom<ShipmentType>('GELEN', 'GIDEN')

const costArb = fc.float({ min: 0, max: 100000, noNaN: true })

const dateArb = fc.date({
  min: new Date('2024-01-01'),
  max: new Date('2024-12-31')
})

describe('Cost-Based Sorting Property Tests', () => {
  let testCariId: string
  
  beforeAll(async () => {
    // Get an existing cari for tests
    const client = await getDbClient()
    try {
      const result = await client.query('SELECT id FROM cariler LIMIT 1')
      if (result.rows.length === 0) {
        throw new Error('No cariler found in database. Please ensure test data exists.')
      }
      testCariId = result.rows[0].id
    } finally {
      await client.end()
    }
  })
  
  /**
   * Property 17: Maliyet bazlı sıralama doğruluğu
   * **Validates: Requirements 6.4**
   * 
   * Herhangi bir sevkiyat listesi maliyet bazlı sıralandığında, 
   * sonuçlar artan veya azalan sırada doğru şekilde sıralanmış olmalıdır.
   * 
   * Note: numRuns set to 2 per user request for fast execution
   */
  describe('Property 17: Maliyet bazlı sıralama doğruluğu', () => {
    it('should sort shipments by cost in ascending order', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              status: shipmentStatusArb,
              type: shipmentTypeArb,
              cost: costArb,
              departureDate: dateArb,
            }),
            { minLength: 3, maxLength: 10 }
          ),
          async (shipmentsData) => {
            const testId = `sort_asc_${Date.now()}_${Math.random().toString(36).substring(7)}`
            const shipmentIds: string[] = []
            
            try {
              // Setup: Create test shipments with various costs
              const shipments: TestShipment[] = shipmentsData.map((data, idx) => {
                const id = `${testId}_${idx}`
                shipmentIds.push(id)
                return {
                  id,
                  code: `TEST-${testId}-${idx}`,
                  type: data.type,
                  status: data.status,
                  cariId: testCariId,
                  cost: data.cost,
                  departureDate: data.departureDate
                }
              })
              
              await setupTestShipments(shipments)
              
              // Act: Get shipments sorted by cost ascending
              const sortedShipments = await getShipmentsSortedByCost('ASC')
              const testShipments = sortedShipments.filter(s => s.id.startsWith(testId))
              
              // Extract costs
              const costs = testShipments.map(s => s.cost)
              
              // Assert: Costs should be in ascending order (Requirements 6.4)
              expect(isSortedAscending(costs)).toBe(true)
              
              // Verify all test shipments are present
              expect(testShipments.length).toBe(shipments.length)
              
              // Cleanup
              await cleanupTestShipments(shipmentIds)
            } catch (error) {
              await cleanupTestShipments(shipmentIds)
              throw error
            }
          }
        ),
        { numRuns: 2 }
      )
    }, 120000)
    
    it('should sort shipments by cost in descending order', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              status: shipmentStatusArb,
              type: shipmentTypeArb,
              cost: costArb,
              departureDate: dateArb,
            }),
            { minLength: 3, maxLength: 10 }
          ),
          async (shipmentsData) => {
            const testId = `sort_desc_${Date.now()}_${Math.random().toString(36).substring(7)}`
            const shipmentIds: string[] = []
            
            try {
              // Setup: Create test shipments with various costs
              const shipments: TestShipment[] = shipmentsData.map((data, idx) => {
                const id = `${testId}_${idx}`
                shipmentIds.push(id)
                return {
                  id,
                  code: `TEST-${testId}-${idx}`,
                  type: data.type,
                  status: data.status,
                  cariId: testCariId,
                  cost: data.cost,
                  departureDate: data.departureDate
                }
              })
              
              await setupTestShipments(shipments)
              
              // Act: Get shipments sorted by cost descending
              const sortedShipments = await getShipmentsSortedByCost('DESC')
              const testShipments = sortedShipments.filter(s => s.id.startsWith(testId))
              
              // Extract costs
              const costs = testShipments.map(s => s.cost)
              
              // Assert: Costs should be in descending order (Requirements 6.4)
              expect(isSortedDescending(costs)).toBe(true)
              
              // Verify all test shipments are present
              expect(testShipments.length).toBe(shipments.length)
              
              // Cleanup
              await cleanupTestShipments(shipmentIds)
            } catch (error) {
              await cleanupTestShipments(shipmentIds)
              throw error
            }
          }
        ),
        { numRuns: 2 }
      )
    }, 120000)
    
    it('should handle shipments with identical costs', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.float({ min: 1000, max: 50000, noNaN: true }),
          fc.integer({ min: 2, max: 5 }),
          async (sameCost, count) => {
            const testId = `sort_same_${Date.now()}_${Math.random().toString(36).substring(7)}`
            const shipmentIds: string[] = []
            
            try {
              // Setup: Create shipments with identical costs
              const shipments: TestShipment[] = Array.from({ length: count }, (_, idx) => {
                const id = `${testId}_${idx}`
                shipmentIds.push(id)
                return {
                  id,
                  code: `TEST-${testId}-${idx}`,
                  type: 'GIDEN',
                  status: 'PLANNED',
                  cariId: testCariId,
                  cost: sameCost,
                  departureDate: new Date('2024-06-01')
                }
              })
              
              await setupTestShipments(shipments)
              
              // Act: Get shipments sorted by cost ascending
              const sortedShipments = await getShipmentsSortedByCost('ASC')
              const testShipments = sortedShipments.filter(s => s.id.startsWith(testId))
              
              // Extract costs
              const costs = testShipments.map(s => s.cost)
              
              // Assert: All costs should be the same
              costs.forEach(cost => {
                expect(Math.abs(cost - sameCost)).toBeLessThan(0.01)
              })
              
              // Assert: Should still be sorted (trivially true for identical values)
              expect(isSortedAscending(costs)).toBe(true)
              expect(isSortedDescending(costs)).toBe(true)
              
              // Cleanup
              await cleanupTestShipments(shipmentIds)
            } catch (error) {
              await cleanupTestShipments(shipmentIds)
              throw error
            }
          }
        ),
        { numRuns: 2 }
      )
    }, 120000)
  })
  
  describe('Edge Cases', () => {
    it('should handle shipments with zero cost', async () => {
      const testId = `sort_zero_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentIds: string[] = []
      
      try {
        // Create shipments with zero and non-zero costs
        const shipments: TestShipment[] = [
          {
            id: `${testId}_0`,
            code: `TEST-${testId}-0`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 0,
            departureDate: new Date('2024-06-01')
          },
          {
            id: `${testId}_1`,
            code: `TEST-${testId}-1`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 1000,
            departureDate: new Date('2024-06-01')
          },
          {
            id: `${testId}_2`,
            code: `TEST-${testId}-2`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 500,
            departureDate: new Date('2024-06-01')
          }
        ]
        
        shipmentIds.push(...shipments.map(s => s.id))
        await setupTestShipments(shipments)
        
        // Get sorted shipments
        const sortedShipments = await getShipmentsSortedByCost('ASC')
        const testShipments = sortedShipments.filter(s => s.id.startsWith(testId))
        
        // Extract costs
        const costs = testShipments.map(s => s.cost)
        
        // Assert: Should be sorted with zero cost first
        expect(isSortedAscending(costs)).toBe(true)
        expect(costs[0]).toBe(0)
        
        await cleanupTestShipments(shipmentIds)
      } catch (error) {
        await cleanupTestShipments(shipmentIds)
        throw error
      }
    })
    
    it('should handle very large cost values', async () => {
      const testId = `sort_large_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentIds: string[] = []
      
      try {
        // Create shipments with very large costs
        const shipments: TestShipment[] = [
          {
            id: `${testId}_0`,
            code: `TEST-${testId}-0`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 999999.99,
            departureDate: new Date('2024-06-01')
          },
          {
            id: `${testId}_1`,
            code: `TEST-${testId}-1`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 1000000.00,
            departureDate: new Date('2024-06-01')
          },
          {
            id: `${testId}_2`,
            code: `TEST-${testId}-2`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 500000.50,
            departureDate: new Date('2024-06-01')
          }
        ]
        
        shipmentIds.push(...shipments.map(s => s.id))
        await setupTestShipments(shipments)
        
        // Get sorted shipments
        const sortedShipments = await getShipmentsSortedByCost('DESC')
        const testShipments = sortedShipments.filter(s => s.id.startsWith(testId))
        
        // Extract costs
        const costs = testShipments.map(s => s.cost)
        
        // Assert: Should be sorted descending
        expect(isSortedDescending(costs)).toBe(true)
        expect(costs[0]).toBeGreaterThanOrEqual(999999)
        
        await cleanupTestShipments(shipmentIds)
      } catch (error) {
        await cleanupTestShipments(shipmentIds)
        throw error
      }
    })
    
    it('should handle single shipment', async () => {
      const testId = `sort_single_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentId = `${testId}_0`
      
      try {
        const shipment: TestShipment = {
          id: shipmentId,
          code: `TEST-${testId}-0`,
          type: 'GIDEN',
          status: 'PLANNED',
          cariId: testCariId,
          cost: 5000,
          departureDate: new Date('2024-06-01')
        }
        
        await setupTestShipments([shipment])
        
        // Get sorted shipments
        const sortedShipments = await getShipmentsSortedByCost('ASC')
        const testShipments = sortedShipments.filter(s => s.id === shipmentId)
        
        // Assert: Single shipment is trivially sorted
        expect(testShipments.length).toBe(1)
        expect(testShipments[0].cost).toBe(5000)
        
        await cleanupTestShipments([shipmentId])
      } catch (error) {
        await cleanupTestShipments([shipmentId])
        throw error
      }
    })
    
    it('should handle decimal cost values', async () => {
      const testId = `sort_decimal_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentIds: string[] = []
      
      try {
        // Create shipments with decimal costs
        const shipments: TestShipment[] = [
          {
            id: `${testId}_0`,
            code: `TEST-${testId}-0`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 1234.56,
            departureDate: new Date('2024-06-01')
          },
          {
            id: `${testId}_1`,
            code: `TEST-${testId}-1`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 1234.57,
            departureDate: new Date('2024-06-01')
          },
          {
            id: `${testId}_2`,
            code: `TEST-${testId}-2`,
            type: 'GIDEN',
            status: 'PLANNED',
            cariId: testCariId,
            cost: 1234.55,
            departureDate: new Date('2024-06-01')
          }
        ]
        
        shipmentIds.push(...shipments.map(s => s.id))
        await setupTestShipments(shipments)
        
        // Get sorted shipments
        const sortedShipments = await getShipmentsSortedByCost('ASC')
        const testShipments = sortedShipments.filter(s => s.id.startsWith(testId))
        
        // Extract costs
        const costs = testShipments.map(s => s.cost)
        
        // Assert: Should be sorted correctly with decimal precision
        expect(isSortedAscending(costs)).toBe(true)
        expect(costs[0]).toBeLessThan(costs[1])
        expect(costs[1]).toBeLessThan(costs[2])
        
        await cleanupTestShipments(shipmentIds)
      } catch (error) {
        await cleanupTestShipments(shipmentIds)
        throw error
      }
    })
  })
})
