/**
 * Property-Based Tests for OnayServisi
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Properties 9, 10 from design document
 */

import * as fc from 'fast-check'
import {
  checkApprovalRequired,
  requestApproval,
  approve,
  reject,
  getApprovalStatus
} from '@/lib/services/approval-service'
import { getDbClient } from '@/lib/db-direct'
import { ShipmentPriority } from '@/types/shipment'

// Test constants
const APPROVAL_THRESHOLD_AMOUNT = 50000

// Test helpers
async function setupTestShipment(
  shipmentId: string,
  priority: ShipmentPriority,
  cost: number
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
        cost,
        "estimatedCost",
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, NOW(), $8, $9, $9, NOW(), NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        priority = $8,
        cost = $9,
        "estimatedCost" = $9,
        "updatedAt" = NOW()`,
      [
        shipmentId,
        `TEST-${shipmentId.substring(0, 8)}`,
        'GIDEN',
        'PLANNED',
        cariId,
        'Test Origin',
        'Test Destination',
        priority,
        cost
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

async function cleanupTestApproval(approvalId: string) {
  const client = await getDbClient()
  try {
    await client.query('DELETE FROM shipment_approvals WHERE id = $1', [approvalId])
  } finally {
    await client.end()
  }
}

// Arbitraries
const shipmentPriorityArb = fc.constantFrom<ShipmentPriority>(
  'LOW',
  'NORMAL',
  'HIGH',
  'URGENT',
  'CRITICAL'
)

const costArb = fc.integer({ min: 0, max: 200000 })

describe('OnayServisi Property Tests', () => {
  /**
   * Property 9: Onay gereksinimi kontrolü
   * **Validates: Requirements 3.1, 3.2**
   * 
   * Herhangi bir sevkiyat için, toplam tutar eşik değerini aşıyorsa VEYA 
   * öncelik seviyesi "Acil" veya "Kritik" ise, onay gereklidir.
   */
  describe('Property 9: Onay gereksinimi kontrolü', () => {
    it('should require approval when cost exceeds threshold', () => {
      fc.assert(
        fc.property(
          shipmentPriorityArb,
          fc.integer({ min: APPROVAL_THRESHOLD_AMOUNT + 1, max: 200000 }),
          (priority, cost) => {
            const shipment = {
              priority,
              cost,
              estimatedCost: cost
            }
            
            // Eşik değerini aşan tutar için onay gereklidir (Requirement 3.1)
            const requiresApproval = checkApprovalRequired(shipment)
            expect(requiresApproval).toBe(true)
          }
        ),
        { numRuns: 10 }
      )
    })
    
    it('should require approval for URGENT priority', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: APPROVAL_THRESHOLD_AMOUNT }),
          (cost) => {
            const shipment = {
              priority: 'URGENT' as ShipmentPriority,
              cost,
              estimatedCost: cost
            }
            
            // Acil öncelik için onay gereklidir (Requirement 3.2)
            const requiresApproval = checkApprovalRequired(shipment)
            expect(requiresApproval).toBe(true)
          }
        ),
        { numRuns: 10 }
      )
    })
    
    it('should require approval for CRITICAL priority', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: APPROVAL_THRESHOLD_AMOUNT }),
          (cost) => {
            const shipment = {
              priority: 'CRITICAL' as ShipmentPriority,
              cost,
              estimatedCost: cost
            }
            
            // Kritik öncelik için onay gereklidir (Requirement 3.2)
            const requiresApproval = checkApprovalRequired(shipment)
            expect(requiresApproval).toBe(true)
          }
        ),
        { numRuns: 10 }
      )
    })
    
    it('should not require approval for low cost and normal priority', () => {
      fc.assert(
        fc.property(
          fc.constantFrom<ShipmentPriority>('LOW', 'NORMAL', 'HIGH'),
          fc.integer({ min: 0, max: APPROVAL_THRESHOLD_AMOUNT }),
          (priority, cost) => {
            const shipment = {
              priority,
              cost,
              estimatedCost: cost
            }
            
            // Düşük tutar ve normal öncelik için onay gerekmez
            const requiresApproval = checkApprovalRequired(shipment)
            expect(requiresApproval).toBe(false)
          }
        ),
        { numRuns: 10 }
      )
    })
    
    it('should handle edge case at threshold boundary', () => {
      const shipment = {
        priority: 'NORMAL' as ShipmentPriority,
        cost: APPROVAL_THRESHOLD_AMOUNT,
        estimatedCost: APPROVAL_THRESHOLD_AMOUNT
      }
      
      // Eşik değerinde (tam olarak) onay gerekmez, sadece aşarsa gerekir
      const requiresApproval = checkApprovalRequired(shipment)
      expect(requiresApproval).toBe(false)
    })
  })
  
  /**
   * Property 10: Onay/Red durum geçişi
   * **Validates: Requirements 3.3, 3.4**
   * 
   * Herhangi bir onay bekleyen sevkiyat için:
   * (a) onaylandığında durum "Onaylandı" olmalı ve onay tarihi/kullanıcı bilgisi kaydedilmeli
   * (b) reddedildiğinde durum "Reddedildi" olmalı ve red nedeni kaydedilmelidir
   */
  describe('Property 10: Onay/Red durum geçişi', () => {
    it('should approve shipment and record approval details', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          fc.uuid(),
          fc.string({ minLength: 0, maxLength: 200 }),
          async (shipmentId, approverUserId, approvingUserId, notes) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, 'URGENT', 60000)
              
              // Request approval
              const approval = await requestApproval(shipmentId, approverUserId)
              expect(approval).toBeDefined()
              expect(approval.status).toBe('PENDING')
              
              // Approve (Requirement 3.3)
              const approvedApproval = await approve(approval.id, approvingUserId, notes)
              
              // Verify approval status
              expect(approvedApproval.status).toBe('APPROVED')
              expect(approvedApproval.approvedAt).toBeDefined()
              expect(approvedApproval.approverUserId).toBe(approvingUserId)
              
              // Verify shipment status changed to APPROVED
              const client = await getDbClient()
              try {
                const shipmentResult = await client.query(
                  'SELECT status FROM shipments WHERE id = $1',
                  [shipmentId]
                )
                expect(shipmentResult.rows[0].status).toBe('APPROVED')
              } finally {
                await client.end()
              }
              
              // Cleanup
              await cleanupTestApproval(approval.id)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for database operations
      )
    })
    
    it('should reject shipment and record rejection reason', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          fc.uuid(),
          fc.string({ minLength: 1, maxLength: 200 }),
          async (shipmentId, approverUserId, rejectingUserId, reason) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, 'CRITICAL', 70000)
              
              // Request approval
              const approval = await requestApproval(shipmentId, approverUserId)
              expect(approval).toBeDefined()
              expect(approval.status).toBe('PENDING')
              
              // Reject (Requirement 3.4)
              const rejectedApproval = await reject(approval.id, rejectingUserId, reason)
              
              // Verify rejection status
              expect(rejectedApproval.status).toBe('REJECTED')
              expect(rejectedApproval.approvedAt).toBeDefined()
              expect(rejectedApproval.approverUserId).toBe(rejectingUserId)
              expect(rejectedApproval.notes).toBe(reason)
              
              // Verify shipment status changed to REJECTED and reason recorded
              const client = await getDbClient()
              try {
                const shipmentResult = await client.query(
                  'SELECT status, "rejectionReason" FROM shipments WHERE id = $1',
                  [shipmentId]
                )
                expect(shipmentResult.rows[0].status).toBe('REJECTED')
                expect(shipmentResult.rows[0].rejectionReason).toBe(reason)
              } finally {
                await client.end()
              }
              
              // Cleanup
              await cleanupTestApproval(approval.id)
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              // Cleanup on error
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for database operations
      )
    })
    
    it('should not allow approving already processed approval', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const approverUserId = fc.sample(fc.uuid(), 1)[0]
      const approvingUserId = fc.sample(fc.uuid(), 1)[0]
      
      try {
        // Setup
        await setupTestShipment(shipmentId, 'URGENT', 60000)
        
        // Request approval
        const approval = await requestApproval(shipmentId, approverUserId)
        
        // Approve once
        await approve(approval.id, approvingUserId, 'First approval')
        
        // Try to approve again - should fail
        await expect(
          approve(approval.id, approvingUserId, 'Second approval')
        ).rejects.toThrow('Bu onay zaten işlenmiş')
        
        // Cleanup
        await cleanupTestApproval(approval.id)
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        // Cleanup on error
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should not allow rejecting already processed approval', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const approverUserId = fc.sample(fc.uuid(), 1)[0]
      const rejectingUserId = fc.sample(fc.uuid(), 1)[0]
      
      try {
        // Setup
        await setupTestShipment(shipmentId, 'CRITICAL', 70000)
        
        // Request approval
        const approval = await requestApproval(shipmentId, approverUserId)
        
        // Reject once
        await reject(approval.id, rejectingUserId, 'First rejection')
        
        // Try to reject again - should fail
        await expect(
          reject(approval.id, rejectingUserId, 'Second rejection')
        ).rejects.toThrow('Bu onay zaten işlenmiş')
        
        // Cleanup
        await cleanupTestApproval(approval.id)
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        // Cleanup on error
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
  })
})
