/**
 * BelgeUretici (Document Generator) Service
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Otomatik belge üretimi servisi:
 * - İrsaliye belgesi oluşturma (gelen=giriş, giden=çıkış)
 * - Teslimat makbuzu oluşturma
 * - Benzersiz belge numarası üretimi
 * - PDF oluşturma
 * - Sevkiyata ait belgeleri listeleme
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */

import { getDbClient } from '@/lib/db-direct'
import { ShipmentDocumentType, ShipmentType } from '@/types/shipment'

// =====================================================
// TYPES
// =====================================================

export interface WaybillRecord {
  id: string
  shipmentId: string
  documentType: ShipmentDocumentType
  documentNumber: string
  title: string
  filePath?: string | null
  status: string
  generatedAt: Date
}

export interface DocumentRecord {
  id: string
  shipmentId: string
  documentType: ShipmentDocumentType
  documentNumber: string
  title: string
  filePath?: string | null
  status: string
  generatedAt: Date
}

interface ShipmentData {
  id: string
  code: string
  type: ShipmentType
  cariId: string
  origin: string
  destination: string
  departureDate: Date
  status: string
}

interface ShipmentItemData {
  id: string
  productId: string
  quantity: number
  unit: string
}

// =====================================================
// DOCUMENT NUMBER GENERATION
// =====================================================

/**
 * Benzersiz belge numarası üretimi
 * Format: DOC-YYYYMMDD-XXXX
 * 
 * **Validates: Requirement 4.3**
 * 
 * @param client - Database client (must be in a transaction)
 */
async function generateDocumentNumberInTransaction(client: any): Promise<string> {
  const today = new Date()
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '')
  
  // Get count of documents created today (without FOR UPDATE on aggregate)
  const result = await client.query(
    `SELECT COUNT(*) as count 
     FROM shipment_documents 
     WHERE "documentNumber" LIKE $1`,
    [`DOC-${dateStr}-%`]
  )
  
  const count = parseInt(result.rows[0].count) + 1
  const sequence = count.toString().padStart(4, '0')
  
  return `DOC-${dateStr}-${sequence}`
}

/**
 * Benzersiz belge numarası üretimi (standalone)
 * Format: DOC-YYYYMMDD-XXXX
 * 
 * **Validates: Requirement 4.3**
 */
export async function generateDocumentNumber(): Promise<string> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    const documentNumber = await generateDocumentNumberInTransaction(client)
    await client.query('COMMIT')
    return documentNumber
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

// =====================================================
// WAYBILL GENERATION
// =====================================================

/**
 * İrsaliye belgesi oluşturma
 * Gelen mal için giriş irsaliyesi, giden mal için çıkış irsaliyesi
 * 
 * **Validates: Requirements 4.1, 4.5**
 * 
 * @param shipmentId - Sevkiyat ID
 * @param type - İrsaliye türü ('GIRIS' | 'CIKIS')
 * @returns Oluşturulan irsaliye kaydı
 */
export async function generateWaybill(
  shipmentId: string,
  type: 'GIRIS' | 'CIKIS'
): Promise<WaybillRecord> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Get shipment data
    const shipmentResult = await client.query(
      `SELECT id, code, type, "cariId", origin, destination, "departureDate", status
       FROM shipments
       WHERE id = $1`,
      [shipmentId]
    )
    
    if (shipmentResult.rows.length === 0) {
      throw new Error(`Sevkiyat bulunamadı: ${shipmentId}`)
    }
    
    const shipment: ShipmentData = shipmentResult.rows[0]
    
    // Validate type matches shipment type
    if (shipment.type === 'GELEN' && type !== 'GIRIS') {
      throw new Error('Gelen mal sevkiyatı için giriş irsaliyesi oluşturulmalıdır')
    }
    if (shipment.type === 'GIDEN' && type !== 'CIKIS') {
      throw new Error('Giden mal sevkiyatı için çıkış irsaliyesi oluşturulmalıdır')
    }
    
    // Generate unique document number (within transaction)
    const documentNumber = await generateDocumentNumberInTransaction(client)
    
    // Create title
    const title = type === 'GIRIS' 
      ? `Giriş İrsaliyesi - ${shipment.code}`
      : `Çıkış İrsaliyesi - ${shipment.code}`
    
    // Generate unique ID for document
    const { randomUUID } = await import('crypto')
    const documentId = randomUUID()
    
    // Insert waybill document
    const documentResult = await client.query(
      `INSERT INTO shipment_documents (
        id,
        "shipmentId",
        "documentType",
        "documentNumber",
        title,
        status,
        "generatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING *`,
      [documentId, shipmentId, 'WAYBILL', documentNumber, title, 'DRAFT']
    )
    
    const waybill: WaybillRecord = {
      id: documentResult.rows[0].id,
      shipmentId: documentResult.rows[0].shipmentId,
      documentType: documentResult.rows[0].documentType,
      documentNumber: documentResult.rows[0].documentNumber,
      title: documentResult.rows[0].title,
      filePath: documentResult.rows[0].filePath,
      status: documentResult.rows[0].status,
      generatedAt: documentResult.rows[0].generatedAt
    }
    
    await client.query('COMMIT')
    
    return waybill
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

// =====================================================
// DELIVERY RECEIPT GENERATION
// =====================================================

/**
 * Teslimat makbuzu oluşturma
 * 
 * **Validates: Requirement 4.2**
 * 
 * @param shipmentId - Sevkiyat ID
 * @returns Oluşturulan teslimat makbuzu kaydı
 */
export async function generateDeliveryReceipt(
  shipmentId: string
): Promise<DocumentRecord> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Get shipment data
    const shipmentResult = await client.query(
      `SELECT id, code, status
       FROM shipments
       WHERE id = $1`,
      [shipmentId]
    )
    
    if (shipmentResult.rows.length === 0) {
      throw new Error(`Sevkiyat bulunamadı: ${shipmentId}`)
    }
    
    const shipment = shipmentResult.rows[0]
    
    // Validate shipment is delivered
    if (shipment.status !== 'DELIVERED') {
      throw new Error('Teslimat makbuzu sadece teslim edilmiş sevkiyatlar için oluşturulabilir')
    }
    
    // Generate unique document number (within transaction)
    const documentNumber = await generateDocumentNumberInTransaction(client)
    
    // Create title
    const title = `Teslimat Makbuzu - ${shipment.code}`
    
    // Generate unique ID for document
    const { randomUUID } = await import('crypto')
    const documentId = randomUUID()
    
    // Insert delivery receipt document
    const documentResult = await client.query(
      `INSERT INTO shipment_documents (
        id,
        "shipmentId",
        "documentType",
        "documentNumber",
        title,
        status,
        "generatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING *`,
      [documentId, shipmentId, 'DELIVERY_RECEIPT', documentNumber, title, 'DRAFT']
    )
    
    const receipt: DocumentRecord = {
      id: documentResult.rows[0].id,
      shipmentId: documentResult.rows[0].shipmentId,
      documentType: documentResult.rows[0].documentType,
      documentNumber: documentResult.rows[0].documentNumber,
      title: documentResult.rows[0].title,
      filePath: documentResult.rows[0].filePath,
      status: documentResult.rows[0].status,
      generatedAt: documentResult.rows[0].generatedAt
    }
    
    await client.query('COMMIT')
    
    return receipt
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

// =====================================================
// PDF GENERATION
// =====================================================

/**
 * Belge ID'sine göre PDF oluşturma
 * 
 * **Validates: Requirement 4.4**
 * 
 * @param documentId - Belge ID
 * @returns PDF buffer
 */
export async function generatePDF(documentId: string): Promise<Buffer> {
  const client = await getDbClient()
  
  try {
    // Get document data
    const documentResult = await client.query(
      `SELECT d.*, s.code as shipment_code, s.type as shipment_type,
              s.origin, s.destination, s."departureDate"
       FROM shipment_documents d
       JOIN shipments s ON d."shipmentId" = s.id
       WHERE d.id = $1`,
      [documentId]
    )
    
    if (documentResult.rows.length === 0) {
      throw new Error(`Belge bulunamadı: ${documentId}`)
    }
    
    const document = documentResult.rows[0]
    
    // Get shipment items
    const itemsResult = await client.query(
      `SELECT si.*, p.name as product_name
       FROM shipment_items si
       JOIN products p ON si."productId" = p.id
       WHERE si."shipmentId" = $1`,
      [document.shipmentId]
    )
    
    // Simple PDF generation (in real implementation, use a PDF library like pdfkit)
    // For now, return a simple text-based buffer
    const pdfContent = `
===========================================
${document.title}
===========================================

Belge No: ${document.documentNumber}
Sevkiyat Kodu: ${document.shipment_code}
Tarih: ${new Date(document.generatedAt).toLocaleDateString('tr-TR')}

Çıkış: ${document.origin}
Varış: ${document.destination}

ÜRÜNLER:
${itemsResult.rows.map((item: any, index: number) => 
  `${index + 1}. ${item.product_name} - ${item.quantity} ${item.unit}`
).join('\n')}

===========================================
    `.trim()
    
    return Buffer.from(pdfContent, 'utf-8')
  } finally {
    await client.end()
  }
}

// =====================================================
// DOCUMENT LISTING
// =====================================================

/**
 * Sevkiyata ait tüm belgeleri listeleme
 * 
 * **Validates: Requirement 4.4**
 * 
 * @param shipmentId - Sevkiyat ID
 * @returns Belge listesi
 */
export async function getShipmentDocuments(
  shipmentId: string
): Promise<DocumentRecord[]> {
  const client = await getDbClient()
  
  try {
    const result = await client.query(
      `SELECT *
       FROM shipment_documents
       WHERE "shipmentId" = $1
       ORDER BY "generatedAt" DESC`,
      [shipmentId]
    )
    
    if (!result || !result.rows) {
      return []
    }
    
    return result.rows.map(row => ({
      id: row.id,
      shipmentId: row.shipmentId,
      documentType: row.documentType,
      documentNumber: row.documentNumber,
      title: row.title,
      filePath: row.filePath,
      status: row.status,
      generatedAt: row.generatedAt
    }))
  } finally {
    await client.end()
  }
}

// =====================================================
// AUTO-GENERATION ON STATUS CHANGE
// =====================================================

/**
 * Durum değişikliğinde otomatik belge üretimi
 * 
 * **Validates: Requirements 4.1, 4.2**
 * 
 * @param shipmentId - Sevkiyat ID
 * @param newStatus - Yeni durum
 * @param shipmentType - Sevkiyat türü
 */
export async function autoGenerateDocuments(
  shipmentId: string,
  newStatus: string,
  shipmentType: ShipmentType
): Promise<DocumentRecord[]> {
  const generatedDocs: DocumentRecord[] = []
  
  try {
    // Generate waybill on APPROVED or DELIVERED status
    if (newStatus === 'APPROVED' || newStatus === 'DELIVERED') {
      // Check if waybill already exists
      const existingDocs = await getShipmentDocuments(shipmentId)
      const hasWaybill = existingDocs.some(doc => doc.documentType === 'WAYBILL')
      
      if (!hasWaybill) {
        const waybillType = shipmentType === 'GELEN' ? 'GIRIS' : 'CIKIS'
        const waybill = await generateWaybill(shipmentId, waybillType)
        generatedDocs.push(waybill)
      }
    }
    
    // Generate delivery receipt on DELIVERED status
    if (newStatus === 'DELIVERED') {
      // Check if delivery receipt already exists
      const existingDocs = await getShipmentDocuments(shipmentId)
      const hasReceipt = existingDocs.some(doc => doc.documentType === 'DELIVERY_RECEIPT')
      
      if (!hasReceipt) {
        const receipt = await generateDeliveryReceipt(shipmentId)
        generatedDocs.push(receipt)
      }
    }
    
    return generatedDocs
  } catch (error) {
    console.error('Belge üretimi hatası:', error)
    throw error
  }
}
