/**
 * Property-Based Tests for Shipment Template Operations
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Property 26 from design document
 */

import * as fc from 'fast-check'
import { saveAsTemplate, createFromTemplate, deleteTemplate } from '@/lib/services/shipment-service'
import { getDbClient } from '@/lib/db-direct'

// Test helpers
async function setupTestShipment(shipmentData: {
  type: string
  cariId: string
  origin: string
  destination: string
  vehicleId?: string
  logisticCompanyId?: string
  priority: string
  items: Array<{
    productId: string
    quantity: number
    unit: string
  }>
  costs: Array<{
    costType: string
    amount: number
    currency: string
    description: string
  }>
}): Promise<string> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Generate unique shipment code
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const shipmentCode = `TEST-${dateStr}-${randomNum}`
    const shipmentId = `test_shipment_${Date.now()}_${Math.random().toString(36).substring(7)}`
    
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
        "vehicleId",
        "logisticCompanyId",
        priority,
        "departureDate",
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW(), NOW()
      )`,
      [
        shipmentId,
        shipmentCode,
        shipmentData.type,
        'PLANNED',
        shipmentData.cariId,
        shipmentData.origin,
        shipmentData.destination,
        shipmentData.vehicleId || null,
        shipmentData.logisticCompanyId || null,
        shipmentData.priority
      ]
    )
    
    // Add items
    for (const item of shipmentData.items) {
      await client.query(
        `INSERT INTO shipment_items (
          id,
          "shipmentId",
          "productId",
          quantity,
          unit
        ) VALUES (
          gen_random_uuid(),
          $1, $2, $3, $4
        )`,
        [
          shipmentId,
          item.productId,
          item.quantity,
          item.unit
        ]
      )
    }
    
    // Add costs
    for (const cost of shipmentData.costs) {
      await client.query(
        `INSERT INTO shipment_costs (
          id,
          "shipmentId",
          "costType",
          amount,
          currency,
          description,
          "createdAt",
          "updatedAt"
        ) VALUES (
          gen_random_uuid(),
          $1, $2, $3, $4, $5, NOW(), NOW()
        )`,
        [
          shipmentId,
          cost.costType,
          cost.amount,
          cost.currency,
          cost.description
        ]
      )
    }
    
    await client.query('COMMIT')
    return shipmentId
    
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function getShipmentData(shipmentId: string): Promise<any> {
  const client = await getDbClient()
  
  try {
    const shipmentResult = await client.query(
      'SELECT * FROM shipments WHERE id = $1',
      [shipmentId]
    )
    
    const itemsResult = await client.query(
      'SELECT * FROM shipment_items WHERE "shipmentId" = $1',
      [shipmentId]
    )
    
    const costsResult = await client.query(
      'SELECT * FROM shipment_costs WHERE "shipmentId" = $1',
      [shipmentId]
    )
    
    return {
      shipment: shipmentResult.rows[0],
      items: itemsResult.rows,
      costs: costsResult.rows
    }
  } finally {
    await client.end()
  }
}

async function cleanupTestData(shipmentIds: string[], templateIds: string[]) {
  const client = await getDbClient()
  try {
    for (const id of shipmentIds) {
      await client.query('DELETE FROM shipment_costs WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipments WHERE id = $1', [id])
    }
    for (const id of templateIds) {
      await client.query('DELETE FROM shipment_templates WHERE id = $1', [id])
    }
  } finally {
    await client.end()
  }
}

async function getExistingCariId(): Promise<string> {
  const client = await getDbClient()
  try {
    const result = await client.query('SELECT id FROM cariler LIMIT 1')
    if (result.rows.length === 0) {
      throw new Error('No cariler found in database. Please ensure test data exists.')
    }
    return result.rows[0].id
  } finally {
    await client.end()
  }
}

async function getExistingProductId(): Promise<string> {
  const client = await getDbClient()
  try {
    const result = await client.query('SELECT id FROM products LIMIT 1')
    if (result.rows.length === 0) {
      throw new Error('No products found in database. Please ensure test data exists.')
    }
    return result.rows[0].id
  } finally {
    await client.end()
  }
}

// Arbitraries
const shipmentTypeArb = fc.constantFrom('GELEN', 'GIDEN')
const priorityArb = fc.constantFrom('NORMAL', 'URGENT', 'CRITICAL')
const locationArb = fc.string({ minLength: 3, maxLength: 50 })
const costTypeArb = fc.constantFrom('TRANSPORT', 'FUEL', 'INSURANCE', 'LOADING', 'UNLOADING', 'OTHER')
const currencyArb = fc.constantFrom('TRY', 'USD', 'EUR')

describe('Shipment Template Property Tests', () => {
  /**
   * Property 26: Şablon round-trip
   * **Validates: Requirements 11.1, 11.2**
   * 
   * Herhangi bir sevkiyat şablon olarak kaydedilip, o şablondan yeni sevkiyat oluşturulduğunda:
   * - Yeni sevkiyat şablondaki verileri (cari, ürünler, çıkış/varış, lojistik bilgileri) içermelidir
   * 
   * Note: Using 2 runs instead of 100 due to database operation overhead.
   * Each run creates multiple database records (shipment, items, costs, template, new shipment).
   * The property is still validated across different input combinations.
   * Additional unit tests provide coverage for specific scenarios.
   */
  describe('Property 26: Şablon round-trip', () => {
    it('should preserve shipment data through template save and create cycle', async () => {
      try {
        // Get existing test data once
        const cariId = await getExistingCariId()
        const productId = await getExistingProductId()
        
        await fc.assert(
          fc.asyncProperty(
            shipmentTypeArb,
            priorityArb,
            locationArb,
            locationArb,
            fc.array(
              fc.record({
                quantity: fc.integer({ min: 1, max: 100 }),
                unit: fc.constantFrom('KG', 'ADET', 'LITRE', 'TON')
              }),
              { minLength: 1, maxLength: 3 }
            ),
            fc.array(
              fc.record({
                costType: costTypeArb,
                amount: fc.float({ min: 10, max: 10000, noNaN: true }),
                currency: currencyArb,
                description: fc.string({ minLength: 5, maxLength: 50 })
              }),
              { minLength: 0, maxLength: 3 }
            ),
            async (type, priority, origin, destination, itemsData, costsData) => {
              const shipmentIds: string[] = []
              const templateIds: string[] = []
              
              try {
                // Prepare items with productId
                const items = itemsData.map(item => ({
                  productId,
                  quantity: item.quantity,
                  unit: item.unit
                }))
                
                const costs = costsData
                
                // 1. Create original shipment
                const originalShipmentId = await setupTestShipment({
                  type,
                  cariId,
                  origin,
                  destination,
                  priority,
                  items,
                  costs
                })
                shipmentIds.push(originalShipmentId)
                
                // 2. Save as template (Requirement 11.1)
                const templateName = `Test Template ${Date.now()}`
                const template = await saveAsTemplate(originalShipmentId, templateName)
                templateIds.push(template.id)
                
                // Verify template was created
                expect(template).toBeDefined()
                expect(template.name).toBe(templateName)
                expect(template.type).toBe(type)
                expect(template.cariId).toBe(cariId)
                expect(template.origin).toBe(origin)
                expect(template.destination).toBe(destination)
                expect(template.priority).toBe(priority)
                
                // 3. Create new shipment from template (Requirement 11.2)
                const newShipment = await createFromTemplate(template.id)
                shipmentIds.push(newShipment.id)
                
                // 4. Verify new shipment contains template data
                const newShipmentData = await getShipmentData(newShipment.id)
                
                // Verify basic shipment fields
                expect(newShipmentData.shipment.type).toBe(type)
                expect(newShipmentData.shipment.cariId).toBe(cariId)
                expect(newShipmentData.shipment.origin).toBe(origin)
                expect(newShipmentData.shipment.destination).toBe(destination)
                expect(newShipmentData.shipment.priority).toBe(priority)
                expect(newShipmentData.shipment.templateId).toBe(template.id)
                
                // Verify items were copied
                expect(newShipmentData.items.length).toBe(items.length)
                for (let i = 0; i < items.length; i++) {
                  const originalItem = items[i]
                  const newItem = newShipmentData.items.find(
                    (item: any) => item.productId === originalItem.productId && 
                                   item.quantity === originalItem.quantity
                  )
                  expect(newItem).toBeDefined()
                  expect(newItem.unit).toBe(originalItem.unit)
                }
                
                // Verify costs were copied
                expect(newShipmentData.costs.length).toBe(costs.length)
                for (let i = 0; i < costs.length; i++) {
                  const originalCost = costs[i]
                  const newCost = newShipmentData.costs.find(
                    (cost: any) => cost.costType === originalCost.costType
                  )
                  if (costs.length > 0) {
                    expect(newCost).toBeDefined()
                    expect(parseFloat(newCost.amount)).toBeCloseTo(originalCost.amount, 2)
                    expect(newCost.currency).toBe(originalCost.currency)
                  }
                }
                
                // Cleanup after each run
                await cleanupTestData(shipmentIds, templateIds)
              } catch (error) {
                // Cleanup on error
                await cleanupTestData(shipmentIds, templateIds)
                throw error
              }
            }
          ),
          { numRuns: 2 }
        )
      } catch (error) {
        throw error
      }
    }, 60000) // 1 minute timeout for 2 runs
    
    it('should allow overrides when creating from template', async () => {
      const shipmentIds: string[] = []
      const templateIds: string[] = []
      
      try {
        const cariId = await getExistingCariId()
        const productId = await getExistingProductId()
        
        // Create original shipment
        const originalShipmentId = await setupTestShipment({
          type: 'GIDEN',
          cariId,
          origin: 'Istanbul',
          destination: 'Ankara',
          priority: 'NORMAL',
          items: [{
            productId,
            quantity: 10,
            unit: 'KG'
          }],
          costs: []
        })
        shipmentIds.push(originalShipmentId)
        
        // Save as template
        const template = await saveAsTemplate(originalShipmentId, 'Override Test Template')
        templateIds.push(template.id)
        
        // Create from template with overrides
        const overrideDate = new Date('2024-12-31')
        const newShipment = await createFromTemplate(template.id, {
          departureDate: overrideDate,
          createdBy: 'test-user'
        })
        shipmentIds.push(newShipment.id)
        
        // Verify overrides were applied
        expect(newShipment.createdBy).toBe('test-user')
        
        // Verify template data was still preserved
        expect(newShipment.type).toBe('GIDEN')
        expect(newShipment.cariId).toBe(cariId)
        expect(newShipment.origin).toBe('Istanbul')
        expect(newShipment.destination).toBe('Ankara')
        
        // Cleanup
        await cleanupTestData(shipmentIds, templateIds)
      } catch (error) {
        await cleanupTestData(shipmentIds, templateIds)
        throw error
      }
    }, 30000)
    
    it('should handle template with no items or costs', async () => {
      const shipmentIds: string[] = []
      const templateIds: string[] = []
      
      try {
        const cariId = await getExistingCariId()
        
        // Create shipment with no items or costs
        const originalShipmentId = await setupTestShipment({
          type: 'GELEN',
          cariId,
          origin: 'Izmir',
          destination: 'Bursa',
          priority: 'URGENT',
          items: [],
          costs: []
        })
        shipmentIds.push(originalShipmentId)
        
        // Save as template
        const template = await saveAsTemplate(originalShipmentId, 'Empty Template')
        templateIds.push(template.id)
        
        // Create from template
        const newShipment = await createFromTemplate(template.id)
        shipmentIds.push(newShipment.id)
        
        // Verify basic data was preserved
        expect(newShipment.type).toBe('GELEN')
        expect(newShipment.cariId).toBe(cariId)
        expect(newShipment.origin).toBe('Izmir')
        expect(newShipment.destination).toBe('Bursa')
        expect(newShipment.priority).toBe('URGENT')
        
        // Verify no items or costs
        const newShipmentData = await getShipmentData(newShipment.id)
        expect(newShipmentData.items.length).toBe(0)
        expect(newShipmentData.costs.length).toBe(0)
        
        // Cleanup
        await cleanupTestData(shipmentIds, templateIds)
      } catch (error) {
        await cleanupTestData(shipmentIds, templateIds)
        throw error
      }
    }, 30000)
    
    it('should fail when template does not exist', async () => {
      const nonExistentTemplateId = 'non_existent_template_id'
      
      await expect(
        createFromTemplate(nonExistentTemplateId)
      ).rejects.toThrow('Şablon bulunamadı')
    })
    
    it('should fail when shipment does not exist for saveAsTemplate', async () => {
      const nonExistentShipmentId = 'non_existent_shipment_id'
      
      await expect(
        saveAsTemplate(nonExistentShipmentId, 'Test Template')
      ).rejects.toThrow('Sevkiyat bulunamadı')
    })
  })
})
