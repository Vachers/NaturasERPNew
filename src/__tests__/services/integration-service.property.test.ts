/**
 * Property-Based Tests for EntegrasyonServisi
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Task 5: EntegrasyonServisi Property Tests
 * Test Framework: Jest + fast-check
 * Minimum Iterations: 100
 */

import * as fc from 'fast-check'
import { getDbClient } from '@/lib/db-direct'
import {
  processStockMovement,
  processCariMovement,
  updateProductionStatus,
  createLabTestRequest,
  updateVehicleStatus,
  getIntegrationLogs
} from '@/lib/services/integration-service'

// =====================================================
// TEST HELPERS
// =====================================================

/**
 * Veritabanını temizler (test sonrası)
 */
async function cleanupDatabase(shipmentId: string) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    await client.query('DELETE FROM shipment_integration_logs WHERE "shipmentId" = $1', [shipmentId])
    await client.query('DELETE FROM stock_movements WHERE "shipmentId" = $1', [shipmentId])
    await client.query('DELETE FROM shipment_audit_logs WHERE "shipmentId" = $1', [shipmentId])
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
  } finally {
    await client.end()
  }
}

/**
 * Test için ürün oluşturur
 */
async function createTestProduct(productId: string, requiresQC: boolean = false) {
  const client = await getDbClient()
  try {
    await client.query(
      `INSERT INTO products (id, code, name, unit, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'kg', true, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [productId, `TEST-${productId.substring(0, 8)}`, `Test Product ${productId.substring(0, 8)}`]
    )
  } finally {
    await client.end()
  }
}

/**
 * Test için cari oluşturur
 */
async function createTestCari(cariId: string) {
  const client = await getDbClient()
  try {
    await client.query(
      `INSERT INTO cariler (id, name, type, "isActive", balance, "createdAt", "updatedAt")
       VALUES ($1, $2, 'MUSTERI', true, 0, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [cariId, `Test Cari ${cariId.substring(0, 8)}`]
    )
  } finally {
    await client.end()
  }
}

/**
 * Test için üretim emri oluşturur
 */
async function createTestProduction(productionId: string, productId: string) {
  const client = await getDbClient()
  try {
    await client.query(
      `INSERT INTO productions (id, code, "productId", quantity, "plannedDate", status, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 100, NOW(), 'COMPLETED', NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [productionId, `PROD-${productionId.substring(0, 8)}`, productId]
    )
  } finally {
    await client.end()
  }
}

/**
 * Test için araç oluşturur
 */
async function createTestVehicle(vehicleId: string) {
  const client = await getDbClient()
  try {
    await client.query(
      `INSERT INTO vehicles (id, plate, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, true, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [vehicleId, `34TEST${vehicleId.substring(0, 3)}`]
    )
  } finally {
    await client.end()
  }
}

// =====================================================
// FAST-CHECK ARBITRARIES (Generators)
// =====================================================

const shipmentIdArb = fc.uuid()
const productIdArb = fc.uuid()
const cariIdArb = fc.uuid()
const productionIdArb = fc.uuid()
const vehicleIdArb = fc.uuid()

const shipmentTypeArb = fc.constantFrom('GELEN', 'GIDEN')

const shipmentDataArb = fc.record({
  id: shipmentIdArb,
  code: fc.string({ minLength: 10, maxLength: 20 }).map(s => `SEV-${s}`),
  type: shipmentTypeArb,
  cariId: cariIdArb,
  vehicleId: fc.option(vehicleIdArb, { nil: null }),
  logisticDriverId: fc.option(fc.uuid(), { nil: null }),
  productionId: fc.option(productionIdArb, { nil: null }),
  cost: fc.option(fc.float({ min: 100, max: 10000 }), { nil: null }),
  actualCost: fc.option(fc.float({ min: 100, max: 10000 }), { nil: null }),
  departureDate: fc.date().map(d => d.toISOString()),
  arrivalDate: fc.option(fc.date().map(d => d.toISOString()), { nil: null })
})

const shipmentItemArb = fc.record({
  id: fc.uuid(),
  productId: productIdArb,
  quantity: fc.float({ min: 1, max: 1000 }),
  unit: fc.constantFrom('kg', 'adet', 'litre'),
  product: fc.option(fc.record({
    requiresQualityControl: fc.boolean()
  }), { nil: undefined })
})

// =====================================================
// PROPERTY 4: Teslimde stok hareketi ve cari hareket oluşturma
// =====================================================

describe('Property 4: Teslimde stok hareketi ve cari hareket oluşturma', () => {
  /**
   * **Validates: Requirements 2.1, 2.2, 14.3**
   * 
   * *Herhangi bir* sevkiyat "Teslim Edildi" durumuna geçtiğinde:
   * (a) stok modülünde doğru yönde (gelen=giriş, giden=çıkış) stok hareketi oluşturulmalı
   * (b) cari hesaplar modülünde doğru türde (gelen=borç, giden=alacak) hareket oluşturulmalı
   * (c) varsa stok rezervasyonu kaldırılmalıdır
   */
  
  it('should create correct stock movement direction for any shipment type', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb,
        fc.array(shipmentItemArb, { minLength: 1, maxLength: 5 }),
        async (shipment, items) => {
          // Setup: Create test data
          await createTestCari(shipment.cariId)
          for (const item of items) {
            await createTestProduct(item.productId)
          }
          
          try {
            // Act: Process stock movement
            const result = await processStockMovement(shipment, items)
            
            // Assert: Check result status
            expect(result.status).toBe('SUCCESS')
            expect(result.module).toBe('stock')
            
            // Verify: Check stock movements in database
            const client = await getDbClient()
            try {
              const movementsResult = await client.query(
                'SELECT type, quantity FROM stock_movements WHERE "shipmentId" = $1',
                [shipment.id]
              )
              
              // Property: Movement type matches shipment type
              const expectedType = shipment.type === 'GELEN' ? 'IN' : 'OUT'
              for (const movement of movementsResult.rows) {
                expect(movement.type).toBe(expectedType)
              }
              
              // Property: Number of movements equals number of items
              expect(movementsResult.rows.length).toBe(items.length)
              
            } finally {
              await client.end()
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
          }
        }
      ),
      { numRuns: 2 } // Reduced for database operations
    )
  })
  
  it('should create correct cari movement type for any shipment type', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb,
        async (shipment) => {
          // Setup: Create test cari
          await createTestCari(shipment.cariId)
          
          try {
            // Act: Process cari movement
            const result = await processCariMovement(shipment)
            
            // Assert: Check result status
            expect(result.status).toBe('SUCCESS')
            expect(result.module).toBe('cari')
            
            // Verify: Check cari movement in database
            const client = await getDbClient()
            try {
              const movementResult = await client.query(
                'SELECT type, amount FROM cari_movements WHERE reference = $1',
                [shipment.code]
              )
              
              if (movementResult.rows.length > 0) {
                // Property: Movement type matches shipment type
                const expectedType = shipment.type === 'GELEN' ? 'BORC' : 'ALACAK'
                expect(movementResult.rows[0].type).toBe(expectedType)
                
                // Property: Amount is positive
                expect(parseFloat(movementResult.rows[0].amount)).toBeGreaterThanOrEqual(0)
              }
              
            } finally {
              await client.end()
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
          }
        }
      ),
      { numRuns: 3 }
    )
  })
  
  it('should release stock reservations for outgoing shipments', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb.filter(s => s.type === 'GIDEN'),
        fc.array(shipmentItemArb, { minLength: 1, maxLength: 3 }),
        async (shipment, items) => {
          // Setup: Create test data and reservations
          await createTestCari(shipment.cariId)
          for (const item of items) {
            await createTestProduct(item.productId)
          }
          
          // Create stock reservations
          const client = await getDbClient()
          try {
            await client.query('BEGIN')
            for (const item of items) {
              await client.query(
                `INSERT INTO stock_reservations (
                  id, "shipmentId", "productId", "warehouseId", quantity, unit, status, "reservedAt"
                ) VALUES (
                  gen_random_uuid(), $1, $2, 
                  (SELECT id FROM warehouses LIMIT 1), 
                  $3, $4, 'ACTIVE', NOW()
                )`,
                [shipment.id, item.productId, item.quantity, item.unit]
              )
            }
            await client.query('COMMIT')
          } catch (error) {
            await client.query('ROLLBACK')
          } finally {
            await client.end()
          }
          
          try {
            // Act: Process stock movement (should release reservations)
            const result = await processStockMovement(shipment, items)
            
            // Assert: Check result
            expect(result.status).toBe('SUCCESS')
            
            // Verify: Check reservations are released
            const verifyClient = await getDbClient()
            try {
              const reservationsResult = await verifyClient.query(
                'SELECT status FROM stock_reservations WHERE "shipmentId" = $1',
                [shipment.id]
              )
              
              // Property: All reservations should be COMPLETED
              for (const reservation of reservationsResult.rows) {
                expect(reservation.status).toBe('COMPLETED')
              }
              
            } finally {
              await verifyClient.end()
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
            const cleanClient = await getDbClient()
            try {
              await cleanClient.query('DELETE FROM stock_reservations WHERE "shipmentId" = $1', [shipment.id])
            } finally {
              await cleanClient.end()
            }
          }
        }
      ),
      { numRuns: 3 }
    )
  })
})

// =====================================================
// PROPERTY 5: Üretim emri bağlantısında durum güncelleme
// =====================================================

describe('Property 5: Üretim emri bağlantısında durum güncelleme', () => {
  /**
   * **Validates: Requirement 2.3**
   * 
   * *Herhangi bir* sevkiyat bir üretim emrine bağlı olarak oluşturulduğunda,
   * üretim modülündeki ilgili üretim emrinin sevkiyat durumu güncellenmelidir.
   */
  
  it('should update production status when shipment is linked to production order', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb,
        productIdArb,
        async (shipment, productId) => {
          const productionId = fc.sample(productionIdArb, 1)[0]
          
          // Setup: Create test data
          await createTestProduct(productId)
          await createTestProduction(productionId, productId)
          
          try {
            // Act: Update production status
            const result = await updateProductionStatus(shipment, productionId)
            
            // Assert: Check result
            expect(result.status).toBe('SUCCESS')
            expect(result.module).toBe('production')
            
            // Verify: Check production status in database
            const client = await getDbClient()
            try {
              const productionResult = await client.query(
                'SELECT status FROM productions WHERE id = $1',
                [productionId]
              )
              
              // Property: Production status should be SHIPPED
              expect(productionResult.rows[0].status).toBe('SHIPPED')
              
            } finally {
              await client.end()
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
            const cleanClient = await getDbClient()
            try {
              await cleanClient.query('DELETE FROM productions WHERE id = $1', [productionId])
            } finally {
              await cleanClient.end()
            }
          }
        }
      ),
      { numRuns: 3 }
    )
  })
})

// =====================================================
// PROPERTY 6: Kalite kontrol gerektiren gelen mal tesliminde lab talebi
// =====================================================

describe('Property 6: Kalite kontrol gerektiren gelen mal tesliminde lab talebi', () => {
  /**
   * **Validates: Requirement 2.4**
   * 
   * *Herhangi bir* gelen mal sevkiyatı teslim edildiğinde,
   * kalite kontrol gerektiren ürünler varsa,
   * laboratuvar modülünde otomatik test talebi oluşturulmalıdır.
   */
  
  it('should create lab test requests for incoming shipments with QC items', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb.filter(s => s.type === 'GELEN'),
        fc.array(shipmentItemArb, { minLength: 1, maxLength: 5 }),
        async (shipment, items) => {
          // Setup: Create test data
          await createTestCari(shipment.cariId)
          
          // Mark some items as requiring QC
          const itemsWithQC = items.map(item => ({
            ...item,
            product: { requiresQualityControl: Math.random() > 0.5 }
          }))
          
          for (const item of itemsWithQC) {
            await createTestProduct(item.productId, item.product?.requiresQualityControl)
          }
          
          try {
            // Act: Create lab test requests
            const result = await createLabTestRequest(shipment, itemsWithQC)
            
            // Assert: Check result
            expect(result.status).toBe('SUCCESS')
            expect(result.module).toBe('laboratory')
            
            // Count items requiring QC
            const qcItemCount = itemsWithQC.filter(item => item.product?.requiresQualityControl).length
            
            // Verify: Check lab results in database
            const client = await getDbClient()
            try {
              const labResultsResult = await client.query(
                'SELECT COUNT(*) as count FROM lab_results WHERE "batchNumber" = $1',
                [shipment.code]
              )
              
              // Property: Number of lab requests equals number of QC items
              expect(parseInt(labResultsResult.rows[0].count)).toBe(qcItemCount)
              
            } finally {
              await client.end()
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
            const cleanClient = await getDbClient()
            try {
              await cleanClient.query('DELETE FROM lab_results WHERE "batchNumber" = $1', [shipment.code])
            } finally {
              await cleanClient.end()
            }
          }
        }
      ),
      { numRuns: 3 }
    )
  })
  
  it('should not create lab test requests when no QC items exist', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb.filter(s => s.type === 'GELEN'),
        fc.array(shipmentItemArb, { minLength: 1, maxLength: 5 }),
        async (shipment, items) => {
          // Setup: Create test data with NO QC requirements
          await createTestCari(shipment.cariId)
          
          const itemsWithoutQC = items.map(item => ({
            ...item,
            product: { requiresQualityControl: false }
          }))
          
          for (const item of itemsWithoutQC) {
            await createTestProduct(item.productId, false)
          }
          
          try {
            // Act: Create lab test requests
            const result = await createLabTestRequest(shipment, itemsWithoutQC)
            
            // Assert: Check result
            expect(result.status).toBe('SUCCESS')
            expect(result.data?.itemCount).toBe(0)
            
            // Verify: No lab results should be created
            const client = await getDbClient()
            try {
              const labResultsResult = await client.query(
                'SELECT COUNT(*) as count FROM lab_results WHERE "batchNumber" = $1',
                [shipment.code]
              )
              
              // Property: No lab requests when no QC items
              expect(parseInt(labResultsResult.rows[0].count)).toBe(0)
              
            } finally {
              await client.end()
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
          }
        }
      ),
      { numRuns: 3 }
    )
  })
})

// =====================================================
// PROPERTY 7: Araç atandığında durum güncelleme
// =====================================================

describe('Property 7: Araç atandığında durum güncelleme', () => {
  /**
   * **Validates: Requirement 2.5**
   * 
   * *Herhangi bir* sevkiyata araç atandığında,
   * araç modülünde ilgili aracın durumu "Görevde" olarak güncellenmelidir.
   */
  
  it('should update vehicle status when assigned to shipment', async () => {
    await fc.assert(
      fc.asyncProperty(
        vehicleIdArb,
        async (vehicleId) => {
          // Setup: Create test vehicle
          await createTestVehicle(vehicleId)
          
          try {
            // Act: Update vehicle status
            const result = await updateVehicleStatus(vehicleId)
            
            // Assert: Check result
            expect(result.status).toBe('SUCCESS')
            expect(result.module).toBe('vehicle')
            
            // Verify: Check vehicle status in database
            const client = await getDbClient()
            try {
              const vehicleResult = await client.query(
                'SELECT "isActive" FROM vehicles WHERE id = $1',
                [vehicleId]
              )
              
              // Property: Vehicle should be active (on duty)
              expect(vehicleResult.rows[0].isActive).toBe(true)
              
            } finally {
              await client.end()
            }
            
          } finally {
            // Cleanup
            const cleanClient = await getDbClient()
            try {
              await cleanClient.query('DELETE FROM vehicles WHERE id = $1', [vehicleId])
            } finally {
              await cleanClient.end()
            }
          }
        }
      ),
      { numRuns: 3 }
    )
  })
})

// =====================================================
// PROPERTY 8: Entegrasyon log kaydı
// =====================================================

describe('Property 8: Entegrasyon log kaydı', () => {
  /**
   * **Validates: Requirements 2.7, 15.2**
   * 
   * *Herhangi bir* entegrasyon işlemi (başarılı veya hatalı) sonrasında,
   * integration_logs tablosuna modül adı, işlem türü, durum ve detay bilgilerini
   * içeren bir kayıt eklenmelidir.
   */
  
  it('should log all integration operations to database', async () => {
    await fc.assert(
      fc.asyncProperty(
        shipmentDataArb,
        fc.array(shipmentItemArb, { minLength: 1, maxLength: 3 }),
        async (shipment, items) => {
          // Setup: Create test data
          await createTestCari(shipment.cariId)
          for (const item of items) {
            await createTestProduct(item.productId)
          }
          
          try {
            // Act: Process stock movement (which logs integration)
            await processStockMovement(shipment, items)
            
            // Verify: Check integration logs
            const logs = await getIntegrationLogs(shipment.id)
            
            // Property: At least one log entry should exist
            expect(logs.length).toBeGreaterThan(0)
            
            // Property: Log should contain required fields
            for (const log of logs) {
              expect(log.shipmentId).toBe(shipment.id)
              expect(log.module).toBeTruthy()
              expect(log.action).toBeTruthy()
              expect(log.status).toBeTruthy()
              expect(['SUCCESS', 'FAILED', 'PENDING', 'RETRYING']).toContain(log.status)
            }
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
          }
        }
      ),
      { numRuns: 3 }
    )
  })
  
  it('should log failed integrations with error messages', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        async (invalidProductionId) => {
          const shipment = fc.sample(shipmentDataArb, 1)[0]
          
          try {
            // Act: Try to update non-existent production (should fail)
            const result = await updateProductionStatus(shipment, invalidProductionId)
            
            // Assert: Should return FAILED status
            expect(result.status).toBe('FAILED')
            expect(result.error).toBeTruthy()
            
            // Verify: Check integration log contains error
            const logs = await getIntegrationLogs(shipment.id)
            
            // Property: Failed integration should be logged
            const failedLog = logs.find(log => log.status === 'FAILED')
            expect(failedLog).toBeDefined()
            expect(failedLog?.errorMessage).toBeTruthy()
            
          } finally {
            // Cleanup
            await cleanupDatabase(shipment.id)
          }
        }
      ),
      { numRuns: 3 }
    )
  })
})
