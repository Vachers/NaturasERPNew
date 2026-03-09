# Sevkiyat Entegrasyon Eksiklikleri

## Yapılması Gerekenler

### 1. Stok Hareketi Kaydı
**Dosya**: `src/lib/services/shipment-service.ts` - `createShipment` fonksiyonu

```typescript
// Sevkiyat oluşturulduğunda stok hareketi kaydet
if (data.type === 'GELEN') {
  // Gelen mal için stok artışı
  for (const item of data.items) {
    await client.query(`
      INSERT INTO stock_movements (
        id, "productId", "warehouseId", "movementType", 
        quantity, unit, "referenceType", "referenceId", 
        "createdAt", "createdBy"
      ) VALUES (
        gen_random_uuid(), $1, $2, 'IN', $3, $4, 'SHIPMENT', $5, NOW(), $6
      )
    `, [item.productId, data.arrivalWarehouseId, item.quantity, item.unit, shipment.id, 'system']);
    
    // Stok tablosunu güncelle
    await client.query(`
      INSERT INTO stocks ("productId", "warehouseId", quantity, unit, "updatedAt")
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT ("productId", "warehouseId") 
      DO UPDATE SET 
        quantity = stocks.quantity + EXCLUDED.quantity,
        "updatedAt" = NOW()
    `, [item.productId, data.arrivalWarehouseId, item.quantity, item.unit]);
  }
}
```

### 2. Cari Borç/Alacak Kaydı
**Dosya**: `src/lib/services/shipment-service.ts` - `createShipment` fonksiyonu

```typescript
// Toplam tutarı hesapla
const totalAmount = data.items.reduce((sum, item) => {
  const itemTotal = (item.unitPrice || 0) * item.quantity;
  const vatAmount = item.hasVat ? itemTotal * (item.vatRate || 0) / 100 : 0;
  return sum + itemTotal + vatAmount;
}, 0);

// Cari hareket kaydet
if (totalAmount > 0) {
  await client.query(`
    INSERT INTO cari_movements (
      id, "cariId", "movementType", amount, currency,
      description, "referenceType", "referenceId",
      "movementDate", "createdAt"
    ) VALUES (
      gen_random_uuid(), $1, $2, $3, 'TRY', $4, 'SHIPMENT', $5, NOW(), NOW()
    )
  `, [
    data.cariId,
    data.type === 'GELEN' ? 'BORC' : 'ALACAK',
    totalAmount,
    `${data.type === 'GELEN' ? 'Mal Alımı' : 'Mal Satışı'} - ${shipment.code}`,
    shipment.id
  ]);
}
```

### 3. Cari Aktivite Kaydı
**Dosya**: `src/lib/services/shipment-service.ts` - `createShipment` fonksiyonu

```typescript
// Cari aktivite kaydet
await client.query(`
  INSERT INTO cari_activities (
    id, "cariId", "activityType", title, description,
    "referenceType", "referenceId", "createdAt", "createdBy"
  ) VALUES (
    gen_random_uuid(), $1, 'TRANSACTION', $2, $3, 'SHIPMENT', $4, NOW(), 'system'
  )
`, [
  data.cariId,
  data.type === 'GELEN' ? 'Mal Alımı' : 'Mal Satışı',
  `Sevkiyat Kodu: ${shipment.code} - Toplam: ${totalAmount.toFixed(2)} TL`,
  shipment.id
]);
```

### 4. Belge Gösterimi
**Dosya**: `src/components/shipment/detail/tab-documents.tsx`

Belge listesinde her belge için "Göster" butonu ekle:
```typescript
<Button
  size="sm"
  variant="outline"
  onClick={() => window.open(doc.url, '_blank')}
>
  <Eye className="h-4 w-4 mr-1" />
  Göster
</Button>
```

### 5. Araç Bilgileri Gösterimi
**Dosya**: `src/components/shipment/detail/tab-logistics.tsx`

```typescript
{shipment.truckPlate && (
  <div className="grid grid-cols-2 gap-4">
    <div>
      <Label>Çekici Plaka</Label>
      <p className="font-medium">{shipment.truckPlate}</p>
    </div>
    {shipment.trailerPlate && (
      <div>
        <Label>Dorse Plaka</Label>
        <p className="font-medium">{shipment.trailerPlate}</p>
      </div>
    )}
    {shipment.driverFullName && (
      <div>
        <Label>Sürücü</Label>
        <p className="font-medium">{shipment.driverFullName}</p>
      </div>
    )}
    {shipment.driverPhone && (
      <div>
        <Label>Telefon</Label>
        <p className="font-medium">{shipment.driverPhone}</p>
      </div>
    )}
  </div>
)}
```

## Uygulama Sırası
1. Önce stok hareketi entegrasyonu
2. Sonra cari hareket entegrasyonu
3. Sonra cari aktivite entegrasyonu
4. Son olarak UI düzeltmeleri (belge gösterimi, araç bilgileri)

## Test Edilmesi Gerekenler
- Yeni sevkiyat oluşturulduğunda stok artıyor mu?
- Cari karta borç/alacak işleniyor mu?
- Cari aktiviteler sekmesinde kayıt görünüyor mu?
- Belgeler açılabiliyor mu?
- Araç bilgileri gösteriliyor mu?
