/**
 * StokMotoru - Stok Rezervasyonu ve Yönetim Servisi
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Task 4.1: StokMotoru servisini oluştur
 * Requirements: 1.3, 14.1, 14.2, 14.3, 14.4
 */

import { getDbClient } from '@/lib/db-direct'

/**
 * Stok yeterliliği kontrol girdi tipi
 */
export interface StockCheckInput {
  productId: string
  warehouseId: string
  quantity: number
}

/**
 * Stok yeterliliği kontrol sonucu
 */
export interface StockCheckResult {
  productId: string
  warehouseId: string
  requestedQuantity: number
  availableStock: number
  isSufficient: boolean
  message?: string
}

/**
 * Stok kullanılabilirlik bilgisi
 */
export interface StockAvailability {
  totalStock: number
  reservedStock: number
  availableStock: number
}

/**
 * Rezervasyon oluşturma girdi tipi
 */
export interface ReservationInput {
  productId: string
  warehouseId: string
  quantity: number
  unit: string
}

/**
 * Ürün listesi için stok yeterliliği kontrolü yapar
 * 
 * @param items - Kontrol edilecek ürün listesi
 * @returns Her ürün için yeterlilik sonucu
 * 
 * Validates: Requirement 1.3
 */
export async function checkStockSufficiency(
  items: StockCheckInput[]
): Promise<StockCheckResult[]> {
  const client = await getDbClient()
  
  try {
    const results: StockCheckResult[] = []
    
    for (const item of items) {
      // Kullanılabilir stok miktarını al
      const availability = await getAvailableStock(
        item.productId,
        item.warehouseId
      )
      
      const isSufficient = availability.availableStock >= item.quantity
      
      results.push({
        productId: item.productId,
        warehouseId: item.warehouseId,
        requestedQuantity: item.quantity,
        availableStock: availability.availableStock,
        isSufficient,
        message: isSufficient
          ? 'Stok yeterli'
          : `Yetersiz stok. Kullanılabilir: ${availability.availableStock}, İstenen: ${item.quantity}`
      })
    }
    
    return results
    
  } finally {
    await client.end()
  }
}

/**
 * Mevcut stok, rezerve stok ve kullanılabilir stok hesaplama
 * 
 * @param productId - Ürün ID
 * @param warehouseId - Depo ID (opsiyonel)
 * @returns Stok kullanılabilirlik bilgisi
 * 
 * Validates: Requirement 14.4
 * Property 30: Kullanılabilir stok = mevcut stok - rezerve stok
 */
export async function getAvailableStock(
  productId: string,
  warehouseId?: string
): Promise<StockAvailability> {
  const client = await getDbClient()
  
  try {
    // 1. Mevcut stok miktarını al
    let totalStock = 0
    
    if (warehouseId) {
      // Belirli bir depo için
      const stockResult = await client.query(
        'SELECT quantity FROM stocks WHERE "productId" = $1 AND "warehouseId" = $2',
        [productId, warehouseId]
      )
      
      if (stockResult.rows.length > 0) {
        totalStock = parseFloat(stockResult.rows[0].quantity) || 0
      }
    } else {
      // Tüm depolar için toplam
      const stockResult = await client.query(
        'SELECT SUM(quantity) as total FROM stocks WHERE "productId" = $1',
        [productId]
      )
      
      if (stockResult.rows.length > 0 && stockResult.rows[0].total !== null) {
        totalStock = parseFloat(stockResult.rows[0].total) || 0
      }
    }
    
    // 2. Rezerve stok miktarını hesapla
    let reservedStock = 0
    
    const reservationQuery = warehouseId
      ? `SELECT SUM(quantity) as total FROM stock_reservations 
         WHERE "productId" = $1 AND "warehouseId" = $2 AND status = 'RESERVED'`
      : `SELECT SUM(quantity) as total FROM stock_reservations 
         WHERE "productId" = $1 AND status = 'RESERVED'`
    
    const reservationParams = warehouseId ? [productId, warehouseId] : [productId]
    const reservationResult = await client.query(reservationQuery, reservationParams)
    
    if (reservationResult.rows.length > 0 && reservationResult.rows[0].total !== null) {
      reservedStock = parseFloat(reservationResult.rows[0].total) || 0
    }
    
    // 3. Kullanılabilir stok = mevcut stok - rezerve stok
    const availableStock = Math.max(0, totalStock - reservedStock)
    
    return {
      totalStock,
      reservedStock,
      availableStock
    }
    
  } finally {
    await client.end()
  }
}

/**
 * Planlanan giden mal sevkiyatları için stok rezervasyonu oluşturma
 * 
 * @param shipmentId - Sevkiyat ID
 * @param items - Rezerve edilecek ürün listesi
 * @returns Oluşturulan rezervasyon kayıtları
 * 
 * Validates: Requirement 14.1
 * Property 29: Stok rezervasyonu round-trip
 */
export async function createReservation(
  shipmentId: string,
  items: ReservationInput[]
): Promise<any[]> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    const reservations: any[] = []
    
    for (const item of items) {
      // Önce stok yeterliliğini kontrol et
      const availability = await getAvailableStock(item.productId, item.warehouseId)
      
      if (availability.availableStock < item.quantity) {
        throw new Error(
          `Yetersiz stok: Ürün ${item.productId}, Depo ${item.warehouseId}. ` +
          `Kullanılabilir: ${availability.availableStock}, İstenen: ${item.quantity}`
        )
      }
      
      // Rezervasyon oluştur
      const result = await client.query(
        `INSERT INTO stock_reservations (
          id,
          "shipmentId",
          "productId",
          "warehouseId",
          quantity,
          unit,
          "reservationType",
          status,
          "reservedAt"
        ) VALUES (
          gen_random_uuid(),
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          NOW()
        ) RETURNING *`,
        [
          shipmentId,
          item.productId,
          item.warehouseId,
          item.quantity,
          item.unit,
          'OUTGOING_SHIPMENT',
          'RESERVED'
        ]
      )
      
      reservations.push(result.rows[0])
    }
    
    await client.query('COMMIT')
    
    return reservations
    
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

/**
 * İptal edilen sevkiyatlar için rezervasyon serbest bırakma
 * 
 * @param shipmentId - Sevkiyat ID
 * 
 * Validates: Requirement 14.2
 * Property 29: Stok rezervasyonu round-trip
 */
export async function releaseReservation(shipmentId: string): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Rezervasyonları RELEASED durumuna al ve releasedAt tarihini güncelle
    await client.query(
      `UPDATE stock_reservations 
       SET status = $1, "releasedAt" = NOW() 
       WHERE "shipmentId" = $2 AND status = $3`,
      ['RELEASED', shipmentId, 'RESERVED']
    )
    
    await client.query('COMMIT')
    
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

/**
 * Teslim edilen sevkiyatlar için rezervasyonu gerçek stok hareketine dönüştürme
 * 
 * @param shipmentId - Sevkiyat ID
 * 
 * Validates: Requirement 14.3
 * Property 4: Teslimde stok hareketi ve cari hareket oluşturma
 */
export async function convertReservationToMovement(shipmentId: string): Promise<void> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // 1. Sevkiyat bilgilerini al
    const shipmentResult = await client.query(
      'SELECT * FROM shipments WHERE id = $1',
      [shipmentId]
    )
    
    if (shipmentResult.rows.length === 0) {
      throw new Error('Sevkiyat bulunamadı')
    }
    
    const shipment = shipmentResult.rows[0]
    
    // 2. Rezervasyonları al
    const reservationsResult = await client.query(
      'SELECT * FROM stock_reservations WHERE "shipmentId" = $1 AND status = $2',
      [shipmentId, 'RESERVED']
    )
    
    const reservations = reservationsResult.rows
    
    // 3. Her rezervasyon için stok hareketi oluştur
    for (const reservation of reservations) {
      // Stok kaydını al
      const stockResult = await client.query(
        'SELECT * FROM stocks WHERE "productId" = $1 AND "warehouseId" = $2',
        [reservation.productId, reservation.warehouseId]
      )
      
      if (stockResult.rows.length === 0) {
        throw new Error(
          `Stok kaydı bulunamadı: Ürün ${reservation.productId}, Depo ${reservation.warehouseId}`
        )
      }
      
      const stock = stockResult.rows[0]
      
      // Stok miktarını güncelle (giden mal için azalt)
      const newQuantity = parseFloat(stock.quantity) - parseFloat(reservation.quantity)
      
      await client.query(
        'UPDATE stocks SET quantity = $1, "updatedAt" = NOW() WHERE id = $2',
        [newQuantity, stock.id]
      )
      
      // Stok hareketi oluştur
      await client.query(
        `INSERT INTO stock_movements (
          id,
          "stockId",
          type,
          quantity,
          reference,
          description,
          date,
          "shipmentId",
          "reservationId",
          "isAutomatic"
        ) VALUES (
          gen_random_uuid(),
          $1,
          $2,
          $3,
          $4,
          $5,
          NOW(),
          $6,
          $7,
          $8
        )`,
        [
          stock.id,
          'CIKIS', // Giden mal için çıkış
          reservation.quantity,
          shipment.shipmentCode || shipmentId,
          `Sevkiyat teslimi: ${shipment.shipmentCode || shipmentId}`,
          shipmentId,
          reservation.id,
          true // Otomatik oluşturuldu
        ]
      )
      
      // Rezervasyonu RELEASED durumuna al
      await client.query(
        `UPDATE stock_reservations 
         SET status = $1, "releasedAt" = NOW() 
         WHERE id = $2`,
        ['RELEASED', reservation.id]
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
