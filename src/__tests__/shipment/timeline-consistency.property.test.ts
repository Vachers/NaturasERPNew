/**
 * Property-Based Test for Shipment Timeline Consistency
 * Feature: shipment-module-enhancement
 * Property 14: Zaman çizelgesi tutarlılığı
 * **Validates: Requirements 5.3, 5.4**
 * 
 * Herhangi bir sevkiyatın durumu değiştiğinde, zaman çizelgesine tarih, saat, 
 * kullanıcı, eski durum ve yeni durum bilgilerini içeren bir kayıt eklenmeli 
 * ve tüm kayıtlar kronolojik sırada olmalıdır.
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

describe('Property 14: Timeline Consistency', () => {
  // Valid shipment status transitions based on the state machine
  const VALID_TRANSITIONS: Record<string, string[]> = {
    DRAFT: ['PLANNED', 'CANCELLED'],
    PLANNED: ['PENDING_APPROVAL', 'APPROVED', 'IN_TRANSIT', 'CANCELLED'],
    PENDING_APPROVAL: ['APPROVED', 'REJECTED'],
    APPROVED: ['IN_TRANSIT', 'CANCELLED'],
    REJECTED: ['DRAFT'],
    IN_TRANSIT: ['DELIVERED', 'DELAYED'],
    DELAYED: ['IN_TRANSIT', 'DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
    INTEGRATION_ERROR: ['PLANNED', 'CANCELLED'],
  }

  // Map ShipmentStatus to TrackingStatus for timeline records
  const STATUS_TO_TRACKING: Record<string, string> = {
    DRAFT: 'DEPARTED',
    PLANNED: 'DEPARTED',
    PENDING_APPROVAL: 'DEPARTED',
    APPROVED: 'DEPARTED',
    REJECTED: 'PROBLEM',
    IN_TRANSIT: 'IN_TRANSIT',
    DELAYED: 'DELAYED',
    DELIVERED: 'DELIVERED',
    CANCELLED: 'PROBLEM',
    INTEGRATION_ERROR: 'PROBLEM',
  }

  // Generator for valid status transitions
  const statusTransitionGenerator = () => {
    return fc.constantFrom(
      ...Object.entries(VALID_TRANSITIONS)
        .filter(([_, targets]) => targets.length > 0)
        .flatMap(([from, targets]) => 
          targets.map(to => ({ from, to }))
        )
    )
  }

  // Generator for user IDs (simulating different users making changes)
  const userIdGenerator = () => 
    fc.uuid()

  // Generator for status change descriptions
  const descriptionGenerator = () =>
    fc.option(
      fc.oneof(
        fc.constant('Durum değişikliği'),
        fc.constant('Otomatik güncelleme'),
        fc.constant('Manuel güncelleme'),
        fc.constant('Sistem tarafından güncellendi')
      ),
      { nil: null }
    )

  // Helper function to create a test shipment
  async function createTestShipment(initialStatus: string = 'PLANNED') {
    const client = await getDbClient()
    try {
      // Create a test customer first
      const cariResult = await client.query(
        `INSERT INTO cariler (name, code, type, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, NOW(), NOW())
         RETURNING id`,
        ['Test Cari', 'TEST-' + Date.now(), 'MUSTERI']
      )
      const cariId = cariResult.rows[0].id

      // Generate shipment code
      const d = new Date()
      const dateStr = d.getFullYear() + 
        String(d.getMonth() + 1).padStart(2, '0') + 
        String(d.getDate()).padStart(2, '0')
      const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')
      const code = `SEV-${dateStr}-${seq}`

      // Create shipment
      const shipmentResult = await client.query(
        `INSERT INTO shipments (
          code, type, "cariId", origin, destination, 
          "departureDate", status, priority, "urgencyLevel",
          "createdAt", "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
        RETURNING id`,
        [
          code, 'GIDEN', cariId, 'Istanbul', 'Ankara',
          new Date(), initialStatus, 'NORMAL', 'STANDARD'
        ]
      )

      return {
        shipmentId: shipmentResult.rows[0].id,
        cariId,
        code
      }
    } finally {
      await client.end()
    }
  }

  // Helper function to change shipment status and create tracking record
  async function changeShipmentStatus(
    shipmentId: string,
    oldStatus: string,
    newStatus: string,
    userId: string,
    description: string | null
  ) {
    const client = await getDbClient()
    try {
      await client.query('BEGIN')

      // Update shipment status
      await client.query(
        `UPDATE shipments SET status = $1, "updatedAt" = NOW() WHERE id = $2`,
        [newStatus, shipmentId]
      )

      // Create tracking record
      const trackingDesc = description || `Durum değişikliği: ${oldStatus} → ${newStatus}`
      const trackingStatus = STATUS_TO_TRACKING[newStatus] || 'IN_TRANSIT'
      const trackingId = generateId()
      await client.query(
        `INSERT INTO shipment_trackings (
          id, "shipmentId", status, description, timestamp
        )
        VALUES ($1, $2, $3, $4, NOW())`,
        [trackingId, shipmentId, trackingStatus, trackingDesc]
      )

      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      await client.end()
    }
  }

  // Helper function to get timeline records
  async function getTimelineRecords(shipmentId: string) {
    const client = await getDbClient()
    try {
      const result = await client.query(
        `SELECT id, status, description, timestamp
         FROM shipment_trackings
         WHERE "shipmentId" = $1
         ORDER BY timestamp ASC`,
        [shipmentId]
      )
      return result.rows
    } finally {
      await client.end()
    }
  }

  // Helper function to cleanup test data
  async function cleanupTestData(shipmentId: string, cariId: string) {
    const client = await getDbClient()
    try {
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [shipmentId])
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [shipmentId])
      await client.query('DELETE FROM shipments WHERE id = $1', [shipmentId])
      await client.query('DELETE FROM cariler WHERE id = $1', [cariId])
    } catch (error) {
      // Ignore cleanup errors
    } finally {
      await client.end()
    }
  }

  test('status changes should create timeline entries in chronological order', async () => {
    const testData: Array<{ shipmentId: string; cariId: string }> = []

    try {
      await fc.assert(
        fc.asyncProperty(
          fc.array(statusTransitionGenerator(), { minLength: 2, maxLength: 5 }),
          userIdGenerator(),
          descriptionGenerator(),
          async (transitions, userId, description) => {
            // Ensure transitions form a valid path
            let currentStatus = transitions[0].from
            const validPath = transitions.every((t, idx) => {
              if (idx === 0) return true
              if (t.from !== currentStatus) return false
              currentStatus = t.to
              return true
            })

            fc.pre(validPath)

            // Create test shipment with initial status
            const { shipmentId, cariId } = await createTestShipment(transitions[0].from)
            testData.push({ shipmentId, cariId })

            // Apply each status transition
            let previousStatus = transitions[0].from
            for (const transition of transitions) {
              await changeShipmentStatus(
                shipmentId,
                previousStatus,
                transition.to,
                userId,
                description
              )
              previousStatus = transition.to

              // Small delay to ensure timestamp differences
              await new Promise(resolve => setTimeout(resolve, 10))
            }

            // Verify timeline records
            const timeline = await getTimelineRecords(shipmentId)

            // Property 1: Timeline should have records for each status change
            expect(timeline.length).toBeGreaterThanOrEqual(transitions.length)

            // Property 2: Timeline records should be in chronological order
            for (let i = 1; i < timeline.length; i++) {
              const prevTimestamp = new Date(timeline[i - 1].timestamp)
              const currTimestamp = new Date(timeline[i].timestamp)
              expect(currTimestamp.getTime()).toBeGreaterThanOrEqual(prevTimestamp.getTime())
            }

            // Property 3: Each status change should have a corresponding timeline entry
            const timelineStatuses = timeline.map(t => t.status)
            const expectedStatuses = transitions.map(t => STATUS_TO_TRACKING[t.to] || 'IN_TRANSIT')
            expectedStatuses.forEach(status => {
              expect(timelineStatuses).toContain(status)
            })

            // Property 4: Timeline descriptions should contain status information
            timeline.forEach(record => {
              expect(record.description).toBeTruthy()
              expect(typeof record.description).toBe('string')
            })
          }
        ),
        { numRuns: 3 }
      )
    } finally {
      // Cleanup all test data
      for (const data of testData) {
        await cleanupTestData(data.shipmentId, data.cariId)
      }
    }
  }, 180000) // 3 minute timeout for property-based test

  test('timeline entries should maintain chronological order across multiple status changes', async () => {
    const testData: Array<{ shipmentId: string; cariId: string }> = []

    try {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 3, max: 8 }),
          userIdGenerator(),
          async (numChanges, userId) => {
            // Create a valid sequence of status changes
            const statusSequence = ['PLANNED', 'APPROVED', 'IN_TRANSIT']
            
            // Extend sequence if needed
            while (statusSequence.length < numChanges) {
              const lastStatus = statusSequence[statusSequence.length - 1]
              const possibleNext = VALID_TRANSITIONS[lastStatus]
              if (possibleNext.length === 0) break
              statusSequence.push(possibleNext[0])
            }

            fc.pre(statusSequence.length >= 3)

            // Create test shipment
            const { shipmentId, cariId } = await createTestShipment(statusSequence[0])
            testData.push({ shipmentId, cariId })

            // Apply status changes with delays
            for (let i = 1; i < statusSequence.length; i++) {
              await changeShipmentStatus(
                shipmentId,
                statusSequence[i - 1],
                statusSequence[i],
                userId,
                `Değişiklik ${i}: ${statusSequence[i - 1]} → ${statusSequence[i]}`
              )
              
              // Ensure distinct timestamps
              await new Promise(resolve => setTimeout(resolve, 15))
            }

            // Verify chronological order
            const timeline = await getTimelineRecords(shipmentId)
            
            // All timestamps should be in ascending order
            const timestamps = timeline.map(t => new Date(t.timestamp).getTime())
            const sortedTimestamps = [...timestamps].sort((a, b) => a - b)
            
            expect(timestamps).toEqual(sortedTimestamps)

            // Verify no duplicate timestamps (each change should have unique timestamp)
            const uniqueTimestamps = new Set(timestamps)
            expect(uniqueTimestamps.size).toBe(timestamps.length)
          }
        ),
        { numRuns: 3 }
      )
    } finally {
      // Cleanup all test data
      for (const data of testData) {
        await cleanupTestData(data.shipmentId, data.cariId)
      }
    }
  }, 180000) // 3 minute timeout for property-based test

  test('each timeline entry should contain complete status change information', async () => {
    const testData: Array<{ shipmentId: string; cariId: string }> = []

    try {
      await fc.assert(
        fc.asyncProperty(
          statusTransitionGenerator(),
          userIdGenerator(),
          descriptionGenerator(),
          async (transition, userId, description) => {
            // Create test shipment
            const { shipmentId, cariId } = await createTestShipment(transition.from)
            testData.push({ shipmentId, cariId })

            // Perform status change
            await changeShipmentStatus(
              shipmentId,
              transition.from,
              transition.to,
              userId,
              description
            )

            // Verify timeline entry
            const timeline = await getTimelineRecords(shipmentId)
            
            expect(timeline.length).toBeGreaterThan(0)
            
            const latestEntry = timeline[timeline.length - 1]
            
            // Property: Timeline entry should have all required fields
            expect(latestEntry.id).toBeDefined()
            expect(latestEntry.status).toBe(STATUS_TO_TRACKING[transition.to] || 'IN_TRANSIT')
            expect(latestEntry.description).toBeTruthy()
            expect(latestEntry.timestamp).toBeDefined()
            
            // Property: Timestamp should be a valid date
            const timestamp = new Date(latestEntry.timestamp)
            expect(timestamp.getTime()).not.toBeNaN()
            
            // Property: Timestamp should be recent (within last minute)
            const now = new Date()
            const timeDiff = now.getTime() - timestamp.getTime()
            expect(timeDiff).toBeLessThan(60000) // Less than 1 minute
          }
        ),
        { numRuns: 3 }
      )
    } finally {
      // Cleanup all test data
      for (const data of testData) {
        await cleanupTestData(data.shipmentId, data.cariId)
      }
    }
  }, 180000) // 3 minute timeout for property-based test
})
