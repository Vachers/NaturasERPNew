/**
 * Property-Based Tests for Account-Based Report Accuracy
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 22 from design document
 */

import * as fc from 'fast-check'
import { getDbClient } from '@/lib/db-direct'
import { ShipmentService } from '@/lib/services/shipment-service'

// Test helpers
interface TestCari {
  id: string
  name: string
}

interface TestShipment {
  id: string
  code: string
  cariId: string
  type: 'GELEN' | 'GIDEN'
  status: string
  departureDate: Date
}

interface TestCost {
  shipmentId: string
  amount: number
  costType: string
}

async function setupTestCari(): Promise<TestCari> {
  const client = await getDbClient()
  
  try {
    const cariId = `test_cari_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const cariName = `Test Cari ${Date.now()}`
    const cariCode = `TEST-${Date.now()}-${Math.random().toString(36).substring(7)}`
    
    await client.query(
      `INSERT INTO cariler (
        id,
        code,
        name,
        type,
        "createdAt",
        "updatedAt"
      ) VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [cariId, cariCode, cariName, 'MUSTERI']
    )
    
    return { id: cariId, name: cariName }
  } finally {
    await client.end()
  }
}

async function setupTestShipment(shipment: TestShipment): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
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

async function setupTestCost(cost: TestCost): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query(
      `INSERT INTO shipment_costs (
        id,
        "shipmentId",
        "costType",
        amount,
        currency,
        "createdAt",
        "updatedAt"
      ) VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3,
        $4,
        NOW(),
        NOW()
      )`,
      [cost.shipmentId, cost.costType, cost.amount, 'TRY']
    )
  } finally {
    await client.end()
  }
}

async function cleanupTestCari(cariId: string): Promise<void> {
  const client = await getDbClient()
  try {
    // Clean up in correct order due to foreign key constraints
    const shipmentsResult = await client.query(
      'SELECT id FROM shipments WHERE "cariId" = $1',
      [cariId]
    )
    
    for (const row of shipmentsResult.rows) {
      await client.query('DELETE FROM shipment_costs WHERE "shipmentId" = $1', [row.id])
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [row.id])
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [row.id])
    }
    
    await client.query('DELETE FROM shipments WHERE "cariId" = $1', [cariId])
    await client.query('DELETE FROM cariler WHERE id = $1', [cariId])
  } finally {
    await client.end()
  }
}

async function getActualTotals(cariId: string): Promise<{
  totalShipments: number
  totalAmount: number
}> {
  const client = await getDbClient()
  
  try {
    // Get actual shipment count
    const shipmentCountResult = await client.query(
      'SELECT COUNT(*) as count FROM shipments WHERE "cariId" = $1',
      [cariId]
    )
    
    // Get actual total amount
    const totalAmountResult = await client.query(
      `SELECT COALESCE(SUM(sc.amount), 0) as total
      FROM shipment_costs sc
      INNER JOIN shipments s ON sc."shipmentId" = s.id
      WHERE s."cariId" = $1`,
      [cariId]
    )
    
    return {
      totalShipments: parseInt(shipmentCountResult.rows[0].count),
      totalAmount: parseFloat(totalAmountResult.rows[0].total)
    }
  } finally {
    await client.end()
  }
}

// Arbitraries
const shipmentCountArb = fc.integer({ min: 1, max: 5 }) // Keep small for test performance

const costAmountArb = fc.float({ 
  min: 100, 
  max: 10000, 
  noNaN: true,
  noDefaultInfinity: true
})

const shipmentTypeArb = fc.constantFrom('GELEN', 'GIDEN')

const shipmentStatusArb = fc.constantFrom(
  'DRAFT',
  'PLANNED',
  'IN_TRANSIT',
  'DELIVERED',
  'CANCELLED'
)

const costTypeArb = fc.constantFrom(
  'TRANSPORT',
  'FUEL',
  'INSURANCE',
  'LOADING',
  'OTHER'
)

describe('Account-Based Report Accuracy Property Tests', () => {
  /**
   * Property 22: Cari hesap bazlı rapor doğruluğu
   * **Validates: Requirements 8.4**
   * 
   * Herhangi bir cari hesap için üretilen raporda, toplam sevkiyat sayısı ve 
   * toplam tutar, o cariye ait sevkiyatların gerçek toplamlarıyla eşleşmelidir.
   * 
   * Note: numRuns set to 10 due to database operation overhead. Each test iteration
   * requires creating multiple shipments, costs, and a cari account with proper cleanup,
   * which is time-intensive. 10 runs provides reasonable property coverage while keeping
   * test execution time manageable.
   */
  describe('Property 22: Cari hesap bazlı rapor doğruluğu', () => {
    it('should return accurate total shipment count and total amount for any cari account', async () => {
      await fc.assert(
        fc.asyncProperty(
          shipmentCountArb,
          fc.array(costAmountArb, { minLength: 1, maxLength: 3 }),
          shipmentTypeArb,
          shipmentStatusArb,
          async (shipmentCount, costAmounts, shipmentType, shipmentStatus) => {
            let testCari: TestCari | null = null
            
            try {
              // Setup: Create test cari account
              testCari = await setupTestCari()
              
              // Setup: Create multiple shipments for this cari
              const shipmentIds: string[] = []
              for (let i = 0; i < shipmentCount; i++) {
                const shipmentId = `test_ship_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
                const shipmentCode = `TEST-${Date.now()}-${i}`
                
                await setupTestShipment({
                  id: shipmentId,
                  code: shipmentCode,
                  cariId: testCari.id,
                  type: shipmentType,
                  status: shipmentStatus,
                  departureDate: new Date()
                })
                
                shipmentIds.push(shipmentId)
              }
              
              // Setup: Add costs to shipments
              let expectedTotalAmount = 0
              for (const shipmentId of shipmentIds) {
                for (const amount of costAmounts) {
                  await setupTestCost({
                    shipmentId,
                    amount,
                    costType: 'TRANSPORT'
                  })
                  expectedTotalAmount += amount
                }
              }
              
              // Act: Get account report
              const report = await ShipmentService.getAccountReport(testCari.id)
              
              // Assert: Report totals should match actual database totals (Requirement 8.4)
              const actualTotals = await getActualTotals(testCari.id)
              
              expect(report.totalShipments).toBe(actualTotals.totalShipments)
              expect(report.totalShipments).toBe(shipmentCount)
              
              // Allow small floating point differences (within 0.01)
              expect(Math.abs(report.totalAmount - actualTotals.totalAmount)).toBeLessThan(0.01)
              expect(Math.abs(report.totalAmount - expectedTotalAmount)).toBeLessThan(0.01)
              
              expect(report.cariId).toBe(testCari.id)
              expect(report.shipments).toHaveLength(shipmentCount)
              
              // Cleanup
              if (testCari) {
                await cleanupTestCari(testCari.id)
              }
            } catch (error) {
              if (testCari) {
                await cleanupTestCari(testCari.id)
              }
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 180000) // 3 minutes timeout
    
    it('should return zero totals for cari account with no shipments', async () => {
      let testCari: TestCari | null = null
      
      try {
        // Setup: Create test cari account with no shipments
        testCari = await setupTestCari()
        
        // Act: Get account report
        const report = await ShipmentService.getAccountReport(testCari.id)
        
        // Assert: Should return zero totals (Requirement 8.4)
        expect(report.totalShipments).toBe(0)
        expect(report.totalAmount).toBe(0)
        expect(report.cariId).toBe(testCari.id)
        expect(report.shipments).toHaveLength(0)
        expect(report.averageDeliveryTime).toBeNull()
        
        // Cleanup
        await cleanupTestCari(testCari.id)
      } catch (error) {
        if (testCari) {
          await cleanupTestCari(testCari.id)
        }
        throw error
      }
    })
    
    it('should return accurate totals for cari account with shipments but no costs', async () => {
      await fc.assert(
        fc.asyncProperty(
          shipmentCountArb,
          shipmentTypeArb,
          async (shipmentCount, shipmentType) => {
            let testCari: TestCari | null = null
            
            try {
              // Setup: Create test cari account
              testCari = await setupTestCari()
              
              // Setup: Create shipments without costs
              for (let i = 0; i < shipmentCount; i++) {
                const shipmentId = `test_ship_nocost_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
                const shipmentCode = `NOCOST-${Date.now()}-${i}`
                
                await setupTestShipment({
                  id: shipmentId,
                  code: shipmentCode,
                  cariId: testCari.id,
                  type: shipmentType,
                  status: 'PLANNED',
                  departureDate: new Date()
                })
              }
              
              // Act: Get account report
              const report = await ShipmentService.getAccountReport(testCari.id)
              
              // Assert: Should return correct shipment count and zero amount (Requirement 8.4)
              expect(report.totalShipments).toBe(shipmentCount)
              expect(report.totalAmount).toBe(0)
              expect(report.cariId).toBe(testCari.id)
              expect(report.shipments).toHaveLength(shipmentCount)
              
              // Cleanup
              if (testCari) {
                await cleanupTestCari(testCari.id)
              }
            } catch (error) {
              if (testCari) {
                await cleanupTestCari(testCari.id)
              }
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 180000)
    
    it('should calculate totals correctly across different cost types', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(costAmountArb, { minLength: 2, maxLength: 5 }),
          fc.array(costTypeArb, { minLength: 2, maxLength: 5 }),
          async (amounts, costTypes) => {
            let testCari: TestCari | null = null
            
            try {
              // Setup: Create test cari account
              testCari = await setupTestCari()
              
              // Setup: Create one shipment
              const shipmentId = `test_ship_multicost_${Date.now()}_${Math.random().toString(36).substring(7)}`
              const shipmentCode = `MULTI-${Date.now()}`
              
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                cariId: testCari.id,
                type: 'GIDEN',
                status: 'PLANNED',
                departureDate: new Date()
              })
              
              // Setup: Add multiple costs with different types
              let expectedTotal = 0
              const minLength = Math.min(amounts.length, costTypes.length)
              for (let i = 0; i < minLength; i++) {
                await setupTestCost({
                  shipmentId,
                  amount: amounts[i],
                  costType: costTypes[i]
                })
                expectedTotal += amounts[i]
              }
              
              // Act: Get account report
              const report = await ShipmentService.getAccountReport(testCari.id)
              
              // Assert: Should sum all costs regardless of type (Requirement 8.4)
              expect(report.totalShipments).toBe(1)
              expect(Math.abs(report.totalAmount - expectedTotal)).toBeLessThan(0.01)
              
              // Cleanup
              if (testCari) {
                await cleanupTestCari(testCari.id)
              }
            } catch (error) {
              if (testCari) {
                await cleanupTestCari(testCari.id)
              }
              throw error
            }
          }
        ),
        { numRuns: 10 }
      )
    }, 180000)
  })
  
  describe('Edge Cases', () => {
    it('should handle non-existent cari account gracefully', async () => {
      const nonExistentCariId = `non_existent_${Date.now()}`
      
      // Act: Get report for non-existent cari
      const report = await ShipmentService.getAccountReport(nonExistentCariId)
      
      // Assert: Should return empty report
      expect(report.totalShipments).toBe(0)
      expect(report.totalAmount).toBe(0)
      expect(report.cariId).toBe(nonExistentCariId)
      expect(report.shipments).toHaveLength(0)
    })
    
    it('should handle shipments with very large cost amounts', async () => {
      let testCari: TestCari | null = null
      
      try {
        testCari = await setupTestCari()
        
        const shipmentId = `test_ship_large_${Date.now()}_${Math.random().toString(36).substring(7)}`
        const shipmentCode = `LARGE-${Date.now()}`
        
        await setupTestShipment({
          id: shipmentId,
          code: shipmentCode,
          cariId: testCari.id,
          type: 'GIDEN',
          status: 'PLANNED',
          departureDate: new Date()
        })
        
        const largeAmount = 999999.99
        await setupTestCost({
          shipmentId,
          amount: largeAmount,
          costType: 'TRANSPORT'
        })
        
        const report = await ShipmentService.getAccountReport(testCari.id)
        
        expect(report.totalShipments).toBe(1)
        expect(Math.abs(report.totalAmount - largeAmount)).toBeLessThan(0.01)
        
        await cleanupTestCari(testCari.id)
      } catch (error) {
        if (testCari) {
          await cleanupTestCari(testCari.id)
        }
        throw error
      }
    })
    
    it('should handle shipments with decimal cost amounts', async () => {
      let testCari: TestCari | null = null
      
      try {
        testCari = await setupTestCari()
        
        const shipmentId = `test_ship_decimal_${Date.now()}_${Math.random().toString(36).substring(7)}`
        const shipmentCode = `DECIMAL-${Date.now()}`
        
        await setupTestShipment({
          id: shipmentId,
          code: shipmentCode,
          cariId: testCari.id,
          type: 'GIDEN',
          status: 'PLANNED',
          departureDate: new Date()
        })
        
        const decimalAmounts = [123.45, 678.90, 0.01]
        const expectedTotal = decimalAmounts.reduce((sum, amt) => sum + amt, 0)
        
        for (const amount of decimalAmounts) {
          await setupTestCost({
            shipmentId,
            amount,
            costType: 'TRANSPORT'
          })
        }
        
        const report = await ShipmentService.getAccountReport(testCari.id)
        
        expect(report.totalShipments).toBe(1)
        expect(Math.abs(report.totalAmount - expectedTotal)).toBeLessThan(0.01)
        
        await cleanupTestCari(testCari.id)
      } catch (error) {
        if (testCari) {
          await cleanupTestCari(testCari.id)
        }
        throw error
      }
    })
  })
})
