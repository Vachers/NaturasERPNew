# Design Document: Incoming Shipment Enhancement

## Overview

This design document specifies the technical implementation for enhancing the incoming shipment (Gelen Mal) module to support comprehensive warehouse-to-warehouse transfers, manufacturer tracking, vehicle management, and flexible payment terms.

### Goals

- Enable dual warehouse tracking (departure and arrival warehouses)
- Separate manufacturer information from supplier information
- Implement comprehensive vehicle and driver information capture
- Provide vehicle autocomplete functionality for data entry efficiency
- Support conditional payment information based on payment type
- Maintain backward compatibility with existing shipment records
- Ensure data integrity through proper validation and deduplication

### Non-Goals

- Modifying outgoing shipment (Giden Mal) functionality beyond shared infrastructure
- Implementing real-time vehicle tracking or GPS integration
- Creating a separate driver management module
- Modifying existing waybill generation logic

## Architecture

### System Components

The enhancement involves modifications to three main layers:

1. **Database Layer**: Schema changes to shipments, new vehicles table, products table modifications
2. **API Layer**: Enhanced shipments endpoints, new vehicles autocomplete endpoint
3. **Frontend Layer**: Enhanced shipment form with new sections and conditional rendering

### Data Flow

```
User Input → Form Validation → API Request → Vehicle Deduplication → Database Transaction → Response
```

#### Shipment Creation Flow

1. User fills shipment form with all required fields
2. Frontend validates required fields based on payment type
3. API receives shipment data including vehicle information
4. System checks for existing vehicle record (truck_plate + trailer_plate)
5. If vehicle exists: reuse vehicle_id, update driver info if changed
6. If vehicle doesn't exist: create new vehicle record
7. Create shipment record with vehicle_id reference
8. Create shipment items
9. Return success response with created shipment

#### Vehicle Autocomplete Flow

1. User types in truck_plate or trailer_plate field (minimum 2 characters)
2. Frontend debounces input and sends autocomplete request
3. API queries vehicles table with case-insensitive partial match
4. Returns matching vehicle records with all fields
5. User selects from suggestions
6. Frontend populates all vehicle fields from selected record

## Components and Interfaces

### Database Schema Changes

#### 1. Shipments Table Modifications

```sql
-- Add new columns to shipments table
ALTER TABLE shipments ADD COLUMN departure_warehouse_id UUID REFERENCES warehouses(id);
ALTER TABLE shipments ADD COLUMN arrival_warehouse_id UUID REFERENCES warehouses(id);
ALTER TABLE shipments ADD COLUMN manufacturer_name VARCHAR(255);
ALTER TABLE shipments ADD COLUMN manufacturer_company VARCHAR(255);
ALTER TABLE shipments ADD COLUMN vehicle_id UUID REFERENCES vehicles(id);
ALTER TABLE shipments ADD COLUMN payment_type VARCHAR(50) DEFAULT 'cash_on_delivery' CHECK (payment_type IN ('paid', 'cash_on_delivery'));
ALTER TABLE shipments ADD COLUMN invoice_title VARCHAR(255);
ALTER TABLE shipments ADD COLUMN tax_number VARCHAR(50);
ALTER TABLE shipments ADD COLUMN tax_office VARCHAR(255);
ALTER TABLE shipments ADD COLUMN invoice_number VARCHAR(100);
ALTER TABLE shipments ADD COLUMN shipping_cost DECIMAL(15,2);
ALTER TABLE shipments ADD COLUMN payment_status BOOLEAN;

-- Create indexes for performance
CREATE INDEX idx_shipments_departure_warehouse ON shipments(departure_warehouse_id);
CREATE INDEX idx_shipments_arrival_warehouse ON shipments(arrival_warehouse_id);
CREATE INDEX idx_shipments_vehicle ON shipments(vehicle_id);
CREATE INDEX idx_shipments_payment_type ON shipments(payment_type);
```

#### 2. Vehicles Table (New)

```sql
-- Create vehicles table
CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  truck_plate VARCHAR(20) NOT NULL,
  trailer_plate VARCHAR(20),
  driver_full_name VARCHAR(255),
  driver_id_number VARCHAR(11),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_vehicle_plates UNIQUE (truck_plate, trailer_plate)
);

-- Create indexes for autocomplete performance
CREATE INDEX idx_vehicles_truck_plate ON vehicles(truck_plate);
CREATE INDEX idx_vehicles_trailer_plate ON vehicles(trailer_plate);
CREATE INDEX idx_vehicles_driver_name ON vehicles(driver_full_name);
```

#### 3. Products Table Modifications

```sql
-- Add manufacturer columns to products table
ALTER TABLE products ADD COLUMN manufacturer_name VARCHAR(255);
ALTER TABLE products ADD COLUMN manufacturer_company VARCHAR(255);

-- Create index for manufacturer queries
CREATE INDEX idx_products_manufacturer ON products(manufacturer_company);
```

### API Endpoints

#### 1. Enhanced Shipments POST Endpoint

**Endpoint**: `POST /api/shipments`

**Request Body**:
```typescript
{
  // Existing fields
  type: "GELEN" | "GIDEN",
  cariId: string,
  origin: string,
  destination: string,
  departureDate: string,
  arrivalDate?: string,
  status: string,
  priority: string,
  notes?: string,
  supplierWaybillNo?: string,
  
  // New warehouse fields
  departureWarehouseId?: string,
  arrivalWarehouseId?: string,
  
  // New manufacturer fields
  manufacturerName?: string,
  manufacturerCompany?: string,
  
  // New vehicle fields
  vehicleInfo?: {
    truckPlate: string,
    trailerPlate?: string,
    driverFullName?: string,
    driverIdNumber?: string
  },
  
  // New payment fields
  paymentType: "paid" | "cash_on_delivery",
  invoiceTitle?: string,
  taxNumber?: string,
  taxOffice?: string,
  invoiceNumber?: string,
  shippingCost?: number,
  paymentStatus?: boolean,
  
  // Items
  items: Array<{
    productId: string,
    quantity: number,
    unit: string,
    manufacturerName?: string,
    manufacturerCompany?: string
  }>
}
```

**Response**:
```typescript
{
  success: boolean,
  data: {
    id: string,
    code: string,
    // ... all shipment fields including new ones
    vehicle: {
      id: string,
      truckPlate: string,
      trailerPlate: string,
      driverFullName: string,
      driverIdNumber: string
    }
  },
  message: string
}
```

**Implementation Logic**:
1. Validate required fields based on payment type
2. If vehicleInfo provided, check for existing vehicle
3. Perform vehicle deduplication (see Vehicle Deduplication Logic section)
4. Begin database transaction
5. Create/update vehicle record
6. Create shipment record with vehicle_id
7. Create shipment items with manufacturer info
8. Commit transaction
9. Return created shipment with vehicle details

#### 2. Enhanced Shipments PUT Endpoint

**Endpoint**: `PUT /api/shipments`

**Request Body**: Same as POST with additional `id` field

**Implementation**: Similar to POST but updates existing shipment

#### 3. Vehicles Autocomplete Endpoint

**Endpoint**: `GET /api/vehicles/autocomplete`

**Query Parameters**:
- `search`: string (minimum 2 characters)
- `field`: "truck_plate" | "trailer_plate" (optional, searches both if not specified)

**Response**:
```typescript
{
  success: boolean,
  data: Array<{
    id: string,
    truckPlate: string,
    trailerPlate: string,
    driverFullName: string,
    driverIdNumber: string,
    lastUsed: string
  }>
}
```

**Implementation**:
```typescript
export async function GET(request: NextRequest) {
  const client = await getDbClient()
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const field = searchParams.get('field')
    
    if (search.length < 2) {
      await client.end()
      return NextResponse.json({
        success: true,
        data: []
      })
    }
    
    const searchPattern = `%${search}%`
    let whereClause = ''
    
    if (field === 'truck_plate') {
      whereClause = 'truck_plate ILIKE $1'
    } else if (field === 'trailer_plate') {
      whereClause = 'trailer_plate ILIKE $1'
    } else {
      whereClause = '(truck_plate ILIKE $1 OR trailer_plate ILIKE $1)'
    }
    
    const query = `
      SELECT 
        id,
        truck_plate as "truckPlate",
        trailer_plate as "trailerPlate",
        driver_full_name as "driverFullName",
        driver_id_number as "driverIdNumber",
        updated_at as "lastUsed"
      FROM vehicles
      WHERE ${whereClause}
      ORDER BY updated_at DESC
      LIMIT 10
    `
    
    const result = await client.query(query, [searchPattern])
    await client.end()
    
    return NextResponse.json({
      success: true,
      data: result.rows
    })
  } catch (error: any) {
    console.error('Error in vehicle autocomplete:', error)
    await client.end()
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
```

#### 4. Enhanced Products Endpoints

**Endpoint**: `PUT /api/products/:id`

**Additional Fields in Request**:
```typescript
{
  manufacturerName?: string,
  manufacturerCompany?: string
}
```

### Frontend Components

#### 1. Enhanced Shipment Form Structure

The shipment form will be organized into logical sections:

```typescript
interface ShipmentFormSections {
  warehouseInfo: {
    departureWarehouseId?: string
    arrivalWarehouseId?: string
  }
  
  supplierInfo: {
    cariId: string
    supplierWaybillNo?: string
    origin: string
    destination: string
  }
  
  manufacturerInfo: {
    manufacturerName?: string
    manufacturerCompany?: string
  }
  
  vehicleInfo: {
    truckPlate: string
    trailerPlate?: string
    driverFullName?: string
    driverIdNumber?: string
  }
  
  paymentInfo: {
    paymentType: "paid" | "cash_on_delivery"
    invoiceTitle?: string
    taxNumber?: string
    taxOffice?: string
    invoiceNumber?: string
    shippingCost?: number
    paymentStatus?: boolean
  }
  
  productItems: Array<{
    productId: string
    quantity: number
    unit: string
    manufacturerName?: string
    manufacturerCompany?: string
  }>
}
```

#### 2. Vehicle Autocomplete Component

```typescript
interface VehicleAutocompleteProps {
  field: "truckPlate" | "trailerPlate"
  value: string
  onChange: (value: string) => void
  onSelect: (vehicle: VehicleRecord) => void
}

const VehicleAutocomplete: React.FC<VehicleAutocompleteProps> = ({
  field,
  value,
  onChange,
  onSelect
}) => {
  const [suggestions, setSuggestions] = useState<VehicleRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  
  const debouncedSearch = useMemo(
    () => debounce(async (searchTerm: string) => {
      if (searchTerm.length < 2) {
        setSuggestions([])
        return
      }
      
      setLoading(true)
      try {
        const res = await fetch(
          `/api/vehicles/autocomplete?search=${encodeURIComponent(searchTerm)}&field=${field}`
        )
        const data = await res.json()
        if (data.success) {
          setSuggestions(data.data)
          setShowSuggestions(true)
        }
      } catch (error) {
        console.error('Autocomplete error:', error)
      } finally {
        setLoading(false)
      }
    }, 300),
    [field]
  )
  
  useEffect(() => {
    debouncedSearch(value)
  }, [value, debouncedSearch])
  
  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field === "truckPlate" ? "Çekici Plaka" : "Dorse Plaka"}
      />
      {loading && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((vehicle) => (
            <button
              key={vehicle.id}
              className="w-full px-4 py-2 text-left hover:bg-gray-100"
              onClick={() => {
                onSelect(vehicle)
                setShowSuggestions(false)
              }}
            >
              <div className="font-medium">
                {vehicle.truckPlate} {vehicle.trailerPlate && `/ ${vehicle.trailerPlate}`}
              </div>
              {vehicle.driverFullName && (
                <div className="text-sm text-gray-600">{vehicle.driverFullName}</div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

#### 3. Payment Type Toggle with Conditional Rendering

```typescript
const PaymentSection: React.FC<PaymentSectionProps> = ({
  paymentType,
  setPaymentType,
  invoiceData,
  setInvoiceData
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ödeme Bilgileri</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Ödeme Türü</Label>
          <div className="flex gap-4">
            <button
              onClick={() => setPaymentType("cash_on_delivery")}
              className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                paymentType === "cash_on_delivery"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="font-medium">Karşı Ödemeli</div>
            </button>
            <button
              onClick={() => setPaymentType("paid")}
              className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                paymentType === "paid"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="font-medium">Ödemeli</div>
            </button>
          </div>
        </div>
        
        {/* Conditional Invoice Fields */}
        {paymentType === "paid" && (
          <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fatura Ünvanı</Label>
                <Input
                  value={invoiceData.invoiceTitle}
                  onChange={(e) => setInvoiceData({...invoiceData, invoiceTitle: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Vergi No</Label>
                <Input
                  value={invoiceData.taxNumber}
                  onChange={(e) => setInvoiceData({...invoiceData, taxNumber: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Vergi Dairesi</Label>
                <Input
                  value={invoiceData.taxOffice}
                  onChange={(e) => setInvoiceData({...invoiceData, taxOffice: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Fatura No <span className="text-red-500">*</span></Label>
                <Input
                  value={invoiceData.invoiceNumber}
                  onChange={(e) => setInvoiceData({...invoiceData, invoiceNumber: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Nakliye Bedeli (₺)</Label>
                <Input
                  type="number"
                  value={invoiceData.shippingCost}
                  onChange={(e) => setInvoiceData({...invoiceData, shippingCost: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Ödeme Durumu</Label>
                <Select
                  value={invoiceData.paymentStatus ? "paid" : "unpaid"}
                  onValueChange={(v) => setInvoiceData({...invoiceData, paymentStatus: v === "paid"})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Ödendi</SelectItem>
                    <SelectItem value="unpaid">Ödenmedi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

#### 4. Warehouse Dual-Select Component

```typescript
const WarehouseSection: React.FC<WarehouseSectionProps> = ({
  departureWarehouseId,
  setDepartureWarehouseId,
  arrivalWarehouseId,
  setArrivalWarehouseId,
  warehouses
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Depo Bilgileri</CardTitle>
        <CardDescription>Çıkış ve varış depolarını seçin</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Çıkış Deposu</Label>
            <Select value={departureWarehouseId} onValueChange={setDepartureWarehouseId}>
              <SelectTrigger>
                <SelectValue placeholder="Çıkış deposu seçin..." />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map(w => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Varış Deposu <span className="text-red-500">*</span></Label>
            <Select value={arrivalWarehouseId} onValueChange={setArrivalWarehouseId}>
              <SelectTrigger>
                <SelectValue placeholder="Varış deposu seçin..." />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map(w => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

## Data Models

### TypeScript Type Definitions

```typescript
// Extended shipment types
export interface EnhancedShipmentInput extends CreateShipmentInput {
  departureWarehouseId?: string
  arrivalWarehouseId?: string
  manufacturerName?: string
  manufacturerCompany?: string
  vehicleInfo?: VehicleInfo
  paymentType: "paid" | "cash_on_delivery"
  invoiceTitle?: string
  taxNumber?: string
  taxOffice?: string
  invoiceNumber?: string
  shippingCost?: number
  paymentStatus?: boolean
}

export interface VehicleInfo {
  truckPlate: string
  trailerPlate?: string
  driverFullName?: string
  driverIdNumber?: string
}

export interface VehicleRecord {
  id: string
  truckPlate: string
  trailerPlate?: string
  driverFullName?: string
  driverIdNumber?: string
  createdAt: string
  updatedAt: string
}

export interface EnhancedShipmentDetail extends ShipmentDetail {
  departureWarehouse?: {
    id: string
    name: string
    code: string
  }
  arrivalWarehouse?: {
    id: string
    name: string
    code: string
  }
  manufacturerName?: string
  manufacturerCompany?: string
  vehicle?: VehicleRecord
  paymentType: "paid" | "cash_on_delivery"
  invoiceTitle?: string
  taxNumber?: string
  taxOffice?: string
  invoiceNumber?: string
  shippingCost?: number
  paymentStatus?: boolean
}

export interface EnhancedShipmentItemInput extends CreateShipmentItemInput {
  manufacturerName?: string
  manufacturerCompany?: string
}
```

### Vehicle Deduplication Logic

The system implements intelligent vehicle record deduplication to maintain data integrity:

```typescript
async function findOrCreateVehicle(
  client: any,
  vehicleInfo: VehicleInfo
): Promise<string> {
  // Check for existing vehicle by truck_plate and trailer_plate combination
  const existingVehicle = await client.query(
    `SELECT id, driver_full_name, driver_id_number 
     FROM vehicles 
     WHERE truck_plate = $1 AND (trailer_plate = $2 OR ($2 IS NULL AND trailer_plate IS NULL))`,
    [vehicleInfo.truckPlate, vehicleInfo.trailerPlate || null]
  )
  
  if (existingVehicle.rows.length > 0) {
    const vehicle = existingVehicle.rows[0]
    
    // Update driver information if it has changed
    const driverChanged = 
      vehicleInfo.driverFullName !== vehicle.driver_full_name ||
      vehicleInfo.driverIdNumber !== vehicle.driver_id_number
    
    if (driverChanged && (vehicleInfo.driverFullName || vehicleInfo.driverIdNumber)) {
      await client.query(
        `UPDATE vehicles 
         SET driver_full_name = $1, 
             driver_id_number = $2, 
             updated_at = NOW() 
         WHERE id = $3`,
        [
          vehicleInfo.driverFullName || vehicle.driver_full_name,
          vehicleInfo.driverIdNumber || vehicle.driver_id_number,
          vehicle.id
        ]
      )
    }
    
    return vehicle.id
  }
  
  // Create new vehicle record
  const newVehicle = await client.query(
    `INSERT INTO vehicles (
      truck_plate, 
      trailer_plate, 
      driver_full_name, 
      driver_id_number,
      created_at,
      updated_at
    ) VALUES ($1, $2, $3, $4, NOW(), NOW())
    RETURNING id`,
    [
      vehicleInfo.truckPlate,
      vehicleInfo.trailerPlate || null,
      vehicleInfo.driverFullName || null,
      vehicleInfo.driverIdNumber || null
    ]
  )
  
  return newVehicle.rows[0].id
}
```

### Validation Rules

```typescript
interface ValidationRules {
  // Required fields
  arrivalWarehouseId: { required: true }
  items: { required: true, minLength: 1 }
  
  // Conditional required fields (when paymentType === "paid")
  invoiceNumber: { 
    required: (data) => data.paymentType === "paid",
    message: "Fatura numarası zorunludur"
  }
  
  // Format validations
  driverIdNumber: {
    pattern: /^\d{11}$/,
    message: "TC Kimlik No 11 haneli olmalıdır"
  }
  
  shippingCost: {
    min: 0,
    message: "Nakliye bedeli pozitif olmalıdır"
  }
  
  // Turkish character support
  allTextFields: {
    encoding: "UTF-8",
    supportedChars: /^[a-zA-ZğüşıöçĞÜŞİÖÇ0-9\s\-.,()\/]*$/
  }
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

After analyzing all acceptance criteria and performing property reflection to eliminate redundancy, the following properties have been identified for testing:

### Property 1: Warehouse Data Population

*For any* set of warehouses in the database, the shipment form should display all warehouses as selectable options in both departure and arrival warehouse fields.

**Validates: Requirements 1.3**

### Property 2: Warehouse Selection Persistence

*For any* warehouse selected as departure or arrival warehouse, saving and retrieving the shipment should return the same warehouse identifiers.

**Validates: Requirements 1.5**

### Property 3: Product Item Manufacturer Fields

*For any* product item added to a shipment, manufacturer name and company fields should be available and storable independently for that item.

**Validates: Requirements 2.3, 10.3**

### Property 4: Manufacturer Information Persistence

*For any* manufacturer information entered at shipment level or product level, it should be correctly persisted and retrievable from the database.

**Validates: Requirements 2.4, 8.3, 8.4**

### Property 5: Manufacturer Information Independence

*For any* shipment with both shipment-level and product-level manufacturer information, changes to one should not affect the other.

**Validates: Requirements 10.4**


### Property 6: Vehicle Information Persistence

*For any* vehicle information provided with a shipment, it should be stored in the vehicles table and retrievable.

**Validates: Requirements 3.5**

### Property 7: Vehicle Field Input Validation

*For any* alphanumeric string, the vehicle information fields (truck plate, trailer plate, driver name) should accept and store it correctly.

**Validates: Requirements 3.6**

### Property 8: Truck Plate Autocomplete Search

*For any* search string of 2 or more characters in the truck plate field, the autocomplete should return all matching vehicle records from the database using case-insensitive partial matching.

**Validates: Requirements 4.1, 4.5**

### Property 9: Trailer Plate Autocomplete Search

*For any* search string of 2 or more characters in the trailer plate field, the autocomplete should return all matching vehicle records from the database using case-insensitive partial matching.

**Validates: Requirements 4.2, 4.5**

### Property 10: Autocomplete Selection Population

*For any* vehicle record selected from autocomplete suggestions, all vehicle fields (truck plate, trailer plate, driver name, driver ID) should be populated with that record's data.

**Validates: Requirements 4.3**


### Property 11: Payment Type Persistence

*For any* payment type selection (paid or cash_on_delivery), saving and retrieving the shipment should return the same payment type value.

**Validates: Requirements 5.5**

### Property 12: Invoice Information Persistence

*For any* invoice information entered when payment type is "paid", all invoice fields should be correctly persisted and retrievable.

**Validates: Requirements 6.7**

### Property 13: Backward Compatibility - Existing Fields

*For any* existing shipment field (supplier, waybill number, departure point, arrival point, product items), the functionality should continue to work exactly as before the enhancement.

**Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5**

### Property 14: Backward Compatibility - Validation Rules

*For any* existing validation rule, it should still be enforced after the enhancement.

**Validates: Requirements 7.6**

### Property 15: Foreign Key Constraint - Warehouses

*For any* invalid warehouse ID provided as departure or arrival warehouse, the system should reject the shipment creation with a foreign key constraint error.

**Validates: Requirements 8.1, 8.2**


### Property 16: Text Field Round-Trip

*For any* text value stored in manufacturer name, manufacturer company, invoice title, tax number, tax office, or invoice number fields, retrieving the shipment should return the exact same text value.

**Validates: Requirements 8.3, 8.4, 8.7**

### Property 17: Foreign Key Constraint - Vehicle

*For any* invalid vehicle ID provided, the system should reject the shipment creation with a foreign key constraint error.

**Validates: Requirements 8.5**

### Property 18: Payment Type Enum Validation

*For any* valid payment type value ('paid' or 'cash_on_delivery'), it should be stored correctly; for any invalid value, the system should reject it.

**Validates: Requirements 8.6**

### Property 19: Decimal Precision Preservation

*For any* decimal number stored as shipping cost, retrieving the shipment should return the value with correct decimal precision (2 decimal places).

**Validates: Requirements 8.8**

### Property 20: Boolean Field Round-Trip

*For any* boolean value (true, false, or null) stored as payment status, retrieving the shipment should return the exact same value.

**Validates: Requirements 8.9**


### Property 21: Vehicle Unique Constraint

*For any* duplicate combination of truck_plate and trailer_plate, the system should reject the vehicle creation and enforce the unique constraint.

**Validates: Requirements 9.7**

### Property 22: Turkish Character Encoding

*For any* Turkish character (ğ, ü, ş, ı, ö, ç, Ğ, Ü, Ş, İ, Ö, Ç) in text fields, the system should store and display it correctly without encoding issues.

**Validates: Requirements 11.3**

### Property 23: Arrival Warehouse Validation

*For any* shipment submission without an arrival warehouse selected, the system should reject it with an appropriate validation error.

**Validates: Requirements 12.1**

### Property 24: Product Items Validation

*For any* shipment submission without at least one product item, the system should reject it with an appropriate validation error.

**Validates: Requirements 12.2**

### Property 25: Conditional Invoice Number Validation

*For any* shipment with payment type "paid" submitted without an invoice number, the system should reject it with an appropriate validation error.

**Validates: Requirements 12.3**


### Property 26: Driver ID Format Validation

*For any* driver ID number provided, if it doesn't contain exactly 11 digits, the system should reject it with an appropriate validation error.

**Validates: Requirements 12.4**

### Property 27: Shipping Cost Range Validation

*For any* shipping cost provided, if it's not a positive numeric value, the system should reject it with an appropriate validation error.

**Validates: Requirements 12.5**

### Property 28: Vehicle Deduplication Check

*For any* vehicle information provided with a shipment, the system should check for existing vehicles with matching truck_plate and trailer_plate before creating a new record.

**Validates: Requirements 13.1**

### Property 29: Vehicle ID Reuse

*For any* vehicle information matching an existing vehicle record, the system should reuse the existing vehicle_id rather than creating a duplicate.

**Validates: Requirements 13.2**

### Property 30: New Vehicle Creation

*For any* vehicle information that doesn't match existing records, the system should create a new vehicle record with a unique ID.

**Validates: Requirements 13.3**


### Property 31: Driver Information Update

*For any* vehicle with matching plates but different driver information, the system should update the driver information in the existing vehicle record.

**Validates: Requirements 13.4**

### Property 32: Legacy Shipment Display

*For any* shipment record created before the enhancement, querying it should return null values for new fields without errors.

**Validates: Requirements 14.1**

### Property 33: Legacy Shipment Update

*For any* shipment record created before the enhancement, it should be editable and saveable with new field values added.

**Validates: Requirements 14.2**

### Property 34: API Backward Compatibility

*For any* existing API endpoint, it should continue to accept the same request format and return compatible responses after the enhancement.

**Validates: Requirements 14.3**

### Property 35: API Response Structure

*For any* shipment query response, new fields should be included in the response structure with null values for legacy records that don't have those fields.

**Validates: Requirements 14.4**


## Error Handling

### Validation Errors

The system implements comprehensive validation with user-friendly Turkish error messages:

```typescript
const validationErrors = {
  // Required field errors
  arrivalWarehouseRequired: "Varış deposu seçilmelidir",
  productItemsRequired: "En az bir ürün eklenmelidir",
  invoiceNumberRequired: "Ödemeli sevkiyatlarda fatura numarası zorunludur",
  
  // Format errors
  driverIdInvalid: "TC Kimlik No 11 haneli olmalıdır",
  shippingCostInvalid: "Nakliye bedeli pozitif bir sayı olmalıdır",
  
  // Database errors
  warehouseNotFound: "Seçilen depo bulunamadı",
  vehicleConstraintViolation: "Bu araç plaka kombinasyonu zaten kayıtlı",
  foreignKeyViolation: "İlişkili kayıt bulunamadı",
  
  // Business logic errors
  duplicateVehicle: "Bu araç bilgileri zaten sistemde kayıtlı",
  invalidPaymentType: "Geçersiz ödeme türü"
}
```

### Error Response Format

All API endpoints return consistent error responses:

```typescript
{
  success: false,
  error: string,  // User-friendly error message in Turkish
  code?: string,  // Error code for programmatic handling
  field?: string, // Field name for validation errors
  details?: any   // Additional error context
}
```


### Database Transaction Handling

All shipment creation/update operations use database transactions to ensure data consistency:

```typescript
async function createShipmentWithVehicle(shipmentData, vehicleInfo) {
  const client = await getDbClient()
  
  try {
    await client.query('BEGIN')
    
    // 1. Find or create vehicle
    const vehicleId = await findOrCreateVehicle(client, vehicleInfo)
    
    // 2. Create shipment
    const shipment = await createShipment(client, {
      ...shipmentData,
      vehicleId
    })
    
    // 3. Create shipment items
    await createShipmentItems(client, shipment.id, shipmentData.items)
    
    await client.query('COMMIT')
    return shipment
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}
```

### Frontend Error Display

Validation errors are displayed inline next to the relevant form fields:

```typescript
{errors.arrivalWarehouseId && (
  <p className="text-sm text-red-600 mt-1">
    {errors.arrivalWarehouseId}
  </p>
)}
```

Toast notifications are used for system-level errors:

```typescript
toast.error("Sevkiyat kaydedilemedi: " + error.message)
```


## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs

Both approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection**: 
- For TypeScript/JavaScript: Use `fast-check` library
- Minimum 100 iterations per property test (due to randomization)

**Test Tagging Format**:
Each property test must reference its design document property using this format:

```typescript
// Feature: incoming-shipment-enhancement, Property 2: Warehouse Selection Persistence
test('warehouse selection persists correctly', async () => {
  await fc.assert(
    fc.asyncProperty(
      warehouseGenerator(),
      async (warehouse) => {
        // Test implementation
      }
    ),
    { numRuns: 100 }
  )
})
```


### Unit Test Coverage

Unit tests should focus on:

1. **Specific Examples**:
   - Form renders with all required sections (Req 11.1)
   - Default payment type is "cash_on_delivery" (Req 5.2)
   - Invoice fields visible when payment type is "paid" (Req 5.3)
   - Invoice fields hidden when payment type is "cash_on_delivery" (Req 5.4)
   - Autocomplete shows suggestions after 2 characters (Req 4.4)

2. **Database Schema Verification**:
   - Vehicles table exists with correct columns (Req 9.1-9.6)
   - Products table has manufacturer columns (Req 10.1-10.2)
   - Shipments table has new columns with correct types

3. **Edge Cases**:
   - Empty search string returns no autocomplete results
   - Single character search returns no autocomplete results
   - Null values handled correctly for optional fields
   - Turkish characters in edge positions (start, end, middle)

4. **Error Conditions**:
   - Invalid warehouse ID rejected
   - Invalid vehicle ID rejected
   - Duplicate vehicle plates rejected
   - Missing required fields rejected
   - Invalid driver ID format rejected
   - Negative shipping cost rejected


### Property Test Examples

Example property test implementations:

```typescript
import fc from 'fast-check'

// Feature: incoming-shipment-enhancement, Property 2: Warehouse Selection Persistence
describe('Warehouse Selection Persistence', () => {
  test('selected warehouses persist through save/retrieve cycle', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(), // departure warehouse ID
        fc.uuid(), // arrival warehouse ID
        async (departureId, arrivalId) => {
          // Create shipment with warehouse IDs
          const shipment = await createShipment({
            departureWarehouseId: departureId,
            arrivalWarehouseId: arrivalId,
            // ... other required fields
          })
          
          // Retrieve shipment
          const retrieved = await getShipment(shipment.id)
          
          // Verify warehouse IDs match
          expect(retrieved.departureWarehouseId).toBe(departureId)
          expect(retrieved.arrivalWarehouseId).toBe(arrivalId)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: incoming-shipment-enhancement, Property 8: Truck Plate Autocomplete Search
describe('Truck Plate Autocomplete', () => {
  test('returns all matching vehicles case-insensitively', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(vehicleGenerator(), { minLength: 5, maxLength: 20 }),
        fc.string({ minLength: 2, maxLength: 5 }),
        async (vehicles, searchTerm) => {
          // Seed database with vehicles
          await seedVehicles(vehicles)
          
          // Search with various case combinations
          const results = await autocompleteVehicles(searchTerm, 'truck_plate')
          
          // Verify all results match search term (case-insensitive)
          results.forEach(vehicle => {
            expect(
              vehicle.truckPlate.toLowerCase()
            ).toContain(searchTerm.toLowerCase())
          })
          
          // Verify no matching vehicles were missed
          const expectedMatches = vehicles.filter(v =>
            v.truckPlate.toLowerCase().includes(searchTerm.toLowerCase())
          )
          expect(results.length).toBe(expectedMatches.length)
        }
      ),
      { numRuns: 100 }
    )
  })
})
```


```typescript
// Feature: incoming-shipment-enhancement, Property 22: Turkish Character Encoding
describe('Turkish Character Encoding', () => {
  test('Turkish characters stored and retrieved correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        turkishStringGenerator(),
        async (turkishText) => {
          // Create shipment with Turkish text in manufacturer name
          const shipment = await createShipment({
            manufacturerName: turkishText,
            // ... other required fields
          })
          
          // Retrieve shipment
          const retrieved = await getShipment(shipment.id)
          
          // Verify Turkish text matches exactly
          expect(retrieved.manufacturerName).toBe(turkishText)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: incoming-shipment-enhancement, Property 29: Vehicle ID Reuse
describe('Vehicle Deduplication', () => {
  test('matching vehicles reuse existing ID', async () => {
    await fc.assert(
      fc.asyncProperty(
        vehicleInfoGenerator(),
        async (vehicleInfo) => {
          // Create first shipment with vehicle
          const shipment1 = await createShipment({
            vehicleInfo,
            // ... other required fields
          })
          
          // Create second shipment with same vehicle
          const shipment2 = await createShipment({
            vehicleInfo,
            // ... other required fields
          })
          
          // Verify both shipments reference same vehicle ID
          expect(shipment1.vehicleId).toBe(shipment2.vehicleId)
          
          // Verify only one vehicle record exists
          const vehicleCount = await countVehicles({
            truckPlate: vehicleInfo.truckPlate,
            trailerPlate: vehicleInfo.trailerPlate
          })
          expect(vehicleCount).toBe(1)
        }
      ),
      { numRuns: 100 }
    )
  })
})
```


### Test Data Generators

Property tests require custom generators for domain-specific data:

```typescript
// Generator for Turkish strings with special characters
const turkishStringGenerator = () => fc.string({
  minLength: 1,
  maxLength: 100
}).map(s => {
  const turkishChars = ['ğ', 'ü', 'ş', 'ı', 'ö', 'ç', 'Ğ', 'Ü', 'Ş', 'İ', 'Ö', 'Ç']
  let result = s
  // Randomly insert Turkish characters
  for (let i = 0; i < 3; i++) {
    const pos = Math.floor(Math.random() * result.length)
    const char = turkishChars[Math.floor(Math.random() * turkishChars.length)]
    result = result.slice(0, pos) + char + result.slice(pos)
  }
  return result
})

// Generator for vehicle information
const vehicleInfoGenerator = () => fc.record({
  truckPlate: fc.string({ minLength: 5, maxLength: 10 })
    .map(s => s.toUpperCase()),
  trailerPlate: fc.option(
    fc.string({ minLength: 5, maxLength: 10 }).map(s => s.toUpperCase()),
    { nil: null }
  ),
  driverFullName: fc.option(
    fc.string({ minLength: 5, maxLength: 50 }),
    { nil: null }
  ),
  driverIdNumber: fc.option(
    fc.integer({ min: 10000000000, max: 99999999999 }).map(n => n.toString()),
    { nil: null }
  )
})

// Generator for shipment with all required fields
const shipmentGenerator = () => fc.record({
  type: fc.constantFrom('GELEN', 'GIDEN'),
  cariId: fc.uuid(),
  origin: fc.string({ minLength: 3, maxLength: 50 }),
  destination: fc.string({ minLength: 3, maxLength: 50 }),
  departureDate: fc.date(),
  arrivalWarehouseId: fc.uuid(),
  paymentType: fc.constantFrom('paid', 'cash_on_delivery'),
  items: fc.array(
    fc.record({
      productId: fc.uuid(),
      quantity: fc.integer({ min: 1, max: 1000 }),
      unit: fc.constantFrom('KG', 'ADET', 'LITRE')
    }),
    { minLength: 1, maxLength: 10 }
  )
})
```


### Integration Testing

Integration tests should verify:

1. **End-to-End Flows**:
   - Complete shipment creation flow from form submission to database
   - Vehicle autocomplete flow from user input to suggestion selection
   - Payment type toggle affecting form validation

2. **Database Migrations**:
   - Schema changes applied correctly
   - Indexes created for performance
   - Foreign key constraints enforced
   - Unique constraints enforced

3. **API Integration**:
   - Request/response format compatibility
   - Error handling across API boundaries
   - Transaction rollback on errors

4. **Frontend Integration**:
   - Form state management
   - Conditional rendering based on payment type
   - Autocomplete debouncing and API calls
   - Error message display

### Performance Testing

Key performance metrics to monitor:

1. **Autocomplete Response Time**: < 200ms for typical queries
2. **Shipment Creation Time**: < 1000ms including vehicle deduplication
3. **Form Rendering Time**: < 100ms for initial render
4. **Database Query Performance**: 
   - Warehouse lookup: < 50ms
   - Vehicle autocomplete: < 100ms
   - Shipment creation transaction: < 500ms

### Test Coverage Goals

- Unit test coverage: > 80% of business logic
- Property test coverage: All 35 identified properties
- Integration test coverage: All critical user flows
- Edge case coverage: All identified edge cases from requirements


## Implementation Notes

### Database Migration Strategy

The database changes should be applied in the following order:

1. **Create vehicles table** (new table, no dependencies)
2. **Add columns to products table** (nullable, no breaking changes)
3. **Add columns to shipments table** (nullable, no breaking changes)
4. **Create indexes** (performance optimization, non-blocking)
5. **Add foreign key constraints** (after data validation)

Migration script example:

```sql
-- Migration: incoming-shipment-enhancement
-- Version: 1.0.0
-- Date: 2024-01-XX

BEGIN;

-- Step 1: Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  truck_plate VARCHAR(20) NOT NULL,
  trailer_plate VARCHAR(20),
  driver_full_name VARCHAR(255),
  driver_id_number VARCHAR(11),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Step 2: Add unique constraint
ALTER TABLE vehicles ADD CONSTRAINT unique_vehicle_plates 
  UNIQUE (truck_plate, trailer_plate);

-- Step 3: Create indexes on vehicles
CREATE INDEX idx_vehicles_truck_plate ON vehicles(truck_plate);
CREATE INDEX idx_vehicles_trailer_plate ON vehicles(trailer_plate);
CREATE INDEX idx_vehicles_driver_name ON vehicles(driver_full_name);

-- Step 4: Add columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS manufacturer_name VARCHAR(255);
ALTER TABLE products ADD COLUMN IF NOT EXISTS manufacturer_company VARCHAR(255);
CREATE INDEX idx_products_manufacturer ON products(manufacturer_company);

-- Step 5: Add columns to shipments table
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS departure_warehouse_id UUID;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS arrival_warehouse_id UUID;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS manufacturer_name VARCHAR(255);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS manufacturer_company VARCHAR(255);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS vehicle_id UUID;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS payment_type VARCHAR(50) DEFAULT 'cash_on_delivery';
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS invoice_title VARCHAR(255);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS tax_number VARCHAR(50);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS tax_office VARCHAR(255);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS invoice_number VARCHAR(100);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS shipping_cost DECIMAL(15,2);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS payment_status BOOLEAN;

-- Step 6: Add check constraint for payment_type
ALTER TABLE shipments ADD CONSTRAINT check_payment_type 
  CHECK (payment_type IN ('paid', 'cash_on_delivery'));

-- Step 7: Create indexes on shipments
CREATE INDEX idx_shipments_departure_warehouse ON shipments(departure_warehouse_id);
CREATE INDEX idx_shipments_arrival_warehouse ON shipments(arrival_warehouse_id);
CREATE INDEX idx_shipments_vehicle ON shipments(vehicle_id);
CREATE INDEX idx_shipments_payment_type ON shipments(payment_type);

-- Step 8: Add foreign key constraints
ALTER TABLE shipments ADD CONSTRAINT fk_shipments_departure_warehouse 
  FOREIGN KEY (departure_warehouse_id) REFERENCES warehouses(id);
ALTER TABLE shipments ADD CONSTRAINT fk_shipments_arrival_warehouse 
  FOREIGN KEY (arrival_warehouse_id) REFERENCES warehouses(id);
ALTER TABLE shipments ADD CONSTRAINT fk_shipments_vehicle 
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id);

COMMIT;
```


### Rollback Strategy

If issues are discovered after deployment, the rollback process:

1. **Code Rollback**: Deploy previous version of application code
2. **Data Preservation**: New columns remain in database (nullable, no data loss)
3. **Gradual Rollback**: New features can be feature-flagged off without schema changes

To fully rollback database changes (if necessary):

```sql
BEGIN;

-- Remove foreign key constraints
ALTER TABLE shipments DROP CONSTRAINT IF EXISTS fk_shipments_departure_warehouse;
ALTER TABLE shipments DROP CONSTRAINT IF EXISTS fk_shipments_arrival_warehouse;
ALTER TABLE shipments DROP CONSTRAINT IF EXISTS fk_shipments_vehicle;

-- Remove indexes
DROP INDEX IF EXISTS idx_shipments_departure_warehouse;
DROP INDEX IF EXISTS idx_shipments_arrival_warehouse;
DROP INDEX IF EXISTS idx_shipments_vehicle;
DROP INDEX IF EXISTS idx_shipments_payment_type;
DROP INDEX IF EXISTS idx_vehicles_truck_plate;
DROP INDEX IF EXISTS idx_vehicles_trailer_plate;
DROP INDEX IF EXISTS idx_vehicles_driver_name;
DROP INDEX IF EXISTS idx_products_manufacturer;

-- Remove columns from shipments (WARNING: data loss)
ALTER TABLE shipments DROP COLUMN IF EXISTS departure_warehouse_id;
ALTER TABLE shipments DROP COLUMN IF EXISTS arrival_warehouse_id;
ALTER TABLE shipments DROP COLUMN IF EXISTS manufacturer_name;
ALTER TABLE shipments DROP COLUMN IF EXISTS manufacturer_company;
ALTER TABLE shipments DROP COLUMN IF EXISTS vehicle_id;
ALTER TABLE shipments DROP COLUMN IF EXISTS payment_type;
ALTER TABLE shipments DROP COLUMN IF EXISTS invoice_title;
ALTER TABLE shipments DROP COLUMN IF EXISTS tax_number;
ALTER TABLE shipments DROP COLUMN IF EXISTS tax_office;
ALTER TABLE shipments DROP COLUMN IF EXISTS invoice_number;
ALTER TABLE shipments DROP COLUMN IF EXISTS shipping_cost;
ALTER TABLE shipments DROP COLUMN IF EXISTS payment_status;

-- Remove columns from products (WARNING: data loss)
ALTER TABLE products DROP COLUMN IF EXISTS manufacturer_name;
ALTER TABLE products DROP COLUMN IF EXISTS manufacturer_company;

-- Drop vehicles table (WARNING: data loss)
DROP TABLE IF EXISTS vehicles;

COMMIT;
```


### Frontend Implementation Considerations

1. **Form State Management**:
   - Use React state or form library (react-hook-form recommended)
   - Implement proper validation before API submission
   - Handle loading states during API calls

2. **Autocomplete Debouncing**:
   - Implement 300ms debounce to reduce API calls
   - Show loading indicator during search
   - Handle empty results gracefully

3. **Conditional Rendering**:
   - Use CSS transitions for smooth show/hide of invoice fields
   - Maintain form state when toggling payment type
   - Clear invoice fields when switching to cash_on_delivery

4. **Turkish Character Support**:
   - Ensure UTF-8 encoding in all text inputs
   - Test with Turkish characters in all text fields
   - Verify proper display in all browsers

5. **Responsive Design**:
   - Test on mobile, tablet, and desktop viewports
   - Ensure form sections stack properly on small screens
   - Maintain usability on touch devices

### API Implementation Considerations

1. **Request Validation**:
   - Validate all required fields before database operations
   - Implement conditional validation based on payment type
   - Return clear error messages in Turkish

2. **Transaction Management**:
   - Use database transactions for all multi-step operations
   - Implement proper rollback on errors
   - Log transaction failures for debugging

3. **Performance Optimization**:
   - Use database indexes for all foreign key lookups
   - Implement query result caching where appropriate
   - Optimize autocomplete queries with LIMIT clause

4. **Security**:
   - Validate all user inputs to prevent SQL injection
   - Sanitize Turkish characters properly
   - Implement proper authentication/authorization checks


### Deployment Checklist

Before deploying to production:

- [ ] Database migration script tested on staging environment
- [ ] All indexes created and verified
- [ ] Foreign key constraints tested with invalid data
- [ ] Unique constraint on vehicles table verified
- [ ] Backward compatibility tested with existing shipments
- [ ] API endpoints tested with Postman/similar tool
- [ ] Frontend form tested with all field combinations
- [ ] Autocomplete functionality tested with various inputs
- [ ] Turkish character encoding verified in all fields
- [ ] Validation error messages verified in Turkish
- [ ] Unit tests passing (> 80% coverage)
- [ ] Property tests passing (all 35 properties)
- [ ] Integration tests passing
- [ ] Performance benchmarks met
- [ ] Rollback procedure documented and tested
- [ ] User documentation updated
- [ ] Training materials prepared for users

### Monitoring and Observability

After deployment, monitor:

1. **Error Rates**:
   - Validation errors by field
   - Database constraint violations
   - API error responses

2. **Performance Metrics**:
   - Autocomplete response times
   - Shipment creation times
   - Database query performance

3. **Usage Metrics**:
   - Adoption of new fields
   - Vehicle autocomplete usage
   - Payment type distribution

4. **Data Quality**:
   - Vehicle deduplication effectiveness
   - Turkish character encoding issues
   - Null value distribution in new fields

## Summary

This design document provides a comprehensive technical specification for enhancing the incoming shipment module with dual warehouse tracking, manufacturer information, vehicle management, and flexible payment terms. The implementation maintains backward compatibility while adding significant new functionality to support more detailed shipment tracking and data management.

