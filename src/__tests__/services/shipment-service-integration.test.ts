/**
 * ShipmentService Integration Test
 * Tests the complete status change flow with all service integrations
 * 
 * Task 20.1: ShipmentService içinde durum değişikliği event handler'ını bağla
 * Requirements: 2.1, 2.2, 3.1, 4.1, 12.1, 14.1, 15.3
 */

import { changeStatus } from '@/lib/services/shipment-service'
import { getDbClient } from '@/lib/db-direct'

describe('ShipmentService - Status Change Integration', () => {
  let testShipmentId: string
  let testCariId: string
  let testProductId: string
  let testWarehouseId: string

  beforeAll(async () => {
    const client = await getDbClient()
    
    try {
      await client.query('BEGIN')
      
      // Use timestamp to ensure unique codes
      const timestamp = Date.now()
      
      // Create test cari
      const cariResult = await client.query(
        `INSERT INTO cariler (id, code, name, type, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, 'Test Cari', 'MUSTERI', NOW(), NOW())
         RETURNING id`,
        [`TEST-CARI-${timestamp}`]
      )
      testCariId = cariResult.rows[0].id
      
      // Create test warehouse
      const warehouseResult = await client.query(
        `INSERT INTO warehouses (id, code, name, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, 'Test Warehouse', NOW(), NOW())
         RETURNING id`,
        [`TEST-WH-${timestamp}`]
      )
      testWarehouseId = warehouseResult.rows[0].id
      
      // Create test product
      const productResult = await client.query(
        `INSERT INTO products (id, name, unit, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), 'Test Product', 'KG', NOW(), NOW())
         RETURNING id`
      )
      testProductId = productResult.rows[0].id
      
      // Create test stock
      await client.query(
        `INSERT INTO stocks (id, "productId", "warehouseId", quantity, unit, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, 100, 'KG', NOW(), NOW())`,
        [testProductId, testWarehouseId]
      )
      
      // Create test shipment
      const shipmentResult = await client.query(
        `INSERT INTO shipments (
          id, code, type, status, "cariId", origin, destination,
          "departureDate", "createdBy", "createdAt", "updatedAt"
        ) VALUES (
          gen_random_uuid(), $1, 'GIDEN', 'PLANNED', $2,
          'Istanbul', 'Ankara', NOW(), 'test-user', NOW(), NOW()
        ) RETURNING id`,
        [`SEV-TEST-${timestamp}`, testCariId]
      )
      testShipmentId = shipmentResult.rows[0].id
      
      // Create test shipment item
      await client.query(
        `INSERT INTO shipment_items (id, "shipmentId", "productId", quantity, unit)
         VALUES (gen_random_uuid(), $1, $2, 10, 'KG')`,
        [testShipmentId, testProductId]
      )
      
      // Create test shipment cost
      await client.query(
        `INSERT INTO shipment_costs (
          id, "shipmentId", "costType", amount, currency, "createdAt", "updatedAt"
        ) VALUES (
          gen_random_uuid(), $1, 'TRANSPORT', 1000, 'TRY', NOW(), NOW()
        )`,
        [testShipmentId]
      )
      
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      await client.end()
    }
  })

  afterAll(async () => {
    const client = await getDbClient()
    
    try {
      // Clean up test data in correct order (child tables first)
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM shipment_costs WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM shipment_audit_logs WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM notification_logs WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM shipment_integration_logs WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM shipment_documents WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM stock_reservations WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM stock_movements WHERE "shipmentId" = $1', [testShipmentId])
      await client.query('DELETE FROM shipments WHERE id = $1', [testShipmentId])
      await client.query('DELETE FROM stocks WHERE "productId" = $1', [testProductId])
      await client.query('DELETE FROM products WHERE id = $1', [testProductId])
      await client.query('DELETE FROM warehouses WHERE id = $1', [testWarehouseId])
      await client.query('DELETE FROM cariler WHERE id = $1', [testCariId])
    } finally {
      await client.end()
    }
  })

  it('should update status and create tracking record', async () => {
    const result = await changeStatus(testShipmentId, 'APPROVED', 'test-user', 'Test approval')
    
    expect(result.status).toBe('APPROVED')
    
    // Verify tracking record was created
    const client = await getDbClient()
    try {
      const trackingResult = await client.query(
        'SELECT * FROM shipment_trackings WHERE "shipmentId" = $1 ORDER BY timestamp DESC LIMIT 1',
        [testShipmentId]
      )
      
      expect(trackingResult.rows.length).toBeGreaterThan(0)
      // The description should contain the notes we provided
      expect(trackingResult.rows[0].description).toContain('Test approval')
    } finally {
      await client.end()
    }
  })

  it('should create audit log on status change', async () => {
    const client = await getDbClient()
    try {
      const auditResult = await client.query(
        'SELECT * FROM shipment_audit_logs WHERE "shipmentId" = $1 AND action = $2',
        [testShipmentId, 'STATUS_CHANGE']
      )
      
      expect(auditResult.rows.length).toBeGreaterThan(0)
      
      const auditLog = auditResult.rows[0]
      expect(auditLog.oldValues).toBeDefined()
      expect(auditLog.newValues).toBeDefined()
    } finally {
      await client.end()
    }
  })

  it('should send notification on status change', async () => {
    const client = await getDbClient()
    try {
      const notificationResult = await client.query(
        'SELECT * FROM notification_logs WHERE "shipmentId" = $1 AND type = $2',
        [testShipmentId, 'STATUS_CHANGE']
      )
      
      expect(notificationResult.rows.length).toBeGreaterThan(0)
    } finally {
      await client.end()
    }
  })

  it('should generate documents on APPROVED status', async () => {
    const client = await getDbClient()
    try {
      const documentResult = await client.query(
        'SELECT * FROM shipment_documents WHERE "shipmentId" = $1 AND "documentType" = $2',
        [testShipmentId, 'WAYBILL']
      )
      
      expect(documentResult.rows.length).toBeGreaterThan(0)
    } finally {
      await client.end()
    }
  })

  it('should process integrations on DELIVERED status', async () => {
    // Change status to IN_TRANSIT first
    await changeStatus(testShipmentId, 'IN_TRANSIT', 'test-user')
    
    // Then change to DELIVERED
    await changeStatus(testShipmentId, 'DELIVERED', 'test-user')
    
    const client = await getDbClient()
    try {
      // Check integration logs
      const integrationResult = await client.query(
        'SELECT * FROM shipment_integration_logs WHERE "shipmentId" = $1',
        [testShipmentId]
      )
      
      expect(integrationResult.rows.length).toBeGreaterThan(0)
      
      // Should have stock and cari integrations at minimum
      const modules = integrationResult.rows.map((row: any) => row.module)
      expect(modules).toContain('stock')
      expect(modules).toContain('cari')
    } finally {
      await client.end()
    }
  })

  it('should reject invalid status transitions', async () => {
    await expect(
      changeStatus(testShipmentId, 'CANCELLED', 'test-user')
    ).rejects.toThrow('Geçersiz durum geçişi')
  })
})
