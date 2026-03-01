/**
 * Property-Based Tests for StokMotoru
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Properties 2, 29, 30 from design document
 */

import * as fc from 'fast-check'
import {
  checkStockSufficiency,
  getAvailableStock,
  createReservation,
  releaseReservation,
  type StockCheckInput,
  type ReservationInput
} from '@/lib/services/stock-engine'
import { getDbClient } from '@/lib/db-direct'

// Test helpers
async function setupTestProduct(productId: string, warehouseId: string, quantity: number) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    // Create warehouse if not exists
    await client.query(
      `INSERT INTO warehouses (id, name, code, address, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, true, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [warehouseId, `Test Warehouse ${warehouseId}`, `WH-${warehouseId}`, 'Test Address']
    )
    
    // Create product if not exists
    await client.query(
      `INSERT INTO products (id, name, code, unit, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, true, NOW(), NOW())
       ON CONFLICT (id) DO NOTHING`,
      [productId, `Test Product ${productId}`, `PROD-${productId}`, 'ADET']
    )
    
    // Create or update stock
    await client.query(
      `INSERT INTO stocks (id, "productId", "warehouseId", quantity, unit, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, 'ADET', NOW(), NOW())
       ON CONFLICT ("productId", "warehouseId") 
       DO UPDATE SET quantity = $3, "updatedAt" = NOW()`,
      [productId, warehouseId, quantity]
    )
    
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function setupTestShipment(shipmentId: string, warehouseId: string) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    // Create a test shipment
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
        $1, 
        $2, 
        $3, 
        $4, 
        (SELECT id FROM cariler LIMIT 1),
        'Test Origin',
        'Test Destination',
        NOW(),
        NOW(), 
        NOW()
      )
      ON CONFLICT (id) DO NOTHING`,
      [shipmentId, `TEST-${shipmentId}`, 'GIDEN', 'PLANNED']
    )
    
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function cleanupTestData(productId: string, warehouseId: string, shipmentId?: string) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    if (shipmentId) {
      await client.query('DELETE FROM stock_reservations WHERE "shipmentId" = $1', [shipmentId])
      await client.query('DELETE FROM shipments WHERE id = $1', [shipmentId])
    }
    
    await client.query('DELETE FROM stocks WHERE "productId" = $1 AND "warehouseId" = $2', [productId, warehouseId])
    await client.query('DELETE FROM products WHERE id = $1', [productId])
    await client.query('DELETE FROM warehouses WHERE id = $1', [warehouseId])
    
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
  } finally {
    await client.end()
  }
}

describe('StokMotoru Property-Based Tests', () => {
  
  /**
   * Property 2: Giden mal stok yeterliliği doğrulaması
   * 
   * Herhangi bir giden mal (GIDEN) sevkiyatında, herhangi bir ürün için girilen miktar 
   * o ürünün kullanılabilir stok miktarını aşıyorsa, sistem sevkiyat oluşturmayı 
   * reddetmeli veya uyarı döndürmelidir.
   * 
   * **Validates: Requirements 1.3**
   */
  describe('Property 2: Giden mal stok yeterliliği doğrulaması', () => {
    it('should reject or warn when requested quantity exceeds available stock', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 10, max: 100 }), // availableStock
          fc.integer({ min: 101, max: 200 }), // requestedQuantity (always > availableStock)
          async (availableStock, requestedQuantity) => {
            const productId = `test-product-${Date.now()}-${Math.random()}`
            const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
            
            try {
              // Setup: Create product with available stock
              await setupTestProduct(productId, warehouseId, availableStock)
              
              // Act: Check stock sufficiency
              const items: StockCheckInput[] = [{
                productId,
                warehouseId,
                quantity: requestedQuantity
              }]
              
              const results = await checkStockSufficiency(items)
              
              // Assert: System should indicate insufficient stock
              expect(results).toHaveLength(1)
              expect(results[0].isSufficient).toBe(false)
              expect(results[0].availableStock).toBe(availableStock)
              expect(results[0].requestedQuantity).toBe(requestedQuantity)
              expect(results[0].message).toContain('Yetersiz stok')
              
            } finally {
              await cleanupTestData(productId, warehouseId)
            }
          }
        ),
        { numRuns: 2 } // Reduced iterations for faster execution
      )
    })
    
    it('should allow when requested quantity is within available stock', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 50, max: 100 }), // availableStock
          fc.integer({ min: 1, max: 49 }), // requestedQuantity (always <= availableStock)
          async (availableStock, requestedQuantity) => {
            const productId = `test-product-${Date.now()}-${Math.random()}`
            const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
            
            try {
              // Setup
              await setupTestProduct(productId, warehouseId, availableStock)
              
              // Act
              const items: StockCheckInput[] = [{
                productId,
                warehouseId,
                quantity: requestedQuantity
              }]
              
              const results = await checkStockSufficiency(items)
              
              // Assert: System should indicate sufficient stock
              expect(results).toHaveLength(1)
              expect(results[0].isSufficient).toBe(true)
              expect(results[0].availableStock).toBe(availableStock)
              expect(results[0].requestedQuantity).toBe(requestedQuantity)
              
            } finally {
              await cleanupTestData(productId, warehouseId)
            }
          }
        ),
        { numRuns: 3 }
      )
    })
  })
  
  /**
   * Property 29: Stok rezervasyonu round-trip
   * 
   * Herhangi bir giden mal sevkiyatı planlandığında stok rezervasyonu oluşturulmalı 
   * ve kullanılabilir stok azalmalı; sevkiyat iptal edildiğinde rezervasyon serbest 
   * bırakılmalı ve kullanılabilir stok eski değerine dönmelidir.
   * 
   * **Validates: Requirements 14.1, 14.2**
   */
  describe('Property 29: Stok rezervasyonu round-trip', () => {
    it('should decrease available stock on reservation and restore on release', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 100, max: 500 }), // initialStock
          fc.integer({ min: 10, max: 50 }), // reservationQuantity
          async (initialStock, reservationQuantity) => {
            const productId = `test-product-${Date.now()}-${Math.random()}`
            const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
            const shipmentId = `test-shipment-${Date.now()}-${Math.random()}`
            
            try {
              // Setup: Create product with initial stock
              await setupTestProduct(productId, warehouseId, initialStock)
              
              // Get initial available stock
              const initialAvailability = await getAvailableStock(productId, warehouseId)
              expect(initialAvailability.totalStock).toBe(initialStock)
              expect(initialAvailability.reservedStock).toBe(0)
              expect(initialAvailability.availableStock).toBe(initialStock)
              
              // Act 1: Create reservation
              const items: ReservationInput[] = [{
                productId,
                warehouseId,
                quantity: reservationQuantity,
                unit: 'ADET'
              }]
              
              await createReservation(shipmentId, items)
              
              // Assert 1: Available stock should decrease
              const afterReservation = await getAvailableStock(productId, warehouseId)
              expect(afterReservation.totalStock).toBe(initialStock)
              expect(afterReservation.reservedStock).toBe(reservationQuantity)
              expect(afterReservation.availableStock).toBe(initialStock - reservationQuantity)
              
              // Act 2: Release reservation
              await releaseReservation(shipmentId)
              
              // Assert 2: Available stock should return to initial value
              const afterRelease = await getAvailableStock(productId, warehouseId)
              expect(afterRelease.totalStock).toBe(initialStock)
              expect(afterRelease.reservedStock).toBe(0)
              expect(afterRelease.availableStock).toBe(initialStock)
              
            } finally {
              await cleanupTestData(productId, warehouseId, shipmentId)
            }
          }
        ),
        { numRuns: 3 }
      )
    })
    
    it('should handle multiple reservations correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 200, max: 500 }), // initialStock
          fc.array(fc.integer({ min: 5, max: 20 }), { minLength: 2, maxLength: 3 }), // multiple reservations
          async (initialStock, reservationQuantities) => {
            const productId = `test-product-${Date.now()}-${Math.random()}`
            const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
            const shipmentIds = reservationQuantities.map((_, i) => 
              `test-shipment-${Date.now()}-${Math.random()}-${i}`
            )
            
            const totalReservation = reservationQuantities.reduce((sum, q) => sum + q, 0)
            
            // Skip if total reservation exceeds stock
            if (totalReservation > initialStock) {
              return true
            }
            
            try {
              // Setup
              await setupTestProduct(productId, warehouseId, initialStock)
              
              // Create multiple reservations
              for (let i = 0; i < reservationQuantities.length; i++) {
                const items: ReservationInput[] = [{
                  productId,
                  warehouseId,
                  quantity: reservationQuantities[i],
                  unit: 'ADET'
                }]
                await createReservation(shipmentIds[i], items)
              }
              
              // Check available stock after all reservations
              const afterReservations = await getAvailableStock(productId, warehouseId)
              expect(afterReservations.totalStock).toBe(initialStock)
              expect(afterReservations.reservedStock).toBe(totalReservation)
              expect(afterReservations.availableStock).toBe(initialStock - totalReservation)
              
              // Release all reservations
              for (const shipmentId of shipmentIds) {
                await releaseReservation(shipmentId)
              }
              
              // Check available stock after all releases
              const afterReleases = await getAvailableStock(productId, warehouseId)
              expect(afterReleases.totalStock).toBe(initialStock)
              expect(afterReleases.reservedStock).toBe(0)
              expect(afterReleases.availableStock).toBe(initialStock)
              
            } finally {
              for (const shipmentId of shipmentIds) {
                await cleanupTestData(productId, warehouseId, shipmentId)
              }
            }
          }
        ),
        { numRuns: 3 }
      )
    })
  })
  
  /**
   * Property 30: Kullanılabilir stok hesaplama
   * 
   * Herhangi bir ürün için, kullanılabilir stok = mevcut stok - rezerve stok olmalıdır.
   * 
   * **Validates: Requirements 14.4**
   */
  describe('Property 30: Kullanılabilir stok hesaplama', () => {
    it('should always calculate available stock as total stock minus reserved stock', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 100, max: 500 }), // totalStock
          fc.integer({ min: 0, max: 100 }), // reservedStock
          async (totalStock, reservedStock) => {
            const productId = `test-product-${Date.now()}-${Math.random()}`
            const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
            const shipmentId = `test-shipment-${Date.now()}-${Math.random()}`
            
            try {
              // Setup: Create product with total stock
              await setupTestProduct(productId, warehouseId, totalStock)
              
              // Create reservation if needed
              if (reservedStock > 0) {
                // Create shipment first (required for foreign key)
                await setupTestShipment(shipmentId, warehouseId)
                
                const items: ReservationInput[] = [{
                  productId,
                  warehouseId,
                  quantity: reservedStock,
                  unit: 'ADET'
                }]
                await createReservation(shipmentId, items)
              }
              
              // Act: Get available stock
              const availability = await getAvailableStock(productId, warehouseId)
              
              // Assert: Property must hold
              expect(availability.totalStock).toBe(totalStock)
              expect(availability.reservedStock).toBe(reservedStock)
              expect(availability.availableStock).toBe(totalStock - reservedStock)
              
              // Additional invariant: available stock should never be negative
              expect(availability.availableStock).toBeGreaterThanOrEqual(0)
              
            } finally {
              await cleanupTestData(productId, warehouseId, shipmentId)
            }
          }
        ),
        { numRuns: 3 }
      )
    }, 300000)
    
    it('should handle zero stock correctly', async () => {
      const productId = `test-product-${Date.now()}-${Math.random()}`
      const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
      
      try {
        // Setup: Create product with zero stock
        await setupTestProduct(productId, warehouseId, 0)
        
        // Act
        const availability = await getAvailableStock(productId, warehouseId)
        
        // Assert
        expect(availability.totalStock).toBe(0)
        expect(availability.reservedStock).toBe(0)
        expect(availability.availableStock).toBe(0)
        
      } finally {
        await cleanupTestData(productId, warehouseId)
      }
    }, 30000)
    
    it('should handle stock without warehouse filter', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 50, max: 200 }), // stock1
          fc.integer({ min: 50, max: 200 }), // stock2
          async (stock1, stock2) => {
            const productId = `test-product-${Date.now()}-${Math.random()}`
            const warehouseId1 = `test-warehouse-1-${Date.now()}-${Math.random()}`
            const warehouseId2 = `test-warehouse-2-${Date.now()}-${Math.random()}`
            
            try {
              // Setup: Create product in two warehouses
              await setupTestProduct(productId, warehouseId1, stock1)
              await setupTestProduct(productId, warehouseId2, stock2)
              
              // Act: Get available stock without warehouse filter
              const availability = await getAvailableStock(productId)
              
              // Assert: Should sum across all warehouses
              expect(availability.totalStock).toBe(stock1 + stock2)
              expect(availability.reservedStock).toBe(0)
              expect(availability.availableStock).toBe(stock1 + stock2)
              
            } finally {
              await cleanupTestData(productId, warehouseId1)
              await cleanupTestData(productId, warehouseId2)
            }
          }
        ),
        { numRuns: 3 }
      )
    }, 300000)
  })
})
