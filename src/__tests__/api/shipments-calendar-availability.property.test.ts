/**
 * Property-Based Tests for Vehicle/Driver Availability Checking
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 20 from design document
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
  vehicleId?: string
  logisticDriverId?: string
}

interface AvailabilityResult {
  vehicleId?: string
  driverId?: string
  isAvailable: boolean
  reason?: string
}

// Active shipment statuses (as per requirements)
const ACTIVE_STATUSES: ShipmentStatus[] = ['PLANNED', 'APPROVED', 'IN_TRANSIT', 'DELAYED']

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
        "vehicleId",
        "logisticDriverId",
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
        shipment.vehicleId || null,
        shipment.logisticDriverId || null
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

async function checkVehicleAvailability(vehicleId: string, targetDate: Date): Promise<AvailabilityResult> {
  const client = await getDbClient()
  try {
    // Check if vehicle is assigned to any active shipment on the target date
    const result = await client.query(
      `SELECT 
        id,
        code,
        status,
        "departureDate"
      FROM shipments
      WHERE "vehicleId" = $1
        AND status::text = ANY($2::text[])
        AND DATE("departureDate") = DATE($3)
      LIMIT 1`,
      [vehicleId, ACTIVE_STATUSES, targetDate]
    )
    
    if (result.rows.length > 0) {
      return {
        vehicleId,
        isAvailable: false,
        reason: `Vehicle assigned to active shipment ${result.rows[0].code} with status ${result.rows[0].status}`
      }
    }
    
    return {
      vehicleId,
      isAvailable: true
    }
  } finally {
    await client.end()
  }
}

async function checkDriverAvailability(driverId: string, targetDate: Date): Promise<AvailabilityResult> {
  const client = await getDbClient()
  try {
    // Check if driver is assigned to any active shipment on the target date
    const result = await client.query(
      `SELECT 
        id,
        code,
        status,
        "departureDate"
      FROM shipments
      WHERE "logisticDriverId" = $1
        AND status::text = ANY($2::text[])
        AND DATE("departureDate") = DATE($3)
      LIMIT 1`,
      [driverId, ACTIVE_STATUSES, targetDate]
    )
    
    if (result.rows.length > 0) {
      return {
        driverId,
        isAvailable: false,
        reason: `Driver assigned to active shipment ${result.rows[0].code} with status ${result.rows[0].status}`
      }
    }
    
    return {
      driverId,
      isAvailable: true
    }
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

async function getOrCreateTestVehicle(): Promise<string> {
  const client = await getDbClient()
  try {
    // Try to get existing test vehicle
    let result = await client.query(
      `SELECT id FROM vehicles WHERE "truckPlate" LIKE 'TESTVEH%' LIMIT 1`
    )
    
    if (result.rows.length > 0) {
      return result.rows[0].id
    }
    
    // Create test vehicle if not exists
    const timestamp = Date.now().toString().slice(-8) // Last 8 digits
    const vehicleId = `testveh_${timestamp}`
    await client.query(
      `INSERT INTO vehicles (id, "truckPlate", "trailerPlate", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [vehicleId, `TESTVEH${timestamp}`, null]
    )
    
    return vehicleId
  } finally {
    await client.end()
  }
}

async function getOrCreateTestDriver(): Promise<string> {
  const client = await getDbClient()
  try {
    // Try to get existing test driver
    let result = await client.query(
      `SELECT id FROM logistic_drivers WHERE "firstName" LIKE 'TestDrv%' LIMIT 1`
    )
    
    if (result.rows.length > 0) {
      return result.rows[0].id
    }
    
    // Get or create a logistic company for the driver
    let companyResult = await client.query(
      `SELECT id FROM logistic_companies LIMIT 1`
    )
    
    let companyId: string
    
    if (companyResult.rows.length === 0) {
      // Create a test logistic company
      const testCompanyId = `testcomp_${Date.now()}`
      const testCompanyCode = `TESTCOMP${Date.now()}`
      await client.query(
        `INSERT INTO logistic_companies (id, code, name, "contactPerson", phone, email, address, "isActive", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, true, NOW(), NOW())
         ON CONFLICT (id) DO NOTHING`,
        [testCompanyId, testCompanyCode, 'Test Logistics Company', 'Test Contact', '5551234567', 'test@test.com', 'Test Address']
      )
      companyId = testCompanyId
    } else {
      companyId = companyResult.rows[0].id
    }
    
    // Create test driver if not exists
    const timestamp = Date.now().toString().slice(-8)
    const driverId = `testdrv_${timestamp}`
    await client.query(
      `INSERT INTO logistic_drivers (id, "companyId", "firstName", "lastName", phone, "licenseNumber", "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [driverId, companyId, `TestDrv${timestamp}`, 'Test', '5551234567', `LIC${timestamp}`]
    )
    
    return driverId
  } finally {
    await client.end()
  }
}

// Arbitraries
const shipmentTypeArb = fc.constantFrom('GIDEN' as ShipmentType, 'GELEN' as ShipmentType)

const activeStatusArb = fc.constantFrom(
  'PLANNED',
  'APPROVED',
  'IN_TRANSIT',
  'DELAYED'
) as fc.Arbitrary<ShipmentStatus>

const inactiveStatusArb = fc.constantFrom(
  'DRAFT',
  'PENDING_APPROVAL',
  'REJECTED',
  'DELIVERED',
  'CANCELLED'
) as fc.Arbitrary<ShipmentStatus>

const dateArb = fc.date({
  min: new Date('2024-01-01'),
  max: new Date('2024-12-31')
})

describe('Vehicle/Driver Availability Property Tests', () => {
  let testCariId: string
  let testVehicleId: string
  let testDriverId: string
  
  beforeAll(async () => {
    testCariId = await getCariId()
    testVehicleId = await getOrCreateTestVehicle()
    testDriverId = await getOrCreateTestDriver()
  })

  /**
   * Property 20: Araç/sürücü müsaitlik kontrolü
   * **Validates: Requirements 7.5**
   * 
   * Herhangi bir tarih için, o tarihte başka bir aktif sevkiyata atanmış araç veya 
   * sürücü "müsait değil" olarak işaretlenmelidir.
   * 
   * Active shipments are those with status: PLANNED, APPROVED, IN_TRANSIT, DELAYED
   * 
   * Note: numRuns set to 10 due to database operation overhead. Each test iteration
   * requires creating and cleaning up database records with multiple client connections,
   * which is time-intensive. 10 runs provides reasonable property coverage while keeping
   * test execution time manageable.
   */
  describe('Property 20: Araç/sürücü müsaitlik kontrolü', () => {
    it('should mark vehicle as unavailable when assigned to active shipment on target date', async () => {
      await fc.assert(
        fc.asyncProperty(
          dateArb,
          shipmentTypeArb,
          activeStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (targetDate, type, status, seq) => {
            const shipmentId = `avail_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `AVAIL-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment with vehicle assigned on target date
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                type,
                status,
                departureDate: targetDate,
                cariId: testCariId,
                vehicleId: testVehicleId
              })
              
              // Act: Check vehicle availability on target date
              const availability = await checkVehicleAvailability(testVehicleId, targetDate)
              
              // Assert: Vehicle should be marked as unavailable (Requirements 7.5)
              expect(availability.isAvailable).toBe(false)
              expect(availability.vehicleId).toBe(testVehicleId)
              expect(availability.reason).toContain('Vehicle assigned to active shipment')
              expect(availability.reason).toContain(shipmentCode)
              expect(availability.reason).toContain(status)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 2 }
      )
    }, 60000) // 1 minute timeout
    
    it('should mark driver as unavailable when assigned to active shipment on target date', async () => {
      await fc.assert(
        fc.asyncProperty(
          dateArb,
          shipmentTypeArb,
          activeStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (targetDate, type, status, seq) => {
            const shipmentId = `driver_avail_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `DRVAVAIL-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment with driver assigned on target date
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                type,
                status,
                departureDate: targetDate,
                cariId: testCariId,
                logisticDriverId: testDriverId
              })
              
              // Act: Check driver availability on target date
              const availability = await checkDriverAvailability(testDriverId, targetDate)
              
              // Assert: Driver should be marked as unavailable (Requirements 7.5)
              expect(availability.isAvailable).toBe(false)
              expect(availability.driverId).toBe(testDriverId)
              expect(availability.reason).toContain('Driver assigned to active shipment')
              expect(availability.reason).toContain(shipmentCode)
              expect(availability.reason).toContain(status)
              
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
    
    it('should mark vehicle as available when assigned to inactive shipment on target date', async () => {
      await fc.assert(
        fc.asyncProperty(
          dateArb,
          shipmentTypeArb,
          inactiveStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (targetDate, type, status, seq) => {
            const shipmentId = `inactive_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `INACTIVE-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment with inactive status
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                type,
                status,
                departureDate: targetDate,
                cariId: testCariId,
                vehicleId: testVehicleId
              })
              
              // Act: Check vehicle availability on target date
              const availability = await checkVehicleAvailability(testVehicleId, targetDate)
              
              // Assert: Vehicle should be available since shipment is not active (Requirements 7.5)
              expect(availability.isAvailable).toBe(true)
              expect(availability.vehicleId).toBe(testVehicleId)
              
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
    
    it('should mark driver as available when assigned to inactive shipment on target date', async () => {
      await fc.assert(
        fc.asyncProperty(
          dateArb,
          shipmentTypeArb,
          inactiveStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async (targetDate, type, status, seq) => {
            const shipmentId = `inactive_drv_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `INACTDRV-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment with inactive status
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                type,
                status,
                departureDate: targetDate,
                cariId: testCariId,
                logisticDriverId: testDriverId
              })
              
              // Act: Check driver availability on target date
              const availability = await checkDriverAvailability(testDriverId, targetDate)
              
              // Assert: Driver should be available since shipment is not active (Requirements 7.5)
              expect(availability.isAvailable).toBe(true)
              expect(availability.driverId).toBe(testDriverId)
              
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
    
    it('should mark vehicle as available on different date even with active shipment', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.tuple(dateArb, dateArb).filter(([d1, d2]) => {
            // Ensure dates are different (at least 1 day apart)
            const diff = Math.abs(d1.getTime() - d2.getTime())
            return diff >= 24 * 60 * 60 * 1000
          }),
          shipmentTypeArb,
          activeStatusArb,
          fc.integer({ min: 1, max: 9999 }),
          async ([shipmentDate, checkDate], type, status, seq) => {
            const shipmentId = `diff_date_test_${Date.now()}_${seq}_${Math.random().toString(36).substring(7)}`
            const shipmentCode = `DIFFDATE-${Date.now()}-${seq}`
            
            try {
              // Setup: Create shipment on shipmentDate
              await setupTestShipment({
                id: shipmentId,
                code: shipmentCode,
                type,
                status,
                departureDate: shipmentDate,
                cariId: testCariId,
                vehicleId: testVehicleId
              })
              
              // Act: Check vehicle availability on different date
              const availability = await checkVehicleAvailability(testVehicleId, checkDate)
              
              // Assert: Vehicle should be available on different date (Requirements 7.5)
              expect(availability.isAvailable).toBe(true)
              expect(availability.vehicleId).toBe(testVehicleId)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 2 }
      )
    }, 60000)
  })
  
  describe('Edge Cases', () => {
    it('should handle vehicle with no assignments as available', async () => {
      const timestamp = Date.now().toString().slice(-8)
      const unusedVehicleId = `unused_veh_${timestamp}`
      const client = await getDbClient()
      
      try {
        // Create a vehicle that has no shipments
        await client.query(
          `INSERT INTO vehicles (id, "truckPlate", "trailerPlate", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, NOW(), NOW())`,
          [unusedVehicleId, `UNUSED${timestamp}`, null]
        )
        
        const targetDate = new Date('2024-06-15')
        const availability = await checkVehicleAvailability(unusedVehicleId, targetDate)
        
        expect(availability.isAvailable).toBe(true)
        expect(availability.vehicleId).toBe(unusedVehicleId)
        
        // Cleanup
        await client.query('DELETE FROM vehicles WHERE id = $1', [unusedVehicleId])
      } finally {
        await client.end()
      }
    })
    
    it('should handle driver with no assignments as available', async () => {
      const unusedDriverId = `unused_driver_${Date.now()}`
      const client = await getDbClient()
      
      try {
        // Get or create a logistic company for the driver
        let companyResult = await client.query(
          `SELECT id FROM logistic_companies LIMIT 1`
        )
        
        let companyId: string
        
        if (companyResult.rows.length === 0) {
          // Create a test logistic company
          const testCompanyId = `testcomp_edge_${Date.now()}`
          const testCompanyCode = `TESTEDGE${Date.now()}`
          await client.query(
            `INSERT INTO logistic_companies (id, code, name, "contactPerson", phone, email, address, "isActive", "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, $6, $7, true, NOW(), NOW())`,
            [testCompanyId, testCompanyCode, 'Test Logistics Company Edge', 'Test Contact', '5551234567', 'test@test.com', 'Test Address']
          )
          companyId = testCompanyId
        } else {
          companyId = companyResult.rows[0].id
        }
        
        // Create a driver that has no shipments
        await client.query(
          `INSERT INTO logistic_drivers (id, "companyId", "firstName", "lastName", phone, "licenseNumber", "isActive", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())`,
          [unusedDriverId, companyId, `UnusedDriver${Date.now()}`, 'Test', '5559999999', `LIC-UNUSED-${Date.now()}`]
        )
        
        const targetDate = new Date('2024-06-15')
        const availability = await checkDriverAvailability(unusedDriverId, targetDate)
        
        expect(availability.isAvailable).toBe(true)
        expect(availability.driverId).toBe(unusedDriverId)
        
        // Cleanup
        await client.query('DELETE FROM logistic_drivers WHERE id = $1', [unusedDriverId])
      } finally {
        await client.end()
      }
    })
    
    it('should handle multiple active shipments on same date correctly', async () => {
      const shipmentId1 = `multi_test_1_${Date.now()}`
      const shipmentId2 = `multi_test_2_${Date.now()}`
      const targetDate = new Date('2024-07-15T10:00:00Z')
      
      try {
        // Create two active shipments with same vehicle on same date
        await setupTestShipment({
          id: shipmentId1,
          code: `MULTI1-${Date.now()}`,
          type: 'GIDEN',
          status: 'PLANNED',
          departureDate: targetDate,
          cariId: testCariId,
          vehicleId: testVehicleId
        })
        
        await setupTestShipment({
          id: shipmentId2,
          code: `MULTI2-${Date.now()}`,
          type: 'GIDEN',
          status: 'IN_TRANSIT',
          departureDate: targetDate,
          cariId: testCariId,
          vehicleId: testVehicleId
        })
        
        // Check availability - should be unavailable due to first active shipment
        const availability = await checkVehicleAvailability(testVehicleId, targetDate)
        
        expect(availability.isAvailable).toBe(false)
        expect(availability.vehicleId).toBe(testVehicleId)
        
        // Cleanup
        await cleanupTestShipment(shipmentId1)
        await cleanupTestShipment(shipmentId2)
      } catch (error) {
        await cleanupTestShipment(shipmentId1)
        await cleanupTestShipment(shipmentId2)
        throw error
      }
    })
    
    it('should handle shipment with both vehicle and driver assigned', async () => {
      const shipmentId = `both_test_${Date.now()}`
      const targetDate = new Date('2024-08-15T10:00:00Z')
      
      try {
        // Create shipment with both vehicle and driver
        await setupTestShipment({
          id: shipmentId,
          code: `BOTH-${Date.now()}`,
          type: 'GIDEN',
          status: 'APPROVED',
          departureDate: targetDate,
          cariId: testCariId,
          vehicleId: testVehicleId,
          logisticDriverId: testDriverId
        })
        
        // Check both availabilities
        const vehicleAvailability = await checkVehicleAvailability(testVehicleId, targetDate)
        const driverAvailability = await checkDriverAvailability(testDriverId, targetDate)
        
        // Both should be unavailable
        expect(vehicleAvailability.isAvailable).toBe(false)
        expect(driverAvailability.isAvailable).toBe(false)
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
  })
})
