/**
 * ShipmentService — Sevkiyat Modülü Temel Servis Katmanı
 * 
 * Tüm CRUD işlemleri, sevkiyat kodu üretimi, zorunlu alan doğrulama,
 * aktif sevkiyat silme engeli ve filtrelenmiş listeleme fonksiyonlarını içerir.
 * 
 * Mevcut getDbClient() + raw SQL pattern'i korunmaktadır.
 */

import { getDbClient } from '@/lib/db-direct'
import type {
  CreateShipmentInput,
  UpdateShipmentInput,
  ShipmentFilters,
  ShipmentDetail,
  ShipmentItemDetail,
  ShipmentCostDetail,
  ShipmentTrackingDetail,
  ShipmentApprovalDetail,
  ShipmentDocumentDetail,
  StockReservationDetail,
  ShipmentStatus,
  PaginatedResult,
} from '@/types/shipment'
import { VALID_TRANSITIONS } from '@/types/shipment'

// =====================================================
// SHIPMENT CODE GENERATION
// =====================================================

/**
 * Benzersiz sevkiyat kodu üretir.
 * Format: SEV-YYYYMMDD-XXXX (XXXX = o gün içindeki sıra numarası)
 */
export async function generateShipmentCode(client?: any): Promise<string> {
  const shouldCloseClient = !client
  if (!client) {
    client = await getDbClient()
  }

  try {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const dateStr = `${year}${month}${day}`

    // Count today's shipments to determine sequence number
    const countResult = await client.query(
      `SELECT COUNT(*) as count FROM shipments WHERE code LIKE $1`,
      [`SEV-${dateStr}-%`]
    )
    const seq = String(parseInt(countResult.rows[0].count) + 1).padStart(4, '0')
    return `SEV-${dateStr}-${seq}`
  } finally {
    if (shouldCloseClient) {
      await client.end()
    }
  }
}

// =====================================================
// VALIDATION
// =====================================================

interface ValidationError {
  field: string
  message: string
}

/**
 * Zorunlu alan doğrulaması yapar.
 * Zorunlu alanlar: type, cariId, origin, destination, departureDate, items (en az 1)
 */
export function validateCreateShipmentInput(data: CreateShipmentInput): ValidationError[] {
  const errors: ValidationError[] = []

  if (!data.type) {
    errors.push({ field: 'type', message: 'Sevkiyat türü zorunludur' })
  }
  if (!data.cariId) {
    errors.push({ field: 'cariId', message: 'Cari hesap zorunludur' })
  }
  if (!data.origin) {
    errors.push({ field: 'origin', message: 'Çıkış noktası zorunludur' })
  }
  if (!data.destination) {
    errors.push({ field: 'destination', message: 'Varış noktası zorunludur' })
  }
  if (!data.departureDate) {
    errors.push({ field: 'departureDate', message: 'Sevk tarihi zorunludur' })
  }
  if (!data.items || data.items.length === 0) {
    errors.push({ field: 'items', message: 'En az bir ürün eklenmelidir' })
  }

  return errors
}

// =====================================================
// CREATE SHIPMENT
// =====================================================

/**
 * Transaction içinde yeni sevkiyat oluşturur.
 * - Zorunlu alan doğrulaması
 * - Cari hesap varlık kontrolü
 * - Benzersiz sevkiyat kodu üretimi
 * - Sevkiyat ve kalemlerini atomik olarak oluşturma
 */
export async function createShipment(data: CreateShipmentInput): Promise<any> {
  // Validate required fields
  const validationErrors = validateCreateShipmentInput(data)
  if (validationErrors.length > 0) {
    throw new ShipmentValidationError('Zorunlu alanlar eksik', validationErrors)
  }

  const client = await getDbClient()
  try {
    // Check customer exists
    const customerResult = await client.query(
      'SELECT id FROM cariler WHERE id = $1',
      [data.cariId]
    )
    if (customerResult.rows.length === 0) {
      throw new ShipmentNotFoundError('Cari hesap bulunamadı')
    }

    await client.query('BEGIN')
    try {
      // Generate unique shipment code
      const code = await generateShipmentCode(client)

      // Insert shipment
      const shipmentResult = await client.query(
        `INSERT INTO shipments (
          code, type, "cariId", "vehicleId", "departureDate", "arrivalDate",
          origin, destination, status, weight, volume, cost, notes,
          "logisticCompanyId", "logisticDriverId", "logisticVehicleId",
          priority, "urgencyLevel", "specialInstructions",
          "requiresApproval", "estimatedCost",
          "templateId", "productionId", "expectedDeliveryDate", "createdBy",
          "createdAt", "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11, $12, $13,
          $14, $15, $16,
          $17, $18, $19,
          $20, $21,
          $22, $23, $24, $25,
          NOW(), NOW()
        ) RETURNING *`,
        [
          code,
          data.type,
          data.cariId,
          data.vehicleId || null,
          new Date(data.departureDate as string),
          data.arrivalDate ? new Date(data.arrivalDate as string) : null,
          data.origin,
          data.destination,
          'DRAFT',
          data.weight || null,
          data.volume || null,
          data.estimatedCost || null,
          data.notes || null,
          data.logisticCompanyId || null,
          data.logisticDriverId || null,
          data.logisticVehicleId || null,
          data.priority || 'NORMAL',
          data.urgencyLevel || 'STANDARD',
          data.specialInstructions || null,
          false,
          data.estimatedCost || null,
          data.templateId || null,
          data.productionId || null,
          data.expectedDeliveryDate ? new Date(data.expectedDeliveryDate as string) : null,
          data.createdBy || null,
        ]
      )
      const shipment = shipmentResult.rows[0]

      // Insert shipment items
      for (const item of data.items) {
        await client.query(
          `INSERT INTO shipment_items ("shipmentId", "productId", quantity, unit, "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, NOW(), NOW())`,
          [shipment.id, item.productId, item.quantity, item.unit]
        )
      }

      // Insert cost items if provided
      if (data.costItems && data.costItems.length > 0) {
        for (const costItem of data.costItems) {
          await client.query(
            `INSERT INTO shipment_costs ("shipmentId", "costType", amount, currency, description, "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
            [
              shipment.id,
              costItem.costType,
              costItem.amount,
              costItem.currency || 'TRY',
              costItem.description || null,
            ]
          )
        }
      }

      await client.query('COMMIT')
      return shipment
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } finally {
    await client.end()
  }
}

// =====================================================
// UPDATE SHIPMENT
// =====================================================

/**
 * Mevcut sevkiyatı günceller.
 * - Sevkiyat varlık kontrolü
 * - Durum kontrolü (DELIVERED ve CANCELLED durumlarında güncelleme engeli)
 */
export async function updateShipment(id: string, data: UpdateShipmentInput): Promise<any> {
  if (!id) {
    throw new ShipmentValidationError('Sevkiyat ID zorunludur', [
      { field: 'id', message: 'Sevkiyat ID zorunludur' },
    ])
  }

  const client = await getDbClient()
  try {
    // Check shipment exists
    const existingResult = await client.query(
      'SELECT * FROM shipments WHERE id = $1',
      [id]
    )
    if (existingResult.rows.length === 0) {
      throw new ShipmentNotFoundError('Sevkiyat bulunamadı')
    }

    const existing = existingResult.rows[0]

    // Prevent updates on terminal states
    if (existing.status === 'DELIVERED' || existing.status === 'CANCELLED') {
      throw new ShipmentBusinessError(
        `"${existing.status}" durumundaki sevkiyat güncellenemez`
      )
    }

    await client.query('BEGIN')
    try {
      const updateFields: string[] = []
      const updateValues: any[] = []
      let paramIdx = 1

      const fieldMap: Record<string, string> = {
        type: 'type',
        cariId: '"cariId"',
        origin: 'origin',
        destination: 'destination',
        departureDate: '"departureDate"',
        arrivalDate: '"arrivalDate"',
        vehicleId: '"vehicleId"',
        logisticCompanyId: '"logisticCompanyId"',
        logisticDriverId: '"logisticDriverId"',
        logisticVehicleId: '"logisticVehicleId"',
        priority: 'priority',
        urgencyLevel: '"urgencyLevel"',
        specialInstructions: '"specialInstructions"',
        notes: 'notes',
        weight: 'weight',
        volume: 'volume',
        estimatedCost: '"estimatedCost"',
        expectedDeliveryDate: '"expectedDeliveryDate"',
        rejectionReason: '"rejectionReason"',
      }

      for (const [key, column] of Object.entries(fieldMap)) {
        if ((data as any)[key] !== undefined) {
          let value = (data as any)[key]
          // Handle date fields
          if (
            (key === 'departureDate' || key === 'arrivalDate' || key === 'expectedDeliveryDate') &&
            value !== null
          ) {
            value = new Date(value as string)
          }
          updateFields.push(`${column} = $${paramIdx}`)
          updateValues.push(value)
          paramIdx++
        }
      }

      if (updateFields.length === 0) {
        await client.query('ROLLBACK')
        return existing
      }

      updateFields.push(`"updatedAt" = NOW()`)
      updateValues.push(id)

      const updateQuery = `UPDATE shipments SET ${updateFields.join(', ')} WHERE id = $${paramIdx} RETURNING *`
      const updateResult = await client.query(updateQuery, updateValues)

      await client.query('COMMIT')
      return updateResult.rows[0]
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } finally {
    await client.end()
  }
}

// =====================================================
// DELETE SHIPMENT
// =====================================================

/**
 * Sevkiyatı siler.
 * - Aktif sevkiyat silme engeli: IN_TRANSIT ve DELIVERED durumlarında silme reddedilir.
 * - İlişkili kayıtları (items, waybills) da siler.
 */
export async function deleteShipment(id: string): Promise<void> {
  if (!id) {
    throw new ShipmentValidationError('Sevkiyat ID zorunludur', [
      { field: 'id', message: 'Sevkiyat ID zorunludur' },
    ])
  }

  const client = await getDbClient()
  try {
    const shipmentResult = await client.query(
      'SELECT id, status, code FROM shipments WHERE id = $1',
      [id]
    )
    if (shipmentResult.rows.length === 0) {
      throw new ShipmentNotFoundError('Sevkiyat bulunamadı')
    }

    const shipment = shipmentResult.rows[0]

    // Block deletion of active shipments
    if (shipment.status === 'IN_TRANSIT' || shipment.status === 'DELIVERED') {
      throw new ShipmentBusinessError(
        'Bu durumdaki sevkiyat silinemez'
      )
    }

    await client.query('BEGIN')
    try {
      // Delete related records (cascade should handle most, but be explicit for waybills)
      await client.query('DELETE FROM shipment_items WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_costs WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_trackings WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_approvals WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM stock_reservations WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_integration_logs WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_audit_logs WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipment_documents WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM notification_logs WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM waybills WHERE "shipmentId" = $1', [id])
      await client.query('DELETE FROM shipments WHERE id = $1', [id])

      await client.query('COMMIT')
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } finally {
    await client.end()
  }
}


// =====================================================
// GET SHIPMENT (DETAIL)
// =====================================================

/**
 * Detaylı sevkiyat bilgisi döndürür.
 * İlişkili veriler: items, costs, trackings, approvals, documents, reservations
 */
export async function getShipment(id: string): Promise<ShipmentDetail> {
  if (!id) {
    throw new ShipmentValidationError('Sevkiyat ID zorunludur', [
      { field: 'id', message: 'Sevkiyat ID zorunludur' },
    ])
  }

  const client = await getDbClient()
  try {
    // Get shipment with cari and vehicle info
    const shipmentResult = await client.query(
      `SELECT s.*,
        c.name as "cariName",
        v.plate as "vehiclePlate",
        lc.name as "logisticCompanyName",
        ld."firstName" || ' ' || ld."lastName" as "logisticDriverName"
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      LEFT JOIN vehicles v ON s."vehicleId" = v.id
      LEFT JOIN logistic_companies lc ON s."logisticCompanyId" = lc.id
      LEFT JOIN logistic_drivers ld ON s."logisticDriverId" = ld.id
      WHERE s.id = $1`,
      [id]
    )

    if (shipmentResult.rows.length === 0) {
      throw new ShipmentNotFoundError('Sevkiyat bulunamadı')
    }

    const shipment = shipmentResult.rows[0]

    // Get items with product info
    const itemsResult = await client.query(
      `SELECT si.id, si."productId", si.quantity, si.unit,
        p.name as "productName"
      FROM shipment_items si
      LEFT JOIN products p ON si."productId" = p.id
      WHERE si."shipmentId" = $1`,
      [id]
    )

    // Get costs
    const costsResult = await client.query(
      `SELECT id, "costType", amount, currency, description, "invoiceNumber", "isPaid"
      FROM shipment_costs
      WHERE "shipmentId" = $1
      ORDER BY "createdAt" ASC`,
      [id]
    )

    // Get trackings
    const trackingsResult = await client.query(
      `SELECT id, status, description, timestamp, address, latitude, longitude
      FROM shipment_trackings
      WHERE "shipmentId" = $1
      ORDER BY timestamp ASC`,
      [id]
    )

    // Get approvals
    const approvalsResult = await client.query(
      `SELECT id, "approverUserId", "approverName", "approvalType", status, notes, "requestedAt", "approvedAt"
      FROM shipment_approvals
      WHERE "shipmentId" = $1
      ORDER BY "requestedAt" DESC`,
      [id]
    )

    // Get documents
    const documentsResult = await client.query(
      `SELECT id, "documentType", "documentNumber", title, "filePath", status, "generatedAt"
      FROM shipment_documents
      WHERE "shipmentId" = $1
      ORDER BY "generatedAt" DESC`,
      [id]
    )

    // Get reservations
    const reservationsResult = await client.query(
      `SELECT sr.id, sr."productId", sr."warehouseId", sr.quantity, sr.unit, sr.status, sr."reservedAt",
        p.name as "productName",
        w.name as "warehouseName"
      FROM stock_reservations sr
      LEFT JOIN products p ON sr."productId" = p.id
      LEFT JOIN warehouses w ON sr."warehouseId" = w.id
      WHERE sr."shipmentId" = $1`,
      [id]
    )

    const detail: ShipmentDetail = {
      id: shipment.id,
      code: shipment.code,
      type: shipment.type,
      cariId: shipment.cariId,
      cariName: shipment.cariName || undefined,
      vehicleId: shipment.vehicleId,
      vehiclePlate: shipment.vehiclePlate || null,
      departureDate: shipment.departureDate?.toISOString?.() || shipment.departureDate,
      arrivalDate: shipment.arrivalDate?.toISOString?.() || shipment.arrivalDate || null,
      origin: shipment.origin,
      destination: shipment.destination,
      status: shipment.status,
      weight: shipment.weight,
      volume: shipment.volume,
      cost: shipment.cost,
      notes: shipment.notes,
      logisticCompanyId: shipment.logisticCompanyId,
      logisticCompanyName: shipment.logisticCompanyName || null,
      logisticDriverId: shipment.logisticDriverId,
      logisticDriverName: shipment.logisticDriverName || null,
      logisticVehicleId: shipment.logisticVehicleId,
      priority: shipment.priority,
      urgencyLevel: shipment.urgencyLevel,
      specialInstructions: shipment.specialInstructions,
      requiresApproval: shipment.requiresApproval,
      isApproved: shipment.isApproved,
      approvedAt: shipment.approvedAt?.toISOString?.() || shipment.approvedAt || null,
      approvedBy: shipment.approvedBy,
      estimatedCost: shipment.estimatedCost,
      actualCost: shipment.actualCost,
      templateId: shipment.templateId,
      productionId: shipment.productionId,
      rejectionReason: shipment.rejectionReason,
      expectedDeliveryDate: shipment.expectedDeliveryDate?.toISOString?.() || shipment.expectedDeliveryDate || null,
      actualDeliveryDate: shipment.actualDeliveryDate?.toISOString?.() || shipment.actualDeliveryDate || null,
      createdBy: shipment.createdBy,
      createdAt: shipment.createdAt?.toISOString?.() || shipment.createdAt,
      updatedAt: shipment.updatedAt?.toISOString?.() || shipment.updatedAt,
      items: itemsResult.rows.map((row: any): ShipmentItemDetail => ({
        id: row.id,
        productId: row.productId,
        productName: row.productName || undefined,
        quantity: row.quantity,
        unit: row.unit,
      })),
      costs: costsResult.rows.map((row: any): ShipmentCostDetail => ({
        id: row.id,
        costType: row.costType,
        amount: row.amount,
        currency: row.currency,
        description: row.description,
        invoiceNumber: row.invoiceNumber,
        isPaid: row.isPaid,
      })),
      trackings: trackingsResult.rows.map((row: any): ShipmentTrackingDetail => ({
        id: row.id,
        status: row.status,
        description: row.description,
        timestamp: row.timestamp?.toISOString?.() || row.timestamp,
        address: row.address,
        latitude: row.latitude,
        longitude: row.longitude,
      })),
      approvals: approvalsResult.rows.map((row: any): ShipmentApprovalDetail => ({
        id: row.id,
        approverUserId: row.approverUserId,
        approverName: row.approverName,
        approvalType: row.approvalType,
        status: row.status,
        notes: row.notes,
        requestedAt: row.requestedAt?.toISOString?.() || row.requestedAt,
        approvedAt: row.approvedAt?.toISOString?.() || row.approvedAt || undefined,
      })),
      documents: documentsResult.rows.map((row: any): ShipmentDocumentDetail => ({
        id: row.id,
        documentType: row.documentType,
        documentNumber: row.documentNumber,
        title: row.title,
        filePath: row.filePath,
        status: row.status,
        generatedAt: row.generatedAt?.toISOString?.() || row.generatedAt,
      })),
      reservations: reservationsResult.rows.map((row: any): StockReservationDetail => ({
        id: row.id,
        productId: row.productId,
        productName: row.productName || undefined,
        warehouseId: row.warehouseId,
        warehouseName: row.warehouseName || undefined,
        quantity: row.quantity,
        unit: row.unit,
        status: row.status,
        reservedAt: row.reservedAt?.toISOString?.() || row.reservedAt,
      })),
    }

    return detail
  } finally {
    await client.end()
  }
}


// =====================================================
// LIST SHIPMENTS (FILTERED & PAGINATED)
// =====================================================

/**
 * Filtrelenmiş ve sayfalanmış sevkiyat listesi döndürür.
 * Desteklenen filtreler: search, status, type, cariId, vehicleId, driverId,
 * priority, urgencyLevel, dateFrom, dateTo, costMin, costMax, warehouseId
 */
export async function listShipments(
  filters: ShipmentFilters = {}
): Promise<PaginatedResult<any>> {
  const client = await getDbClient()
  try {
    const page = filters.page || 1
    const pageSize = filters.pageSize || 20
    const offset = (page - 1) * pageSize

    const conditions: string[] = []
    const values: any[] = []
    let paramIdx = 1

    // Search filter (code, origin, destination, notes, cari name)
    if (filters.search) {
      conditions.push(
        `(s.code ILIKE $${paramIdx} OR s.origin ILIKE $${paramIdx} OR s.destination ILIKE $${paramIdx} OR s.notes ILIKE $${paramIdx} OR c.name ILIKE $${paramIdx})`
      )
      values.push(`%${filters.search}%`)
      paramIdx++
    }

    // Status filter (single or array)
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        conditions.push(`s.status = ANY($${paramIdx})`)
        values.push(filters.status)
      } else {
        conditions.push(`s.status = $${paramIdx}`)
        values.push(filters.status)
      }
      paramIdx++
    }

    // Type filter
    if (filters.type) {
      conditions.push(`s.type = $${paramIdx}`)
      values.push(filters.type)
      paramIdx++
    }

    // Cari filter
    if (filters.cariId) {
      conditions.push(`s."cariId" = $${paramIdx}`)
      values.push(filters.cariId)
      paramIdx++
    }

    // Vehicle filter
    if (filters.vehicleId) {
      conditions.push(`s."vehicleId" = $${paramIdx}`)
      values.push(filters.vehicleId)
      paramIdx++
    }

    // Driver filter
    if (filters.driverId) {
      conditions.push(`s."logisticDriverId" = $${paramIdx}`)
      values.push(filters.driverId)
      paramIdx++
    }

    // Priority filter
    if (filters.priority) {
      conditions.push(`s.priority = $${paramIdx}`)
      values.push(filters.priority)
      paramIdx++
    }

    // Urgency level filter
    if (filters.urgencyLevel) {
      conditions.push(`s."urgencyLevel" = $${paramIdx}`)
      values.push(filters.urgencyLevel)
      paramIdx++
    }

    // Date range filters
    if (filters.dateFrom) {
      conditions.push(`s."departureDate" >= $${paramIdx}`)
      values.push(new Date(filters.dateFrom as string))
      paramIdx++
    }
    if (filters.dateTo) {
      conditions.push(`s."departureDate" <= $${paramIdx}`)
      values.push(new Date(filters.dateTo as string))
      paramIdx++
    }

    // Cost range filters
    if (filters.costMin !== undefined && filters.costMin !== null) {
      conditions.push(`COALESCE(s.cost, 0) >= $${paramIdx}`)
      values.push(filters.costMin)
      paramIdx++
    }
    if (filters.costMax !== undefined && filters.costMax !== null) {
      conditions.push(`COALESCE(s.cost, 0) <= $${paramIdx}`)
      values.push(filters.costMax)
      paramIdx++
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''

    // Sorting
    const allowedSortColumns: Record<string, string> = {
      createdAt: 's."createdAt"',
      departureDate: 's."departureDate"',
      code: 's.code',
      status: 's.status',
      cost: 's.cost',
      priority: 's.priority',
      type: 's.type',
    }
    const sortColumn = allowedSortColumns[filters.sortBy || 'createdAt'] || 's."createdAt"'
    const sortDir = filters.sortOrder === 'asc' ? 'ASC' : 'DESC'

    // Count total
    const countValues = [...values]
    const countResult = await client.query(
      `SELECT COUNT(*) as count
       FROM shipments s
       LEFT JOIN cariler c ON s."cariId" = c.id
       ${whereClause}`,
      countValues
    )
    const total = parseInt(countResult.rows[0].count)

    // Fetch shipments
    const listValues = [...values, pageSize, offset]
    const shipmentsResult = await client.query(
      `SELECT s.*,
        json_build_object('name', c.name, 'code', c.code, 'phone', c.phone) as cariler,
        json_build_object('plate', v.plate, 'brand', v.brand, 'model', v.model) as vehicle
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      LEFT JOIN vehicles v ON s."vehicleId" = v.id
      ${whereClause}
      ORDER BY ${sortColumn} ${sortDir}
      LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      listValues
    )

    const shipments = shipmentsResult.rows

    // Fetch items for all shipments in one query
    if (shipments.length > 0) {
      const shipmentIds = shipments.map((s: any) => s.id)
      const itemsResult = await client.query(
        `SELECT si.*, json_build_object('name', p.name, 'code', p.code, 'unit', p.unit) as product
         FROM shipment_items si
         LEFT JOIN products p ON si."productId" = p.id
         WHERE si."shipmentId" = ANY($1)`,
        [shipmentIds]
      )

      const itemsByShipment: Record<string, any[]> = {}
      for (const item of itemsResult.rows) {
        if (!itemsByShipment[item.shipmentId]) {
          itemsByShipment[item.shipmentId] = []
        }
        itemsByShipment[item.shipmentId].push(item)
      }

      for (const shipment of shipments) {
        shipment.items = itemsByShipment[shipment.id] || []
      }
    }

    return {
      data: shipments,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  } finally {
    await client.end()
  }
}

// =====================================================
// STATUS TRANSITION MANAGEMENT
// =====================================================

/**
 * ShipmentStatus → TrackingStatus eşleme.
 * shipment_trackings tablosu TrackingStatus enum kullanır.
 */
function mapShipmentStatusToTrackingStatus(status: ShipmentStatus): string {
  const mapping: Record<string, string> = {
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
  return mapping[status] || 'DEPARTED'
}

/**
 * Sevkiyat durumunu değiştirir.
 * - VALID_TRANSITIONS kurallarına göre geçerli geçiş kontrolü
 * - Transaction içinde durum güncelleme
 * - shipment_trackings tablosuna zaman çizelgesi kaydı
 * - shipment_audit_logs tablosuna denetim kaydı
 * - DELIVERED durumunda actualDeliveryDate güncelleme
 */
export async function changeStatus(
  id: string,
  newStatus: ShipmentStatus,
  userId: string,
  notes?: string
): Promise<any> {
  if (!id) {
    throw new ShipmentValidationError('Sevkiyat ID zorunludur', [
      { field: 'id', message: 'Sevkiyat ID zorunludur' },
    ])
  }
  if (!newStatus) {
    throw new ShipmentValidationError('Yeni durum zorunludur', [
      { field: 'newStatus', message: 'Yeni durum zorunludur' },
    ])
  }
  if (!userId) {
    throw new ShipmentValidationError('Kullanıcı ID zorunludur', [
      { field: 'userId', message: 'Kullanıcı ID zorunludur' },
    ])
  }

  const client = await getDbClient()
  try {
    // Get current shipment
    const shipmentResult = await client.query(
      'SELECT id, status, code FROM shipments WHERE id = $1',
      [id]
    )
    if (shipmentResult.rows.length === 0) {
      throw new ShipmentNotFoundError('Sevkiyat bulunamadı')
    }

    const shipment = shipmentResult.rows[0]
    const oldStatus: ShipmentStatus = shipment.status

    // Validate transition
    const allowedTransitions = VALID_TRANSITIONS[oldStatus]
    if (!allowedTransitions || !allowedTransitions.includes(newStatus)) {
      throw new ShipmentBusinessError(
        `Geçersiz durum geçişi: "${oldStatus}" → "${newStatus}" geçişine izin verilmiyor`
      )
    }

    await client.query('BEGIN')
    try {
      // Update shipment status
      const updateFields = [`status = $1`, `"updatedAt" = NOW()`]
      const updateValues: any[] = [newStatus]
      let paramIdx = 2

      // If transitioning to DELIVERED, set actualDeliveryDate
      if (newStatus === 'DELIVERED') {
        updateFields.push(`"actualDeliveryDate" = ${paramIdx}`)
        updateValues.push(new Date())
        paramIdx++
      }

      updateValues.push(id)
      const updateQuery = `UPDATE shipments SET ${updateFields.join(', ')} WHERE id = ${paramIdx} RETURNING *`
      const updatedResult = await client.query(updateQuery, updateValues)
      const updatedShipment = updatedResult.rows[0]

      // Add tracking record to shipment_trackings
      const trackingStatus = mapShipmentStatusToTrackingStatus(newStatus)
      const trackingDescription = notes || `Durum değişikliği: ${oldStatus} → ${newStatus}`
      await client.query(
        `INSERT INTO shipment_trackings ("shipmentId", status, description, timestamp)
         VALUES ($1, $2::\"TrackingStatus\", $3, NOW())`,
        [id, trackingStatus, trackingDescription]
      )

      // Add audit log record to shipment_audit_logs
      await client.query(
        `INSERT INTO shipment_audit_logs ("shipmentId", action, "oldValues", "newValues", "userId", "userName", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [
          id,
          'STATUS_CHANGE',
          JSON.stringify({ status: oldStatus }),
          JSON.stringify({ status: newStatus }),
          userId,
          userId, // userName defaults to userId; caller can provide actual name
        ]
      )

      await client.query('COMMIT')
      return updatedShipment
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } finally {
    await client.end()
  }
}

// =====================================================
// STATUS TRANSITION MANAGEMENT
// =====================================================

/**
 * ShipmentStatus → TrackingStatus eşleme.
 * shipment_trackings tablosu TrackingStatus enum kullanır.
 */
function mapShipmentStatusToTrackingStatus(status: ShipmentStatus): string {
  const mapping: Record<string, string> = {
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
  return mapping[status] || 'DEPARTED'
}

/**
 * Sevkiyat durumunu değiştirir.
 * - VALID_TRANSITIONS kurallarına göre geçerli geçiş kontrolü
 * - Transaction içinde durum güncelleme
 * - shipment_trackings tablosuna zaman çizelgesi kaydı
 * - shipment_audit_logs tablosuna denetim kaydı
 * - DELIVERED durumunda actualDeliveryDate güncelleme
 */
export async function changeStatus(
  id: string,
  newStatus: ShipmentStatus,
  userId: string,
  notes?: string
): Promise<any> {
  if (!id) {
    throw new ShipmentValidationError('Sevkiyat ID zorunludur', [
      { field: 'id', message: 'Sevkiyat ID zorunludur' },
    ])
  }
  if (!newStatus) {
    throw new ShipmentValidationError('Yeni durum zorunludur', [
      { field: 'newStatus', message: 'Yeni durum zorunludur' },
    ])
  }
  if (!userId) {
    throw new ShipmentValidationError('Kullanıcı ID zorunludur', [
      { field: 'userId', message: 'Kullanıcı ID zorunludur' },
    ])
  }

  const client = await getDbClient()
  try {
    // Get current shipment
    const shipmentResult = await client.query(
      'SELECT id, status, code FROM shipments WHERE id = $1',
      [id]
    )
    if (shipmentResult.rows.length === 0) {
      throw new ShipmentNotFoundError('Sevkiyat bulunamadı')
    }

    const shipment = shipmentResult.rows[0]
    const oldStatus: ShipmentStatus = shipment.status

    // Validate transition
    const allowedTransitions = VALID_TRANSITIONS[oldStatus]
    if (!allowedTransitions || !allowedTransitions.includes(newStatus)) {
      throw new ShipmentBusinessError(
        `Geçersiz durum geçişi: "${oldStatus}" → "${newStatus}" geçişine izin verilmiyor`
      )
    }

    await client.query('BEGIN')
    try {
      // Update shipment status
      const updateFields = [`status = $1`, `"updatedAt" = NOW()`]
      const updateValues: any[] = [newStatus]
      let paramIdx = 2

      // If transitioning to DELIVERED, set actualDeliveryDate
      if (newStatus === 'DELIVERED') {
        updateFields.push(`"actualDeliveryDate" = $${paramIdx}`)
        updateValues.push(new Date())
        paramIdx++
      }

      updateValues.push(id)
      const updateQuery = `UPDATE shipments SET ${updateFields.join(', ')} WHERE id = $${paramIdx} RETURNING *`
      const updatedResult = await client.query(updateQuery, updateValues)
      const updatedShipment = updatedResult.rows[0]

      // Add tracking record to shipment_trackings
      const trackingStatus = mapShipmentStatusToTrackingStatus(newStatus)
      const trackingDescription = notes || `Durum değişikliği: ${oldStatus} → ${newStatus}`
      await client.query(
        `INSERT INTO shipment_trackings ("shipmentId", status, description, timestamp)
         VALUES ($1, $2::"TrackingStatus", $3, NOW())`,
        [id, trackingStatus, trackingDescription]
      )

      // Add audit log record to shipment_audit_logs
      await client.query(
        `INSERT INTO shipment_audit_logs ("shipmentId", action, "oldValues", "newValues", "userId", "userName", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [
          id,
          'STATUS_CHANGE',
          JSON.stringify({ status: oldStatus }),
          JSON.stringify({ status: newStatus }),
          userId,
          userId, // userName defaults to userId; caller can provide actual name
        ]
      )

      await client.query('COMMIT')
      return updatedShipment
    } catch (txError) {
      await client.query('ROLLBACK')
      throw txError
    }
  } finally {
    await client.end()
  }
}

// =====================================================
// CUSTOM ERROR CLASSES
// =====================================================

export class ShipmentValidationError extends Error {
  public errors: ValidationError[]

  constructor(message: string, errors: ValidationError[]) {
    super(message)
    this.name = 'ShipmentValidationError'
    this.errors = errors
  }
}

export class ShipmentNotFoundError extends Error {
  constructor(message: string = 'Sevkiyat bulunamadı') {
    super(message)
    this.name = 'ShipmentNotFoundError'
  }
}

export class ShipmentBusinessError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ShipmentBusinessError'
  }
}
