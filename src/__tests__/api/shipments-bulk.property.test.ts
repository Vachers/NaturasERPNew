/**
 * Property-Based Tests for Bulk Shipment Operations
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 25 from design document
 */

import * as fc from 'fast-check'
import { bulkChangeStatus } from '@/lib/services/shipment-service'
import { getDbClient } from '@/lib/db-direct'

// Test helpers
async function setupTestShipments(count: number): Promise<string[]> {
  const client = await getDbClient()
  const shipmentIds: string[]= []
  
  try {
    await client.query('BEGIN')
    
    // Get existing cari
    const existingCari = await client.query('SELECT id FROM cariler LIMIT 1')
    if (existingCari.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    const cariId = existingCari.rows[0].id
    
    // Create shipments
    for (let i = 0; i < count; i++) {
      const shipmentId = `bulk_test_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
      const uniqueCode = `BULK-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 8)}`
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
          $1, $2, $3, $4, $5, $6, $7, NOW(), NOW(), NOW()
        )`,
        [
          shipmentId,
          uniqueCode,
          'GIDEN',
          'PLANNED',
          cariId,
          'Test Origin',
          'Test Destination'
        ]
      )
      shipmentIds.push(shipmentId)
      // Small delay to ensure unique timestamps
      await new Promise(resolve => setTimeout(resolve, 1))
    }
    
    await client.query('COMMIT')
    return shipmentIds
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function setupShipmentWithInvalidState(shipmentId: string): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Get existing cari
    const existingCari = await client.query('SELECT id FROM cariler LIMIT 1')
    if (existingCari.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    const cariId = existingCari.rows[0].id
    
    // Create shipment in DELIVERED state (cannot transition to IN_TRANSIT)
    const uniqueCode = `INVALID-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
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
        $1, $2, $3, $4, $5, $6, $7, NOW(), NOW(), NOW()
      )`,
      [
        shipmentId,
        uniqueCode,
        'GIDEN',
        'DELIVERED',
        cariId,
        'Test Origin',
        'Test Destination'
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

async function cleanupTestShipments(shipmentIds: string[]) {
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

// Arbitraries
const validStatusArb = fc.constantFrom(
  'PLANNED',
  'APPROVED',
  'IN_TRANSIT',
  'DELIVERED'
)

const userIdArb = fc.uuid()

describe('Bulk Shipment Operations Property Tests', () => {
  /**
   * Property 25: Toplu işlem hata toleransı
   * **Validates: Requirements 10.3, 10.4**
   * 
   * Herhangi bir toplu durum güncelleme işleminde:
   * - Bir sevkiyat hata verirse diğer sevkiyatlar işlenmeye devam etmeli
   * - Sonuçta başarılı ve hatalı sevkiyatların listesi dönmeli
   */
  describe('Property 25: Toplu işlem hata toleransı', () => {
    it('should continue processing when one shipment fails', async () => {
      const allShipmentIds: string[] = []
      
      try {
        // Setup 2 valid shipments
        const validIds = await setupTestShipments(2)
        allShipmentIds.push(...validIds)
        
        // Setup one invalid shipment (DELIVERED cannot transition to most states)
        const invalidId = `invalid_${Date.now()}_${Math.random().toString(36).substring(7)}`
        await setupShipmentWithInvalidState(invalidId)
        allShipmentIds.push(invalidId)
        
        // Mix valid and invalid IDs
        const mixedIds = [validIds[0], invalidId, validIds[1]]
        const userId = 'test-user-id'
        
        // Perform bulk operation (Requirements 10.3, 10.4)
        const result = await bulkChangeStatus(mixedIds, 'APPROVED', userId)
        
        // Should have both successful and failed results
        expect(result.successful.length).toBeGreaterThan(0)
        expect(result.failed.length).toBeGreaterThan(0)
        
        // Total should equal input count
        expect(result.successful.length + result.failed.length).toBe(mixedIds.length)
        
        // Invalid shipment should be in failed list
        const failedIds = result.failed.map(f => f.shipmentId)
        expect(failedIds).toContain(invalidId)
        
        // Valid shipments should be in successful list
        const successfulIds = result.successful.map(s => s.id)
        for (const validId of validIds) {
          expect(successfulIds).toContain(validId)
        }
        
        // Cleanup
        await cleanupTestShipments(allShipmentIds)
      } catch (error) {
        await cleanupTestShipments(allShipmentIds)
        throw error
      }
    }, 30000)
    
    it('should return all successful when no errors occur', async () => {
      let shipmentIds: string[] = []
      
      try {
        // Setup 2 valid shipments
        shipmentIds = await setupTestShipments(2)
        const userId = 'test-user-id'
        
        // Perform bulk operation with valid transition (PLANNED -> APPROVED)
        const result = await bulkChangeStatus(shipmentIds, 'APPROVED', userId)
        
        // All should be successful
        expect(result.successful.length).toBe(2)
        expect(result.failed.length).toBe(0)
        
        // All IDs should be in successful list
        const successfulIds = result.successful.map(s => s.id)
        for (const id of shipmentIds) {
          expect(successfulIds).toContain(id)
        }
        
        // Cleanup
        await cleanupTestShipments(shipmentIds)
      } catch (error) {
        await cleanupTestShipments(shipmentIds)
        throw error
      }
    }, 30000)
    
    it('should return all failed when all shipments have errors', async () => {
      const allShipmentIds: string[] = []
      
      try {
        // Setup 2 invalid shipments (DELIVERED state)
        for (let i = 0; i < 2; i++) {
          const invalidId = `all_invalid_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
          await setupShipmentWithInvalidState(invalidId)
          allShipmentIds.push(invalidId)
          await new Promise(resolve => setTimeout(resolve, 2))
        }
        
        const userId = 'test-user-id'
        
        // Try to transition DELIVERED -> PLANNED (invalid transition)
        const result = await bulkChangeStatus(allShipmentIds, 'PLANNED', userId)
        
        // All should fail
        expect(result.successful.length).toBe(0)
        expect(result.failed.length).toBe(2)
        
        // All IDs should be in failed list
        const failedIds = result.failed.map(f => f.shipmentId)
        for (const id of allShipmentIds) {
          expect(failedIds).toContain(id)
        }
        
        // Each failure should have an error message
        for (const failure of result.failed) {
          expect(failure.error).toBeDefined()
          expect(failure.error.length).toBeGreaterThan(0)
        }
        
        // Cleanup
        await cleanupTestShipments(allShipmentIds)
      } catch (error) {
        await cleanupTestShipments(allShipmentIds)
        throw error
      }
    }, 30000)
    
    it('should handle empty shipment list gracefully', async () => {
      const userId = 'test-user-id'
      
      // Perform bulk operation with empty list
      const result = await bulkChangeStatus([], 'APPROVED', userId)
      
      // Should return empty results
      expect(result.successful.length).toBe(0)
      expect(result.failed.length).toBe(0)
    })
    
    it('should handle non-existent shipment IDs', async () => {
      const nonExistentIds = [
        'non_existent_1',
        'non_existent_2'
      ]
      const userId = 'test-user-id'
      
      // Perform bulk operation with non-existent IDs
      const result = await bulkChangeStatus(nonExistentIds, 'APPROVED', userId)
      
      // All should fail
      expect(result.successful.length).toBe(0)
      expect(result.failed.length).toBe(nonExistentIds.length)
      
      // Each should have error message
      for (const failure of result.failed) {
        expect(failure.error).toBeDefined()
        expect(failure.error).toContain('bulunamadı')
      }
    })
  })
})
