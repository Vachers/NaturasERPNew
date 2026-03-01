# Vehicle Deduplication Helper - Usage Guide

## Overview

The `vehicle-helpers.ts` module provides vehicle deduplication logic for the incoming shipment enhancement feature. It ensures that vehicle records are not duplicated in the database while keeping driver information up-to-date.

## Requirements Implemented

- **Requirement 13.1**: Check for existing vehicle by truck_plate and trailer_plate combination
- **Requirement 13.2**: Reuse existing vehicle_id if found
- **Requirement 13.3**: Create new vehicle record if not found
- **Requirement 13.4**: Update driver information if plates match but driver details differ

## API Reference

### `findOrCreateVehicle(client, vehicleInfo)`

Finds an existing vehicle by truck and trailer plates, or creates a new one if not found. Updates driver information if the vehicle exists but driver details have changed.

**Parameters:**
- `client: Client` - PostgreSQL client (must be within a transaction)
- `vehicleInfo: VehicleInfo` - Vehicle information object

**Returns:** `Promise<string>` - The vehicle ID (existing or newly created)

**VehicleInfo Interface:**
```typescript
interface VehicleInfo {
  truckPlate: string           // Required: Truck license plate
  trailerPlate?: string | null // Optional: Trailer license plate
  driverFullName?: string | null
  driverIdNumber?: string | null
}
```

### `getVehicleById(client, vehicleId)`

Retrieves a vehicle record by its ID.

**Parameters:**
- `client: Client` - PostgreSQL client
- `vehicleId: string` - Vehicle ID to retrieve

**Returns:** `Promise<VehicleRecord | null>` - Vehicle record or null if not found

## Usage in Shipments API

### Example: Creating a Shipment with Vehicle

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getDbClient } from '@/lib/db-direct'
import { findOrCreateVehicle, VehicleInfo } from '@/lib/vehicle-helpers'

export async function POST(request: NextRequest) {
  const client = await getDbClient()
  
  try {
    const body = await request.json()
    
    // Start transaction
    await client.query('BEGIN')
    
    try {
      // Step 1: Handle vehicle information if provided
      let vehicleId = null
      
      if (body.vehicleInfo) {
        const vehicleInfo: VehicleInfo = {
          truckPlate: body.vehicleInfo.truckPlate,
          trailerPlate: body.vehicleInfo.trailerPlate || null,
          driverFullName: body.vehicleInfo.driverFullName || null,
          driverIdNumber: body.vehicleInfo.driverIdNumber || null
        }
        
        // This will either find existing vehicle or create new one
        vehicleId = await findOrCreateVehicle(client, vehicleInfo)
      }
      
      // Step 2: Create shipment with vehicle reference
      const shipmentQuery = `
        INSERT INTO shipments (
          type,
          "cariId",
          origin,
          destination,
          "departureDate",
          "arrivalWarehouseId",
          "vehicleId",
          "paymentType",
          status,
          "createdAt",
          "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
        RETURNING *
      `
      
      const shipmentResult = await client.query(shipmentQuery, [
        body.type,
        body.cariId,
        body.origin,
        body.destination,
        body.departureDate,
        body.arrivalWarehouseId,
        vehicleId, // Vehicle ID from deduplication
        body.paymentType || 'cash_on_delivery',
        body.status || 'PLANNED'
      ])
      
      const shipment = shipmentResult.rows[0]
      
      // Step 3: Create shipment items
      // ... (create shipment items here)
      
      // Commit transaction
      await client.query('COMMIT')
      
      return NextResponse.json({
        success: true,
        data: shipment
      }, { status: 201 })
      
    } catch (error) {
      // Rollback on error
      await client.query('ROLLBACK')
      throw error
    }
    
  } catch (error) {
    console.error('Error creating shipment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create shipment' },
      { status: 500 }
    )
  } finally {
    await client.end()
  }
}
```

## Deduplication Logic Flow

```
┌─────────────────────────────────────────┐
│ Shipment API receives vehicle info     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Call findOrCreateVehicle()             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Query: Find vehicle by                  │
│ truckPlate + trailerPlate               │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
    Found         Not Found
        │             │
        ▼             ▼
┌──────────────┐  ┌──────────────┐
│ Check driver │  │ Create new   │
│ information  │  │ vehicle      │
└──────┬───────┘  └──────┬───────┘
       │                 │
   Different         Same/None
       │                 │
       ▼                 │
┌──────────────┐         │
│ Update driver│         │
│ information  │         │
└──────┬───────┘         │
       │                 │
       └────────┬────────┘
                │
                ▼
        ┌──────────────┐
        │ Return       │
        │ vehicle_id   │
        └──────────────┘
```

## Key Features

### 1. Deduplication by Plates
The system uses the combination of `truckPlate` and `trailerPlate` to identify unique vehicles. This prevents duplicate vehicle records.

```typescript
// These will create ONE vehicle record
await findOrCreateVehicle(client, {
  truckPlate: '34ABC123',
  trailerPlate: '34XYZ456',
  driverFullName: 'Ahmet Yılmaz',
  driverIdNumber: '12345678901'
})

await findOrCreateVehicle(client, {
  truckPlate: '34ABC123',
  trailerPlate: '34XYZ456',
  driverFullName: 'Mehmet Demir', // Different driver
  driverIdNumber: '98765432109'
})
// Result: Same vehicle_id, driver info updated to Mehmet Demir
```

### 2. Null Trailer Handling
Vehicles without trailers (null trailer plate) are handled correctly:

```typescript
await findOrCreateVehicle(client, {
  truckPlate: '34ABC123',
  trailerPlate: null, // No trailer
  driverFullName: 'Ali Kaya',
  driverIdNumber: '11122233344'
})
```

### 3. Driver Information Updates
When the same vehicle (same plates) is used with a different driver, the driver information is automatically updated:

```typescript
// First shipment
const vehicleId1 = await findOrCreateVehicle(client, {
  truckPlate: '34ABC123',
  trailerPlate: '34XYZ456',
  driverFullName: 'Driver A',
  driverIdNumber: '11111111111'
})

// Second shipment with same vehicle, different driver
const vehicleId2 = await findOrCreateVehicle(client, {
  truckPlate: '34ABC123',
  trailerPlate: '34XYZ456',
  driverFullName: 'Driver B',
  driverIdNumber: '22222222222'
})

// vehicleId1 === vehicleId2 (same vehicle)
// Driver info updated to Driver B
```

### 4. Transaction Safety
The function is designed to work within database transactions, ensuring data consistency:

```typescript
await client.query('BEGIN')
try {
  const vehicleId = await findOrCreateVehicle(client, vehicleInfo)
  // Create shipment with vehicleId
  await client.query('COMMIT')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
}
```

## Testing

Two test scripts are provided:

### 1. Basic Deduplication Test
```bash
node scripts/test-vehicle-deduplication.js
```

Tests the core deduplication logic at the database level.

### 2. Integration Test
```bash
npx tsx scripts/test-vehicle-helpers-integration.ts
```

Tests the TypeScript helper functions and demonstrates usage patterns.

## Database Schema

The vehicles table structure:

```sql
CREATE TABLE vehicles (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "truckPlate" VARCHAR(20) NOT NULL,
  "trailerPlate" VARCHAR(20),
  "driverFullName" VARCHAR(255),
  "driverIdNumber" VARCHAR(11),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_vehicle_plates UNIQUE ("truckPlate", "trailerPlate")
);

-- Indexes for autocomplete performance
CREATE INDEX idx_vehicles_truck_plate ON vehicles("truckPlate");
CREATE INDEX idx_vehicles_trailer_plate ON vehicles("trailerPlate");
CREATE INDEX idx_vehicles_driver_name ON vehicles("driverFullName");
```

## Error Handling

The function will throw errors in the following cases:

1. **Database connection errors**: If the client cannot connect to the database
2. **Query errors**: If SQL queries fail
3. **Constraint violations**: If unique constraint is violated (should not happen with proper logic)

Always wrap calls in try-catch blocks and handle errors appropriately:

```typescript
try {
  const vehicleId = await findOrCreateVehicle(client, vehicleInfo)
} catch (error) {
  console.error('Vehicle deduplication error:', error)
  // Handle error appropriately
}
```

## Best Practices

1. **Always use within transactions** when creating shipments
2. **Validate input data** before calling the function
3. **Handle null values** properly for optional fields
4. **Log vehicle operations** for debugging and auditing
5. **Test with Turkish characters** to ensure UTF-8 encoding works correctly

## Related Documentation

- [Incoming Shipment Enhancement Requirements](.kiro/specs/incoming-shipment-enhancement/requirements.md)
- [Incoming Shipment Enhancement Design](.kiro/specs/incoming-shipment-enhancement/design.md)
- [Implementation Tasks](.kiro/specs/incoming-shipment-enhancement/tasks.md)
