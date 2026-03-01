/**
 * OnayServisi - Sevkiyat Onay Akışı Yönetimi
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Task 6.1: OnayServisi'ni Oluştur
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */

import { getDbClient } from '@/lib/db-direct'
import { ShipmentPriority } from '@/types/shipment'

// Onay eşik değeri (TL cinsinden)
// Toplam tutar bu değeri aşarsa onay gereklidir
const APPROVAL_THRESHOLD_AMOUNT = 50000

// Onay gerektiren öncelik seviyeleri
const APPROVAL_REQUIRED_PRIORITIES: ShipmentPriority[] = ['URGENT', 'CRITICAL']

// Eskalasyon süresi (saat cinsinden)
const ESCALATION_HOURS = 24

// Export Turkish class name alias for backward compatibility
export const OnayServisi = {
  checkApprovalRequired,
  requestApproval,
  approve,
  reject,
  getApprovalStatus,
  checkEscalation
}

/**
 * Sevkiyatın onay gerektirip gerektirmediğini kontrol eder
 * 
 * @param shipment - Sevkiyat kaydı
 * @returns Onay gerekiyorsa true, değilse false
 * 
 * Validates: Requirements 3.1, 3.2
 * - Toplam tutar eşik kontrolü
 * - Öncelik seviyesi kontrolü (Acil veya Kritik)
 */
export function checkApprovalRequired(shipment: any): boolean {
  // Öncelik seviyesi kontrolü (Requirement 3.2)
  if (APPROVAL_REQUIRED_PRIORITIES.includes(shipment.priority)) {
    return true
  }
  
  // Toplam tutar eşik kontrolü (Requirement 3.1)
  const totalAmount = shipment.cost || shipment.estimatedCost || 0
  if (totalAmount > APPROVAL_THRESHOLD_AMOUNT) {
    return true
  }
  
  return false
}

/**
 * Sevkiyat için onay talebi oluşturur
 * 
 * @param shipmentId - Sevkiyat ID
 * @param approverUserId - Onaylayacak kullanıcı ID
 * @returns Oluşturulan onay kaydı
 * 
 * Validates: Requirements 3.1, 3.2
 * - Onay talebi oluşturma
 * - Yetkili kullanıcıya bildirim tetikleme (BildirimServisi ile entegre edilecek)
 */
export async function requestApproval(
  shipmentId: string,
  approverUserId: string
): Promise<any> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // 1. Onay kaydı oluştur
    const approvalResult = await client.query(
      `INSERT INTO shipment_approvals (
        id,
        "shipmentId",
        "approverUserId",
        "approverName",
        "approvalType",
        status,
        "requestedAt"
      ) VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3,
        $4,
        $5,
        NOW()
      ) RETURNING *`,
      [
        shipmentId,
        approverUserId,
        'System User', // TODO: Gerçek kullanıcı adını al
        'SHIPMENT_CREATE',
        'PENDING'
      ]
    )
    
    const approval = approvalResult.rows[0]
    
    // 2. Sevkiyat durumunu PENDING_APPROVAL olarak güncelle
    await client.query(
      'UPDATE shipments SET status = $1, "updatedAt" = NOW() WHERE id = $2',
      ['PENDING_APPROVAL', shipmentId]
    )
    
    // 3. TODO: BildirimServisi ile yetkili kullanıcıya bildirim gönder
    // await notifyApprovalRequired(shipmentId, [approverUserId])
    
    await client.query('COMMIT')
    
    return approval
    
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

/**
 * Sevkiyatı onaylar
 * 
 * @param approvalId - Onay kaydı ID
 * @param userId - Onaylayan kullanıcı ID
 * @param notes - Opsiyonel notlar
 * @returns Güncellenmiş onay kaydı
 * 
 * Validates: Requirement 3.3
 * - Sevkiyatı onaylama
 * - Durum güncelleme (APPROVED)
 * - Onay tarihi ve kullanıcı kaydı
 */
export async function approve(
  approvalId: string,
  userId: string,
  notes?: string
): Promise<any> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // 1. Onay kaydını getir
    const approvalResult = await client.query(
      'SELECT * FROM shipment_approvals WHERE id = $1',
      [approvalId]
    )
    
    if (approvalResult.rows.length === 0) {
      throw new Error('Onay kaydı bulunamadı')
    }
    
    const approval = approvalResult.rows[0]
    
    if (approval.status !== 'PENDING') {
      throw new Error('Bu onay zaten işlenmiş')
    }
    
    // 2. Onay kaydını güncelle (Requirement 3.3)
    const updatedApprovalResult = await client.query(
      `UPDATE shipment_approvals 
       SET status = $1, 
           "approvedAt" = NOW(),
           notes = $2,
           "approverUserId" = $3,
           "approverName" = $4
       WHERE id = $5 
       RETURNING *`,
      ['APPROVED', notes, userId, 'System User', approvalId] // TODO: Gerçek kullanıcı adını al
    )
    
    const updatedApproval = updatedApprovalResult.rows[0]
    
    // 3. Sevkiyat durumunu APPROVED olarak güncelle
    await client.query(
      'UPDATE shipments SET status = $1, "updatedAt" = NOW() WHERE id = $2',
      ['APPROVED', approval.shipmentId]
    )
    
    // 4. Zaman çizelgesine kayıt ekle
    await client.query(
      `INSERT INTO shipment_trackings (
        id,
        "shipmentId",
        status,
        description,
        timestamp
      ) VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3,
        NOW()
      )`,
      [
        approval.shipmentId,
        'DEPARTED',
        `Sevkiyat onaylandı. ${notes || ''}`
      ]
    )
    
    await client.query('COMMIT')
    
    return updatedApproval
    
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

/**
 * Sevkiyatı reddeder
 * 
 * @param approvalId - Onay kaydı ID
 * @param userId - Reddeden kullanıcı ID
 * @param reason - Red nedeni (zorunlu)
 * @returns Güncellenmiş onay kaydı
 * 
 * Validates: Requirement 3.4
 * - Sevkiyatı reddetme
 * - Red nedeni kaydetme
 * - Oluşturan kullanıcıya bildirim (BildirimServisi ile entegre edilecek)
 */
export async function reject(
  approvalId: string,
  userId: string,
  reason: string
): Promise<any> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // 1. Onay kaydını getir
    const approvalResult = await client.query(
      'SELECT * FROM shipment_approvals WHERE id = $1',
      [approvalId]
    )
    
    if (approvalResult.rows.length === 0) {
      throw new Error('Onay kaydı bulunamadı')
    }
    
    const approval = approvalResult.rows[0]
    
    if (approval.status !== 'PENDING') {
      throw new Error('Bu onay zaten işlenmiş')
    }
    
    // 2. Onay kaydını güncelle (Requirement 3.4)
    const updatedApprovalResult = await client.query(
      `UPDATE shipment_approvals 
       SET status = $1, 
           "approvedAt" = NOW(),
           notes = $2,
           "approverUserId" = $3,
           "approverName" = $4
       WHERE id = $5 
       RETURNING *`,
      ['REJECTED', reason, userId, 'System User', approvalId] // TODO: Gerçek kullanıcı adını al
    )
    
    const updatedApproval = updatedApprovalResult.rows[0]
    
    // 3. Sevkiyat durumunu REJECTED olarak güncelle ve red nedenini kaydet
    await client.query(
      `UPDATE shipments 
       SET status = $1, 
           "rejectionReason" = $2,
           "updatedAt" = NOW() 
       WHERE id = $3`,
      ['REJECTED', reason, approval.shipmentId]
    )
    
    // 4. Zaman çizelgesine kayıt ekle
    await client.query(
      `INSERT INTO shipment_trackings (
        id,
        "shipmentId",
        status,
        description,
        timestamp
      ) VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3,
        NOW()
      )`,
      [
        approval.shipmentId,
        'PROBLEM',
        `Sevkiyat reddedildi. Neden: ${reason}`
      ]
    )
    
    // 5. TODO: BildirimServisi ile oluşturan kullanıcıya bildirim gönder
    // await notifyRejection(approval.shipmentId, reason)
    
    await client.query('COMMIT')
    
    return updatedApproval
    
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

/**
 * Sevkiyatın onay durumunu getirir
 * 
 * @param shipmentId - Sevkiyat ID
 * @returns Onay kayıtları listesi
 */
export async function getApprovalStatus(shipmentId: string): Promise<any[]> {
  const client = await getDbClient()
  
  try {
    const result = await client.query(
      `SELECT * FROM shipment_approvals 
       WHERE "shipmentId" = $1 
       ORDER BY "requestedAt" DESC`,
      [shipmentId]
    )
    
    return result.rows
    
  } finally {
    await client.end()
  }
}

/**
 * 24 saat içinde onaylanmayan sevkiyatları kontrol eder ve eskalasyon bildirimi gönderir
 * 
 * @returns İşlenen eskalasyon sayısı
 * 
 * Validates: Requirement 3.5
 * - 24 saat içinde onaylanmayan sevkiyatlar için eskalasyon kontrolü
 * - Bir üst yetkili kullanıcıya eskalasyon bildirimi
 */
export async function checkEscalation(): Promise<number> {
  const client = await getDbClient()
  
  try {
    // 1. 24 saatten eski PENDING durumundaki onayları bul
    const result = await client.query(
      `SELECT sa.*, s.code as shipment_code
       FROM shipment_approvals sa
       JOIN shipments s ON s.id = sa."shipmentId"
       WHERE sa.status = $1 
       AND sa."requestedAt" < NOW() - INTERVAL '${ESCALATION_HOURS} hours'`,
      ['PENDING']
    )
    
    const pendingApprovals = result.rows
    
    // 2. Her bir onay için eskalasyon bildirimi gönder
    for (const approval of pendingApprovals) {
      // TODO: BildirimServisi ile eskalasyon bildirimi gönder
      // await notifyEscalation(approval.shipmentId, escalationUserId)
      
      console.log(
        `Eskalasyon: Sevkiyat ${approval.shipment_code} (ID: ${approval.shipmentId}) ` +
        `${ESCALATION_HOURS} saatten fazla süredir onay bekliyor.`
      )
    }
    
    return pendingApprovals.length
    
  } finally {
    await client.end()
  }
}
