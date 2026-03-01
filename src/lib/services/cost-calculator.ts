/**
 * MaliyetHesaplayici (Cost Calculator) Service
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Handles shipment cost calculations including:
 * - Adding cost items (nakliye, yakıt, sigorta, yükleme/boşaltma, diğer)
 * - Calculating totals (total cost, cost per unit, cost per kg)
 * - Calculating cost deviation (estimated vs actual)
 * - Providing detailed cost breakdown
 * 
 * Requirements: 6.1, 6.2, 6.3, 6.4
 */

import { getDbClient } from '@/lib/db-direct'
import type {
  CostItemInput,
  CostSummary,
  CostDeviation,
  ShipmentCostDetail
} from '@/types/shipment'

/**
 * Cost breakdown with additional details
 */
export interface CostBreakdown {
  totalCost: number
  costPerUnit: number
  costPerKg: number
  items: ShipmentCostDetail[]
  itemsByType: Record<string, number>
}

// Export Turkish class name alias for backward compatibility
export const MaliyetHesaplayici = {
  addCostItem,
  calculateTotals,
  calculateDeviation,
  getCostBreakdown
}

/**
 * Add a cost item to a shipment
 * Requirement 6.1: Maliyet kalemleri ayrı ayrı girilmeli
 * 
 * @param shipmentId - Shipment ID
 * @param cost - Cost item details
 * @returns Created cost record
 */
export async function addCostItem(
  shipmentId: string,
  cost: CostItemInput
): Promise<ShipmentCostDetail> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Verify shipment exists
    const shipmentResult = await client.query(
      'SELECT id FROM shipments WHERE id = $1',
      [shipmentId]
    )
    
    if (shipmentResult.rows.length === 0) {
      throw new Error(`Sevkiyat bulunamadı: ${shipmentId}`)
    }
    
    // Insert cost item
    const id = `cost_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const result = await client.query(
      `INSERT INTO shipment_costs (
        id,
        "shipmentId",
        "costType",
        amount,
        currency,
        description,
        "isPaid",
        "createdAt",
        "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING 
        id,
        "costType",
        amount,
        currency,
        description,
        "invoiceNumber",
        "isPaid"`,
      [
        id,
        shipmentId,
        cost.costType,
        cost.amount,
        cost.currency || 'TRY',
        cost.description || null,
        false
      ]
    )
    
    // Update shipment total cost
    await updateShipmentTotalCost(client, shipmentId)
    
    await client.query('COMMIT')
    
    return {
      id: result.rows[0].id,
      costType: result.rows[0].costType,
      amount: parseFloat(result.rows[0].amount),
      currency: result.rows[0].currency,
      description: result.rows[0].description,
      invoiceNumber: result.rows[0].invoiceNumber,
      isPaid: result.rows[0].isPaid
    }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

/**
 * Calculate cost totals for a shipment
 * Requirement 6.2: Toplam maliyet, birim başına maliyet, kg başına maliyet otomatik hesaplanmalı
 * 
 * @param shipmentId - Shipment ID
 * @returns Cost summary with totals
 */
export async function calculateTotals(shipmentId: string): Promise<CostSummary> {
  const client = await getDbClient()
  
  try {
    // Get shipment details
    const shipmentResult = await client.query(
      `SELECT 
        s.id,
        s.weight,
        COALESCE(SUM(si.quantity), 0) as "totalQuantity"
      FROM shipments s
      LEFT JOIN shipment_items si ON si."shipmentId" = s.id
      WHERE s.id = $1
      GROUP BY s.id, s.weight`,
      [shipmentId]
    )
    
    if (shipmentResult.rows.length === 0) {
      throw new Error(`Sevkiyat bulunamadı: ${shipmentId}`)
    }
    
    const shipment = shipmentResult.rows[0]
    const weight = parseFloat(shipment.weight) || 0
    const totalQuantity = parseFloat(shipment.totalQuantity) || 0
    
    // Get all cost items
    const costsResult = await client.query(
      `SELECT 
        id,
        "costType",
        amount,
        currency,
        description,
        "invoiceNumber",
        "isPaid"
      FROM shipment_costs
      WHERE "shipmentId" = $1
      ORDER BY "createdAt" ASC`,
      [shipmentId]
    )
    
    const items: ShipmentCostDetail[] = costsResult.rows.map(row => ({
      id: row.id,
      costType: row.costType,
      amount: parseFloat(row.amount),
      currency: row.currency,
      description: row.description,
      invoiceNumber: row.invoiceNumber,
      isPaid: row.isPaid
    }))
    
    // Calculate total cost
    const totalCost = items.reduce((sum, item) => sum + item.amount, 0)
    
    // Calculate cost per unit (Requirement 6.2)
    const costPerUnit = totalQuantity > 0 ? totalCost / totalQuantity : 0
    
    // Calculate cost per kg (Requirement 6.2)
    const costPerKg = weight > 0 ? totalCost / weight : 0
    
    return {
      totalCost,
      costPerUnit,
      costPerKg,
      items
    }
  } finally {
    await client.end()
  }
}

/**
 * Calculate cost deviation between estimated and actual costs
 * Requirement 6.3: Tahmini vs gerçekleşen maliyet sapma oranı hesaplanmalı
 * 
 * @param shipmentId - Shipment ID
 * @returns Cost deviation details
 */
export async function calculateDeviation(shipmentId: string): Promise<CostDeviation> {
  const client = await getDbClient()
  
  try {
    // Get shipment estimated cost
    const shipmentResult = await client.query(
      'SELECT "estimatedCost", cost FROM shipments WHERE id = $1',
      [shipmentId]
    )
    
    if (shipmentResult.rows.length === 0) {
      throw new Error(`Sevkiyat bulunamadı: ${shipmentId}`)
    }
    
    const estimatedCost = parseFloat(shipmentResult.rows[0].estimatedCost) || 0
    const actualCost = parseFloat(shipmentResult.rows[0].cost) || 0
    
    // Calculate difference
    const difference = actualCost - estimatedCost
    
    // Calculate deviation percentage (Requirement 6.3)
    // Formula: ((actualCost - estimatedCost) / estimatedCost) * 100
    const deviationPercentage = estimatedCost > 0 
      ? (difference / estimatedCost) * 100 
      : 0
    
    return {
      estimatedCost,
      actualCost,
      difference,
      deviationPercentage
    }
  } finally {
    await client.end()
  }
}

/**
 * Get detailed cost breakdown for a shipment
 * 
 * @param shipmentId - Shipment ID
 * @returns Detailed cost breakdown
 */
export async function getCostBreakdown(shipmentId: string): Promise<CostBreakdown> {
  const summary = await calculateTotals(shipmentId)
  
  // Group costs by type
  const itemsByType: Record<string, number> = {}
  
  for (const item of summary.items) {
    if (!itemsByType[item.costType]) {
      itemsByType[item.costType] = 0
    }
    itemsByType[item.costType] += item.amount
  }
  
  return {
    totalCost: summary.totalCost,
    costPerUnit: summary.costPerUnit,
    costPerKg: summary.costPerKg,
    items: summary.items,
    itemsByType
  }
}

/**
 * Update shipment total cost (internal helper)
 * 
 * @param client - Database client
 * @param shipmentId - Shipment ID
 */
async function updateShipmentTotalCost(
  client: Awaited<ReturnType<typeof getDbClient>>,
  shipmentId: string
): Promise<void> {
  // Calculate total from all cost items
  const result = await client.query(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM shipment_costs
     WHERE "shipmentId" = $1`,
    [shipmentId]
  )
  
  const totalCost = parseFloat(result.rows[0].total)
  
  // Update shipment cost field
  await client.query(
    'UPDATE shipments SET cost = $1, "updatedAt" = NOW() WHERE id = $2',
    [totalCost, shipmentId]
  )
}
