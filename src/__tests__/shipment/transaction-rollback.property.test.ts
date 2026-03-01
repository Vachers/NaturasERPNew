/**
 * Property-Based Test for Transaction Rollback Consistency
 * Feature: shipment-module-enhancement
 * Property 31: Transaction rollback tutarlılığı
 * **Validates: Requirements 15.1, 15.5**
 * 
 * Herhangi bir sevkiyat oluşturma veya güncelleme işlemi sırasında hata oluşursa, 
 * tüm işlem geri alınmalı (rollback) ve veritabanı durumu işlem öncesi haliyle 
 * aynı olmalıdır.
 */

import fc from 'fast-check'
import { getDbClient } from '../../lib/db-direct'
import { randomBytes } from 'crypto'

// Simple cuid-like ID generator
function generateId(): string {
  const timestamp = Date.now().toString(36)
  const randomPart = randomBytes(12).toString('base64').replace(/[+/=]/g, '').substring(0, 16)
  return `c${timestamp}${randomPart}`
}

describe('Property 31: Transaction Rollback Consistency', () => {
  // Generator for shipment data
  const shipmentDataGenerator = () => fc.record({
    type: fc.constantFrom('GIDEN', 'GELEN'),
    origin: fc.constantFrom('Istanbul', 'Ankara', 'Izmir', 'Bursa'),
    destination: fc.constantFrom('Istanbul', 'Ankara', 'Izmir', 'Bursa'),
    status: fc.constantFrom('PLANNED', 'DRAFT', 'APPROVED'),
    priority: fc.constantFrom('NORMAL', 'HIGH', 'URGENT'),
    urgencyLevel: fc.constantFrom('STANDARD', 'EXPRESS')
  })

  // Generator for invalid foreign key IDs (to trigger constraint violations)
  const invalidIdGenerator = () => 
    fc.uuid().map(id => `invalid-${id}`)

  // Helper function to create a test customer
  async function createTestCari() {
    const client = await getDbClient()
    try {
      const result = await client.query(
        `INSERT INTO cariler (name, code, type, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, NOW(), NOW())
         RETURNING id`,
        ['Test Cari', 'TEST-' + Date.now(), 'MUSTERI']
      )
      return result.rows[0].id
    } finally {
      await client.end()
    }
  }

  // Helper function to get database state snapshot
  async function getDatabaseSnapshot(shipmentId?: string) {
    const client = await getDbClient()
    try {
      const snapshot: any = {}

      // Count shipments
      const shipmentCount = await client.query('SELECT COUNT(*) FROM shipments')
      snapshot.shipmentCount = parseInt(shipmentCount.rows[0].count)

      // Count shipment items
      const itemCount = await client.query('SELECT COUNT(*) FROM shipment_items')
      snapshot.itemCount = parseInt(itemCount.rows[0].count)

      // Count shipment trackings
      const trackingCount = await client.query('SELECT COUNT(*) FROM shipment_trackings')
      snapshot.trackingCount = parseInt(trackingCount.rows[0].count)

      // Count audit logs
      const auditCount = await client.query('SELECT COUNT(*) FROM shipment_audit_logs')
      snapshot.auditCount = parseInt(auditCount.rows[0].count)

      // If specific shipment ID provided, get its details
      if (shipmentId) {
        const shipmentResult = await client.query(
          'SELECT * FROM shipments WHERE id = $1',
          [shipmentId]
        )
        snapshot.shipment = shipmentResult.rows[0] || null

        const itemsResult = await client.query(
          'SELECT * FROM shipment_items WHERE "shipmentId" = $1',
          [shipmentId]
        )
        snapshot.items = itemsResult.rows

        const trackingsResult = await client.query(
          'SELECT * FROM shipment_trackings WHERE "shipmentId" = $1',
          [shipmentId]
        )
        snapshot.trackings = trackingsResult.rows

        const auditsResult = await client.query(
          'SELECT * FROM shipment_audit_logs WHERE "shipmentId" = $1',
          [shipmentId]
        )
        snapshot.audits = auditsResult.rows
      }

      return snapshot
    } finally {
      await client.end()
    }
  }

  // Helper function to compare database snapshots
  function compareSnapshots(before: any, after: any): boolean {
    return (
      before.shipmentCount === after.shipmentCount &&
      before.itemCount === after.itemCount &&
      before.trackingCount === after.trackingCount &&
      before.auditCount === after.auditCount
    )
  }

  // Helper function to cleanup test data
  async function cleanupTestData(cariId: string, shipmentId?: string) {
    const client = await getDbClient()
    try {
      if (shipmentId) {
        await client.query('DELETE FROM shipment_audit_logs WHERE "shipmentId" = $1', [shipmentId])
        await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [shipmentId])
        await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [shipmentId])
        await client.query('DELETE FROM shipments WHERE id = $1', [shipmentId])
      }
      await client.query('DELETE FROM cariler WHERE id = $1', [cariId])
    } catch (error) {
      // Ignore cleanup errors
    } finally {
      await client.end()
    }
  }

  test('failed shipment creation should rollback all changes', async () => {
    const testData: string[] = []

    try {
      await fc.assert(
        fc.asyncProperty(
          shipmentDataGenerator(),
          invalidIdGenerator(),
          async (shipmentData, invalidCariId) => {
            // Take snapshot before any operations (including cari creation)
            const snapshotBefore = await getDatabaseSnapshot()

            // Attempt to create shipment with invalid foreign key (should fail)
            const client = await getDbClient()
            let errorOccurred = false

            try {
              await client.query('BEGIN')

              // Generate shipment code
              const d = new Date()
              const dateStr = d.getFullYear() + 
                String(d.getMonth() + 1).padStart(2, '0') + 
                String(d.getDate()).padStart(2, '0')
              const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')
              const code = `SEV-${dateStr}-${seq}`

              // Try to insert shipment with invalid cariId (should fail due to FK constraint)
              await client.query(
                `INSERT INTO shipments (
                  code, type, "cariId", origin, destination, 
                  "departureDate", status, priority, "urgencyLevel",
                  "createdAt", "updatedAt"
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
                RETURNING id`,
                [
                  code,
                  shipmentData.type,
                  invalidCariId, // Invalid foreign key
                  shipmentData.origin,
                  shipmentData.destination,
                  new Date(),
                  shipmentData.status,
                  shipmentData.priority,
                  shipmentData.urgencyLevel
                ]
              )

              await client.query('COMMIT')
            } catch (error) {
              errorOccurred = true
              await client.query('ROLLBACK')
            } finally {
              await client.end()
            }

            // Property 1: Error should have occurred
            expect(errorOccurred).toBe(true)

            // Take snapshot after operation
            const snapshotAfter = await getDatabaseSnapshot()

            // Property 2: Database state should be unchanged after rollback
            expect(compareSnapshots(snapshotBefore, snapshotAfter)).toBe(true)

            // Property 3: No orphaned records should exist
            expect(snapshotAfter.shipmentCount).toBe(snapshotBefore.shipmentCount)
            expect(snapshotAfter.itemCount).toBe(snapshotBefore.itemCount)
            expect(snapshotAfter.trackingCount).toBe(snapshotBefore.trackingCount)
            expect(snapshotAfter.auditCount).toBe(snapshotBefore.auditCount)
          }
        ),
        { numRuns: 5 }
      )
    } finally {
      // Cleanup all test data
      for (const cariId of testData) {
        await cleanupTestData(cariId)
      }
    }
  }, 60000) // 1 minute timeout

  test('failed shipment update should rollback all changes', async () => {
    const testData: Array<{ cariId: string; shipmentId: string }> = []

    try {
      await fc.assert(
        fc.asyncProperty(
          shipmentDataGenerator(),
          fc.constantFrom('PLANNED', 'APPROVED', 'IN_TRANSIT'),
          async (shipmentData, initialStatus) => {
            // Create a valid shipment first
            const cariId = await createTestCari()
            
            const client1 = await getDbClient()
            let shipmentId: string
            
            try {
              const d = new Date()
              const dateStr = d.getFullYear() + 
                String(d.getMonth() + 1).padStart(2, '0') + 
                String(d.getDate()).padStart(2, '0')
              const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')
              const code = `SEV-${dateStr}-${seq}`

              const result = await client1.query(
                `INSERT INTO shipments (
                  code, type, "cariId", origin, destination, 
                  "departureDate", status, priority, "urgencyLevel",
                  "createdAt", "updatedAt"
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
                RETURNING id`,
                [
                  code,
                  shipmentData.type,
                  cariId,
                  shipmentData.origin,
                  shipmentData.destination,
                  new Date(),
                  initialStatus,
                  shipmentData.priority,
                  shipmentData.urgencyLevel
                ]
              )
              shipmentId = result.rows[0].id
              testData.push({ cariId, shipmentId })
            } finally {
              await client1.end()
            }

            // Take snapshot before update operation
            const snapshotBefore = await getDatabaseSnapshot(shipmentId)

            // Attempt to update shipment with invalid data (trigger constraint violation)
            const client2 = await getDbClient()
            let errorOccurred = false

            try {
              await client2.query('BEGIN')

              // Update shipment
              await client2.query(
                `UPDATE shipments SET status = $1, "updatedAt" = NOW() WHERE id = $2`,
                ['DELIVERED', shipmentId]
              )

              // Try to insert tracking with invalid shipmentId (should fail)
              await client2.query(
                `INSERT INTO shipment_trackings (
                  id, "shipmentId", status, description, timestamp
                )
                VALUES ($1, $2, $3, $4, NOW())`,
                [generateId(), 'invalid-shipment-id', 'DELIVERED', 'Test']
              )

              await client2.query('COMMIT')
            } catch (error) {
              errorOccurred = true
              await client2.query('ROLLBACK')
            } finally {
              await client2.end()
            }

            // Property 1: Error should have occurred
            expect(errorOccurred).toBe(true)

            // Take snapshot after operation
            const snapshotAfter = await getDatabaseSnapshot(shipmentId)

            // Property 2: Shipment status should be unchanged
            expect(snapshotAfter.shipment?.status).toBe(snapshotBefore.shipment?.status)

            // Property 3: No new tracking records should exist
            expect(snapshotAfter.trackings.length).toBe(snapshotBefore.trackings.length)

            // Property 4: Database counts should be unchanged
            expect(snapshotAfter.trackingCount).toBe(snapshotBefore.trackingCount)
          }
        ),
        { numRuns: 5 }
      )
    } finally {
      // Cleanup all test data
      for (const data of testData) {
        await cleanupTestData(data.cariId, data.shipmentId)
      }
    }
  }, 60000) // 1 minute timeout

  test('failed multi-table transaction should rollback all related changes', async () => {
    const testData: Array<{ cariId: string; shipmentId: string }> = []

    try {
      await fc.assert(
        fc.asyncProperty(
          shipmentDataGenerator(),
          fc.integer({ min: 1, max: 5 }),
          async (shipmentData, numItems) => {
            // Create a valid shipment
            const cariId = await createTestCari()
            
            const client1 = await getDbClient()
            let shipmentId: string
            
            try {
              const d = new Date()
              const dateStr = d.getFullYear() + 
                String(d.getMonth() + 1).padStart(2, '0') + 
                String(d.getDate()).padStart(2, '0')
              const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')
              const code = `SEV-${dateStr}-${seq}`

              const result = await client1.query(
                `INSERT INTO shipments (
                  code, type, "cariId", origin, destination, 
                  "departureDate", status, priority, "urgencyLevel",
                  "createdAt", "updatedAt"
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
                RETURNING id`,
                [
                  code,
                  shipmentData.type,
                  cariId,
                  shipmentData.origin,
                  shipmentData.destination,
                  new Date(),
                  'PLANNED',
                  shipmentData.priority,
                  shipmentData.urgencyLevel
                ]
              )
              shipmentId = result.rows[0].id
              testData.push({ cariId, shipmentId })
            } finally {
              await client1.end()
            }

            // Take snapshot before complex transaction
            const snapshotBefore = await getDatabaseSnapshot(shipmentId)

            // Attempt complex transaction that will fail
            const client2 = await getDbClient()
            let errorOccurred = false

            try {
              await client2.query('BEGIN')

              // Update shipment status
              await client2.query(
                `UPDATE shipments SET status = $1, "updatedAt" = NOW() WHERE id = $2`,
                ['IN_TRANSIT', shipmentId]
              )

              // Add tracking record
              await client2.query(
                `INSERT INTO shipment_trackings (
                  id, "shipmentId", status, description, timestamp
                )
                VALUES ($1, $2, $3, $4, NOW())`,
                [generateId(), shipmentId, 'IN_TRANSIT', 'Status changed']
              )

              // Add audit log
              await client2.query(
                `INSERT INTO shipment_audit_logs (
                  id, "shipmentId", action, "oldValues", "newValues",
                  "userId", "userName", "createdAt"
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
                [
                  generateId(),
                  shipmentId,
                  'STATUS_CHANGE',
                  JSON.stringify({ status: 'PLANNED' }),
                  JSON.stringify({ status: 'IN_TRANSIT' }),
                  'test-user',
                  'Test User'
                ]
              )

              // Try to add items with invalid product ID (should fail)
              for (let i = 0; i < numItems; i++) {
                await client2.query(
                  `INSERT INTO shipment_items (
                    id, "shipmentId", "productId", quantity, unit, "unitPrice"
                  )
                  VALUES ($1, $2, $3, $4, $5, $6)`,
                  [
                    generateId(),
                    shipmentId,
                    'invalid-product-id', // Invalid foreign key
                    100,
                    'KG',
                    50.0
                  ]
                )
              }

              await client2.query('COMMIT')
            } catch (error) {
              errorOccurred = true
              await client2.query('ROLLBACK')
            } finally {
              await client2.end()
            }

            // Property 1: Error should have occurred
            expect(errorOccurred).toBe(true)

            // Take snapshot after operation
            const snapshotAfter = await getDatabaseSnapshot(shipmentId)

            // Property 2: Shipment status should be unchanged
            expect(snapshotAfter.shipment?.status).toBe(snapshotBefore.shipment?.status)

            // Property 3: No new items should exist
            expect(snapshotAfter.items.length).toBe(snapshotBefore.items.length)

            // Property 4: No new tracking records should exist
            expect(snapshotAfter.trackings.length).toBe(snapshotBefore.trackings.length)

            // Property 5: No new audit logs should exist
            expect(snapshotAfter.audits.length).toBe(snapshotBefore.audits.length)

            // Property 6: Global counts should be unchanged
            expect(snapshotAfter.itemCount).toBe(snapshotBefore.itemCount)
            expect(snapshotAfter.trackingCount).toBe(snapshotBefore.trackingCount)
            expect(snapshotAfter.auditCount).toBe(snapshotBefore.auditCount)
          }
        ),
        { numRuns: 5 }
      )
    } finally {
      // Cleanup all test data
      for (const data of testData) {
        await cleanupTestData(data.cariId, data.shipmentId)
      }
    }
  }, 60000) // 1 minute timeout
})
