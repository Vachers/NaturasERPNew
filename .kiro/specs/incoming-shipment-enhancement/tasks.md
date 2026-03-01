# Implementation Plan: Incoming Shipment Enhancement

## Overview

This implementation plan enhances the incoming shipment (Gelen Mal) module to support comprehensive warehouse-to-warehouse transfers, manufacturer tracking, vehicle management, and flexible payment terms. The implementation follows a phased approach: database schema changes, API enhancements, frontend components, and testing.

## Tasks

- [x] 1. Database Schema Setup
  - [x] 1.1 Create vehicles table with indexes and constraints
    - Create vehicles table with id, truck_plate, trailer_plate, driver_full_name, driver_id_number, created_at, updated_at columns
    - Add unique constraint on (truck_plate, trailer_plate) combination
    - Create indexes on truck_plate, trailer_plate, and driver_full_name for autocomplete performance
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_
  
  - [x] 1.2 Write property test for vehicles table unique constraint
    - **Property 21: Vehicle Unique Constraint**
    - **Validates: Requirements 9.7**
  
  - [x] 1.3 Add manufacturer columns to products table
    - Add manufacturer_name and manufacturer_company columns to products table
    - Create index on manufacturer_company for query performance
    - _Requirements: 10.1, 10.2_
  
  - [x] 1.4 Add new columns to shipments table
    - Add departure_warehouse_id, arrival_warehouse_id (UUID foreign keys to warehouses)
    - Add manufacturer_name, manufacturer_company (VARCHAR fields)
    - Add vehicle_id (UUID foreign key to vehicles)
    - Add payment_type (VARCHAR with CHECK constraint for 'paid' or 'cash_on_delivery', default 'cash_on_delivery')
    - Add invoice_title, tax_number, tax_office, invoice_number (nullable VARCHAR fields)
    - Add shipping_cost (nullable DECIMAL(15,2))
    - Add payment_status (nullable BOOLEAN)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9_
  
  - [x] 1.5 Create indexes and foreign key constraints on shipments table
    - Create indexes on departure_warehouse_id, arrival_warehouse_id, vehicle_id, payment_type
    - Add foreign key constraints to warehouses and vehicles tables
    - _Requirements: 8.1, 8.2, 8.5_
  
  - [~] 1.6 Write property tests for database schema constraints
    - **Property 15: Foreign Key Constraint - Warehouses**
    - **Property 17: Foreign Key Constraint - Vehicle**
    - **Property 18: Payment Type Enum Validation**
    - **Validates: Requirements 8.1, 8.2, 8.5, 8.6**

- [x] 2. Checkpoint - Verify database migrations
  - Ensure all migrations run successfully, verify table structures and constraints, ask the user if questions arise.

- [ ] 3. Vehicle Management API Implementation
  - [x] 3.1 Create vehicle autocomplete endpoint
    - Implement GET /api/vehicles/autocomplete endpoint
    - Accept search and field query parameters
    - Return matching vehicles with case-insensitive partial matching (minimum 2 characters)
    - Limit results to 10 most recently used vehicles
    - _Requirements: 4.1, 4.2, 4.4, 4.5_
  
  - [~] 3.2 Write property tests for vehicle autocomplete
    - **Property 8: Truck Plate Autocomplete Search**
    - **Property 9: Trailer Plate Autocomplete Search**
    - **Validates: Requirements 4.1, 4.2, 4.4, 4.5**
  
  - [x] 3.3 Implement vehicle deduplication logic
    - Create findOrCreateVehicle helper function
    - Check for existing vehicle by truck_plate and trailer_plate combination
    - Reuse existing vehicle_id if found, create new record if not
    - Update driver information if plates match but driver details differ
    - _Requirements: 13.1, 13.2, 13.3, 13.4_
  
  - [~] 3.4 Write property tests for vehicle deduplication
    - **Property 28: Vehicle Deduplication Check**
    - **Property 29: Vehicle ID Reuse**
    - **Property 30: New Vehicle Creation**
    - **Property 31: Driver Information Update**
    - **Validates: Requirements 13.1, 13.2, 13.3, 13.4**

- [ ] 4. Enhanced Shipments API Implementation
  - [x] 4.1 Update TypeScript type definitions for enhanced shipments
    - Create EnhancedShipmentInput, VehicleInfo, VehicleRecord, EnhancedShipmentDetail interfaces
    - Add manufacturer fields to shipment item types
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 5.1, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_
  
  - [x] 4.2 Enhance POST /api/shipments endpoint
    - Accept new warehouse, manufacturer, vehicle, and payment fields in request body
    - Implement validation for required fields based on payment type
    - Integrate vehicle deduplication logic
    - Use database transactions for shipment creation with vehicle
    - Store vehicle_id reference in shipment record
    - _Requirements: 1.5, 2.4, 3.5, 5.5, 6.7, 12.1, 12.2, 12.3, 12.4, 12.5_
  
  - [~] 4.3 Write property tests for shipment creation
    - **Property 2: Warehouse Selection Persistence**
    - **Property 4: Manufacturer Information Persistence**
    - **Property 6: Vehicle Information Persistence**
    - **Property 11: Payment Type Persistence**
    - **Property 12: Invoice Information Persistence**
    - **Validates: Requirements 1.5, 2.4, 3.5, 5.5, 6.7**
  
  - [x] 4.4 Enhance PUT /api/shipments endpoint
    - Update existing shipment with new fields
    - Maintain backward compatibility for legacy shipments
    - _Requirements: 14.2, 14.3_
  
  - [x] 4.5 Enhance GET /api/shipments endpoint
    - Include new fields in response with null values for legacy records
    - Join with warehouses and vehicles tables to return complete data
    - _Requirements: 14.1, 14.4_
  
  - [~] 4.6 Write property tests for API data integrity
    - **Property 7: Vehicle Field Input Validation**
    - **Property 16: Text Field Round-Trip**
    - **Property 19: Decimal Precision Preservation**
    - **Property 20: Boolean Field Round-Trip**
    - **Property 22: Turkish Character Encoding**
    - **Validates: Requirements 3.6, 8.3, 8.4, 8.7, 8.8, 8.9, 11.3**
  
  - [~] 4.7 Write property tests for validation rules
    - **Property 23: Arrival Warehouse Validation**
    - **Property 24: Product Items Validation**
    - **Property 25: Conditional Invoice Number Validation**
    - **Property 26: Driver ID Format Validation**
    - **Property 27: Shipping Cost Range Validation**
    - **Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5**

- [x] 5. Checkpoint - Verify API endpoints
  - Ensure all API endpoints work correctly, test with various payloads, ask the user if questions arise.

- [ ] 6. Frontend Component Development - Form Sections
  - [x] 6.1 Create WarehouseSection component
    - Implement dual warehouse selection (departure and arrival)
    - Fetch warehouses from database and populate dropdowns
    - Mark arrival warehouse as required
    - Display warehouse name and code in selection options
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 11.1, 11.2_
  
  - [~] 6.2 Write property test for warehouse data population
    - **Property 1: Warehouse Data Population**
    - **Validates: Requirements 1.3**
  
  - [x] 6.3 Create ManufacturerSection component
    - Add manufacturer name and company fields at shipment level
    - Ensure fields are separate from supplier information
    - Support Turkish character input
    - _Requirements: 2.1, 2.2, 2.5, 11.1, 11.2, 11.3_
  
  - [x] 6.4 Add manufacturer fields to product items
    - Add manufacturer name and company fields to each product item in the shipment
    - Store product-level manufacturer information independently
    - _Requirements: 2.3, 10.3, 10.4_
  
  - [~] 6.5 Write property test for manufacturer information independence
    - **Property 3: Product Item Manufacturer Fields**
    - **Property 5: Manufacturer Information Independence**
    - **Validates: Requirements 2.3, 10.3, 10.4**
  
  - [x] 6.5 Create VehicleAutocomplete component
    - Implement autocomplete for truck_plate and trailer_plate fields
    - Debounce input with 300ms delay
    - Show loading indicator during search
    - Display suggestions after 2 characters minimum
    - Populate all vehicle fields when suggestion is selected
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 11.4_
  
  - [~] 6.6 Write property test for autocomplete selection population
    - **Property 10: Autocomplete Selection Population**
    - **Validates: Requirements 4.3**
  
  - [x] 6.7 Create VehicleSection component
    - Add truck_plate, trailer_plate, driver_full_name, driver_id_number fields
    - Integrate VehicleAutocomplete for plate fields
    - Validate driver ID number format (11 digits)
    - Support alphanumeric input for all vehicle fields
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6, 11.1, 11.2_
  
  - [x] 6.8 Create PaymentSection component with conditional rendering
    - Implement payment type toggle (Paid vs Cash on Delivery)
    - Set Cash on Delivery as default
    - Show invoice fields only when payment type is Paid
    - Hide invoice fields when payment type is Cash on Delivery
    - Implement smooth transition animation (300ms) for show/hide
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 11.5_
  
  - [x] 6.9 Add invoice information fields to PaymentSection
    - Add invoice_title, tax_number, tax_office, invoice_number fields
    - Add shipping_cost (numeric input with currency formatting)
    - Add payment_status toggle (Paid vs Unpaid)
    - Mark invoice_number as required when payment type is Paid
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ] 7. Frontend Component Development - Form Integration
  - [x] 7.1 Integrate all sections into enhanced shipment form
    - Organize form into logical sections with headings
    - Maintain existing supplier and product fields
    - Ensure responsive layout for mobile, tablet, and desktop
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 11.1, 11.2, 11.4_
  
  - [x] 7.2 Implement form validation logic
    - Validate required fields before submission
    - Implement conditional validation based on payment type
    - Display validation errors in Turkish adjacent to invalid fields
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6_
  
  - [x] 7.3 Implement form submission with API integration
    - Collect all form data including new fields
    - Handle vehicle information for deduplication
    - Use database transactions through API
    - Display success/error messages with toast notifications
    - _Requirements: 1.5, 2.4, 3.5, 5.5, 6.7_
  
  - [x] 7.4 Add error handling and user feedback
    - Display inline validation errors
    - Show loading states during API calls
    - Handle API errors with Turkish error messages
    - Implement proper error recovery
    - _Requirements: 12.6_
  
  - [~] 7.5 Write property tests for backward compatibility
    - **Property 13: Backward Compatibility - Existing Fields**
    - **Property 14: Backward Compatibility - Validation Rules**
    - **Property 32: Legacy Shipment Display**
    - **Property 33: Legacy Shipment Update**
    - **Property 34: API Backward Compatibility**
    - **Property 35: API Response Structure**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 14.1, 14.2, 14.3, 14.4**

- [x] 8. Checkpoint - Verify frontend integration
  - Ensure all form sections render correctly, test form submission flow, ask the user if questions arise.

- [ ] 9. Testing and Quality Assurance
  - [~] 9.1 Write unit tests for database schema
    - Test vehicles table structure and columns
    - Test products table manufacturer columns
    - Test shipments table new columns and types
    - Verify indexes exist and are used
  
  - [~] 9.2 Write unit tests for API endpoints
    - Test vehicle autocomplete with various inputs
    - Test shipment creation with all field combinations
    - Test validation error responses
    - Test Turkish character handling
  
  - [~] 9.3 Write unit tests for frontend components
    - Test WarehouseSection rendering and selection
    - Test ManufacturerSection input handling
    - Test VehicleSection with autocomplete
    - Test PaymentSection conditional rendering
    - Test form validation logic
  
  - [~] 9.4 Write integration tests for end-to-end flows
    - Test complete shipment creation flow from form to database
    - Test vehicle autocomplete flow with API
    - Test payment type toggle affecting validation
    - Test backward compatibility with legacy shipments

- [ ] 10. Documentation and Deployment Preparation
  - [x] 10.1 Create database migration script
    - Write SQL migration script with proper ordering
    - Include rollback script for emergency use
    - Test migration on staging environment
    - _Requirements: All database requirements_
  
  - [x] 10.2 Update API documentation
    - Document new request/response formats
    - Document validation rules
    - Document error codes and messages
    - _Requirements: All API requirements_
  
  - [x] 10.3 Verify Turkish language support
    - Test all Turkish labels display correctly
    - Verify Turkish character encoding in all fields
    - Test error messages in Turkish
    - _Requirements: 11.3, 12.6_

- [x] 11. Final checkpoint - Complete system verification
  - Ensure all tests pass, verify deployment checklist items, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- The implementation uses TypeScript with Next.js framework
- Database uses PostgreSQL with UUID primary keys
- All text fields support Turkish characters (UTF-8 encoding)
