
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
