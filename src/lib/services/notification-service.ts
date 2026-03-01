/**
 * BildirimServisi - Sevkiyat Bildirim ve Uyarı Sistemi
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Task 10.1: BildirimServisi'ni Oluştur
 * Requirements: 12.1, 12.2, 12.3, 12.4
 * 
 * Bu servis sevkiyat işlemlerinde ilgili kullanıcılara bildirim gönderir:
 * - Durum değişikliği bildirimleri
 * - Gecikme uyarıları
 * - Onay talepleri
 * - Red bildirimleri
 * - Eskalasyon bildirimleri
 */

import { getDbClient } from '@/lib/db-direct'
import { NotificationType } from '@/types/shipment'

// =====================================================
// TİP TANIMLARI
// =====================================================

interface ShipmentData {
  id: string
  code: string
  type: string
  status: string
  cariId: string
  createdBy?: string | null
  expectedDeliveryDate?: string | null
}

interface NotificationLog {
  id: string
  shipmentId: string | null
  userId: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  readAt: string | null
  createdAt: string
}

// =====================================================
// DURUM DEĞİŞİKLİĞİ BİLDİRİMİ
// =====================================================

/**
 * Sevkiyat durumu değiştiğinde oluşturan kullanıcı ve sorumluya bildirim gönderir
 * 
 * Validates: Requirement 12.1
 * - Durum değişikliğinde oluşturan kullanıcıya bildirim
 * - Atanmış sorumluya bildirim
 * - Bildirim loguna kayıt
 * 
 * @param shipment - Sevkiyat verisi
 * @param oldStatus - Eski durum
 * @param newStatus - Yeni durum
 */
export async function notifyStatusChange(
  shipment: ShipmentData,
  oldStatus: string,
  newStatus: string
): Promise<void> {
  const client = await getDbClient()
  
  try {
    // Bildirim başlığı ve mesajı oluştur
    const title = `Sevkiyat Durumu Değişti: ${shipment.code}`
    const message = `Sevkiyat durumu "${oldStatus}" iken "${newStatus}" olarak güncellendi.`
    
    // Bildirim gönderilecek kullanıcıları belirle
    const userIds: string[] = []
    
    // 1. Oluşturan kullanıcı (varsa)
    if (shipment.createdBy) {
      userIds.push(shipment.createdBy)
    }
    
    // 2. TODO: Atanmış sorumlu kullanıcı (shipment.assignedUserId gibi bir alan eklenebilir)
    // if (shipment.assignedUserId) {
    //   userIds.push(shipment.assignedUserId)
    // }
    
    // Her kullanıcıya bildirim gönder ve logla
    for (const userId of userIds) {
      await createNotification(
        client,
        shipment.id,
        userId,
        'STATUS_CHANGE',
        title,
        message
      )
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// GECİKME UYARISI
// =====================================================

/**
 * Beklenen teslimat tarihini geçen sevkiyatlar için gecikme uyarısı gönderir
 * 
 * Validates: Requirement 12.2
 * - Beklenen teslimat tarihini geçen sevkiyatlar için uyarı
 * - İlgili kullanıcılara bildirim
 * - Bildirim loguna kayıt
 * 
 * @param shipment - Sevkiyat verisi
 */
export async function notifyDelay(
  shipment: ShipmentData
): Promise<void> {
  const client = await getDbClient()
  
  try {
    // Gecikme bilgisini hesapla
    const expectedDate = shipment.expectedDeliveryDate 
      ? new Date(shipment.expectedDeliveryDate) 
      : null
    
    if (!expectedDate) {
      // Beklenen teslimat tarihi yoksa bildirim gönderme
      return
    }
    
    const now = new Date()
    const delayDays = Math.floor((now.getTime() - expectedDate.getTime()) / (1000 * 60 * 60 * 24))
    
    const title = `Sevkiyat Gecikmesi: ${shipment.code}`
    const message = `Sevkiyat beklenen teslimat tarihini ${delayDays} gün geçmiştir. Lütfen durumu kontrol edin.`
    
    // Bildirim gönderilecek kullanıcıları belirle
    const userIds: string[] = []
    
    // 1. Oluşturan kullanıcı
    if (shipment.createdBy) {
      userIds.push(shipment.createdBy)
    }
    
    // 2. TODO: Lojistik sorumluları (role-based notification)
    // const logisticsManagers = await getLogisticsManagers()
    // userIds.push(...logisticsManagers.map(u => u.id))
    
    // Her kullanıcıya bildirim gönder ve logla
    for (const userId of userIds) {
      await createNotification(
        client,
        shipment.id,
        userId,
        'DELAY_WARNING',
        title,
        message
      )
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// ONAY TALEBİ BİLDİRİMİ
// =====================================================

/**
 * Onay bekleyen sevkiyatlar için yetkili kullanıcılara bildirim gönderir
 * 
 * Validates: Requirement 12.3
 * - Onay bekleyen sevkiyatlar için bildirim
 * - Onay yetkisi olan kullanıcılara bildirim
 * - Bildirim loguna kayıt
 * 
 * @param shipment - Sevkiyat verisi
 * @param approverIds - Onaylayacak kullanıcı ID'leri
 */
export async function notifyApprovalRequired(
  shipment: ShipmentData,
  approverIds: string[]
): Promise<void> {
  const client = await getDbClient()
  
  try {
    const title = `Onay Bekleyen Sevkiyat: ${shipment.code}`
    const message = `Yeni bir sevkiyat onayınızı bekliyor. Lütfen sevkiyat detaylarını inceleyip onaylayın veya reddedin.`
    
    // Her onaylayıcıya bildirim gönder ve logla
    for (const approverId of approverIds) {
      await createNotification(
        client,
        shipment.id,
        approverId,
        'APPROVAL_REQUEST',
        title,
        message
      )
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// RED BİLDİRİMİ
// =====================================================

/**
 * Reddedilen sevkiyatlar için oluşturan kullanıcıya bildirim gönderir
 * 
 * Validates: Requirement 12.4 (implicit)
 * - Reddedilen sevkiyatlar için bildirim
 * - Oluşturan kullanıcıya bildirim
 * - Red nedenini içeren mesaj
 * - Bildirim loguna kayıt
 * 
 * @param shipment - Sevkiyat verisi
 * @param reason - Red nedeni
 */
export async function notifyRejection(
  shipment: ShipmentData,
  reason: string
): Promise<void> {
  const client = await getDbClient()
  
  try {
    const title = `Sevkiyat Reddedildi: ${shipment.code}`
    const message = `Sevkiyatınız reddedildi. Red nedeni: ${reason}`
    
    // Oluşturan kullanıcıya bildirim gönder
    if (shipment.createdBy) {
      await createNotification(
        client,
        shipment.id,
        shipment.createdBy,
        'APPROVAL_RESULT',
        title,
        message
      )
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// ESKALASYON BİLDİRİMİ
// =====================================================

/**
 * 24 saat içinde onaylanmayan sevkiyatlar için eskalasyon bildirimi gönderir
 * 
 * Validates: Requirement 3.5 (related)
 * - 24 saat içinde onaylanmayan sevkiyatlar için eskalasyon
 * - Bir üst yetkili kullanıcıya bildirim
 * - Bildirim loguna kayıt
 * 
 * @param shipment - Sevkiyat verisi
 * @param escalationUserId - Eskalasyon yapılacak kullanıcı ID
 */
export async function notifyEscalation(
  shipment: ShipmentData,
  escalationUserId: string
): Promise<void> {
  const client = await getDbClient()
  
  try {
    const title = `Eskalasyon: Onay Bekleyen Sevkiyat ${shipment.code}`
    const message = `Sevkiyat 24 saatten fazla süredir onay bekliyor. Lütfen acil olarak inceleyiniz.`
    
    // Eskalasyon kullanıcısına bildirim gönder
    await createNotification(
      client,
      shipment.id,
      escalationUserId,
      'ESCALATION',
      title,
      message
    )
    
  } finally {
    await client.end()
  }
}

// =====================================================
// BİLDİRİM LOGLARI
// =====================================================

/**
 * Sevkiyat için gönderilen tüm bildirimleri getirir
 * 
 * Validates: Requirement 12.4
 * - Gönderilen tüm bildirimleri notification_logs tablosundan getirme
 * 
 * @param shipmentId - Sevkiyat ID
 * @returns Bildirim logları
 */
export async function getNotificationLog(
  shipmentId: string
): Promise<NotificationLog[]> {
  const client = await getDbClient()
  
  try {
    const result = await client.query(
      `SELECT * FROM notification_logs 
       WHERE "shipmentId" = $1 
       ORDER BY "createdAt" DESC`,
      [shipmentId]
    )
    
    return result.rows
    
  } finally {
    await client.end()
  }
}

// =====================================================
// YARDIMCI FONKSİYONLAR
// =====================================================

/**
 * Bildirim oluşturur ve notification_logs tablosuna kaydeder
 * 
 * Validates: Requirement 12.4
 * - Tüm bildirimleri notification_logs tablosuna kaydetme
 * 
 * @param client - Veritabanı client
 * @param shipmentId - Sevkiyat ID (opsiyonel)
 * @param userId - Kullanıcı ID
 * @param type - Bildirim türü
 * @param title - Bildirim başlığı
 * @param message - Bildirim mesajı
 */
async function createNotification(
  client: any,
  shipmentId: string | null,
  userId: string,
  type: NotificationType,
  title: string,
  message: string
): Promise<void> {
  await client.query(
    `INSERT INTO notification_logs (
      id,
      "shipmentId",
      "userId",
      type,
      title,
      message,
      "isRead",
      "createdAt"
    ) VALUES (
      gen_random_uuid(),
      $1,
      $2,
      $3,
      $4,
      $5,
      false,
      NOW()
    )`,
    [shipmentId, userId, type, title, message]
  )
}
