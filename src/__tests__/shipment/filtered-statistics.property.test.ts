/**
 * Property-Based Test for Filtered Result Statistics
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 21 from design document
 */

import * as fc from 'fast-check'
import { getDbClient } from '@/lib/db-direct'
import type { ShipmentFilters, ShipmentStatus, ShipmentType, ShipmentPriority } from '@/types/shipment'

// Test helpers
async function setupTestShipments(shipments: TestShipment[]) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    // Get existing cari
    const existingCari = await client.query('SELECT id FROM cariler LIMIT 1')
    if (existingCari.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    const cariId = existingCari.rows[0].id
    
    // Create shipments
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
          weight,
          cost,
          priority,
          "expectedDeliveryDate",
          "actualDeliveryDate",
          "createdAt",
          "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          weight = $9,
          cost = $10,
          "updatedAt" = NOW()`,
        [
          shipment.id,
          shipment.code,
          shipment.type,
          shipment.status,
          cariId,
          shipment.origin,
          shipment.destination,
          shipment.departureDate,
          shipment.weight,
          shipment.cost,
          shipment.priority,
          shipment.expectedDeliveryDate,
          shipment.actualDeliveryDate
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

async function cleanupTestShipments(shipmentIds: string[]) {
  const client = await getDbClient()
  try {
    for (const id of shipmentIds) {
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipments WHERE id = $1', [id])
    }
  } finally {
    await client.end()
  }
}

async function getFilteredShipments(filters: ShipmentFilters) {
  const client = await getDbClient()
  try {
    let query = `
      SELECT 
        id,
        code,
        type,
        status,
        "cariId",
        origin,
        destination,
        "departureDate",
        weight,
        cost,
        priority,
        "expectedDeliveryDate",
        "actualDeliveryDate",
        "createdAt",
        "updatedAt"
      FROM shipments
      WHERE 1=1
    `
    const params: any[] = []
    let paramIndex = 1
    
    // Apply filters
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        query += ` AND status = ANY($${paramIndex})`
        params.push(filters.status)
      } else {
        query += ` AND status = $${paramIndex}`
        params.push(filters.status)
      }
      paramIndex++
    }
    
    if (filters.type) {
      query += ` AND type = $${paramIndex}`
      params.push(filters.type)
      paramIndex++
    }
    
    if (filters.priority) {
      query += ` AND priority = $${paramIndex}`
      params.push(filters.priority)
      paramIndex++
    }
    
    if (filters.dateFrom) {
      query += ` AND "departureDate" >= $${paramIndex}`
      params.push(filters.dateFrom)
      paramIndex++
    }
    
    if (filters.dateTo) {
      query += ` AND "departureDate" <= $${paramIndex}`
      params.push(filters.dateTo)
      paramIndex++
    }
    
    if (filters.costMin !== undefined) {
      query += ` AND cost >= $${paramIndex}`
      params.push(filters.costMin)
      paramIndex++
    }
    
    if (filters.costMax !== undefined) {
      query += ` AND cost <= $${paramIndex}`
      params.push(filters.costMax)
      paramIndex++
    }
    
    const result = await client.query(query, params)
    return result.rows
  } finally {
    await client.end()
  }
}

function calculateStatistics(shipments: any[]) {
  const totalShipments = shipments.length
  const totalWeight = shipments.reduce((sum, s) => sum + (s.weight || 0), 0)
  const totalCost = shipments.reduce((sum, s) => sum + (s.cost || 0), 0)
  
  // Calculate average delivery time (only for delivered shipments)
  const deliveredShipments = shipments.filter(
    s => s.status === 'DELIVERED' && s.actualDeliveryDate && s.departureDate
  )
  
  let averageDeliveryTime = 0
  if (deliveredShipments.length > 0) {
    const totalDays = deliveredShipments.reduce((sum, s) => {
      const departure = new Date(s.departureDate)
      const delivery = new Date(s.actualDeliveryDate)
      const days = Math.ceil((delivery.getTime() - departure.getTime()) / (1000 * 60 * 60 * 24))
      return sum + days
    }, 0)
    averageDeliveryTime = totalDays / deliveredShipments.length
  }
  
  return {
    totalShipments,
    totalWeight,
    totalCost,
    averageDeliveryTime
  }
}

// Test data types
interface TestShipment {
  id: string
  code: string
  type: ShipmentType
  status: ShipmentStatus
  origin: string
  destination: string
  departureDate: Date
  weight: number
  cost: number
  priority: ShipmentPriority
  expectedDeliveryDate: Date | null
  actualDeliveryDate: Date | null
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

const shipmentTypeArb = fc.constantFrom<ShipmentType>('GIDEN', 'GELEN')

const shipmentPriorityArb = fc.constantFrom<ShipmentPriority>(
  'LOW',
  'NORMAL',
  'HIGH',
  'URGENT',
  'CRITICAL'
)

const testShipmentArb: fc.Arbitrary<TestShipment> = fc.record({
  id: fc.uuid(),
  code: fc.string({ minLength: 10, maxLength: 20 }).map(s => `TEST-${s}`),
  type: shipmentTypeArb,
  status: shipmentStatusArb,
  origin: fc.constantFrom('Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya'),
  destination: fc.constantFrom('Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya'),
  departureDate: fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') }),
  weight: fc.integer({ min: 10, max: 5000 }),
  cost: fc.integer({ min: 100, max: 50000 }),
  priority: shipmentPriorityArb,
  expectedDeliveryDate: fc.option(
    fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') }),
    { nil: null }
  ),
  actualDeliveryDate: fc.option(
    fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') }),
    { nil: null }
  )
})

describe('Filtered Result Statistics Property Tests', () => {
  /**
   * Property 21: Filtrelenmiş sonuç istatistikleri
   * **Validates: Requirement 8.2**
   * 
   * Herhangi bir filtre seti uygulandığında, dönen özet istatistikler
   * (toplam sevkiyat sayısı, toplam ağırlık, toplam maliyet) filtrelenmiş
   * sonuç kümesinin gerçek toplamlarıyla eşleşmelidir.
   */
  describe('Property 21: Filtered result statistics', () => {
    it('should calculate total shipments correctly for status filter', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 5, maxLength: 15 }),
          shipmentStatusArb,
          async (shipments, filterStatus) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup
              await setupTestShipments(shipments)
              
              // Apply filter
              const filters: ShipmentFilters = {
                status: filterStatus
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Expected: count shipments matching the status
              const expectedCount = shipments.filter(s => s.status === filterStatus).length
              
              // Verify (Requirement 8.2)
              expect(statistics.totalShipments).toBe(expectedCount)
              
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
    })
    
    it('should calculate total weight correctly for filtered results', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 5, maxLength: 15 }),
          shipmentTypeArb,
          async (shipments, filterType) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup
              await setupTestShipments(shipments)
              
              // Apply filter
              const filters: ShipmentFilters = {
                type: filterType
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Expected: sum of weights for matching shipments
              const expectedWeight = shipments
                .filter(s => s.type === filterType)
                .reduce((sum, s) => sum + s.weight, 0)
              
              // Verify (Requirement 8.2)
              expect(statistics.totalWeight).toBe(expectedWeight)
              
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
    })
    
    it('should calculate total cost correctly for filtered results', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 5, maxLength: 15 }),
          shipmentPriorityArb,
          async (shipments, filterPriority) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup
              await setupTestShipments(shipments)
              
              // Apply filter
              const filters: ShipmentFilters = {
                priority: filterPriority
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Expected: sum of costs for matching shipments
              const expectedCost = shipments
                .filter(s => s.priority === filterPriority)
                .reduce((sum, s) => sum + s.cost, 0)
              
              // Verify (Requirement 8.2)
              expect(statistics.totalCost).toBe(expectedCost)
              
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
    })
    
    it('should calculate statistics correctly for cost range filter', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 5, maxLength: 15 }),
          fc.integer({ min: 1000, max: 20000 }),
          fc.integer({ min: 20000, max: 50000 }),
          async (shipments, minCost, maxCost) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup
              await setupTestShipments(shipments)
              
              // Apply filter
              const filters: ShipmentFilters = {
                costMin: minCost,
                costMax: maxCost
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Expected: shipments within cost range
              const matchingShipments = shipments.filter(
                s => s.cost >= minCost && s.cost <= maxCost
              )
              const expectedCount = matchingShipments.length
              const expectedWeight = matchingShipments.reduce((sum, s) => sum + s.weight, 0)
              const expectedCost = matchingShipments.reduce((sum, s) => sum + s.cost, 0)
              
              // Verify (Requirement 8.2)
              expect(statistics.totalShipments).toBe(expectedCount)
              expect(statistics.totalWeight).toBe(expectedWeight)
              expect(statistics.totalCost).toBe(expectedCost)
              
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
    })
    
    it('should calculate statistics correctly for date range filter', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 5, maxLength: 15 }),
          fc.date({ min: new Date('2024-01-01'), max: new Date('2024-06-30') }),
          fc.date({ min: new Date('2024-07-01'), max: new Date('2024-12-31') }),
          async (shipments, startDate, endDate) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup
              await setupTestShipments(shipments)
              
              // Apply filter
              const filters: ShipmentFilters = {
                dateFrom: startDate,
                dateTo: endDate
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Expected: shipments within date range
              const matchingShipments = shipments.filter(s => {
                const depDate = new Date(s.departureDate)
                return depDate >= startDate && depDate <= endDate
              })
              const expectedCount = matchingShipments.length
              const expectedWeight = matchingShipments.reduce((sum, s) => sum + s.weight, 0)
              const expectedCost = matchingShipments.reduce((sum, s) => sum + s.cost, 0)
              
              // Verify (Requirement 8.2)
              expect(statistics.totalShipments).toBe(expectedCount)
              expect(statistics.totalWeight).toBe(expectedWeight)
              expect(statistics.totalCost).toBe(expectedCost)
              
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
    })
    
    it('should calculate statistics correctly for multiple combined filters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 10, maxLength: 20 }),
          shipmentTypeArb,
          shipmentStatusArb,
          async (shipments, filterType, filterStatus) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup
              await setupTestShipments(shipments)
              
              // Apply multiple filters
              const filters: ShipmentFilters = {
                type: filterType,
                status: filterStatus
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Expected: shipments matching both filters
              const matchingShipments = shipments.filter(
                s => s.type === filterType && s.status === filterStatus
              )
              const expectedCount = matchingShipments.length
              const expectedWeight = matchingShipments.reduce((sum, s) => sum + s.weight, 0)
              const expectedCost = matchingShipments.reduce((sum, s) => sum + s.cost, 0)
              
              // Verify (Requirement 8.2)
              expect(statistics.totalShipments).toBe(expectedCount)
              expect(statistics.totalWeight).toBe(expectedWeight)
              expect(statistics.totalCost).toBe(expectedCost)
              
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
    })
    
    it('should calculate average delivery time correctly for delivered shipments', async () => {
      const shipmentIds: string[] = []
      
      try {
        // Create specific test data with known delivery times
        const testShipments: TestShipment[] = [
          {
            id: fc.sample(fc.uuid(), 1)[0],
            code: 'TEST-DEL-001',
            type: 'GIDEN',
            status: 'DELIVERED',
            origin: 'Istanbul',
            destination: 'Ankara',
            departureDate: new Date('2024-01-01'),
            weight: 100,
            cost: 1000,
            priority: 'NORMAL',
            expectedDeliveryDate: new Date('2024-01-03'),
            actualDeliveryDate: new Date('2024-01-03') // 2 days
          },
          {
            id: fc.sample(fc.uuid(), 1)[0],
            code: 'TEST-DEL-002',
            type: 'GIDEN',
            status: 'DELIVERED',
            origin: 'Istanbul',
            destination: 'Izmir',
            departureDate: new Date('2024-01-05'),
            weight: 200,
            cost: 2000,
            priority: 'NORMAL',
            expectedDeliveryDate: new Date('2024-01-09'),
            actualDeliveryDate: new Date('2024-01-09') // 4 days
          },
          {
            id: fc.sample(fc.uuid(), 1)[0],
            code: 'TEST-DEL-003',
            type: 'GIDEN',
            status: 'IN_TRANSIT',
            origin: 'Istanbul',
            destination: 'Bursa',
            departureDate: new Date('2024-01-10'),
            weight: 150,
            cost: 1500,
            priority: 'NORMAL',
            expectedDeliveryDate: new Date('2024-01-12'),
            actualDeliveryDate: null // Not delivered yet
          }
        ]
        
        shipmentIds.push(...testShipments.map(s => s.id))
        
        // Setup
        await setupTestShipments(testShipments)
        
        // Apply filter to get only delivered shipments
        const filters: ShipmentFilters = {
          status: 'DELIVERED'
        }
        
        const filteredShipments = await getFilteredShipments(filters)
        const statistics = calculateStatistics(filteredShipments)
        
        // Expected: average of 2 and 4 days = 3 days
        const expectedAverage = (2 + 4) / 2
        
        // Verify (Requirement 8.2)
        expect(statistics.totalShipments).toBe(2)
        expect(statistics.averageDeliveryTime).toBeCloseTo(expectedAverage, 1)
        
        // Cleanup
        await cleanupTestShipments(shipmentIds)
      } catch (error) {
        await cleanupTestShipments(shipmentIds)
        throw error
      }
    })
    
    it('should return zero statistics for filters with no matching results', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(testShipmentArb, { minLength: 5, maxLength: 10 }),
          async (shipments) => {
            const shipmentIds = shipments.map(s => s.id)
            
            try {
              // Setup - all shipments with cost < 50000
              await setupTestShipments(shipments)
              
              // Apply filter that matches nothing (cost > 100000)
              const filters: ShipmentFilters = {
                costMin: 100000
              }
              
              const filteredShipments = await getFilteredShipments(filters)
              const statistics = calculateStatistics(filteredShipments)
              
              // Verify (Requirement 8.2)
              expect(statistics.totalShipments).toBe(0)
              expect(statistics.totalWeight).toBe(0)
              expect(statistics.totalCost).toBe(0)
              expect(statistics.averageDeliveryTime).toBe(0)
              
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
    })
  })
})
