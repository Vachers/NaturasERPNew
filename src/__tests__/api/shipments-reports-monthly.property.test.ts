/**
 * Property-Based Tests for Monthly Performance Report Accuracy
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 23 from design document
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
  expectedDeliveryDate: Date
  actualDeliveryDate?: Date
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
        "expectedDeliveryDate",
        "actualDeliveryDate",
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW()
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
        shipment.expectedDeliveryDate,
        shipment.actualDeliveryDate || null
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

async function cleanupTestData(year: number, month: number): Promise<void> {
  const client = await getDbClient()
  try {
    // Get all test shipments (not just in the date range, as some might be outside)
    const shipmentsResult = await client.query(
      `SELECT id FROM shipments WHERE code LIKE 'TEST-%'`
    )
    
    // Clean up shipment-related data first
    for (const row of shipmentsResult.rows) {
      await client.query('DELETE FROM shipment_costs WHERE "shipmentId" = $1', [row.id])
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [row.id])
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [row.id])
    }
    
    // Delete all test shipments
    await client.query(`DELETE FROM shipments WHERE code LIKE 'TEST-%'`)
    
    // Finally delete test cariler (after all shipments are deleted)
    await client.query(`DELETE FROM cariler WHERE code LIKE 'TEST-%'`)
  } finally {
    await client.end()
  }
}

async function calculateExpectedOnTimeRate(
  year: number,
  month: number
): Promise<number> {
  const client = await getDbClient()
  
  try {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0, 23, 59, 59)
    
    // Get all delivered shipments in the month
    const deliveredResult = await client.query(
      `SELECT COUNT(*) as count
       FROM shipments
       WHERE status = 'DELIVERED'
       AND "departureDate" >= $1 AND "departureDate" <= $2
       AND code LIKE 'TEST-%'`,
      [startDate, endDate]
    )
    
    const totalDelivered = parseInt(deliveredResult.rows[0].count)
    
    if (totalDelivered === 0) {
      return 0
    }
    
    // Get on-time deliveries (actualDeliveryDate <= expectedDeliveryDate)
    const onTimeResult = await client.query(
      `SELECT COUNT(*) as count
       FROM shipments
       WHERE status = 'DELIVERED'
       AND "departureDate" >= $1 AND "departureDate" <= $2
       AND "actualDeliveryDate" <= "expectedDeliveryDate"
       AND code LIKE 'TEST-%'`,
      [startDate, endDate]
    )
    
    const onTimeDeliveries = parseInt(onTimeResult.rows[0].count)
    
    // Formula: (on-time deliveries / total deliveries) * 100
    return (onTimeDeliveries / totalDelivered) * 100
  } finally {
    await client.end()
  }
}

// Arbitraries
const yearArb = fc.constant(2024) // Use fixed year for testing
const monthArb = fc.integer({ min: 1, max: 12 })

const deliveredShipmentCountArb = fc.integer({ min: 1, max: 5 })

const onTimeStatusArb = fc.boolean() // true = on-time, false = late

describe('Monthly Performance Report Accuracy Property Tests', () => {
  /**
   * Property 23: Aylık performans raporu doğruluğu
   * **Validates: Requirements 8.5**
   * 
   * Herhangi bir ay için üretilen performans raporunda, zamanında teslimat oranı = 
   * (beklenen tarihte veya öncesinde teslim edilen sevkiyat sayısı / toplam teslim edilen sevkiyat sayısı) * 100
   * formülüne uygun olmalıdır.
   * 
   * Note: numRuns set to 2 for faster execution as requested in the task context.
   */
  describe('Property 23: Aylık performans raporu doğruluğu', () => {
    it('should calculate on-time delivery rate correctly for any month', async () => {
      await fc.assert(
        fc.asyncProperty(
          yearArb,
          monthArb,
          deliveredShipmentCountArb,
          fc.array(onTimeStatusArb, { minLength: 1, maxLength: 5 }),
          async (year, month, shipmentCount, onTimeStatuses) => {
            try {
              // Setup: Create test cari
              const testCari = await setupTestCari()
              
              // Setup: Create delivered shipments with varying on-time status
              const startDate = new Date(year, month - 1, 1)
              let onTimeCount = 0
              let totalDelivered = 0
              
              for (let i = 0; i < Math.min(shipmentCount, onTimeStatuses.length); i++) {
                const shipmentId = `test_ship_monthly_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
                const shipmentCode = `TEST-MONTHLY-${Date.now()}-${i}`
                
                const departureDate = new Date(year, month - 1, Math.floor(Math.random() * 28) + 1)
                const expectedDeliveryDate = new Date(departureDate)
                expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 5)
                
                const isOnTime = onTimeStatuses[i]
                const actualDeliveryDate = new Date(expectedDeliveryDate)
                
                if (isOnTime) {
                  // Deliver on or before expected date
                  actualDeliveryDate.setDate(actualDeliveryDate.getDate() - Math.floor(Math.random() * 2))
                  onTimeCount++
                } else {
                  // Deliver after expected date
                  actualDeliveryDate.setDate(actualDeliveryDate.getDate() + Math.floor(Math.random() * 3) + 1)
                }
                
                await setupTestShipment({
                  id: shipmentId,
                  code: shipmentCode,
                  cariId: testCari.id,
                  type: 'GIDEN',
                  status: 'DELIVERED',
                  departureDate,
                  expectedDeliveryDate,
                  actualDeliveryDate
                })
                
                totalDelivered++
              }
              
              // Act: Get monthly performance report
              const report = await ShipmentService.getMonthlyPerformance(year, month)
              
              // Calculate expected on-time delivery rate
              const expectedRate = totalDelivered > 0 
                ? (onTimeCount / totalDelivered) * 100 
                : 0
              
              // Assert: On-time delivery rate should match formula (Requirement 8.5)
              expect(report.year).toBe(year)
              expect(report.month).toBe(month)
              expect(report.totalDelivered).toBe(totalDelivered)
              
              // Allow small floating point differences (within 0.01)
              expect(Math.abs(report.onTimeDeliveryRate - expectedRate)).toBeLessThan(0.01)
              
              // Verify against actual database calculation
              const actualRate = await calculateExpectedOnTimeRate(year, month)
              expect(Math.abs(report.onTimeDeliveryRate - actualRate)).toBeLessThan(0.01)
              
              // Cleanup
              await cleanupTestData(year, month)
            } catch (error) {
              await cleanupTestData(year, month)
              throw error
            }
          }
        ),
        { numRuns: 2 }
      )
    }, 180000) // 3 minutes timeout
    
    it('should return 0% on-time rate when all deliveries are late', async () => {
      const year = 2024
      const month = 6
      
      try {
        const testCari = await setupTestCari()
        
        // Create 3 late deliveries
        for (let i = 0; i < 3; i++) {
          const shipmentId = `test_ship_late_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
          const shipmentCode = `TEST-LATE-${Date.now()}-${i}`
          
          const departureDate = new Date(year, month - 1, 10)
          const expectedDeliveryDate = new Date(year, month - 1, 15)
          const actualDeliveryDate = new Date(year, month - 1, 20) // 5 days late
          
          await setupTestShipment({
            id: shipmentId,
            code: shipmentCode,
            cariId: testCari.id,
            type: 'GIDEN',
            status: 'DELIVERED',
            departureDate,
            expectedDeliveryDate,
            actualDeliveryDate
          })
        }
        
        const report = await ShipmentService.getMonthlyPerformance(year, month)
        
        expect(report.onTimeDeliveryRate).toBe(0)
        expect(report.totalDelivered).toBe(3)
        
        await cleanupTestData(year, month)
      } catch (error) {
        await cleanupTestData(year, month)
        throw error
      }
    })
    
    it('should return 100% on-time rate when all deliveries are on-time', async () => {
      const year = 2024
      const month = 7
      
      try {
        const testCari = await setupTestCari()
        
        // Create 3 on-time deliveries
        for (let i = 0; i < 3; i++) {
          const shipmentId = `test_ship_ontime_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
          const shipmentCode = `TEST-ONTIME-${Date.now()}-${i}`
          
          const departureDate = new Date(year, month - 1, 10)
          const expectedDeliveryDate = new Date(year, month - 1, 15)
          const actualDeliveryDate = new Date(year, month - 1, 14) // 1 day early
          
          await setupTestShipment({
            id: shipmentId,
            code: shipmentCode,
            cariId: testCari.id,
            type: 'GIDEN',
            status: 'DELIVERED',
            departureDate,
            expectedDeliveryDate,
            actualDeliveryDate
          })
        }
        
        const report = await ShipmentService.getMonthlyPerformance(year, month)
        
        expect(report.onTimeDeliveryRate).toBe(100)
        expect(report.totalDelivered).toBe(3)
        
        await cleanupTestData(year, month)
      } catch (error) {
        await cleanupTestData(year, month)
        throw error
      }
    })
    
    it('should return 0% rate for month with no delivered shipments', async () => {
      const year = 2024
      const month = 8
      
      try {
        const testCari = await setupTestCari()
        
        // Create a non-delivered shipment
        const shipmentId = `test_ship_notdelivered_${Date.now()}_${Math.random().toString(36).substring(7)}`
        const shipmentCode = `TEST-NOTDEL-${Date.now()}`
        
        await setupTestShipment({
          id: shipmentId,
          code: shipmentCode,
          cariId: testCari.id,
          type: 'GIDEN',
          status: 'IN_TRANSIT',
          departureDate: new Date(year, month - 1, 10),
          expectedDeliveryDate: new Date(year, month - 1, 15)
        })
        
        const report = await ShipmentService.getMonthlyPerformance(year, month)
        
        expect(report.onTimeDeliveryRate).toBe(0)
        expect(report.totalDelivered).toBe(0)
        
        await cleanupTestData(year, month)
      } catch (error) {
        await cleanupTestData(year, month)
        throw error
      }
    })
    
    it('should calculate correct rate for mixed on-time and late deliveries', async () => {
      const year = 2024
      const month = 9
      
      try {
        const testCari = await setupTestCari()
        
        // Create 2 on-time and 3 late deliveries
        const scenarios = [
          { onTime: true },
          { onTime: true },
          { onTime: false },
          { onTime: false },
          { onTime: false }
        ]
        
        for (let i = 0; i < scenarios.length; i++) {
          const shipmentId = `test_ship_mixed_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
          const shipmentCode = `TEST-MIXED-${Date.now()}-${i}`
          
          const departureDate = new Date(year, month - 1, 5 + i)
          const expectedDeliveryDate = new Date(year, month - 1, 10 + i)
          const actualDeliveryDate = scenarios[i].onTime
            ? new Date(year, month - 1, 9 + i) // 1 day early
            : new Date(year, month - 1, 12 + i) // 2 days late
          
          await setupTestShipment({
            id: shipmentId,
            code: shipmentCode,
            cariId: testCari.id,
            type: 'GIDEN',
            status: 'DELIVERED',
            departureDate,
            expectedDeliveryDate,
            actualDeliveryDate
          })
        }
        
        const report = await ShipmentService.getMonthlyPerformance(year, month)
        
        // Expected: 2 on-time out of 5 total = 40%
        expect(report.totalDelivered).toBe(5)
        expect(Math.abs(report.onTimeDeliveryRate - 40)).toBeLessThan(0.01)
        
        await cleanupTestData(year, month)
      } catch (error) {
        await cleanupTestData(year, month)
        throw error
      }
    })
    
    it('should handle deliveries exactly on expected date as on-time', async () => {
      const year = 2024
      const month = 10
      
      try {
        const testCari = await setupTestCari()
        
        const shipmentId = `test_ship_exact_${Date.now()}_${Math.random().toString(36).substring(7)}`
        const shipmentCode = `TEST-EXACT-${Date.now()}`
        
        const departureDate = new Date(year, month - 1, 10)
        const expectedDeliveryDate = new Date(year, month - 1, 15)
        const actualDeliveryDate = new Date(year, month - 1, 15) // Exactly on expected date
        
        await setupTestShipment({
          id: shipmentId,
          code: shipmentCode,
          cariId: testCari.id,
          type: 'GIDEN',
          status: 'DELIVERED',
          departureDate,
          expectedDeliveryDate,
          actualDeliveryDate
        })
        
        const report = await ShipmentService.getMonthlyPerformance(year, month)
        
        // Delivery on expected date should count as on-time (Requirement 8.5)
        expect(report.onTimeDeliveryRate).toBe(100)
        expect(report.totalDelivered).toBe(1)
        
        await cleanupTestData(year, month)
      } catch (error) {
        await cleanupTestData(year, month)
        throw error
      }
    })
  })
  
  describe('Edge Cases', () => {
    it('should handle month with no shipments', async () => {
      const year = 2024
      const month = 11
      
      const report = await ShipmentService.getMonthlyPerformance(year, month)
      
      expect(report.year).toBe(year)
      expect(report.month).toBe(month)
      expect(report.totalDelivered).toBe(0)
      expect(report.onTimeDeliveryRate).toBe(0)
    })
    
    it('should only count DELIVERED status shipments', async () => {
      const year = 2024
      const month = 12
      
      try {
        const testCari = await setupTestCari()
        
        // Create shipments with various statuses
        const statuses = ['PLANNED', 'IN_TRANSIT', 'CANCELLED', 'DELIVERED']
        
        for (let i = 0; i < statuses.length; i++) {
          const shipmentId = `test_ship_status_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
          const shipmentCode = `TEST-STATUS-${Date.now()}-${i}`
          
          const departureDate = new Date(year, month - 1, 5 + i)
          const expectedDeliveryDate = new Date(year, month - 1, 10 + i)
          const actualDeliveryDate = statuses[i] === 'DELIVERED' 
            ? new Date(year, month - 1, 9 + i)
            : undefined
          
          await setupTestShipment({
            id: shipmentId,
            code: shipmentCode,
            cariId: testCari.id,
            type: 'GIDEN',
            status: statuses[i],
            departureDate,
            expectedDeliveryDate,
            actualDeliveryDate
          })
        }
        
        const report = await ShipmentService.getMonthlyPerformance(year, month)
        
        // Only 1 DELIVERED shipment should be counted
        expect(report.totalDelivered).toBe(1)
        expect(report.onTimeDeliveryRate).toBe(100)
        
        await cleanupTestData(year, month)
      } catch (error) {
        await cleanupTestData(year, month)
        throw error
      }
    })
  })
})
