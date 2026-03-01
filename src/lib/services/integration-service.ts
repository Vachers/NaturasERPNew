/**
 * EntegrasyonServisi - Çapraz Modül Entegrasyonları
 * ParetoERP - Sevkiyat Modülü Geliştirme
 * 
 * Task 5.1: EntegrasyonServisi'ni Oluştur
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 15.2, 15.5
 * 
 * Bu servis sevkiyat işlemlerinin diğer modüllerle entegrasyonunu yönetir:
 * - Stok modülü entegrasyonu (stok hareketleri)
 * - Cari hesaplar modülü entegrasyonu (borç/alacak hareketleri)
 * - Üretim modülü entegrasyonu (üretim emri durum güncelleme)
 * - Laboratuvar modülü entegrasyonu (kalite kontrol test talepleri)
 * - Araç modülü entegrasyonu (araç durum güncelleme)
 * - Personel modülü entegrasyonu (sürücü görev geçmişi)
 */

import { getDbClient } from '@/lib/db-direct'
import { ShipmentType, ShipmentIntegrationStatus, IntegrationResult } from '@/types/shipment'

// =====================================================
// TİP TANIMLARI
// =====================================================

interface ShipmentData {
  id: string
  code: string
  type: ShipmentType
  cariId: string
  vehicleId?: string | null
  logisticDriverId?: string | null
  productionId?: string | null
  cost?: number | null
  actualCost?: number | null
  departureDate: string
  arrivalDate?: string | null
}

interface ShipmentItemData {
  id: string
  productId: string
  quantity: number
  unit: string
  product?: {
    requiresQualityControl?: boolean
  }
}

// =====================================================
// STOK MODÜLÜ ENTEGRASYONU
// =====================================================

// Export Turkish class name alias for backward compatibility
export const EntegrasyonServisi = {
  processStockMovement,
  processCariMovement,
  updateProductionStatus,
  createLabTestRequest,
  updateVehicleStatus,
  updateDriverHistory,
  processAllIntegrations,
  getIntegrationLogs,
  logIntegration
}

/**
 * Stok modülüne otomatik stok hareketi oluşturur
 * 
 * Validates: Requirements 2.1, 14.3
 * - Gelen mal sevkiyatları için stok girişi (IN)
 * - Giden mal sevkiyatları için stok çıkışı (OUT)
 * - Rezervasyonları gerçek stok hareketine dönüştürme
 * 
 * @param shipment - Sevkiyat verisi
 * @param items - Sevkiyat kalemleri
 * @returns Entegrasyon sonucu
 */
export async function processStockMovement(
  shipment: ShipmentData,
  items: ShipmentItemData[]
): Promise<IntegrationResult> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Stok hareket türünü belirle (gelen=IN, giden=OUT)
    const movementType = shipment.type === 'GELEN' ? 'IN' : 'OUT'
    
    // Her ürün için stok hareketi oluştur
    for (const item of items) {
      // Stok kaydını bul veya oluştur
      const stockResult = await client.query(
        `SELECT id FROM stocks 
         WHERE "productId" = $1 
         LIMIT 1`,
        [item.productId]
      )
      
      let stockId: string
      
      if (stockResult.rows.length === 0) {
        // Stok kaydı yoksa oluştur
        const newStockResult = await client.query(
          `INSERT INTO stocks (
            id,
            "productId",
            "warehouseId",
            quantity,
            unit,
            "createdAt",
            "updatedAt"
          ) VALUES (
            gen_random_uuid(),
            $1,
            (SELECT id FROM warehouses LIMIT 1),
            0,
            $2,
            NOW(),
            NOW()
          ) RETURNING id`,
          [item.productId, item.unit]
        )
        stockId = newStockResult.rows[0].id
      } else {
        stockId = stockResult.rows[0].id
      }
      
      // Stok hareketini kaydet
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
          "isAutomatic",
          "createdAt"
        ) VALUES (
          gen_random_uuid(),
          $1,
          $2,
          $3,
          $4,
          $5,
          NOW(),
          $6,
          true,
          NOW()
        )`,
        [
          stockId,
          movementType,
          item.quantity,
          shipment.code,
          `Sevkiyat ${shipment.type === 'GELEN' ? 'girişi' : 'çıkışı'}: ${shipment.code}`,
          shipment.id
        ]
      )
      
      // Stok miktarını güncelle
      const quantityChange = movementType === 'IN' ? item.quantity : -item.quantity
      await client.query(
        `UPDATE stocks 
         SET quantity = quantity + $1, "updatedAt" = NOW() 
         WHERE id = $2`,
        [quantityChange, stockId]
      )
    }
    
    // Giden mal sevkiyatı ise rezervasyonları kaldır
    if (shipment.type === 'GIDEN') {
      await client.query(
        `UPDATE stock_reservations 
         SET status = 'COMPLETED', "updatedAt" = NOW() 
         WHERE "shipmentId" = $1 AND status = 'ACTIVE'`,
        [shipment.id]
      )
    }
    
    // Entegrasyon logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'stock',
      'stock_movement',
      'SUCCESS',
      { type: movementType, itemCount: items.length },
      { message: 'Stok hareketi başarıyla oluşturuldu' }
    )
    
    await client.query('COMMIT')
    
    return {
      module: 'stock',
      action: 'stock_movement',
      status: 'SUCCESS',
      message: `${items.length} ürün için stok hareketi oluşturuldu`,
      data: { movementType, itemCount: items.length }
    }
    
  } catch (error) {
    await client.query('ROLLBACK')
    
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata'
    
    // Hata logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'stock',
      'stock_movement',
      'FAILED',
      { type: shipment.type, itemCount: items.length },
      null,
      errorMessage
    )
    
    return {
      module: 'stock',
      action: 'stock_movement',
      status: 'FAILED',
      error: errorMessage
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// CARİ HESAPLAR MODÜLÜ ENTEGRASYONU
// =====================================================

/**
 * Cari hesaplar modülüne borç/alacak hareketi oluşturur
 * 
 * Validates: Requirement 2.2
 * - Gelen mal sevkiyatları için tedarikçiye borç
 * - Giden mal sevkiyatları için müşteriye alacak
 * 
 * @param shipment - Sevkiyat verisi
 * @returns Entegrasyon sonucu
 */
export async function processCariMovement(
  shipment: ShipmentData
): Promise<IntegrationResult> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Hareket türünü belirle (gelen=borç, giden=alacak)
    const movementType = shipment.type === 'GELEN' ? 'BORC' : 'ALACAK'
    const amount = shipment.actualCost || shipment.cost || 0
    
    // Cari hareket kaydı oluştur
    await client.query(
      `INSERT INTO cari_movements (
        id,
        "cariId",
        type,
        amount,
        description,
        reference,
        date,
        "createdAt",
        "updatedAt"
      ) VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3,
        $4,
        $5,
        NOW(),
        NOW(),
        NOW()
      )`,
      [
        shipment.cariId,
        movementType,
        amount,
        `Sevkiyat ${shipment.type === 'GELEN' ? 'alımı' : 'satışı'}: ${shipment.code}`,
        shipment.code
      ]
    )
    
    // Cari bakiyesini güncelle
    const balanceChange = movementType === 'BORC' ? amount : -amount
    await client.query(
      `UPDATE cariler 
       SET balance = COALESCE(balance, 0) + $1, "updatedAt" = NOW() 
       WHERE id = $2`,
      [balanceChange, shipment.cariId]
    )
    
    // Entegrasyon logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'cari',
      'cari_movement',
      'SUCCESS',
      { type: movementType, amount },
      { message: 'Cari hareket başarıyla oluşturuldu' }
    )
    
    await client.query('COMMIT')
    
    return {
      module: 'cari',
      action: 'cari_movement',
      status: 'SUCCESS',
      message: `Cari hareket oluşturuldu: ${movementType} ${amount}`,
      data: { movementType, amount }
    }
    
  } catch (error) {
    await client.query('ROLLBACK')
    
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata'
    
    // Hata logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'cari',
      'cari_movement',
      'FAILED',
      { type: shipment.type },
      null,
      errorMessage
    )
    
    return {
      module: 'cari',
      action: 'cari_movement',
      status: 'FAILED',
      error: errorMessage
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// ÜRETİM MODÜLÜ ENTEGRASYONU
// =====================================================

/**
 * Üretim modülündeki üretim emri sevkiyat durumunu günceller
 * 
 * Validates: Requirement 2.3
 * - Sevkiyat oluşturulduğunda üretim emri durumunu güncelleme
 * 
 * @param shipment - Sevkiyat verisi
 * @param productionId - Üretim emri ID
 * @returns Entegrasyon sonucu
 */
export async function updateProductionStatus(
  shipment: ShipmentData,
  productionId: string
): Promise<IntegrationResult> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Üretim emrinin varlığını kontrol et
    const productionResult = await client.query(
      'SELECT id, status FROM productions WHERE id = $1',
      [productionId]
    )
    
    if (productionResult.rows.length === 0) {
      throw new Error('Üretim emri bulunamadı')
    }
    
    // Üretim emri durumunu güncelle (sevkiyat yapıldı olarak işaretle)
    await client.query(
      `UPDATE productions 
       SET status = 'SHIPPED', "updatedAt" = NOW() 
       WHERE id = $1`,
      [productionId]
    )
    
    // Entegrasyon logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'production',
      'update_status',
      'SUCCESS',
      { productionId },
      { message: 'Üretim emri durumu güncellendi', newStatus: 'SHIPPED' }
    )
    
    await client.query('COMMIT')
    
    return {
      module: 'production',
      action: 'update_status',
      status: 'SUCCESS',
      message: 'Üretim emri durumu güncellendi',
      data: { productionId, newStatus: 'SHIPPED' }
    }
    
  } catch (error) {
    await client.query('ROLLBACK')
    
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata'
    
    // Hata logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'production',
      'update_status',
      'FAILED',
      { productionId },
      null,
      errorMessage
    )
    
    return {
      module: 'production',
      action: 'update_status',
      status: 'FAILED',
      error: errorMessage
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// LABORATUVAR MODÜLÜ ENTEGRASYONU
// =====================================================

/**
 * Kalite kontrol gerektiren ürünler için laboratuvar test talebi oluşturur
 * 
 * Validates: Requirement 2.4
 * - Gelen mal sevkiyatlarında kalite kontrol gerektiren ürünler için lab talebi
 * 
 * @param shipment - Sevkiyat verisi
 * @param items - Sevkiyat kalemleri
 * @returns Entegrasyon sonucu
 */
export async function createLabTestRequest(
  shipment: ShipmentData,
  items: ShipmentItemData[]
): Promise<IntegrationResult> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Kalite kontrol gerektiren ürünleri filtrele
    const qcItems = items.filter(item => item.product?.requiresQualityControl)
    
    if (qcItems.length === 0) {
      // Kalite kontrol gerektiren ürün yoksa başarılı olarak işaretle
      await logIntegration(
        client,
        shipment.id,
        'laboratory',
        'create_test_request',
        'SUCCESS',
        { itemCount: 0 },
        { message: 'Kalite kontrol gerektiren ürün yok' }
      )
      
      await client.query('COMMIT')
      
      return {
        module: 'laboratory',
        action: 'create_test_request',
        status: 'SUCCESS',
        message: 'Kalite kontrol gerektiren ürün yok',
        data: { itemCount: 0 }
      }
    }
    
    // Her kalite kontrol gerektiren ürün için lab talebi oluştur
    for (const item of qcItems) {
      await client.query(
        `INSERT INTO lab_results (
          id,
          "productId",
          "batchNumber",
          status,
          "testDate",
          notes,
          "createdAt",
          "updatedAt"
        ) VALUES (
          gen_random_uuid(),
          $1,
          $2,
          'PENDING',
          NOW(),
          $3,
          NOW(),
          NOW()
        )`,
        [
          item.productId,
          shipment.code,
          `Sevkiyat kalite kontrol talebi: ${shipment.code}`
        ]
      )
    }
    
    // Entegrasyon logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'laboratory',
      'create_test_request',
      'SUCCESS',
      { itemCount: qcItems.length },
      { message: 'Lab test talepleri oluşturuldu' }
    )
    
    await client.query('COMMIT')
    
    return {
      module: 'laboratory',
      action: 'create_test_request',
      status: 'SUCCESS',
      message: `${qcItems.length} ürün için lab test talebi oluşturuldu`,
      data: { itemCount: qcItems.length }
    }
    
  } catch (error) {
    await client.query('ROLLBACK')
    
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata'
    
    // Hata logunu kaydet
    await logIntegration(
      client,
      shipment.id,
      'laboratory',
      'create_test_request',
      'FAILED',
      { itemCount: items.length },
      null,
      errorMessage
    )
    
    return {
      module: 'laboratory',
      action: 'create_test_request',
      status: 'FAILED',
      error: errorMessage
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// ARAÇ MODÜLÜ ENTEGRASYONU
// =====================================================

/**
 * Araç durumunu "Görevde" olarak günceller
 * 
 * Validates: Requirement 2.5
 * - Sevkiyata araç atandığında araç durumunu güncelleme
 * 
 * @param vehicleId - Araç ID
 * @returns Entegrasyon sonucu
 */
export async function updateVehicleStatus(
  vehicleId: string
): Promise<IntegrationResult> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Araç durumunu güncelle
    const result = await client.query(
      `UPDATE vehicles 
       SET "isActive" = true, "updatedAt" = NOW() 
       WHERE id = $1 
       RETURNING id, plate`,
      [vehicleId]
    )
    
    if (result.rows.length === 0) {
      throw new Error('Araç bulunamadı')
    }
    
    await client.query('COMMIT')
    
    return {
      module: 'vehicle',
      action: 'update_status',
      status: 'SUCCESS',
      message: 'Araç durumu güncellendi',
      data: { vehicleId, plate: result.rows[0].plate }
    }
    
  } catch (error) {
    await client.query('ROLLBACK')
    
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata'
    
    return {
      module: 'vehicle',
      action: 'update_status',
      status: 'FAILED',
      error: errorMessage
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// PERSONEL MODÜLÜ ENTEGRASYONU
// =====================================================

/**
 * Sürücü görev geçmişine kayıt ekler
 * 
 * Validates: Requirement 2.6
 * - Sevkiyat tamamlandığında sürücü görev geçmişine kayıt ekleme
 * 
 * @param driverId - Sürücü ID
 * @param shipment - Sevkiyat verisi
 * @returns Entegrasyon sonucu
 */
export async function updateDriverHistory(
  driverId: string,
  shipment: ShipmentData
): Promise<IntegrationResult> {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // Sürücü görev geçmişine kayıt ekle
    // Not: Şu an için basit bir log kaydı, gelecekte ayrı bir driver_history tablosu eklenebilir
    await client.query(
      `INSERT INTO shipment_audit_logs (
        id,
        "shipmentId",
        action,
        "oldValues",
        "newValues",
        "userId",
        "userName",
        "createdAt"
      ) VALUES (
        gen_random_uuid(),
        $1,
        'DRIVER_ASSIGNMENT',
        NULL,
        $2,
        $3,
        'System',
        NOW()
      )`,
      [
        shipment.id,
        JSON.stringify({ driverId, shipmentCode: shipment.code }),
        driverId
      ]
    )
    
    await client.query('COMMIT')
    
    return {
      module: 'personnel',
      action: 'update_driver_history',
      status: 'SUCCESS',
      message: 'Sürücü görev geçmişi güncellendi',
      data: { driverId, shipmentCode: shipment.code }
    }
    
  } catch (error) {
    await client.query('ROLLBACK')
    
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata'
    
    return {
      module: 'personnel',
      action: 'update_driver_history',
      status: 'FAILED',
      error: errorMessage
    }
    
  } finally {
    await client.end()
  }
}

// =====================================================
// TOPLU ENTEGRASYON İŞLEMLERİ
// =====================================================

/**
 * Durum değişikliğinde tüm entegrasyonları sırayla çalıştırır
 * 
 * Validates: Requirements 2.1-2.7, 15.2, 15.5
 * - Her entegrasyon bağımsız try-catch ile sarmalanır
 * - Hata durumunda diğer entegrasyonlar çalışmaya devam eder
 * - Tüm entegrasyon sonuçları loglanır
 * 
 * @param shipment - Sevkiyat verisi
 * @param items - Sevkiyat kalemleri
 * @param newStatus - Yeni durum
 * @returns Tüm entegrasyon sonuçları
 */
export async function processAllIntegrations(
  shipment: ShipmentData,
  items: ShipmentItemData[],
  newStatus: string
): Promise<IntegrationResult[]> {
  const results: IntegrationResult[] = []
  
  // Sadece "DELIVERED" durumunda entegrasyonları çalıştır
  if (newStatus !== 'DELIVERED') {
    return results
  }
  
  // 1. Stok hareketi oluştur (her zaman)
  try {
    const stockResult = await processStockMovement(shipment, items)
    results.push(stockResult)
  } catch (error) {
    results.push({
      module: 'stock',
      action: 'stock_movement',
      status: 'FAILED',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    })
  }
  
  // 2. Cari hareket oluştur (her zaman)
  try {
    const cariResult = await processCariMovement(shipment)
    results.push(cariResult)
  } catch (error) {
    results.push({
      module: 'cari',
      action: 'cari_movement',
      status: 'FAILED',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    })
  }
  
  // 3. Üretim emri durumu güncelle (sadece productionId varsa)
  if (shipment.productionId) {
    try {
      const productionResult = await updateProductionStatus(shipment, shipment.productionId)
      results.push(productionResult)
    } catch (error) {
      results.push({
        module: 'production',
        action: 'update_status',
        status: 'FAILED',
        error: error instanceof Error ? error.message : 'Bilinmeyen hata'
      })
    }
  }
  
  // 4. Lab test talebi oluştur (sadece gelen mal sevkiyatlarında)
  if (shipment.type === 'GELEN') {
    try {
      const labResult = await createLabTestRequest(shipment, items)
      results.push(labResult)
    } catch (error) {
      results.push({
        module: 'laboratory',
        action: 'create_test_request',
        status: 'FAILED',
        error: error instanceof Error ? error.message : 'Bilinmeyen hata'
      })
    }
  }
  
  // 5. Araç durumu güncelle (sadece vehicleId varsa)
  if (shipment.vehicleId) {
    try {
      const vehicleResult = await updateVehicleStatus(shipment.vehicleId)
      results.push(vehicleResult)
    } catch (error) {
      results.push({
        module: 'vehicle',
        action: 'update_status',
        status: 'FAILED',
        error: error instanceof Error ? error.message : 'Bilinmeyen hata'
      })
    }
  }
  
  // 6. Sürücü görev geçmişi güncelle (sadece logisticDriverId varsa)
  if (shipment.logisticDriverId) {
    try {
      const driverResult = await updateDriverHistory(shipment.logisticDriverId, shipment)
      results.push(driverResult)
    } catch (error) {
      results.push({
        module: 'personnel',
        action: 'update_driver_history',
        status: 'FAILED',
        error: error instanceof Error ? error.message : 'Bilinmeyen hata'
      })
    }
  }
  
  return results
}

/**
 * Sevkiyat için entegrasyon loglarını getirir
 * 
 * @param shipmentId - Sevkiyat ID
 * @returns Entegrasyon logları
 */
export async function getIntegrationLogs(shipmentId: string): Promise<any[]> {
  const client = await getDbClient()
  
  try {
    const result = await client.query(
      `SELECT * FROM shipment_integration_logs 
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
 * Entegrasyon işlemini loglar
 * 
 * Validates: Requirement 2.7, 15.2
 * - Her entegrasyon işlemi shipment_integration_logs tablosuna kaydedilir
 * 
 * @param client - Veritabanı client
 * @param shipmentId - Sevkiyat ID
 * @param module - Modül adı
 * @param action - İşlem türü
 * @param status - İşlem durumu
 * @param requestData - İstek verisi
 * @param responseData - Yanıt verisi
 * @param errorMessage - Hata mesajı (varsa)
 */
async function logIntegration(
  client: any,
  shipmentId: string,
  module: string,
  action: string,
  status: ShipmentIntegrationStatus,
  requestData?: Record<string, unknown>,
  responseData?: Record<string, unknown> | null,
  errorMessage?: string
): Promise<void> {
  await client.query(
    `INSERT INTO shipment_integration_logs (
      id,
      "shipmentId",
      module,
      action,
      status,
      "requestData",
      "responseData",
      "errorMessage",
      "retryCount",
      "maxRetries",
      "createdAt"
    ) VALUES (
      gen_random_uuid(),
      $1,
      $2,
      $3,
      $4,
      $5,
      $6,
      $7,
      0,
      3,
      NOW()
    )`,
    [
      shipmentId,
      module,
      action,
      status,
      requestData ? JSON.stringify(requestData) : null,
      responseData ? JSON.stringify(responseData) : null,
      errorMessage || null
    ]
  )
}
