/**
 * Property-Based Tests for BildirimServisi
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 27 from design document
 */

import * as fc from 'fast-check'
import {
  notifyStatusChange,
  notifyDelay,
  notifyApprovalRequired,
  notifyRejection,
  notifyEscalation,
  getNotificationLog
} from '@/lib/services/notification-service'
import { getDbClient } from '@/lib/db-direct'
import { ShipmentStatus, ShipmentType, NotificationType } from '@/types/shipment'

// Test helpers
async function setupTestShipment(
  shipmentId: string,
  createdBy: string,
  status: ShipmentStatus = 'PLANNED',
  expectedDeliveryDate?: Date
) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    // Get existing cari instead of creating
    const existingCari = await client.query('SELECT id FROM cariler LIMIT 1')
    if (existingCari.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    const cariId = existingCari.rows[0].id
    
    // Create unique code with timestamp to avoid conflicts
    const uniqueCode = `TEST-${shipmentId.substring(0, 8)}-${Date.now()}`
    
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
        priority,
        "createdBy",
        "expectedDeliveryDate",
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, NOW(), $8, $9, $10, NOW(), NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        status = $4,
        "createdBy" = $9,
        "expectedDeliveryDate" = $10,
        "updatedAt" = NOW()`,
      [
        shipmentId,
        uniqueCode,
        'GIDEN',
        status,
        cariId,
        'Test Origin',
        'Test Destination',
        'NORMAL',
        createdBy,
        expectedDeliveryDate || null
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

async function cleanupTestShipment(shipmentId: string) {
  const client = await getDbClient()
  try {
    await client.query('DELETE FROM shipments WHERE id = $1', [shipmentId])
  } finally {
    await client.end()
  }
}

async function cleanupTestNotifications(shipmentId: string) {
  const client = await getDbClient()
  try {
    await client.query(
      'DELETE FROM notification_logs WHERE "shipmentId" = $1',
      [shipmentId]
    )
  } finally {
    await client.end()
  }
}

async function getNotificationCount(shipmentId: string): Promise<number> {
  const client = await getDbClient()
  try {
    const result = await client.query(
      'SELECT COUNT(*) as count FROM notification_logs WHERE "shipmentId" = $1',
      [shipmentId]
    )
    return parseInt(result.rows[0].count, 10)
  } finally {
    await client.end()
  }
}

async function getNotificationsByType(
  shipmentId: string,
  type: NotificationType
): Promise<any[]> {
  const client = await getDbClient()
  try {
    const result = await client.query(
      'SELECT * FROM notification_logs WHERE "shipmentId" = $1 AND type = $2',
      [shipmentId, type]
    )
    return result.rows
  } finally {
    await client.end()
  }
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
  'CANCELLED'
)

const userIdArb = fc.uuid()

describe('BildirimServisi Property Tests', () => {
  /**
   * Property 27: Bildirim gönderimi ve log kaydı
   * **Validates: Requirements 12.1, 12.4**
   * 
   * Herhangi bir sevkiyat durum değişikliğinde, ilgili kullanıcılara bildirim 
   * gönderilmeli ve gönderilen her bildirim notification_logs tablosuna kaydedilmelidir.
   */
  describe('Property 27: Bildirim gönderimi ve log kaydı', () => {
    it('should send notification and log it when status changes', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          userIdArb,
          shipmentStatusArb,
          shipmentStatusArb,
          async (shipmentId, createdBy, oldStatus, newStatus) => {
            // Skip if old and new status are the same
            if (oldStatus === newStatus) {
              return
            }
            
            try {
              // Setup
              await setupTestShipment(shipmentId, createdBy, oldStatus)
              
              // Get initial notification count
              const initialCount = await getNotificationCount(shipmentId)
              
              // Trigger status change notification (Requirement 12.1)
              await notifyStatusChange(
                {
                  id: shipmentId,
                  code: `TEST-${shipmentId.substring(0, 8)}`,
                  type: 'GIDEN',
                  status: newStatus,
                  cariId: 'test-cari-id',
                  createdBy
                },
                oldStatus,
                newStatus
              )
              
              // Verify notification was logged (Requirement 12.4)
              const finalCount = await getNotificationCount(shipmentId)
              expect(finalCount).toBeGreaterThan(initialCount)
              
              // Verify notification details
              const notifications = await getNotificationsByType(shipmentId, 'STATUS_CHANGE')
              expect(notifications.length).toBeGreaterThan(0)
              
              const notification = notifications[0]
              expect(notification.shipmentId).toBe(shipmentId)
              expect(notification.userId).toBe(createdBy)
              expect(notification.type).toBe('STATUS_CHANGE')
              expect(notification.title).toContain('Sevkiyat Durumu Değişti')
              expect(notification.message).toContain(oldStatus)
              expect(notification.message).toContain(newStatus)
              expect(notification.isRead).toBe(false)
              
              // Cleanup
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for database operations
      )
    })
    
    it('should send delay notification and log it', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          userIdArb,
          fc.integer({ min: 1, max: 30 }), // Days overdue
          async (shipmentId, createdBy, daysOverdue) => {
            try {
              // Setup shipment with overdue expected delivery date
              const expectedDate = new Date()
              expectedDate.setDate(expectedDate.getDate() - daysOverdue)
              
              await setupTestShipment(shipmentId, createdBy, 'IN_TRANSIT', expectedDate)
              
              // Get initial notification count
              const initialCount = await getNotificationCount(shipmentId)
              
              // Trigger delay notification (Requirement 12.2)
              await notifyDelay({
                id: shipmentId,
                code: `TEST-${shipmentId.substring(0, 8)}`,
                type: 'GIDEN',
                status: 'IN_TRANSIT',
                cariId: 'test-cari-id',
                createdBy,
                expectedDeliveryDate: expectedDate.toISOString()
              })
              
              // Verify notification was logged (Requirement 12.4)
              const finalCount = await getNotificationCount(shipmentId)
              expect(finalCount).toBeGreaterThan(initialCount)
              
              // Verify notification details
              const notifications = await getNotificationsByType(shipmentId, 'DELAY_WARNING')
              expect(notifications.length).toBeGreaterThan(0)
              
              const notification = notifications[0]
              expect(notification.shipmentId).toBe(shipmentId)
              expect(notification.userId).toBe(createdBy)
              expect(notification.type).toBe('DELAY_WARNING')
              expect(notification.title).toContain('Sevkiyat Gecikmesi')
              expect(notification.message).toContain('gün geçmiştir')
              
              // Cleanup
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for database operations
      )
    })
    
    it('should send approval request notification and log it', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          userIdArb,
          fc.array(userIdArb, { minLength: 1, maxLength: 3 }),
          async (shipmentId, createdBy, approverIds) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, createdBy, 'PENDING_APPROVAL')
              
              // Get initial notification count
              const initialCount = await getNotificationCount(shipmentId)
              
              // Trigger approval request notification (Requirement 12.3)
              await notifyApprovalRequired(
                {
                  id: shipmentId,
                  code: `TEST-${shipmentId.substring(0, 8)}`,
                  type: 'GIDEN',
                  status: 'PENDING_APPROVAL',
                  cariId: 'test-cari-id',
                  createdBy
                },
                approverIds
              )
              
              // Verify notifications were logged (Requirement 12.4)
              const finalCount = await getNotificationCount(shipmentId)
              expect(finalCount).toBe(initialCount + approverIds.length)
              
              // Verify notification details
              const notifications = await getNotificationsByType(shipmentId, 'APPROVAL_REQUEST')
              expect(notifications.length).toBe(approverIds.length)
              
              // Verify each approver received a notification
              for (const approverId of approverIds) {
                const approverNotification = notifications.find(n => n.userId === approverId)
                expect(approverNotification).toBeDefined()
                expect(approverNotification.type).toBe('APPROVAL_REQUEST')
                expect(approverNotification.title).toContain('Onay Bekleyen Sevkiyat')
              }
              
              // Cleanup
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 3 } // Reduced runs for database operations
      )
    }, 120000) // 2 minute timeout
    
    it('should send rejection notification and log it', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          userIdArb,
          fc.string({ minLength: 1, maxLength: 200 }),
          async (shipmentId, createdBy, reason) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, createdBy, 'REJECTED')
              
              // Get initial notification count
              const initialCount = await getNotificationCount(shipmentId)
              
              // Trigger rejection notification
              await notifyRejection(
                {
                  id: shipmentId,
                  code: `TEST-${shipmentId.substring(0, 8)}`,
                  type: 'GIDEN',
                  status: 'REJECTED',
                  cariId: 'test-cari-id',
                  createdBy
                },
                reason
              )
              
              // Verify notification was logged (Requirement 12.4)
              const finalCount = await getNotificationCount(shipmentId)
              expect(finalCount).toBeGreaterThan(initialCount)
              
              // Verify notification details
              const notifications = await getNotificationsByType(shipmentId, 'APPROVAL_RESULT')
              expect(notifications.length).toBeGreaterThan(0)
              
              const notification = notifications[0]
              expect(notification.shipmentId).toBe(shipmentId)
              expect(notification.userId).toBe(createdBy)
              expect(notification.type).toBe('APPROVAL_RESULT')
              expect(notification.title).toContain('Sevkiyat Reddedildi')
              expect(notification.message).toContain(reason)
              
              // Cleanup
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for database operations
      )
    })
    
    it('should send escalation notification and log it', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          userIdArb,
          userIdArb,
          async (shipmentId, createdBy, escalationUserId) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, createdBy, 'PENDING_APPROVAL')
              
              // Get initial notification count
              const initialCount = await getNotificationCount(shipmentId)
              
              // Trigger escalation notification
              await notifyEscalation(
                {
                  id: shipmentId,
                  code: `TEST-${shipmentId.substring(0, 8)}`,
                  type: 'GIDEN',
                  status: 'PENDING_APPROVAL',
                  cariId: 'test-cari-id',
                  createdBy
                },
                escalationUserId
              )
              
              // Verify notification was logged (Requirement 12.4)
              const finalCount = await getNotificationCount(shipmentId)
              expect(finalCount).toBeGreaterThan(initialCount)
              
              // Verify notification details
              const notifications = await getNotificationsByType(shipmentId, 'ESCALATION')
              expect(notifications.length).toBeGreaterThan(0)
              
              const notification = notifications[0]
              expect(notification.shipmentId).toBe(shipmentId)
              expect(notification.userId).toBe(escalationUserId)
              expect(notification.type).toBe('ESCALATION')
              expect(notification.title).toContain('Eskalasyon')
              expect(notification.message).toContain('24 saatten fazla')
              
              // Cleanup
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for database operations
      )
    })
    
    it('should retrieve notification logs for a shipment', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          userIdArb,
          fc.integer({ min: 1, max: 3 }), // Reduced max from 5 to 3
          async (shipmentId, createdBy, notificationCount) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, createdBy, 'PLANNED')
              
              // Send multiple notifications with different statuses to avoid conflicts
              const statuses = ['IN_TRANSIT', 'DELAYED', 'DELIVERED']
              for (let i = 0; i < notificationCount; i++) {
                const newStatus = statuses[i % statuses.length]
                const oldStatus = i === 0 ? 'PLANNED' : statuses[(i - 1) % statuses.length]
                
                await notifyStatusChange(
                  {
                    id: shipmentId,
                    code: `TEST-${shipmentId.substring(0, 8)}`,
                    type: 'GIDEN',
                    status: newStatus,
                    cariId: 'test-cari-id',
                    createdBy
                  },
                  oldStatus,
                  newStatus
                )
              }
              
              // Retrieve notification logs (Requirement 12.4)
              const logs = await getNotificationLog(shipmentId)
              
              // Verify all notifications are retrieved
              expect(logs.length).toBeGreaterThanOrEqual(notificationCount)
              
              // Verify logs are ordered by creation date (descending)
              for (let i = 0; i < logs.length - 1; i++) {
                const currentDate = new Date(logs[i].createdAt)
                const nextDate = new Date(logs[i + 1].createdAt)
                expect(currentDate.getTime()).toBeGreaterThanOrEqual(nextDate.getTime())
              }
              
              // Cleanup
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestNotifications(shipmentId)
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 3 } // Reduced runs for database operations
      )
    }, 120000) // 2 minute timeout
    
    it('should not send notification if createdBy is null', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      
      try {
        // Setup shipment without createdBy
        await setupTestShipment(shipmentId, '', 'PLANNED')
        
        // Update to remove createdBy
        const client = await getDbClient()
        await client.query(
          'UPDATE shipments SET "createdBy" = NULL WHERE id = $1',
          [shipmentId]
        )
        await client.end()
        
        // Get initial notification count
        const initialCount = await getNotificationCount(shipmentId)
        
        // Trigger status change notification
        await notifyStatusChange(
          {
            id: shipmentId,
            code: `TEST-${shipmentId.substring(0, 8)}`,
            type: 'GIDEN',
            status: 'IN_TRANSIT',
            cariId: 'test-cari-id',
            createdBy: null
          },
          'PLANNED',
          'IN_TRANSIT'
        )
        
        // Verify no notification was sent
        const finalCount = await getNotificationCount(shipmentId)
        expect(finalCount).toBe(initialCount)
        
        // Cleanup
        await cleanupTestNotifications(shipmentId)
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        // Cleanup on error
        await cleanupTestNotifications(shipmentId)
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
  })
})
