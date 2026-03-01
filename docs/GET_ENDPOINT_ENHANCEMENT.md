# GET /api/shipments Endpoint Enhancement

## Overview

The GET endpoint has been enhanced to include new fields for warehouse tracking, manufacturer information, vehicle details, and payment information. This document describes the changes and response format.

## Requirements Addressed

- **Requirement 14.1**: Display null values for new fields as empty (frontend responsibility)
- **Requirement 14.4**: Include new fields in response with null values for legacy records

## Implementation Changes

### Database Joins Added

The endpoint now performs LEFT JOINs with:

1. **Departure Warehouse** (`warehouses` table as `dw`)
   - Joined on `s.departureWarehouseId = dw.id`
   - Returns: `id`, `name`, `code`

2. **Arrival Warehouse** (`warehouses` table as `aw`)
   - Joined on `s.arrivalWarehouseId = aw.id`
   - Returns: `id`, `name`, `code`

3. **Vehicle** (`vehicles` table as `v`)
   - Joined on `s.vehicleId = v.id`
   - Returns: `id`, `truckPlate`, `trailerPlate`, `driverFullName`, `driverIdNumber`

### Response Format

#### Enhanced Shipment Response

```typescript
{
  success: true,
  data: [
    {
      // Existing fields
      id: string,
      code: string,
      type: "GELEN" | "GIDEN",
      cariId: string,
      origin: string,
      destination: string,
      departureDate: string,
      arrivalDate: string | null,
      status: string,
      priority: string,
      notes: string | null,
      supplierWaybillNo: string | null,
      
      // New warehouse fields (null for legacy records)
      departureWarehouseId: string | null,
      arrivalWarehouseId: string | null,
      departureWarehouse: {
        id: string,
        name: string,
        code: string
      } | null,
      arrivalWarehouse: {
        id: string,
        name: string,
        code: string
      } | null,
      
      // New manufacturer fields (null for legacy records)
      manufacturerName: string | null,
      manufacturerCompany: string | null,
      
      // New vehicle fields (null for legacy records)
      vehicleId: string | null,
      vehicle: {
        id: string,
        truckPlate: string,
        trailerPlate: string | null,
        driverFullName: string | null,
        driverIdNumber: string | null
      } | null,
      
      // New payment fields (default: cash_on_delivery for legacy)
      paymentType: "paid" | "cash_on_delivery",
      invoiceTitle: string | null,
      taxNumber: string | null,
      taxOffice: string | null,
      invoiceNumber: string | null,
      shippingCost: number | null,
      paymentStatus: boolean | null,
      
      // Existing related data
      cariler: {
        name: string,
        code: string,
        phone: string
      },
      items: Array<{
        id: string,
        shipmentId: string,
        productId: string,
        quantity: number,
        unit: string,
        product: {
          name: string,
          code: string,
          unit: string
        }
      }>
    }
  ],
  statistics: {
    total: number,
    totalCost: number,
    totalWeight: number,
    planned: number,
    inTransit: number,
    delivered: number,
    cancelled: number,
    outgoing: number,
    incoming: number
  },
  pagination: {
    page: number,
    limit: number,
    totalCount: number,
    totalPages: number
  }
}
```

## Backward Compatibility

### Legacy Records

For shipments created before the enhancement:
- All new fields will have `null` values
- `paymentType` defaults to `"cash_on_delivery"`
- Warehouse objects (`departureWarehouse`, `arrivalWarehouse`) will be `null`
- Vehicle object will be `null`
- The endpoint continues to work exactly as before for legacy data

### New Records

For shipments created after the enhancement:
- New fields are populated based on user input
- Warehouse objects contain full warehouse details when IDs are present
- Vehicle object contains complete vehicle and driver information when vehicle_id is present
- All payment information is included when payment type is "paid"

## Query Parameters

The endpoint supports the following query parameters (unchanged):

- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20)
- `search`: Search term (searches code, origin, destination, notes, customer name)
- `status`: Filter by status (PLANNED, IN_TRANSIT, DELIVERED, CANCELLED)
- `type`: Filter by type (GELEN, GIDEN)
- `cariId`: Filter by customer ID
- `startDate`: Filter by departure date (from)
- `endDate`: Filter by departure date (to)
- `sortBy`: Sort field (createdAt, departureDate, code, status, cost)
- `sortOrder`: Sort direction (asc, desc)

## Example Usage

### Fetch all shipments with enhanced data

```bash
GET /api/shipments?limit=10&page=1
```

### Fetch incoming shipments only

```bash
GET /api/shipments?type=GELEN&limit=20
```

### Search shipments

```bash
GET /api/shipments?search=SEV-20240101&limit=10
```

## Testing

To test the enhanced endpoint:

1. Start the development server: `npm run dev`
2. Run the test script: `node scripts/test-enhanced-get-endpoint.js`
3. Or use curl/Postman to make GET requests to `/api/shipments`

## Notes

- All LEFT JOINs ensure that missing related data doesn't break the query
- The `SELECT s.*` includes all shipment columns automatically
- JSON objects for warehouses and vehicles are built in the SQL query for efficiency
- Null values are handled gracefully throughout the response
