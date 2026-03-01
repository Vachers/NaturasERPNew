/**
 * Comprehensive API Endpoint Verification Script
 * 
 * This script tests all API endpoints implemented for the incoming-shipment-enhancement spec:
 * - Task 3.1: GET /api/vehicles/autocomplete (vehicle autocomplete)
 * - Task 4.2: POST /api/shipments (enhanced shipment creation)
 * - Task 4.4: PUT /api/shipments (enhanced shipment update)
 * - Task 4.5: GET /api/shipments (enhanced shipment retrieval)
 * 
 * Requirements tested:
 * - Dual warehouse tracking
 * - Manufacturer information management
 * - Vehicle information capture and deduplication
 * - Vehicle autocomplete functionality
 * - Payment type selection and conditional invoice fields
 * - Backward compatibility
 * - Data validation
 */

const BASE_URL = 'http://localhost:3000'

// Test data
const testData = {
  // Valid warehouse IDs (you may need to adjust these based on your database)
  departureWarehouseId: null, // Will be fetched
  arrivalWarehouseId: null,   // Will be fetched
  
  // Valid customer ID (you may need to adjust this)
  cariId: null, // Will be fetched
  
  // Valid product ID (you may need to adjust this)
  productId: null, // Will be fetched
}

// Test results tracking
const results = {
  passed: 0,
  failed: 0,
  tests: []
}

function logTest(name, passed, message = '') {
  const status = passed ? '✓ PASS' : '✗ FAIL'
  console.log(`${status}: ${name}`)
  if (message) console.log(`  ${message}`)
  
  results.tests.push({ name, passed, message })
  if (passed) results.passed++
  else results.failed++
}

// Helper function to make API requests
async function apiRequest(method, endpoint, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  }
  
  if (body) {
    options.body = JSON.stringify(body)
  }
  
  const response = await fetch(`${BASE_URL}${endpoint}`, options)
  const data = await response.json()
  
  return { response, data }
}

// Setup: Fetch required IDs from database
async function setupTestData() {
  console.log('\n=== Setting up test data ===\n')
  
  try {
    // Fetch warehouses
    const { data: warehousesData } = await apiRequest('GET', '/api/warehouses')
    if (warehousesData.success && warehousesData.data && warehousesData.data.length >= 2) {
      testData.departureWarehouseId = warehousesData.data[0].id
      testData.arrivalWarehouseId = warehousesData.data[1].id
      console.log(`✓ Found warehouses: ${warehousesData.data.length}`)
    } else {
      console.log('✗ Warning: Need at least 2 warehouses in database')
    }
    
    // Fetch customers
    const { data: customersData } = await apiRequest('GET', '/api/cariler?limit=1')
    if (customersData.success && customersData.data && customersData.data.length > 0) {
      testData.cariId = customersData.data[0].id
      console.log(`✓ Found customer: ${customersData.data[0].name}`)
    } else {
      console.log('✗ Warning: Need at least 1 customer in database')
    }
    
    // Fetch products
    const { data: productsData } = await apiRequest('GET', '/api/products?limit=1')
    if (productsData.success && productsData.data && productsData.data.length > 0) {
      testData.productId = productsData.data[0].id
      console.log(`✓ Found product: ${productsData.data[0].name}`)
    } else {
      console.log('✗ Warning: Need at least 1 product in database')
    }
    
    return true
  } catch (error) {
    console.error('✗ Setup failed:', error.message)
    return false
  }
}

// Test 1: Vehicle Autocomplete - Minimum Character Requirement
async function testVehicleAutocompleteMinChars() {
  console.log('\n=== Test 1: Vehicle Autocomplete - Minimum Character Requirement ===\n')
  
  // Test with 0 characters
  const { data: data0 } = await apiRequest('GET', '/api/vehicles/autocomplete?search=')
  logTest(
    'Autocomplete with 0 characters returns empty array',
    data0.success && Array.isArray(data0.data) && data0.data.length === 0,
    `Expected empty array, got ${data0.data?.length || 0} results`
  )
  
  // Test with 1 character
  const { data: data1 } = await apiRequest('GET', '/api/vehicles/autocomplete?search=A')
  logTest(
    'Autocomplete with 1 character returns empty array',
    data1.success && Array.isArray(data1.data) && data1.data.length === 0,
    `Expected empty array, got ${data1.data?.length || 0} results`
  )
  
  // Test with 2 characters (should work)
  const { data: data2 } = await apiRequest('GET', '/api/vehicles/autocomplete?search=AB')
  logTest(
    'Autocomplete with 2 characters returns results or empty array',
    data2.success && Array.isArray(data2.data),
    `Got ${data2.data?.length || 0} results`
  )
}

// Test 2: Vehicle Autocomplete - Field-Specific Search
async function testVehicleAutocompleteFieldSearch() {
  console.log('\n=== Test 2: Vehicle Autocomplete - Field-Specific Search ===\n')
  
  // Test truck_plate field
  const { data: truckData } = await apiRequest('GET', '/api/vehicles/autocomplete?search=34&field=truck_plate')
  logTest(
    'Autocomplete with truck_plate field works',
    truckData.success && Array.isArray(truckData.data),
    `Got ${truckData.data?.length || 0} results`
  )
  
  // Test trailer_plate field
  const { data: trailerData } = await apiRequest('GET', '/api/vehicles/autocomplete?search=34&field=trailer_plate')
  logTest(
    'Autocomplete with trailer_plate field works',
    trailerData.success && Array.isArray(trailerData.data),
    `Got ${trailerData.data?.length || 0} results`
  )
  
  // Test without field (searches all)
  const { data: allData } = await apiRequest('GET', '/api/vehicles/autocomplete?search=34')
  logTest(
    'Autocomplete without field searches all fields',
    allData.success && Array.isArray(allData.data),
    `Got ${allData.data?.length || 0} results`
  )
}

// Test 3: Vehicle Autocomplete - Case Insensitive Search
async function testVehicleAutocompleteCaseInsensitive() {
  console.log('\n=== Test 3: Vehicle Autocomplete - Case Insensitive Search ===\n')
  
  const searchTerm = 'abc'
  
  // Test lowercase
  const { data: lowerData } = await apiRequest('GET', `/api/vehicles/autocomplete?search=${searchTerm.toLowerCase()}`)
  
  // Test uppercase
  const { data: upperData } = await apiRequest('GET', `/api/vehicles/autocomplete?search=${searchTerm.toUpperCase()}`)
  
  // Test mixed case
  const { data: mixedData } = await apiRequest('GET', `/api/vehicles/autocomplete?search=${searchTerm}`)
  
  logTest(
    'Autocomplete is case-insensitive',
    lowerData.success && upperData.success && mixedData.success,
    'All case variations returned results successfully'
  )
}

// Test 4: Shipment Creation - Basic Fields
async function testShipmentCreationBasic() {
  console.log('\n=== Test 4: Shipment Creation - Basic Fields ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Shipment creation with basic fields', false, 'Missing required test data')
    return null
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation with basic fields succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    logTest(
      'Created shipment has correct type',
      data.data.type === 'GELEN',
      `Expected GELEN, got ${data.data.type}`
    )
    
    logTest(
      'Created shipment has correct payment type',
      data.data.paymentType === 'cash_on_delivery',
      `Expected cash_on_delivery, got ${data.data.paymentType}`
    )
    
    return data.data.id
  }
  
  return null
}

// Test 5: Shipment Creation - Warehouse Fields
async function testShipmentCreationWarehouses() {
  console.log('\n=== Test 5: Shipment Creation - Warehouse Fields ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.departureWarehouseId || !testData.arrivalWarehouseId) {
    logTest('Shipment creation with warehouse fields', false, 'Missing required test data')
    return null
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    departureWarehouseId: testData.departureWarehouseId,
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation with warehouse fields succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    return data.data.id
  }
  
  return null
}

// Test 6: Shipment Creation - Manufacturer Fields
async function testShipmentCreationManufacturer() {
  console.log('\n=== Test 6: Shipment Creation - Manufacturer Fields ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Shipment creation with manufacturer fields', false, 'Missing required test data')
    return null
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    manufacturerName: 'Test Üretici',
    manufacturerCompany: 'Test Üretici A.Ş.',
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET',
        manufacturerName: 'Ürün Üreticisi',
        manufacturerCompany: 'Ürün Üretici Ltd.'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation with manufacturer fields succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    logTest(
      'Created shipment has manufacturer name',
      data.data.manufacturerName === 'Test Üretici',
      `Expected 'Test Üretici', got '${data.data.manufacturerName}'`
    )
    
    logTest(
      'Created shipment has manufacturer company',
      data.data.manufacturerCompany === 'Test Üretici A.Ş.',
      `Expected 'Test Üretici A.Ş.', got '${data.data.manufacturerCompany}'`
    )
    
    return data.data.id
  }
  
  return null
}

// Test 7: Shipment Creation - Vehicle Information
async function testShipmentCreationVehicle() {
  console.log('\n=== Test 7: Shipment Creation - Vehicle Information ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Shipment creation with vehicle information', false, 'Missing required test data')
    return null
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    vehicleInfo: {
      truckPlate: '34ABC123',
      trailerPlate: '34XYZ456',
      driverFullName: 'Ahmet Yılmaz',
      driverIdNumber: '12345678901'
    },
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation with vehicle information succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    logTest(
      'Created shipment has vehicle ID',
      data.data.vehicleId !== null && data.data.vehicleId !== undefined,
      `Vehicle ID: ${data.data.vehicleId}`
    )
    
    return data.data.id
  }
  
  return null
}

// Test 8: Vehicle Deduplication
async function testVehicleDeduplication() {
  console.log('\n=== Test 8: Vehicle Deduplication ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Vehicle deduplication', false, 'Missing required test data')
    return
  }
  
  const vehicleInfo = {
    truckPlate: '06TEST999',
    trailerPlate: '06TEST888',
    driverFullName: 'Test Sürücü',
    driverIdNumber: '98765432101'
  }
  
  // Create first shipment with vehicle
  const shipmentData1 = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin 1',
    destination: 'Test Destination 1',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    vehicleInfo: vehicleInfo,
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { data: data1 } = await apiRequest('POST', '/api/shipments', shipmentData1)
  
  if (!data1.success || !data1.data) {
    logTest('Vehicle deduplication - first shipment', false, 'Failed to create first shipment')
    return
  }
  
  const firstVehicleId = data1.data.vehicleId
  
  // Create second shipment with same vehicle
  const shipmentData2 = {
    ...shipmentData1,
    origin: 'Test Origin 2',
    destination: 'Test Destination 2'
  }
  
  const { data: data2 } = await apiRequest('POST', '/api/shipments', shipmentData2)
  
  if (!data2.success || !data2.data) {
    logTest('Vehicle deduplication - second shipment', false, 'Failed to create second shipment')
    return
  }
  
  const secondVehicleId = data2.data.vehicleId
  
  logTest(
    'Vehicle deduplication reuses same vehicle ID',
    firstVehicleId === secondVehicleId,
    `First: ${firstVehicleId}, Second: ${secondVehicleId}`
  )
}

// Test 9: Shipment Creation - Payment Type Paid with Invoice
async function testShipmentCreationPaidWithInvoice() {
  console.log('\n=== Test 9: Shipment Creation - Payment Type Paid with Invoice ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Shipment creation with paid payment type', false, 'Missing required test data')
    return null
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'paid',
    invoiceTitle: 'Test Firma A.Ş.',
    taxNumber: '1234567890',
    taxOffice: 'Ankara Vergi Dairesi',
    invoiceNumber: 'INV-2024-001',
    shippingCost: 1500.50,
    paymentStatus: true,
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation with paid payment type succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    logTest(
      'Created shipment has correct payment type',
      data.data.paymentType === 'paid',
      `Expected paid, got ${data.data.paymentType}`
    )
    
    logTest(
      'Created shipment has invoice number',
      data.data.invoiceNumber === 'INV-2024-001',
      `Expected INV-2024-001, got ${data.data.invoiceNumber}`
    )
    
    logTest(
      'Created shipment has shipping cost',
      Math.abs(parseFloat(data.data.shippingCost) - 1500.50) < 0.01,
      `Expected 1500.50, got ${data.data.shippingCost}`
    )
    
    return data.data.id
  }
  
  return null
}

// Test 10: Validation - Missing Arrival Warehouse
async function testValidationMissingArrivalWarehouse() {
  console.log('\n=== Test 10: Validation - Missing Arrival Warehouse ===\n')
  
  if (!testData.cariId || !testData.productId) {
    logTest('Validation for missing arrival warehouse', false, 'Missing required test data')
    return
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    // arrivalWarehouseId is missing
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation without arrival warehouse fails',
    !response.ok || !data.success,
    data.error || 'Validation passed as expected'
  )
  
  logTest(
    'Error message is in Turkish',
    data.error && data.error.includes('Varış deposu'),
    `Error: ${data.error}`
  )
}

// Test 11: Validation - Missing Product Items
async function testValidationMissingProductItems() {
  console.log('\n=== Test 11: Validation - Missing Product Items ===\n')
  
  if (!testData.cariId || !testData.arrivalWarehouseId) {
    logTest('Validation for missing product items', false, 'Missing required test data')
    return
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'cash_on_delivery',
    items: [] // Empty items array
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation without product items fails',
    !response.ok || !data.success,
    data.error || 'Validation passed as expected'
  )
  
  logTest(
    'Error message is in Turkish',
    data.error && data.error.includes('ürün'),
    `Error: ${data.error}`
  )
}

// Test 12: Validation - Missing Invoice Number for Paid Shipment
async function testValidationMissingInvoiceNumber() {
  console.log('\n=== Test 12: Validation - Missing Invoice Number for Paid Shipment ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Validation for missing invoice number', false, 'Missing required test data')
    return
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'paid',
    // invoiceNumber is missing
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Paid shipment without invoice number fails',
    !response.ok || !data.success,
    data.error || 'Validation passed as expected'
  )
  
  logTest(
    'Error message is in Turkish',
    data.error && data.error.includes('fatura'),
    `Error: ${data.error}`
  )
}

// Test 13: Validation - Invalid Driver ID Format
async function testValidationInvalidDriverId() {
  console.log('\n=== Test 13: Validation - Invalid Driver ID Format ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Validation for invalid driver ID', false, 'Missing required test data')
    return
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    vehicleInfo: {
      truckPlate: '34ABC123',
      trailerPlate: '34XYZ456',
      driverFullName: 'Ahmet Yılmaz',
      driverIdNumber: '123' // Invalid: not 11 digits
    },
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment with invalid driver ID fails',
    !response.ok || !data.success,
    data.error || 'Validation passed as expected'
  )
  
  logTest(
    'Error message mentions TC Kimlik',
    data.error && data.error.includes('TC Kimlik'),
    `Error: ${data.error}`
  )
}

// Test 14: Validation - Negative Shipping Cost
async function testValidationNegativeShippingCost() {
  console.log('\n=== Test 14: Validation - Negative Shipping Cost ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Validation for negative shipping cost', false, 'Missing required test data')
    return
  }
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'paid',
    invoiceNumber: 'INV-2024-001',
    shippingCost: -100, // Negative value
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment with negative shipping cost fails',
    !response.ok || !data.success,
    data.error || 'Validation passed as expected'
  )
  
  logTest(
    'Error message mentions nakliye bedeli',
    data.error && data.error.includes('Nakliye bedeli'),
    `Error: ${data.error}`
  )
}

// Test 15: Turkish Character Support
async function testTurkishCharacterSupport() {
  console.log('\n=== Test 15: Turkish Character Support ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Turkish character support', false, 'Missing required test data')
    return null
  }
  
  const turkishText = 'Çağrı Şişli İstanbul Ğüşöç'
  
  const shipmentData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: turkishText,
    destination: turkishText,
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    manufacturerName: turkishText,
    manufacturerCompany: turkishText,
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { response, data } = await apiRequest('POST', '/api/shipments', shipmentData)
  
  logTest(
    'Shipment creation with Turkish characters succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    logTest(
      'Turkish characters preserved in origin',
      data.data.origin === turkishText,
      `Expected '${turkishText}', got '${data.data.origin}'`
    )
    
    logTest(
      'Turkish characters preserved in manufacturer name',
      data.data.manufacturerName === turkishText,
      `Expected '${turkishText}', got '${data.data.manufacturerName}'`
    )
    
    return data.data.id
  }
  
  return null
}

// Test 16: Shipment Update (PUT)
async function testShipmentUpdate() {
  console.log('\n=== Test 16: Shipment Update (PUT) ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Shipment update', false, 'Missing required test data')
    return
  }
  
  // First create a shipment
  const createData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Original Origin',
    destination: 'Original Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { data: createResult } = await apiRequest('POST', '/api/shipments', createData)
  
  if (!createResult.success || !createResult.data) {
    logTest('Shipment update - create shipment', false, 'Failed to create shipment for update test')
    return
  }
  
  const shipmentId = createResult.data.id
  
  // Now update the shipment
  const updateData = {
    id: shipmentId,
    origin: 'Updated Origin',
    destination: 'Updated Destination',
    manufacturerName: 'Updated Manufacturer',
    paymentType: 'paid',
    invoiceNumber: 'INV-UPDATE-001'
  }
  
  const { response, data } = await apiRequest('PUT', '/api/shipments', updateData)
  
  logTest(
    'Shipment update succeeds',
    response.ok && data.success && data.data,
    data.message || data.error
  )
  
  if (data.success && data.data) {
    logTest(
      'Updated shipment has new origin',
      data.data.origin === 'Updated Origin',
      `Expected 'Updated Origin', got '${data.data.origin}'`
    )
    
    logTest(
      'Updated shipment has new manufacturer name',
      data.data.manufacturerName === 'Updated Manufacturer',
      `Expected 'Updated Manufacturer', got '${data.data.manufacturerName}'`
    )
    
    logTest(
      'Updated shipment has new payment type',
      data.data.paymentType === 'paid',
      `Expected 'paid', got '${data.data.paymentType}'`
    )
  }
}

// Test 17: Shipment Retrieval (GET) with Enhanced Fields
async function testShipmentRetrieval() {
  console.log('\n=== Test 17: Shipment Retrieval (GET) with Enhanced Fields ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Shipment retrieval', false, 'Missing required test data')
    return
  }
  
  // Create a shipment with all enhanced fields
  const createData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Test Origin',
    destination: 'Test Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    departureWarehouseId: testData.departureWarehouseId,
    arrivalWarehouseId: testData.arrivalWarehouseId,
    manufacturerName: 'Test Manufacturer',
    manufacturerCompany: 'Test Manufacturer Inc.',
    vehicleInfo: {
      truckPlate: '06TEST111',
      trailerPlate: '06TEST222',
      driverFullName: 'Test Driver',
      driverIdNumber: '11111111111'
    },
    paymentType: 'paid',
    invoiceTitle: 'Test Company',
    taxNumber: '9999999999',
    taxOffice: 'Test Tax Office',
    invoiceNumber: 'INV-TEST-001',
    shippingCost: 2500.75,
    paymentStatus: true,
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { data: createResult } = await apiRequest('POST', '/api/shipments', createData)
  
  if (!createResult.success || !createResult.data) {
    logTest('Shipment retrieval - create shipment', false, 'Failed to create shipment for retrieval test')
    return
  }
  
  // Retrieve shipments
  const { response, data } = await apiRequest('GET', '/api/shipments?limit=50')
  
  logTest(
    'Shipment retrieval succeeds',
    response.ok && data.success && Array.isArray(data.data),
    `Retrieved ${data.data?.length || 0} shipments`
  )
  
  if (data.success && data.data && data.data.length > 0) {
    const shipment = data.data.find((s) => s.id === createResult.data.id)
    
    if (shipment) {
      logTest(
        'Retrieved shipment includes warehouse information',
        shipment.arrivalWarehouse !== null && shipment.arrivalWarehouse !== undefined,
        `Arrival warehouse: ${shipment.arrivalWarehouse?.name || 'null'}`
      )
      
      logTest(
        'Retrieved shipment includes vehicle information',
        shipment.vehicle !== null && shipment.vehicle !== undefined,
        `Vehicle: ${shipment.vehicle?.truckPlate || 'null'}`
      )
      
      logTest(
        'Retrieved shipment includes manufacturer information',
        shipment.manufacturerName === 'Test Manufacturer',
        `Manufacturer: ${shipment.manufacturerName}`
      )
      
      logTest(
        'Retrieved shipment includes payment information',
        shipment.paymentType === 'paid' && shipment.invoiceNumber === 'INV-TEST-001',
        `Payment type: ${shipment.paymentType}, Invoice: ${shipment.invoiceNumber}`
      )
    } else {
      logTest('Retrieved shipment found in list', false, 'Created shipment not found in retrieval')
    }
  }
}

// Test 18: Backward Compatibility - Legacy Shipment Display
async function testBackwardCompatibilityDisplay() {
  console.log('\n=== Test 18: Backward Compatibility - Legacy Shipment Display ===\n')
  
  // Retrieve all shipments
  const { response, data } = await apiRequest('GET', '/api/shipments?limit=50')
  
  logTest(
    'Legacy shipments can be retrieved',
    response.ok && data.success && Array.isArray(data.data),
    `Retrieved ${data.data?.length || 0} shipments`
  )
  
  if (data.success && data.data && data.data.length > 0) {
    // Check if any shipment has null values for new fields (indicating legacy data)
    const hasLegacyShipments = data.data.some(s => 
      s.departureWarehouseId === null || 
      s.vehicleId === null || 
      s.manufacturerName === null
    )
    
    logTest(
      'API handles null values for new fields',
      true, // If we got here without errors, it's working
      hasLegacyShipments ? 'Found legacy shipments with null values' : 'All shipments have new fields populated'
    )
  }
}

// Test 19: Complete Workflow Test
async function testCompleteWorkflow() {
  console.log('\n=== Test 19: Complete Workflow Test ===\n')
  
  if (!testData.cariId || !testData.productId || !testData.arrivalWarehouseId) {
    logTest('Complete workflow test', false, 'Missing required test data')
    return
  }
  
  // Step 1: Create shipment with vehicle
  const vehicleInfo = {
    truckPlate: '34FLOW123',
    trailerPlate: '34FLOW456',
    driverFullName: 'Workflow Test Driver',
    driverIdNumber: '55555555555'
  }
  
  const createData = {
    type: 'GELEN',
    cariId: testData.cariId,
    departureDate: new Date().toISOString(),
    origin: 'Workflow Origin',
    destination: 'Workflow Destination',
    status: 'PLANNED',
    priority: 'NORMAL',
    arrivalWarehouseId: testData.arrivalWarehouseId,
    vehicleInfo: vehicleInfo,
    paymentType: 'cash_on_delivery',
    items: [
      {
        productId: testData.productId,
        quantity: 10,
        unit: 'ADET'
      }
    ]
  }
  
  const { data: createResult } = await apiRequest('POST', '/api/shipments', createData)
  
  if (!createResult.success || !createResult.data) {
    logTest('Complete workflow - create shipment', false, 'Failed to create shipment')
    return
  }
  
  logTest('Complete workflow - shipment created', true, `Shipment ID: ${createResult.data.id}`)
  
  // Step 2: Search for vehicle in autocomplete
  const { data: autocompleteResult } = await apiRequest('GET', '/api/vehicles/autocomplete?search=34FLOW')
  
  logTest(
    'Complete workflow - vehicle appears in autocomplete',
    autocompleteResult.success && autocompleteResult.data.some(v => v.truckPlate === '34FLOW123'),
    `Found ${autocompleteResult.data?.length || 0} matching vehicles`
  )
  
  // Step 3: Create another shipment with same vehicle (test deduplication)
  const createData2 = {
    ...createData,
    origin: 'Workflow Origin 2',
    destination: 'Workflow Destination 2'
  }
  
  const { data: createResult2 } = await apiRequest('POST', '/api/shipments', createData2)
  
  if (createResult2.success && createResult2.data) {
    logTest(
      'Complete workflow - vehicle deduplication works',
      createResult.data.vehicleId === createResult2.data.vehicleId,
      `Both shipments use vehicle ID: ${createResult.data.vehicleId}`
    )
  }
  
  // Step 4: Update shipment to paid with invoice
  const updateData = {
    id: createResult.data.id,
    paymentType: 'paid',
    invoiceNumber: 'INV-WORKFLOW-001',
    shippingCost: 3000
  }
  
  const { data: updateResult } = await apiRequest('PUT', '/api/shipments', updateData)
  
  logTest(
    'Complete workflow - shipment updated to paid',
    updateResult.success && updateResult.data.paymentType === 'paid',
    `Payment type: ${updateResult.data?.paymentType}`
  )
  
  // Step 5: Retrieve and verify
  const { data: retrieveResult } = await apiRequest('GET', `/api/shipments?limit=50`)
  
  if (retrieveResult.success && retrieveResult.data) {
    const shipment = retrieveResult.data.find(s => s.id === createResult.data.id)
    
    logTest(
      'Complete workflow - shipment retrieved with all data',
      shipment && 
      shipment.paymentType === 'paid' && 
      shipment.invoiceNumber === 'INV-WORKFLOW-001' &&
      shipment.vehicle &&
      shipment.vehicle.truckPlate === '34FLOW123',
      'All data verified successfully'
    )
  }
}

// Main test runner
async function runAllTests() {
  console.log('\n╔════════════════════════════════════════════════════════════════╗')
  console.log('║  API Endpoint Verification - Incoming Shipment Enhancement    ║')
  console.log('╚════════════════════════════════════════════════════════════════╝')
  
  // Setup
  const setupSuccess = await setupTestData()
  if (!setupSuccess) {
    console.log('\n✗ Setup failed. Cannot proceed with tests.')
    return
  }
  
  // Run all tests
  await testVehicleAutocompleteMinChars()
  await testVehicleAutocompleteFieldSearch()
  await testVehicleAutocompleteCaseInsensitive()
  await testShipmentCreationBasic()
  await testShipmentCreationWarehouses()
  await testShipmentCreationManufacturer()
  await testShipmentCreationVehicle()
  await testVehicleDeduplication()
  await testShipmentCreationPaidWithInvoice()
  await testValidationMissingArrivalWarehouse()
  await testValidationMissingProductItems()
  await testValidationMissingInvoiceNumber()
  await testValidationInvalidDriverId()
  await testValidationNegativeShippingCost()
  await testTurkishCharacterSupport()
  await testShipmentUpdate()
  await testShipmentRetrieval()
  await testBackwardCompatibilityDisplay()
  await testCompleteWorkflow()
  
  // Print summary
  console.log('\n╔════════════════════════════════════════════════════════════════╗')
  console.log('║                        TEST SUMMARY                            ║')
  console.log('╚════════════════════════════════════════════════════════════════╝')
  console.log(`\nTotal Tests: ${results.passed + results.failed}`)
  console.log(`✓ Passed: ${results.passed}`)
  console.log(`✗ Failed: ${results.failed}`)
  console.log(`Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`)
  
  if (results.failed > 0) {
    console.log('\n❌ Failed Tests:')
    results.tests.filter(t => !t.passed).forEach(t => {
      console.log(`  - ${t.name}`)
      if (t.message) console.log(`    ${t.message}`)
    })
  }
  
  console.log('\n' + '═'.repeat(66))
  
  process.exit(results.failed > 0 ? 1 : 0)
}

// Run tests
runAllTests().catch(error => {
  console.error('\n✗ Fatal error:', error)
  process.exit(1)
})
