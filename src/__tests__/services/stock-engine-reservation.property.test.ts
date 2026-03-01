/**
 * Property-Based Test: Stock Reservation Round-Trip
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Property 29: Stok rezervasyonu round-trip
 * 
 * Herhangi bir giden mal sevkiyatı planlandığında stok rezervasyonu oluşturulmalı 
 * ve kullanılabilir stok azalmalı; sevkiyat iptal edildiğinde rezervasyon serbest 
 * bırakılmalı ve kullanılabilir stok eski değerine dönmelidir.
 * 
 * **Validates: Requirements 14.1, 14.2**
 */

import * as fc from 'fast-check'
import {
  getAvailableStock,
  createReservation,
  releaseReservation,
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

async function cleanupTestData(productId: string, warehouseId: string, shipmentId?: string) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    if (shipmentId) {
      await client.query('DELETE FROM stock_reservations WHERE "shipmentId" = $1', [shipmentId])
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

describe('Property 29: Stok Rezervasyonu Round-Trip', () => {
  
  /**
   * Core round-trip property: Creating and releasing a reservation should restore available stock
   */
  it('should restore available stock to original value after reservation and release', async () => {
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
            
            // Step 1: Get initial available stock
            const initialAvailability = await getAvailableStock(productId, warehouseId)
            expect(initialAvailability.totalStock).toBe(initialStock)
            expect(initialAvailability.reservedStock).toBe(0)
            expect(initialAvailability.availableStock).toBe(initialStock)
            
            // Step 2: Create reservation
            const items: ReservationInput[] = [{
              productId,
              warehouseId,
              quantity: reservationQuantity,
              unit: 'ADET'
            }]
            
            await createReservation(shipmentId, items)
            
            // Step 3: Verify available stock decreased
            const afterReservation = await getAvailableStock(productId, warehouseId)
            expect(afterReservation.totalStock).toBe(initialStock)
            expect(afterReservation.reservedStock).toBe(reservationQuantity)
            expect(afterReservation.availableStock).toBe(initialStock - reservationQuantity)
            
            // Step 4: Release reservation
            await releaseReservation(shipmentId)
            
            // Step 5: Verify available stock returned to initial value (ROUND-TRIP PROPERTY)
            const afterRelease = await getAvailableStock(productId, warehouseId)
            expect(afterRelease.totalStock).toBe(initialStock)
            expect(afterRelease.reservedStock).toBe(0)
            expect(afterRelease.availableStock).toBe(initialStock)
            
          } finally {
            await cleanupTestData(productId, warehouseId, shipmentId)
          }
        }
      ),
      { numRuns: 2 } // Reduced for faster execution
    )
  })
  
  /**
   * Multiple reservations round-trip property
   */
  it('should handle multiple reservations and releases correctly', async () => {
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
            
            // Get initial state
            const initial = await getAvailableStock(productId, warehouseId)
            expect(initial.availableStock).toBe(initialStock)
            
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
            
            // Verify all reservations are active
            const afterReservations = await getAvailableStock(productId, warehouseId)
            expect(afterReservations.totalStock).toBe(initialStock)
            expect(afterReservations.reservedStock).toBe(totalReservation)
            expect(afterReservations.availableStock).toBe(initialStock - totalReservation)
            
            // Release all reservations
            for (const shipmentId of shipmentIds) {
              await releaseReservation(shipmentId)
            }
            
            // Verify round-trip: available stock returned to initial value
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
  
  /**
   * Partial release property: Releasing some reservations should correctly update available stock
   */
  it('should correctly update available stock when releasing partial reservations', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 300, max: 500 }), // initialStock
        fc.array(fc.integer({ min: 10, max: 30 }), { minLength: 3, maxLength: 4 }), // multiple reservations
        fc.integer({ min: 1, max: 2 }), // number of reservations to release
        async (initialStock, reservationQuantities, releaseCount) => {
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
            
            // Create all reservations
            for (let i = 0; i < reservationQuantities.length; i++) {
              const items: ReservationInput[] = [{
                productId,
                warehouseId,
                quantity: reservationQuantities[i],
                unit: 'ADET'
              }]
              await createReservation(shipmentIds[i], items)
            }
            
            // Release some reservations
            const releasedQuantity = reservationQuantities
              .slice(0, releaseCount)
              .reduce((sum, q) => sum + q, 0)
            
            for (let i = 0; i < releaseCount; i++) {
              await releaseReservation(shipmentIds[i])
            }
            
            // Verify partial release: available stock increased by released amount
            const afterPartialRelease = await getAvailableStock(productId, warehouseId)
            const remainingReservation = totalReservation - releasedQuantity
            
            expect(afterPartialRelease.totalStock).toBe(initialStock)
            expect(afterPartialRelease.reservedStock).toBe(remainingReservation)
            expect(afterPartialRelease.availableStock).toBe(initialStock - remainingReservation)
            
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
  
  /**
   * Idempotency property: Releasing the same reservation multiple times should be safe
   */
  it('should handle duplicate release calls idempotently', async () => {
    const productId = `test-product-${Date.now()}-${Math.random()}`
    const warehouseId = `test-warehouse-${Date.now()}-${Math.random()}`
    const shipmentId = `test-shipment-${Date.now()}-${Math.random()}`
    const initialStock = 100
    const reservationQuantity = 20
    
    try {
      // Setup
      await setupTestProduct(productId, warehouseId, initialStock)
      
      // Create reservation
      const items: ReservationInput[] = [{
        productId,
        warehouseId,
        quantity: reservationQuantity,
        unit: 'ADET'
      }]
      await createReservation(shipmentId, items)
      
      // Release once
      await releaseReservation(shipmentId)
      
      const afterFirstRelease = await getAvailableStock(productId, warehouseId)
      expect(afterFirstRelease.availableStock).toBe(initialStock)
      
      // Release again (should be idempotent)
      await releaseReservation(shipmentId)
      
      const afterSecondRelease = await getAvailableStock(productId, warehouseId)
      expect(afterSecondRelease.availableStock).toBe(initialStock)
      expect(afterSecondRelease.reservedStock).toBe(0)
      
    } finally {
      await cleanupTestData(productId, warehouseId, shipmentId)
    }
  })
})
