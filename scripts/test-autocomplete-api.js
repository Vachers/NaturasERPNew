// This script tests the vehicle autocomplete API endpoint
// Note: The Next.js dev server must be running for this to work

async function testAutocompleteAPI() {
  const baseUrl = 'http://localhost:3000';
  
  console.log('🧪 Testing Vehicle Autocomplete API Endpoint\n');
  
  const tests = [
    {
      name: 'Test 1: Search with less than 2 characters',
      url: `${baseUrl}/api/vehicles/autocomplete?search=3`,
      expectedEmpty: true
    },
    {
      name: 'Test 2: Search truck plates with "34"',
      url: `${baseUrl}/api/vehicles/autocomplete?search=34&field=truck_plate`,
      expectedEmpty: false
    },
    {
      name: 'Test 3: Search trailer plates with "DEF"',
      url: `${baseUrl}/api/vehicles/autocomplete?search=DEF&field=trailer_plate`,
      expectedEmpty: false
    },
    {
      name: 'Test 4: Search driver names with "Ahmet"',
      url: `${baseUrl}/api/vehicles/autocomplete?search=Ahmet&field=driver_full_name`,
      expectedEmpty: false
    },
    {
      name: 'Test 5: Search all fields with "34"',
      url: `${baseUrl}/api/vehicles/autocomplete?search=34`,
      expectedEmpty: false
    },
    {
      name: 'Test 6: Case-insensitive search with "abc"',
      url: `${baseUrl}/api/vehicles/autocomplete?search=abc&field=truck_plate`,
      expectedEmpty: false
    }
  ];
  
  for (const test of tests) {
    console.log(`📋 ${test.name}`);
    console.log(`   URL: ${test.url}`);
    
    try {
      const response = await fetch(test.url);
      const data = await response.json();
      
      if (!response.ok) {
        console.log(`   ❌ Failed: ${response.status} ${response.statusText}`);
        console.log(`   Error: ${data.error || 'Unknown error'}`);
        continue;
      }
      
      if (!data.success) {
        console.log(`   ❌ API returned success: false`);
        console.log(`   Error: ${data.error || 'Unknown error'}`);
        continue;
      }
      
      console.log(`   ✅ Success: ${data.data.length} results`);
      
      if (test.expectedEmpty && data.data.length > 0) {
        console.log(`   ⚠️  Warning: Expected empty results but got ${data.data.length}`);
      }
      
      if (!test.expectedEmpty && data.data.length === 0) {
        console.log(`   ⚠️  Warning: Expected results but got empty array`);
      }
      
      // Show first result if available
      if (data.data.length > 0) {
        const first = data.data[0];
        console.log(`   First result: ${first.truckPlate} / ${first.trailerPlate || 'N/A'} - ${first.driverFullName || 'N/A'}`);
      }
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
    
    console.log('');
  }
  
  console.log('✅ All API tests completed!');
}

// Check if server is running
fetch('http://localhost:3000/api/test-db')
  .then(() => {
    console.log('✅ Server is running\n');
    return testAutocompleteAPI();
  })
  .catch(() => {
    console.log('❌ Server is not running. Please start the dev server with: npm run dev');
    console.log('   Then run this script again.\n');
    process.exit(1);
  });
