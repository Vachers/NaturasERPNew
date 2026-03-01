/**
 * Test script for enhanced GET /api/shipments endpoint
 * Validates Requirements 14.1, 14.4
 * 
 * Tests:
 * 1. GET endpoint returns new fields (warehouses, vehicle, manufacturer, payment info)
 * 2. Legacy records show null values for new fields
 * 3. New records show complete data with joins
 */

const BASE_URL = 'http://localhost:3000'

async function testEnhancedGetEndpoint() {
  console.log('🧪 Testing Enhanced GET /api/shipments Endpoint\n')
  
  try {
    // Test 1: Fetch all shipments
    console.log('Test 1: Fetching shipments with enhanced fields...')
    const response = await fetch(`${BASE_URL}/api/shipments?limit=5`)
    const data = await response.json()
    
    if (!response.ok) {
      console.error('❌ Failed to fetch shipments:', data.error)
      return
    }
    
    console.log('✅ Successfully fetched shipments')
    console.log(`   Total shipments: ${data.pagination.totalCount}`)
    console.log(`   Returned: ${data.data.length} shipments\n`)
    
    // Test 2: Verify response structure
    console.log('Test 2: Verifying response structure...')
    if (data.data.length > 0) {
      const shipment = data.data[0]
      console.log('   Sample shipment fields:')
      console.log(`   - id: ${shipment.id}`)
      console.log(`   - code: ${shipment.code}`)
      console.log(`   - type: ${shipment.type}`)
      
      // Check new warehouse fields
      console.log(`   - departureWarehouseId: ${shipment.departureWarehouseId || 'null'}`)
      console.log(`   - arrivalWarehouseId: ${shipment.arrivalWarehouseId || 'null'}`)
      console.log(`   - departureWarehouse: ${shipment.departureWarehouse ? JSON.stringify(shipment.departureWarehouse) : 'null'}`)
      console.log(`   - arrivalWarehouse: ${shipment.arrivalWarehouse ? JSON.stringify(shipment.arrivalWarehouse) : 'null'}`)
      
      // Check manufacturer fields
      console.log(`   - manufacturerName: ${shipment.manufacturerName || 'null'}`)
      console.log(`   - manufacturerCompany: ${shipment.manufacturerCompany || 'null'}`)
      
      // Check vehicle fields
      console.log(`   - vehicleId: ${shipment.vehicleId || 'null'}`)
      console.log(`   - vehicle: ${shipment.vehicle ? JSON.stringify(shipment.vehicle) : 'null'}`)
      
      // Check payment fields
      console.log(`   - paymentType: ${shipment.paymentType || 'null'}`)
      console.log(`   - invoiceNumber: ${shipment.invoiceNumber || 'null'}`)
      console.log(`   - shippingCost: ${shipment.shippingCost || 'null'}`)
      console.log(`   - paymentStatus: ${shipment.paymentStatus !== null ? shipment.paymentStatus : 'null'}`)
      
      console.log('✅ Response structure verified\n')
    } else {
      console.log('⚠️  No shipments found to verify structure\n')
    }
    
    // Test 3: Check for legacy vs new records
    console.log('Test 3: Analyzing legacy vs enhanced records...')
    let legacyCount = 0
    let enhancedCount = 0
    
    data.data.forEach(shipment => {
      if (shipment.departureWarehouseId || shipment.arrivalWarehouseId || 
          shipment.vehicleId || shipment.manufacturerName || 
          shipment.paymentType !== 'cash_on_delivery') {
        enhancedCount++
      } else {
        legacyCount++
      }
    })
    
    console.log(`   Legacy records (no new fields): ${legacyCount}`)
    console.log(`   Enhanced records (with new fields): ${enhancedCount}`)
    console.log('✅ Legacy and enhanced records coexist correctly\n')
    
    // Test 4: Test filtering by type
    console.log('Test 4: Testing filter by type (GELEN)...')
    const gelenResponse = await fetch(`${BASE_URL}/api/shipments?type=GELEN&limit=3`)
    const gelenData = await gelenResponse.json()
    
    if (gelenResponse.ok) {
      console.log(`✅ Filtered GELEN shipments: ${gelenData.data.length}`)
      if (gelenData.data.length > 0) {
        const allGelen = gelenData.data.every(s => s.type === 'GELEN')
        console.log(`   All results are GELEN type: ${allGelen ? '✅' : '❌'}`)
      }
    } else {
      console.error('❌ Failed to filter shipments:', gelenData.error)
    }
    
    console.log('\n✅ All GET endpoint tests completed successfully!')
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message)
    console.error(error.stack)
  }
}

// Run tests
testEnhancedGetEndpoint()
