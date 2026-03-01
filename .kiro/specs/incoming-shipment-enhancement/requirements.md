# Requirements Document

## Introduction

This document specifies requirements for enhancing the incoming shipment (Gelen Mal) module to support comprehensive warehouse-to-warehouse transfers, manufacturer tracking, vehicle management, and flexible payment terms. The enhanced system will enable detailed tracking of goods received from suppliers, including complete vehicle information, manufacturer details separate from suppliers, and conditional payment/invoice information.

## Glossary

- **Shipment_System**: The incoming shipment module that manages goods received from suppliers
- **Warehouse**: A physical storage location for inventory
- **Departure_Warehouse**: The warehouse from which goods are shipped (Çıkış Deposu)
- **Arrival_Warehouse**: The warehouse to which goods are delivered (Varış Deposu)
- **Supplier**: The business entity providing goods (Tedarikçi)
- **Manufacturer**: The business entity that produces the goods (Üretici)
- **Vehicle_Record**: A database entry containing truck, trailer, and driver information
- **Payment_Type**: Classification of payment method - either Paid (Ödemeli) or Cash_on_Delivery (Karşı Ödemeli)
- **Invoice_Information**: Tax and billing details including invoice number, tax office, and payment status
- **Autocomplete_System**: UI component that suggests previously entered values
- **Product_Item**: An individual product entry within a shipment with quantity information

## Requirements

### Requirement 1: Dual Warehouse Tracking

**User Story:** As a warehouse manager, I want to track both departure and arrival warehouses for incoming shipments, so that I can maintain accurate inter-warehouse transfer records.

#### Acceptance Criteria

1. THE Shipment_System SHALL provide a Departure_Warehouse selection field
2. THE Shipment_System SHALL provide an Arrival_Warehouse selection field
3. THE Shipment_System SHALL populate both warehouse fields from the existing warehouses database
4. THE Shipment_System SHALL display warehouse selections as dropdown menus
5. WHEN a user selects a warehouse, THE Shipment_System SHALL store the warehouse identifier with the shipment record

### Requirement 2: Manufacturer Information Management

**User Story:** As a procurement officer, I want to record manufacturer details separately from supplier information, so that I can track the actual producer of goods when the supplier is a distributor.

#### Acceptance Criteria

1. THE Shipment_System SHALL provide a Manufacturer_Name field at the shipment level
2. THE Shipment_System SHALL provide a Manufacturer_Company field at the shipment level
3. THE Shipment_System SHALL provide manufacturer fields for each Product_Item in the shipment
4. THE Shipment_System SHALL store manufacturer information in both the shipment record and product records
5. THE Shipment_System SHALL preserve existing Supplier field functionality

### Requirement 3: Vehicle Information Capture

**User Story:** As a logistics coordinator, I want to record complete vehicle and driver information for incoming shipments, so that I can maintain delivery records and track vehicle history.

#### Acceptance Criteria

1. THE Shipment_System SHALL provide a Truck_Plate field (Çekici Plaka)
2. THE Shipment_System SHALL provide a Trailer_Plate field (Dorse Plaka)
3. THE Shipment_System SHALL provide a Driver_Full_Name field (Şöför İsim Soyisim)
4. THE Shipment_System SHALL provide a Driver_ID_Number field (Şöför TC Kimlik No)
5. WHEN a shipment is saved, THE Shipment_System SHALL store vehicle information in the vehicles database table
6. THE Shipment_System SHALL allow vehicle information fields to accept alphanumeric input

### Requirement 4: Vehicle Autocomplete Functionality

**User Story:** As a data entry clerk, I want the system to suggest previously entered vehicle information, so that I can quickly fill in recurring vehicle details without retyping.

#### Acceptance Criteria

1. WHEN a user begins typing in the Truck_Plate field, THE Autocomplete_System SHALL display matching Vehicle_Records from the vehicles database
2. WHEN a user begins typing in the Trailer_Plate field, THE Autocomplete_System SHALL display matching Vehicle_Records from the vehicles database
3. WHEN a user selects a Vehicle_Record from autocomplete, THE Shipment_System SHALL populate all vehicle fields with the stored information
4. THE Autocomplete_System SHALL display suggestions after the user enters at least 2 characters
5. THE Autocomplete_System SHALL match vehicle plates using case-insensitive partial matching

### Requirement 5: Payment Type Selection

**User Story:** As an accounting clerk, I want to specify whether a shipment is prepaid or cash on delivery, so that I can determine which payment information needs to be recorded.

#### Acceptance Criteria

1. THE Shipment_System SHALL provide a Payment_Type toggle with two options: Paid (Ödemeli) and Cash_on_Delivery (Karşı Ödemeli)
2. THE Shipment_System SHALL set Cash_on_Delivery as the default Payment_Type
3. WHEN Payment_Type is set to Paid, THE Shipment_System SHALL display Invoice_Information fields
4. WHEN Payment_Type is set to Cash_on_Delivery, THE Shipment_System SHALL hide all Invoice_Information fields
5. THE Shipment_System SHALL store the selected Payment_Type with the shipment record

### Requirement 6: Invoice Information for Paid Shipments

**User Story:** As an accounting clerk, I want to record complete invoice and payment details for prepaid shipments, so that I can track financial obligations and payment status.

#### Acceptance Criteria

1. WHERE Payment_Type is Paid, THE Shipment_System SHALL provide an Invoice_Title field (Fatura Ünvanı)
2. WHERE Payment_Type is Paid, THE Shipment_System SHALL provide a Tax_Number field (Vergi No)
3. WHERE Payment_Type is Paid, THE Shipment_System SHALL provide a Tax_Office field (Vergi Dairesi)
4. WHERE Payment_Type is Paid, THE Shipment_System SHALL provide an Invoice_Number field (Fatura No)
5. WHERE Payment_Type is Paid, THE Shipment_System SHALL provide a Shipping_Cost field (Nakliye Bedeli)
6. WHERE Payment_Type is Paid, THE Shipment_System SHALL provide a Payment_Status toggle with options Paid (Ödendi) and Unpaid (Ödenmedi)
7. WHERE Payment_Type is Paid, THE Shipment_System SHALL store all Invoice_Information with the shipment record

### Requirement 7: Existing Field Preservation

**User Story:** As a system user, I want all current shipment fields to remain functional, so that I can continue using existing workflows without disruption.

#### Acceptance Criteria

1. THE Shipment_System SHALL maintain the Supplier field with current_accounts integration
2. THE Shipment_System SHALL maintain the Supplier_Waybill_Number field (Tedarikçi İrsaliye No)
3. THE Shipment_System SHALL maintain the Departure_Point field (Çıkış Noktası)
4. THE Shipment_System SHALL maintain the Arrival_Point field (Varış Noktası)
5. THE Shipment_System SHALL maintain the Product_Item list with quantity tracking
6. THE Shipment_System SHALL preserve all existing field validation rules

### Requirement 8: Database Schema for Shipments

**User Story:** As a database administrator, I want the shipments table to store all new fields, so that shipment data is persisted correctly.

#### Acceptance Criteria

1. THE Shipment_System SHALL store departure_warehouse_id as a foreign key to the warehouses table
2. THE Shipment_System SHALL store arrival_warehouse_id as a foreign key to the warehouses table
3. THE Shipment_System SHALL store manufacturer_name as a text field in the shipments table
4. THE Shipment_System SHALL store manufacturer_company as a text field in the shipments table
5. THE Shipment_System SHALL store vehicle_id as a foreign key to the vehicles table
6. THE Shipment_System SHALL store payment_type as an enumerated field with values 'paid' and 'cash_on_delivery'
7. THE Shipment_System SHALL store invoice_title, tax_number, tax_office, invoice_number as nullable text fields
8. THE Shipment_System SHALL store shipping_cost as a nullable numeric field with decimal precision
9. THE Shipment_System SHALL store payment_status as a nullable boolean field

### Requirement 9: Vehicles Database Table

**User Story:** As a database administrator, I want a dedicated vehicles table to store vehicle and driver information, so that vehicle records can be reused across multiple shipments.

#### Acceptance Criteria

1. THE Shipment_System SHALL create a vehicles table with a unique identifier primary key
2. THE vehicles table SHALL include a truck_plate column for storing truck license plate numbers
3. THE vehicles table SHALL include a trailer_plate column for storing trailer license plate numbers
4. THE vehicles table SHALL include a driver_full_name column for storing driver names
5. THE vehicles table SHALL include a driver_id_number column for storing driver identification numbers
6. THE vehicles table SHALL include created_at and updated_at timestamp columns
7. THE Shipment_System SHALL create a unique constraint on the combination of truck_plate and trailer_plate

### Requirement 10: Product-Level Manufacturer Tracking

**User Story:** As a quality control manager, I want to track manufacturer information for each product in a shipment, so that I can identify the source of specific items when products come from multiple manufacturers.

#### Acceptance Criteria

1. THE Shipment_System SHALL add manufacturer_name column to the products table
2. THE Shipment_System SHALL add manufacturer_company column to the products table
3. WHEN a Product_Item is added to a shipment, THE Shipment_System SHALL allow manufacturer information to be specified for that product
4. THE Shipment_System SHALL store product-level manufacturer information independently from shipment-level manufacturer information

### Requirement 11: Form Organization and User Experience

**User Story:** As a data entry user, I want the shipment form to be organized in logical sections, so that I can efficiently enter information without confusion.

#### Acceptance Criteria

1. THE Shipment_System SHALL organize form fields into distinct sections: Warehouse Information, Supplier Information, Manufacturer Information, Vehicle Information, Payment Information, and Product Items
2. THE Shipment_System SHALL display section headings to separate field groups
3. THE Shipment_System SHALL display all Turkish language labels correctly without Unicode encoding issues
4. THE Shipment_System SHALL maintain responsive layout that adapts to different screen sizes
5. WHEN Payment_Type changes, THE Shipment_System SHALL show or hide Invoice_Information fields with smooth transition animation within 300ms

### Requirement 12: Data Validation

**User Story:** As a system administrator, I want the system to validate user input, so that data integrity is maintained.

#### Acceptance Criteria

1. WHEN a user submits a shipment form, THE Shipment_System SHALL verify that Arrival_Warehouse is selected
2. WHEN a user submits a shipment form, THE Shipment_System SHALL verify that at least one Product_Item is included
3. WHERE Payment_Type is Paid, WHEN a user submits a shipment form, THE Shipment_System SHALL verify that Invoice_Number is provided
4. IF Driver_ID_Number is provided, THEN THE Shipment_System SHALL verify it contains exactly 11 digits
5. IF Shipping_Cost is provided, THEN THE Shipment_System SHALL verify it is a positive numeric value
6. WHEN validation fails, THE Shipment_System SHALL display error messages in Turkish adjacent to the invalid fields

### Requirement 13: Vehicle Record Deduplication

**User Story:** As a data administrator, I want the system to prevent duplicate vehicle records, so that the vehicles database remains clean and autocomplete suggestions are accurate.

#### Acceptance Criteria

1. WHEN a shipment is saved with vehicle information, THE Shipment_System SHALL check if a Vehicle_Record with matching truck_plate and trailer_plate already exists
2. IF a matching Vehicle_Record exists, THEN THE Shipment_System SHALL reuse the existing Vehicle_Record identifier
3. IF no matching Vehicle_Record exists, THEN THE Shipment_System SHALL create a new Vehicle_Record
4. WHEN creating a new Vehicle_Record, THE Shipment_System SHALL update the driver information if the plates match but driver details differ

### Requirement 14: Backward Compatibility

**User Story:** As a system maintainer, I want existing shipment records to remain accessible, so that historical data is not lost during the enhancement.

#### Acceptance Criteria

1. WHEN displaying existing shipment records created before the enhancement, THE Shipment_System SHALL display null values for new fields as empty
2. THE Shipment_System SHALL allow existing shipment records to be edited and saved with new field values
3. THE Shipment_System SHALL maintain existing API endpoints for backward compatibility
4. WHEN querying shipments, THE Shipment_System SHALL include new fields in the response with null values for legacy records
