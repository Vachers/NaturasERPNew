/**
 * ShipmentService Unit Tests
 * Task 2.5: Durum geçiş yönetimini uygula
 * 
 * Tests for changeStatus() method:
 * - Valid status transitions
 * - Invalid status transitions
 * - Timeline tracking
 * - Audit logging
 */

import { changeStatus } from '@/lib/services/shipment-service'
import { getDbClient } from '@/lib/db-direct'
import { VALID_TRANSITIONS } from '@/types/shipment'

// Mock the database client
jest.mock('@/lib/db-direct')

describe('ShipmentService - changeStatus', () => {
  let mockClient: any
  
  beforeEach(() => {
    mockClient = {
      query: jest.fn(),
      end: jest.fn()
    }
    ;(getDbClient as jest.Mock).mockResolvedValue(mockClient)
  })
  
  afterEach(() => {
    jest.clearAllMocks()
  })
  
  describe('Valid Transitions', () => {
    it('should allow PLANNED -> IN_TRANSIT transition', async () => {
      // Arrange
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'PLANNED',
        code: 'SEV-20240101-0001'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [mockShipment] }) // SELECT shipment
        .mockResolvedValueOnce({ rows: [{ ...mockShipment, status: 'IN_TRANSIT' }] }) // UPDATE
        .mockResolvedValueOnce({ rows: [] }) // INSERT tracking
        .mockResolvedValueOnce({ rows: [] }) // INSERT audit log
        .mockResolvedValueOnce({ rows: [] }) // COMMIT
      
      // Act
      const result = await changeStatus(shipmentId, 'IN_TRANSIT', userId)
      
      // Assert
      expect(result.status).toBe('IN_TRANSIT')
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN')
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT')
      expect(mockClient.end).toHaveBeenCalled()
    })
    
    it('should allow APPROVED -> IN_TRANSIT transition', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'APPROVED',
        code: 'SEV-20240101-0002'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockShipment] })
        .mockResolvedValueOnce({ rows: [{ ...mockShipment, status: 'IN_TRANSIT' }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
      
      const result = await changeStatus(shipmentId, 'IN_TRANSIT', userId)
      
      expect(result.status).toBe('IN_TRANSIT')
    })
    
    it('should allow IN_TRANSIT -> DELIVERED transition', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'IN_TRANSIT',
        code: 'SEV-20240101-0003'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockShipment] })
        .mockResolvedValueOnce({ rows: [{ ...mockShipment, status: 'DELIVERED' }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
      
      const result = await changeStatus(shipmentId, 'DELIVERED', userId)
      
      expect(result.status).toBe('DELIVERED')
    })
  })
  
  describe('Invalid Transitions', () => {
    it('should reject DELIVERED -> IN_TRANSIT transition', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'DELIVERED',
        code: 'SEV-20240101-0004'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [mockShipment] }) // SELECT
        .mockResolvedValueOnce({ rows: [] }) // ROLLBACK
      
      await expect(
        changeStatus(shipmentId, 'IN_TRANSIT', userId)
      ).rejects.toThrow(/Geçersiz durum geçişi/)
      
      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK')
    })
    
    it('should reject CANCELLED -> PLANNED transition', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'CANCELLED',
        code: 'SEV-20240101-0005'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockShipment] })
        .mockResolvedValueOnce({ rows: [] })
      
      await expect(
        changeStatus(shipmentId, 'PLANNED', userId)
      ).rejects.toThrow(/Geçersiz durum geçişi/)
    })
    
    it('should reject DRAFT -> DELIVERED transition', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'DRAFT',
        code: 'SEV-20240101-0006'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockShipment] })
        .mockResolvedValueOnce({ rows: [] })
      
      await expect(
        changeStatus(shipmentId, 'DELIVERED', userId)
      ).rejects.toThrow(/Geçersiz durum geçişi/)
    })
  })
  
  describe('Timeline Tracking', () => {
    it('should create tracking record with correct status mapping', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const notes = 'Test notes'
      const mockShipment = {
        id: shipmentId,
        status: 'PLANNED',
        code: 'SEV-20240101-0007'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockShipment] })
        .mockResolvedValueOnce({ rows: [{ ...mockShipment, status: 'IN_TRANSIT' }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
      
      await changeStatus(shipmentId, 'IN_TRANSIT', userId, notes)
      
      // Check that INSERT into shipment_trackings was called
      const trackingInsertCall = mockClient.query.mock.calls.find((call: any) => 
        call[0].includes('INSERT INTO shipment_trackings')
      )
      
      expect(trackingInsertCall).toBeDefined()
      expect(trackingInsertCall[1]).toContain(shipmentId)
      expect(trackingInsertCall[1]).toContain('IN_TRANSIT') // TrackingStatus
    })
  })
  
  describe('Audit Logging', () => {
    it('should create audit log with old and new values', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      const mockShipment = {
        id: shipmentId,
        status: 'APPROVED',
        code: 'SEV-20240101-0008'
      }
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockShipment] })
        .mockResolvedValueOnce({ rows: [{ ...mockShipment, status: 'IN_TRANSIT' }] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] })
      
      await changeStatus(shipmentId, 'IN_TRANSIT', userId)
      
      // Check that INSERT into shipment_audit_logs was called
      const auditInsertCall = mockClient.query.mock.calls.find((call: any) => 
        call[0].includes('INSERT INTO shipment_audit_logs')
      )
      
      expect(auditInsertCall).toBeDefined()
      expect(auditInsertCall[1]).toContain(shipmentId)
      expect(auditInsertCall[1]).toContain('STATUS_CHANGE')
      expect(auditInsertCall[1]).toContain(userId)
    })
  })
  
  describe('Error Handling', () => {
    it('should rollback transaction on error', async () => {
      const shipmentId = 'test-shipment-id'
      const userId = 'test-user-id'
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce(new Error('Database error')) // SELECT fails
        .mockResolvedValueOnce({ rows: [] }) // ROLLBACK
      
      await expect(
        changeStatus(shipmentId, 'IN_TRANSIT', userId)
      ).rejects.toThrow('Database error')
      
      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK')
      expect(mockClient.end).toHaveBeenCalled()
    })
    
    it('should throw error when shipment not found', async () => {
      const shipmentId = 'non-existent-id'
      const userId = 'test-user-id'
      
      mockClient.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [] }) // SELECT returns empty
        .mockResolvedValueOnce({ rows: [] }) // ROLLBACK
      
      await expect(
        changeStatus(shipmentId, 'IN_TRANSIT', userId)
      ).rejects.toThrow('Sevkiyat bulunamadı')
    })
  })
  
  describe('VALID_TRANSITIONS Compliance', () => {
    it('should respect all valid transitions defined in VALID_TRANSITIONS', () => {
      // This test verifies that the VALID_TRANSITIONS constant is properly defined
      expect(VALID_TRANSITIONS['DRAFT']).toContain('PLANNED')
      expect(VALID_TRANSITIONS['DRAFT']).toContain('CANCELLED')
      expect(VALID_TRANSITIONS['PLANNED']).toContain('IN_TRANSIT')
      expect(VALID_TRANSITIONS['IN_TRANSIT']).toContain('DELIVERED')
      expect(VALID_TRANSITIONS['IN_TRANSIT']).toContain('DELAYED')
      expect(VALID_TRANSITIONS['DELAYED']).toContain('IN_TRANSIT')
      expect(VALID_TRANSITIONS['DELAYED']).toContain('DELIVERED')
      expect(VALID_TRANSITIONS['DELIVERED']).toEqual([])
      expect(VALID_TRANSITIONS['CANCELLED']).toEqual([])
    })
  })
})
