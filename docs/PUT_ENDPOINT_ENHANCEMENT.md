# PUT /api/shipments Endpoint Enhancement

## Overview

The PUT endpoint for `/api/shipments` has been enhanced to support the new incoming shipment enhancement features while maintaining full backward compatibility with existing shipments.

## Changes Made

### 1. Vehicle Deduplication Support

The PUT endpoint now handles vehicle information updates with intelligent deduplication:

```typescript
// Extract vehicleInfo from request
const { id, items, vehicleInfo, ...updateData } = validatedData

// If vehicleInfo is provided, find or create vehicle record
if (vehicleInfo && vehicleInfo.truckPlate) {
  const vehicleId = await findOrCreateVehicle(client, vehicleInfo)
  updateData.vehicleId = vehicleId
}
```

**How it works:**
- When `vehicleInfo` is provided in the update request, the system checks for existing vehicles with matching truck and trailer plates
- If a matching vehicle exists, it reuses the vehicle ID and updates driver information if changed
- If no match exists, it creates a new vehicle record
- The vehicle ID is then assigned to the shipment

**Requirements satisfied:** 13.1, 13.2, 13.3, 13.4, 14.2

### 2. Manufacturer Information Updates

The endpoint now properly handles manufacturer information for both shipment-level and product-level updates:

```typescript
// Update product with manufacturer info if provided
if (item.manufacturerName || item.manufacturerCompany) {
  await client.query(
    'UPDATE products SET "manufacturerName" = COALESCE($1, "manufacturerName"), "manufacturerCompany" = COALESCE($2, "manufacturerCompany") WHERE id = $3',
    [item.manufacturerName || null, item.manufacturerCompany || null, item.productId]
  )
}
```

**How it works:**
- When items are updated with manufacturer information, the product records are updated accordingly
- Uses COALESCE to preserve existing values if new values are not provided
- Supports both shipment-level and product-level manufacturer tracking

**Requirements satisfied:** 2.3, 2.4, 10.3, 10.4, 14.2

### 3. Backward Compatibility

The endpoint maintains full backward compatibility:

- **Legacy shipments** (created before enhancement) can be updated without providing new fields
- **Partial updates** work correctly - you can update only specific fields without affecting others
- **New fields** are optional and nullable, so existing update logic continues to work
- **Validation** only applies to new fields when they are provided

**Example of backward compatible update:**
```json
{
  "id": "shipment-id",
  "status": "IN_TRANSIT",
  "notes": "Updated notes"
}
```
This update works without providing any enhanced fields.

**Requirements satisfied:** 14.2, 14.3

## API Usage

### Update with Enhanced Fields

```json
PUT /api/shipments
{
  "id": "shipment-id",
  "departureWarehouseId": "warehouse-id-1",
  "arrivalWarehouseId": "warehouse-id-2",
  "manufacturerName": "Üretici A.Ş.",
  "manufacturerCompany": "Üretici Şirketi",
  "vehicleInfo": {
    "truckPlate": "34ABC123",
    "trailerPlate": "06XYZ789",
    "driverFullName": "Mehmet Yılmaz",
    "driverIdNumber": "12345678901"
  },
  "paymentType": "paid",
  "invoiceTitle": "Fatura Ünvanı",
  "taxNumber": "1234567890",
  "taxOffice": "Ankara Vergi Dairesi",
  "invoiceNumber": "INV-2024-001",
  "shippingCost": 1500.50,
  "paymentStatus": false,
  "items": [{
    "productId": "product-id",
    "quantity": 15,
    "unit": "ADET",
    "manufacturerName": "Ürün Üreticisi",
    "manufacturerCompany": "Ürün Üretici A.Ş."
  }]
}
```

### Update Without Enhanced Fields (Backward Compatible)

```json
PUT /api/shipments
{
  "id": "shipment-id",
  "status": "DELIVERED",
  "notes": "Shipment delivered successfully"
}
```

### Update with Vehicle Deduplication

```json
PUT /api/shipments
{
  "id": "shipment-id",
  "vehicleInfo": {
    "truckPlate": "34ABC123",
    "trailerPlate": "06XYZ789",
    "driverFullName": "Updated Driver Name",
    "driverIdNumber": "12345678901"
  }
}
```

If a vehicle with plates "34ABC123" and "06XYZ789" already exists, the system will:
1. Reuse the existing vehicle ID
2. Update the driver information to "Updated Driver Name"
3. Associate the shipment with that vehicle

## Validation

The PUT endpoint uses the same validation schema as POST, with all new fields being optional:

- **Conditional validation:** Invoice number is required only when `paymentType` is "paid"
- **Format validation:** Driver ID must be 11 digits if provided
- **Range validation:** Shipping cost must be positive if provided
- **Turkish character support:** All text fields support Turkish characters (ğ, ü, ş, ı, ö, ç)

## Transaction Safety

All updates are performed within a database transaction:

```typescript
await client.query('BEGIN')
try {
  // 1. Handle vehicle deduplication
  // 2. Update shipment record
  // 3. Update shipment items
  // 4. Update product manufacturer info
  // 5. Trigger stock integration if status changed to DELIVERED
  await client.query('COMMIT')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
}
```

This ensures data consistency - either all changes succeed or none are applied.

## Testing

### Verification Script

Run the verification script to check the implementation:

```bash
node scripts/verify-put-endpoint-enhancement.js
```

### Manual Testing Script

Use the test script to verify functionality with a running server:

```bash
node scripts/test-shipment-update.js
```

**Note:** Update the script with valid IDs from your database before running.

## Requirements Mapping

| Requirement | Description | Implementation |
|------------|-------------|----------------|
| 14.2 | Update existing shipment with new fields | ✅ All new fields can be updated |
| 14.3 | Maintain backward compatibility | ✅ Legacy shipments can be updated without new fields |
| 13.1-13.4 | Vehicle deduplication | ✅ Integrated via findOrCreateVehicle |
| 2.3, 2.4 | Manufacturer information | ✅ Shipment and product level updates |
| 10.3, 10.4 | Product manufacturer tracking | ✅ Independent manufacturer info per product |

## Error Handling

The endpoint returns appropriate error messages in Turkish:

- **404:** "Sevkiyat bulunamadı" - Shipment not found
- **400:** Validation errors with specific field messages
- **500:** Internal server errors with error details

## Performance Considerations

- **Vehicle lookup:** Uses indexed queries on truck_plate and trailer_plate
- **Transaction scope:** Minimized to reduce lock time
- **Batch operations:** Items are processed in a loop but within a single transaction

## Future Enhancements

Potential improvements for future iterations:

1. Bulk update support for multiple shipments
2. Partial item updates (without deleting and recreating all items)
3. Audit trail for tracking changes to enhanced fields
4. Webhook notifications for vehicle information updates

## Related Documentation

- [Vehicle Deduplication Usage](./VEHICLE_DEDUPLICATION_USAGE.md)
- [Incoming Shipment Enhancement Requirements](../.kiro/specs/incoming-shipment-enhancement/requirements.md)
- [Incoming Shipment Enhancement Design](../.kiro/specs/incoming-shipment-enhancement/design.md)
