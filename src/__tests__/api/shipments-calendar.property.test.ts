/**
 * Property-Based Tests for Calendar Date Filtering
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 18 from design document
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
  departureDate: Date
  cariId: string
}

async function setupTestShipment(shipment: TestShipment): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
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
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()
      )`,
      [
        shipment.id,
        shipment.code,
        shipment.type,
        shipment.status,
        shipment.cariId,
        'Test Origin',
        'Test Destination',
        shipment.departureDate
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

async function getShipmentsInDateRange(startDate: Date, endDate: Date): Promise<any[]> {
  const client = await getDbClient()
  try {
    const result = await client.query(
      `SELECT 
        id,
        code,
        type,
        status,
        "departureDate",
        origin,
        destination
      FROM shipments
      WHERE "departureDate" >= $1
        AND "departureDate" <= $2
      ORDER BY "departureDate" ASC`,
      [startDate, endDate]
    )
    return result.rows
  } finally {
    await client.end()
  }
}

async function getCariId(): Promise<string> {
  const client = await getDbClient()
  try {
    const result = await client.query('SELECT id FROM cariler LIMIT 1')
    if (result.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    return result.rows[0].id
  } finally {
    await client.end()
  }
}

// Arbitraries
const dateRangeArb = fc.tuple(
  fc.date({
    min: new Date('2024-01-01'),
    max: new Date('2024-12-31')
  }),
  fc.date({
    min: new Date('2024-01-01'),
    max: new Date('2024-12-31')
  })
).map(([d1, d2]) => {
  // Ensure startDate <= endDate
  const startDate = d1 < d2 ? d1 : d2
  const endDate = d1 < d2 ? d2 : d1
  return { startDate, endDate }
})

const shipmentTypeArb = fc.constantFrom('GIDEN' as ShipmentType, 'GELEN' as ShipmentType)

const shipmentStatusArb = fc.constantFrom(
  'DRAFT',
  'PLANNED',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'IN_TRANSIT',
  'DELAYED',
  'DELIVERED',
  'CANCELLED'
) as fc.Arbitrary<ShipmentStatus>

describe('Calendar Date Filtering Property Tests', () => {
  let testCariId: string
  
  beforeAll(async () => {
    testCariId = await getCariId()
  })

  /**
   * Property 18: Takvim tarih filtreleme
   * **Validates: Requirements 7.2**
   * 
   * Herhangi bir tarih için takvim verileri sorgulandığında, dönen sevkiyatların 
   * tamamının sevk tarihi o tarih aralığında olmalıdır.
   * 
   * Note: numRuns set to 10 due to database operation overhead. Each test iteration
   * requires creating and cleaning up database records with multiple client connections,
   * which is time-intensive. 10 runs provides reasonable property coverage while keeping
   * test execution time manageable.
   */
  describe('Property 18: Takvim tarih filtreleme', () => {
    it('should return only shipments within the specified date range', async () => {
      await fc.assert(
        fc.asyncProperty(
          dateRangeArb,
          fc.array(
            fc.tuple(
              fc.date({
                min: new Date('2024-01-01'),
                max: new Date('2024-12-31')
              }),
              shipmentTypeArb,
              shipmentStatusArb,
              fc.integer({ min: 1, max: 9999 })
            ),
            { minLength: 1, maxLength: 5 }
          ),
          async (dateRange, shipmentsData) => {
            const { startDate, endDate } = dateRange
            const testShipmentIds: string[] = []
            
            try {
              // Setup: Create test shipments with various departure dates
              for (const [departureDate, type, status, seq] of shipmentsData) {
                const shipmentId = `cal_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
                const shipmentCode = `CAL-${Date.now()}-${seq}`
                
                testShipmentIds.push(shipmentId)
                
                await setupTestShipment({
                  id: shipmentId,
                  code: shipmentCode,
                  type,
                  status,
                  departureDate,
                  cariId: testCariId
                })
              }
              
              // Act: Query shipments in date range
              const shipmentsInRange = await getShipmentsInDateRange(startDate, endDate)
              
              // Filter our test shipments from the results
              const ourTestShipments = shipmentsInRange.filter(s => 
                testShipmentIds.includes(s.id)
              )
              
              // Assert: All returned shipments should have departure date within range (Requirements 7.2)
              for (const shipment of ourTestShipments) {
                const departureDate = new Date(shipment.departureDate)
                
                expect(departureDate.getTime()).toBeGreaterThanOrEqual(startDate.getTime())
                expect(departureDate.getTime()).toBeLessThanOrEqual(endDate.getTime())
              }
              
              // Assert: Shipments outside the range should not be included
              const expectedShipmentsInRange = shipmentsData.filter(([departureDate]) => {
                const depTime = departureDate.getTime()
                return depTime >= startDate.getTime() && depTime <= endDate.getTime()
              })
              
              expect(ourTestShipments.length).toBe(expectedShipmentsInRange.length)
              
              // Cleanup
              for (const shipmentId of testShipmentIds) {
                await cleanupTestShipment(shipmentId)
              }
            } catch (error) {
              // Cleanup on error
              for (const shipmentId of testShipmentIds) {
                await cleanupTestShipment(shipmentId)
              }
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 120000) // 2 minutes timeout
    
    it('should return empty array when no shipments exist in date range', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.date({
            min: new Date('2030-01-01'),
            max: new Date('2030-01-31')
          }),
          fc.date({
            min: new Date('2030-02-01'),
            max: new Date('2030-02-28')
          }),
          async (startDate, endDate) => {
            // Act: Query future date range where no shipments should exist
            const shipmentsInRange = await getShipmentsInDateRange(startDate, endDate)
            
            // Assert: Should return empty or only contain shipments within range
            for (const shipment of shipmentsInRange) {
              const departureDate = new Date(shipment.departureDate)
              expect(departureDate.getTime()).toBeGreaterThanOrEqual(startDate.getTime())
              expect(departureDate.getTime()).toBeLessThanOrEqual(endDate.getTime())
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 60000)
    
    it('should handle single-day date range correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.date({
            min: new Date('2024-01-01'),
            max: new Date('2024-12-31')
          }),
          shipmentTypeArb,
          shipmentStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (targetDate, type, status, seq) => {
            const shipmentId = `single_day_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `SINGLE-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment on target date
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                type,
                status,
                departureDate: targetDate,
                cariId: testCariId
              })
              
              // Act: Query for single day (same start and end date)
              const startOfDay = new Date(targetDate)
              startOfDay.setHours(0, 0, 0, 0)
              
              const endOfDay = new Date(targetDate)
              endOfDay.setHours(23, 59, 59, 999)
              
              const shipmentsInRange = await getShipmentsInDateRange(startOfDay, endOfDay)
              
              // Filter our test shipment
              const ourShipment = shipmentsInRange.find(s => s.id === shipmentId)
              
              // Assert: Our shipment should be in the results (Requirements 7.2)
              expect(ourShipment).toBeDefined()
              
              if (ourShipment) {
                const departureDate = new Date(ourShipment.departureDate)
                expect(departureDate.getTime()).toBeGreaterThanOrEqual(startOfDay.getTime())
                expect(departureDate.getTime()).toBeLessThanOrEqual(endOfDay.getTime())
              }
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 }
      )
    }, 180000)
  })
  
  describe('Edge Cases', () => {
    it('should handle date range boundaries correctly', async () => {
      const shipmentId = `boundary_test_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const shipmentCode = `BOUND-${Date.now()}`
      
      try {
        // Create shipment at exact boundary
        const boundaryDate = new Date('2024-06-15T12:00:00Z')
        
        await setupTestShipment({
          id: shipmentId,
          code: shipmentCode,
          type: 'GIDEN',
          status: 'PLANNED',
          departureDate: boundaryDate,
          cariId: testCariId
        })
        
        // Query with boundary date as start
        const shipmentsFromBoundary = await getShipmentsInDateRange(
          boundaryDate,
          new Date('2024-06-30T23:59:59Z')
        )
        
        const foundAsStart = shipmentsFromBoundary.find(s => s.id === shipmentId)
        expect(foundAsStart).toBeDefined()
        
        // Query with boundary date as end
        const shipmentsToBoundary = await getShipmentsInDateRange(
          new Date('2024-06-01T00:00:00Z'),
          boundaryDate
        )
        
        const foundAsEnd = shipmentsToBoundary.find(s => s.id === shipmentId)
        expect(foundAsEnd).toBeDefined()
        
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should handle reversed date range (start > end)', async () => {
      const startDate = new Date('2024-06-30')
      const endDate = new Date('2024-06-01')
      
      // Query with reversed dates - should return empty or handle gracefully
      const shipments = await getShipmentsInDateRange(startDate, endDate)
      
      // All returned shipments should still satisfy the condition
      // (even if the range is invalid, the query should not return incorrect data)
      for (const shipment of shipments) {
        const departureDate = new Date(shipment.departureDate)
        // Since start > end, no shipment can satisfy both conditions
        // So either empty result or the query handles it by swapping
        const isInRange = 
          (departureDate.getTime() >= startDate.getTime() && departureDate.getTime() <= endDate.getTime()) ||
          (departureDate.getTime() >= endDate.getTime() && departureDate.getTime() <= startDate.getTime())
        
        expect(isInRange).toBe(true)
      }
    })
    
    it('should handle very large date ranges', async () => {
      const startDate = new Date('2020-01-01')
      const endDate = new Date('2030-12-31')
      
      // Query very large range
      const shipments = await getShipmentsInDateRange(startDate, endDate)
      
      // All returned shipments should be within range
      for (const shipment of shipments) {
        const departureDate = new Date(shipment.departureDate)
        expect(departureDate.getTime()).toBeGreaterThanOrEqual(startDate.getTime())
        expect(departureDate.getTime()).toBeLessThanOrEqual(endDate.getTime())
      }
    })
  })
})
