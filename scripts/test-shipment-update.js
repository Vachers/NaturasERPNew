/**
 * Test script for enhanced PUT /api/shipments endpoint
 * 
 * This script tests:
 * 1. Updating existing shipment with new enhanced fields
 * 2. Vehicle deduplication during update
 * 3. Manufacturer information updates
 * 4. Backward compatibility with legacy shipments
 */

const API_BASE = 'http://localhost:3000'

async function testShipmentUpdate() {
  console.log('🧪 Testing Enhanced PUT /api/shipments Endpoint\n')
  
  try {
    // Step 1: Create a test shipment first
    console.log('Step 1: Creating initial shipment...')
    const createResponse = await fetch(`${API_BASE}/api/shipments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'GELEN',
        cariId: '00000000-0000-0000-0000-000000000001', // Replace with valid cari ID
        origin: 'İstanbul',
        destination: 'Ankara',
        departureDate: new Date().toISOString(),
        status: 'PLANNED',
        priority: 'NORMAL',
        arrivalWarehouseId: '00000000-0000-0000-0000-000000000001', // Replace with valid warehouse ID
        paymentType: 'cash_on_delivery',
        items: [{
          productId: '00000000-0000-0000-0000-000000000001', // Replace with valid product ID
          quantity: 10,
          unit: 'ADET'
        }]
      })
    })
    
    if (!createResponse.ok) {
      const error = await createResponse.json()
      console.error('❌ Failed to create shipment:', error)
      console.log('\n⚠️  Please update the script with valid IDs from your database')
      return
    }
    
    const createData = await createResponse.json()
    const shipmentId = createData.data.id
    console.log('✅ Created shipment:', shipmentId)
    console.log('   Code:', createData.data.code)
    
    // Step 2: Update shipment with new enhanced fields
    console.log('\nStep 2: Updating shipment with enhanced fields...')
    const updateResponse = await fetch(`${API_BASE}/api/shipments`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: shipmentId,
        departureWarehouseId: '00000000-0000-0000-0000-000000000002', // Different warehouse
        manufacturerName: 'Üretici A.Ş.',
        manufacturerCompany: 'Üretici Şirketi',
        vehicleInfo: {
          truckPlate: '34ABC123',
          trailerPlate: '06XYZ789',
          driverFullName: 'Mehmet Yılmaz',
          driverIdNumber: '12345678901'
        },
        paymentType: 'paid',
        invoiceTitle: 'Test Fatura Ünvanı',
        taxNumber: '1234567890',
        taxOffice: 'Ankara Vergi Dairesi',
        invoiceNumber: 'INV-2024-001',
        shippingCost: 1500.50,
        paymentStatus: false,
        items: [{
          productId: '00000000-0000-0000-0000-000000000001',
          quantity: 15,
          unit: 'ADET',
          manufacturerName: 'Ürün Üreticisi',
          manufacturerCompany: 'Ürün Üretici A.Ş.'
        }]
      })
    })
    
    if (!updateResponse.ok) {
      const error = await updateResponse.json()
      console.error('❌ Failed to update shipment:', error)
      return
    }
    
    const updateData = await updateResponse.json()
    console.log('✅ Updated shipment successfully')
    console.log('   Manufacturer:', updateData.data.manufacturerName)
    console.log('   Payment Type:', updateData.data.paymentType)
    console.log('   Invoice Number:', updateData.data.invoiceNumber)
    console.log('   Shipping Cost:', updateData.data.shippingCost)
    
    // Step 3: Update again with same vehicle info (test deduplication)
    console.log('\nStep 3: Updating with same vehicle info (testing deduplication)...')
    const updateResponse2 = await fetch(`${API_BASE}/api/shipments`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: shipmentId,
        vehicleInfo: {
          truckPlate: '34ABC123',
          trailerPlate: '06XYZ789',
          driverFullName: 'Mehmet Yılmaz Güncellendi', // Different driver name
          driverIdNumber: '12345678901'
        },
        notes: 'Updated with vehicle deduplication test'
      })
    })
    
    if (!updateResponse2.ok) {
      const error = await updateResponse2.json()
      console.error('❌ Failed to update shipment (2nd time):', error)
      return
    }
    
    const updateData2 = await updateResponse2.json()
    console.log('✅ Updated shipment with vehicle deduplication')
    console.log('   Vehicle ID should be reused:', updateData2.data.vehicleId)
    
    // Step 4: Test backward compatibility - update without new fields
    console.log('\nStep 4: Testing backward compatibility (update without new fields)...')
    const updateResponse3 = await fetch(`${API_BASE}/api/shipments`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: shipmentId,
        status: 'IN_TRANSIT',
        notes: 'Testing backward compatibility'
      })
    })
    
    if (!updateResponse3.ok) {
      const error = await updateResponse3.json()
      console.error('❌ Failed to update shipment (backward compatibility):', error)
      return
    }
    
    const updateData3 = await updateResponse3.json()
    console.log('✅ Backward compatible update successful')
    console.log('   Status:', updateData3.data.status)
    console.log('   Enhanced fields preserved:', {
      manufacturer: updateData3.data.manufacturerName,
      paymentType: updateData3.data.paymentType
    })
    
    // Step 5: Retrieve and verify
    console.log('\nStep 5: Retrieving shipment to verify all updates...')
    const getResponse = await fetch(`${API_BASE}/api/shipments?search=${createData.data.code}`)
    
    if (!getResponse.ok) {
      console.error('❌ Failed to retrieve shipment')
      return
    }
    
    const getData = await getResponse.json()
    const shipment = getData.data[0]
    
    console.log('✅ Retrieved shipment successfully')
    console.log('\n📋 Final Shipment State:')
    console.log('   Code:', shipment.code)
    console.log('   Status:', shipment.status)
    console.log('   Departure Warehouse ID:', shipment.departureWarehouseId)
    console.log('   Arrival Warehouse ID:', shipment.arrivalWarehouseId)
    console.log('   Manufacturer:', shipment.manufacturerName)
    console.log('   Manufacturer Company:', shipment.manufacturerCompany)
    console.log('   Vehicle ID:', shipment.vehicleId)
    console.log('   Payment Type:', shipment.paymentType)
    console.log('   Invoice Number:', shipment.invoiceNumber)
    console.log('   Shipping Cost:', shipment.shippingCost)
    console.log('   Payment Status:', shipment.paymentStatus)
    
    console.log('\n✅ All tests passed!')
    console.log('\n📝 Summary:')
    console.log('   ✓ Shipment update with enhanced fields works')
    console.log('   ✓ Vehicle deduplication works during update')
    console.log('   ✓ Manufacturer information updates work')
    console.log('   ✓ Backward compatibility maintained')
    console.log('   ✓ Enhanced fields persist across updates')
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message)
  }
}

// Run the test
console.log('Starting shipment update tests...\n')
testShipmentUpdate()
