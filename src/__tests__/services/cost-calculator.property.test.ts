/**
 * Property-Based Tests for MaliyetHesaplayici (Cost Calculator)
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Tests Properties 15, 16 from design document
 */

import * as fc from 'fast-check'
import {
  addCostItem,
  calculateTotals,
  calculateDeviation,
  getCostBreakdown
} from '@/lib/services/cost-calculator'
import { getDbClient } from '@/lib/db-direct'
import type { CostItemInput } from '@/types/shipment'

// Test helpers
async function setupTestShipment(
  shipmentId: string,
  weight: number,
  estimatedCost: number
) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    // Get existing cari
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
        weight,
        "estimatedCost",
        cost,
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, NOW(), $8, $9, 0, NOW(), NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        weight = $8,
        "estimatedCost" = $9,
        cost = 0,
        "updatedAt" = NOW()`,
      [
        shipmentId,
        `TEST-${shipmentId.substring(0, 8)}`,
        'GIDEN',
        'PLANNED',
        cariId,
        'Test Origin',
        'Test Destination',
        weight,
        estimatedCost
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

async function addTestShipmentItems(
  shipmentId: string,
  itemCount: number,
  quantityPerItem: number
) {
  const client = await getDbClient()
  try {
    await client.query('BEGIN')
    
    // Get existing product
    const existingProduct = await client.query('SELECT id FROM products LIMIT 1')
    if (existingProduct.rows.length === 0) {
      throw new Error('No products found in database. Please ensure test data exists.')
    }
    const productId = existingProduct.rows[0].id
    
    // Add items
    for (let i = 0; i < itemCount; i++) {
      const itemId = `item_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`
      await client.query(
        `INSERT INTO shipment_items (
          id,
          "shipmentId",
          "productId",
          quantity,
          unit
        ) VALUES ($1, $2, $3, $4, $5)`,
        [itemId, shipmentId, productId, quantityPerItem, 'KG']
      )
    }
    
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
    await client.query('DELETE FROM shipment_costs WHERE "shipmentId" = $1', [shipmentId])
    await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [shipmentId])
    await client.query('DELETE FROM shipments WHERE id = $1', [shipmentId])
  } finally {
    await client.end()
  }
}

// Arbitraries
const costTypeArb = fc.constantFrom(
  'TRANSPORT',
  'FUEL',
  'INSURANCE',
  'LOADING',
  'UNLOADING',
  'OTHER'
)

const costItemArb: fc.Arbitrary<CostItemInput> = fc.record({
  costType: costTypeArb,
  amount: fc.integer({ min: 1, max: 10000 }).map(n => n / 100), // Generate cents, convert to decimal
  currency: fc.constant('TRY'),
  description: fc.option(fc.string({ maxLength: 100 }), { nil: undefined })
})

describe('MaliyetHesaplayici Property Tests', () => {
  /**
   * Property 15: Maliyet hesaplama doğruluğu
   * **Validates: Requirement 6.2**
   * 
   * Herhangi bir maliyet kalemi seti için:
   * - toplam maliyet = kalemlerin toplamı
   * - birim başına maliyet = toplam / toplam miktar
   * - kg başına maliyet = toplam / toplam ağırlık
   */
  describe('Property 15: Maliyet hesaplama doğruluğu', () => {
    it('should calculate total cost as sum of all cost items', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(costItemArb, { minLength: 1, maxLength: 5 }),
          fc.integer({ min: 1, max: 1000 }),
          async (shipmentId, costItems, weight) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, weight, 0)
              
              // Add cost items
              for (const costItem of costItems) {
                await addCostItem(shipmentId, costItem)
              }
              
              // Calculate totals (Requirement 6.2)
              const summary = await calculateTotals(shipmentId)
              
              // Expected total = sum of all amounts
              const expectedTotal = costItems.reduce((sum, item) => sum + item.amount, 0)
              
              // Verify total cost calculation
              expect(summary.totalCost).toBeCloseTo(expectedTotal, 2)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 }
      )
    })
    
    it('should calculate cost per unit correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(costItemArb, { minLength: 1, maxLength: 3 }),
          fc.integer({ min: 1, max: 10 }),
          fc.integer({ min: 1, max: 100 }),
          fc.integer({ min: 1, max: 1000 }),
          async (shipmentId, costItems, itemCount, quantityPerItem, weight) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, weight, 0)
              await addTestShipmentItems(shipmentId, itemCount, quantityPerItem)
              
              // Add cost items
              for (const costItem of costItems) {
                await addCostItem(shipmentId, costItem)
              }
              
              // Calculate totals (Requirement 6.2)
              const summary = await calculateTotals(shipmentId)
              
              // Expected calculations
              const expectedTotal = costItems.reduce((sum, item) => sum + item.amount, 0)
              const totalQuantity = itemCount * quantityPerItem
              const expectedCostPerUnit = expectedTotal / totalQuantity
              
              // Verify cost per unit calculation
              expect(summary.costPerUnit).toBeCloseTo(expectedCostPerUnit, 2)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 3 }
      )
    })
    
    it('should calculate cost per kg correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(costItemArb, { minLength: 1, maxLength: 3 }),
          fc.integer({ min: 1, max: 1000 }),
          async (shipmentId, costItems, weight) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, weight, 0)
              
              // Add cost items
              for (const costItem of costItems) {
                await addCostItem(shipmentId, costItem)
              }
              
              // Calculate totals (Requirement 6.2)
              const summary = await calculateTotals(shipmentId)
              
              // Expected calculations
              const expectedTotal = costItems.reduce((sum, item) => sum + item.amount, 0)
              const expectedCostPerKg = expectedTotal / weight
              
              // Verify cost per kg calculation
              expect(summary.costPerKg).toBeCloseTo(expectedCostPerKg, 2)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 }
      )
    })
    
    it('should handle zero quantity gracefully', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const costItems = fc.sample(fc.array(costItemArb, { minLength: 1, maxLength: 3 }), 1)[0]
      const weight = 100
      
      try {
        // Setup shipment with no items (zero quantity)
        await setupTestShipment(shipmentId, weight, 0)
        
        // Add cost items
        for (const costItem of costItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Calculate totals
        const summary = await calculateTotals(shipmentId)
        
        // With zero quantity, cost per unit should be 0
        expect(summary.costPerUnit).toBe(0)
        
        // Cost per kg should still be calculated
        const expectedTotal = costItems.reduce((sum, item) => sum + item.amount, 0)
        expect(summary.costPerKg).toBeCloseTo(expectedTotal / weight, 2)
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should handle zero weight gracefully', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const costItems = fc.sample(fc.array(costItemArb, { minLength: 1, maxLength: 3 }), 1)[0]
      
      try {
        // Setup shipment with zero weight
        await setupTestShipment(shipmentId, 0, 0)
        await addTestShipmentItems(shipmentId, 2, 10)
        
        // Add cost items
        for (const costItem of costItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Calculate totals
        const summary = await calculateTotals(shipmentId)
        
        // With zero weight, cost per kg should be 0
        expect(summary.costPerKg).toBe(0)
        
        // Cost per unit should still be calculated
        const expectedTotal = costItems.reduce((sum, item) => sum + item.amount, 0)
        expect(summary.costPerUnit).toBeCloseTo(expectedTotal / 20, 2)
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should return all cost items in summary', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(costItemArb, { minLength: 1, maxLength: 5 }),
          fc.integer({ min: 1, max: 1000 }),
          async (shipmentId, costItems, weight) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, weight, 0)
              
              // Add cost items
              const addedItems = []
              for (const costItem of costItems) {
                const added = await addCostItem(shipmentId, costItem)
                addedItems.push(added)
              }
              
              // Calculate totals
              const summary = await calculateTotals(shipmentId)
              
              // Should return all items
              expect(summary.items.length).toBe(costItems.length)
              
              // Verify each item
              for (let i = 0; i < costItems.length; i++) {
                const original = costItems[i]
                const returned = summary.items.find(item => 
                  item.costType === original.costType &&
                  Math.abs(item.amount - original.amount) < 0.01
                )
                expect(returned).toBeDefined()
              }
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 3 }
      )
    })
  })
  
  /**
   * Property 16: Maliyet sapma hesaplama
   * **Validates: Requirement 6.3**
   * 
   * Herhangi bir tamamlanmış sevkiyat için:
   * sapma oranı = ((gerçekleşen maliyet - tahmini maliyet) / tahmini maliyet) * 100
   */
  describe('Property 16: Maliyet sapma hesaplama', () => {
    it('should calculate deviation percentage correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.integer({ min: 100, max: 10000 }),
          fc.array(costItemArb, { minLength: 1, maxLength: 5 }),
          async (shipmentId, estimatedCost, costItems) => {
            try {
              // Setup
              await setupTestShipment(shipmentId, 100, estimatedCost)
              
              // Add cost items
              for (const costItem of costItems) {
                await addCostItem(shipmentId, costItem)
              }
              
              // Calculate deviation (Requirement 6.3)
              const deviation = await calculateDeviation(shipmentId)
              
              // Expected calculations
              const actualCost = costItems.reduce((sum, item) => sum + item.amount, 0)
              const expectedDifference = actualCost - estimatedCost
              const expectedPercentage = (expectedDifference / estimatedCost) * 100
              
              // Verify deviation calculation
              expect(deviation.estimatedCost).toBeCloseTo(estimatedCost, 2)
              expect(deviation.actualCost).toBeCloseTo(actualCost, 2)
              expect(deviation.difference).toBeCloseTo(expectedDifference, 2)
              expect(deviation.deviationPercentage).toBeCloseTo(expectedPercentage, 2)
              
              // Cleanup
              await cleanupTestShipment(shipmentId)
            } catch (error) {
              await cleanupTestShipment(shipmentId)
              throw error
            }
          }
        ),
        { numRuns: 5 }
      )
    })
    
    it('should handle positive deviation (over budget)', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const estimatedCost = 1000
      const actualCostItems: CostItemInput[] = [
        { costType: 'TRANSPORT', amount: 800, currency: 'TRY' },
        { costType: 'FUEL', amount: 500, currency: 'TRY' }
      ]
      
      try {
        // Setup - actual cost (1300) > estimated (1000)
        await setupTestShipment(shipmentId, 100, estimatedCost)
        
        for (const costItem of actualCostItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Calculate deviation
        const deviation = await calculateDeviation(shipmentId)
        
        // Should show positive deviation (over budget)
        expect(deviation.difference).toBeGreaterThan(0)
        expect(deviation.deviationPercentage).toBeGreaterThan(0)
        expect(deviation.deviationPercentage).toBeCloseTo(30, 1) // 30% over
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should handle negative deviation (under budget)', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const estimatedCost = 1000
      const actualCostItems: CostItemInput[] = [
        { costType: 'TRANSPORT', amount: 400, currency: 'TRY' },
        { costType: 'FUEL', amount: 300, currency: 'TRY' }
      ]
      
      try {
        // Setup - actual cost (700) < estimated (1000)
        await setupTestShipment(shipmentId, 100, estimatedCost)
        
        for (const costItem of actualCostItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Calculate deviation
        const deviation = await calculateDeviation(shipmentId)
        
        // Should show negative deviation (under budget)
        expect(deviation.difference).toBeLessThan(0)
        expect(deviation.deviationPercentage).toBeLessThan(0)
        expect(deviation.deviationPercentage).toBeCloseTo(-30, 1) // 30% under
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should handle zero estimated cost gracefully', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const costItems: CostItemInput[] = [
        { costType: 'TRANSPORT', amount: 500, currency: 'TRY' }
      ]
      
      try {
        // Setup with zero estimated cost
        await setupTestShipment(shipmentId, 100, 0)
        
        for (const costItem of costItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Calculate deviation
        const deviation = await calculateDeviation(shipmentId)
        
        // With zero estimated cost, deviation percentage should be 0
        expect(deviation.estimatedCost).toBe(0)
        expect(deviation.actualCost).toBeGreaterThan(0)
        expect(deviation.deviationPercentage).toBe(0)
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
    
    it('should handle exact match (zero deviation)', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const estimatedCost = 1000
      const actualCostItems: CostItemInput[] = [
        { costType: 'TRANSPORT', amount: 600, currency: 'TRY' },
        { costType: 'FUEL', amount: 400, currency: 'TRY' }
      ]
      
      try {
        // Setup - actual cost = estimated cost
        await setupTestShipment(shipmentId, 100, estimatedCost)
        
        for (const costItem of actualCostItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Calculate deviation
        const deviation = await calculateDeviation(shipmentId)
        
        // Should show zero deviation
        expect(deviation.difference).toBeCloseTo(0, 2)
        expect(deviation.deviationPercentage).toBeCloseTo(0, 2)
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
  })
  
  describe('Cost Breakdown', () => {
    it('should group costs by type correctly', async () => {
      const shipmentId = fc.sample(fc.uuid(), 1)[0]
      const costItems: CostItemInput[] = [
        { costType: 'TRANSPORT', amount: 500, currency: 'TRY' },
        { costType: 'TRANSPORT', amount: 300, currency: 'TRY' },
        { costType: 'FUEL', amount: 200, currency: 'TRY' },
        { costType: 'INSURANCE', amount: 100, currency: 'TRY' }
      ]
      
      try {
        // Setup
        await setupTestShipment(shipmentId, 100, 0)
        
        for (const costItem of costItems) {
          await addCostItem(shipmentId, costItem)
        }
        
        // Get breakdown
        const breakdown = await getCostBreakdown(shipmentId)
        
        // Verify grouping by type
        expect(breakdown.itemsByType['TRANSPORT']).toBeCloseTo(800, 2)
        expect(breakdown.itemsByType['FUEL']).toBeCloseTo(200, 2)
        expect(breakdown.itemsByType['INSURANCE']).toBeCloseTo(100, 2)
        
        // Verify total
        expect(breakdown.totalCost).toBeCloseTo(1100, 2)
        
        // Cleanup
        await cleanupTestShipment(shipmentId)
      } catch (error) {
        await cleanupTestShipment(shipmentId)
        throw error
      }
    })
  })
})
