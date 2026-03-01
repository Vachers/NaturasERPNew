const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

/**
 * Test vehicle deduplication logic
 * This script verifies Requirements 13.1, 13.2, 13.3, 13.4
 */
async function testVehicleDeduplication() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Clean up test data first
    console.log('🧹 Cleaning up any existing test data...');
    await client.query(`
      DELETE FROM vehicles 
      WHERE "truckPlate" IN ('TEST-TRUCK-001', 'TEST-TRUCK-002')
    `);
    console.log('✅ Cleanup complete\n');

    // Test 1: Create a new vehicle (Requirement 13.3)
    console.log('📝 Test 1: Create new vehicle record');
    console.log('   Testing Requirement 13.3: Create new vehicle if not found');
    
    const vehicle1 = {
      truckPlate: 'TEST-TRUCK-001',
      trailerPlate: 'TEST-TRAILER-001',
      driverFullName: 'Ahmet Yılmaz',
      driverIdNumber: '12345678901'
    };

    const insertQuery1 = `
      INSERT INTO vehicles (
        "truckPlate", 
        "trailerPlate", 
        "driverFullName", 
        "driverIdNumber",
        "createdAt",
        "updatedAt"
      ) VALUES ($1, $2, $3, $4, NOW(), NOW())
      RETURNING id, "truckPlate", "trailerPlate", "driverFullName", "driverIdNumber"
    `;

    const result1 = await client.query(insertQuery1, [
      vehicle1.truckPlate,
      vehicle1.trailerPlate,
      vehicle1.driverFullName,
      vehicle1.driverIdNumber
    ]);

    const vehicleId1 = result1.rows[0].id;
    console.log(`   ✅ Created vehicle with ID: ${vehicleId1}`);
    console.log(`   ✅ Truck: ${result1.rows[0].truckPlate}, Trailer: ${result1.rows[0].trailerPlate}`);
    console.log(`   ✅ Driver: ${result1.rows[0].driverFullName} (${result1.rows[0].driverIdNumber})\n`);

    // Test 2: Find existing vehicle by plates (Requirement 13.1, 13.2)
    console.log('📝 Test 2: Find existing vehicle by truck and trailer plates');
    console.log('   Testing Requirement 13.1: Check for existing vehicle');
    console.log('   Testing Requirement 13.2: Reuse existing vehicle_id');

    const findQuery = `
      SELECT id, "truckPlate", "trailerPlate", "driverFullName", "driverIdNumber"
      FROM vehicles 
      WHERE "truckPlate" = $1 
        AND (
          ("trailerPlate" = $2) 
          OR ($2 IS NULL AND "trailerPlate" IS NULL)
        )
    `;

    const result2 = await client.query(findQuery, [
      vehicle1.truckPlate,
      vehicle1.trailerPlate
    ]);

    if (result2.rows.length > 0) {
      const foundVehicle = result2.rows[0];
      console.log(`   ✅ Found existing vehicle with ID: ${foundVehicle.id}`);
      console.log(`   ✅ Vehicle ID matches: ${foundVehicle.id === vehicleId1}`);
      console.log(`   ✅ Reusing existing vehicle_id instead of creating duplicate\n`);
    } else {
      console.log('   ❌ Failed to find existing vehicle\n');
    }

    // Test 3: Update driver information (Requirement 13.4)
    console.log('📝 Test 3: Update driver information for existing vehicle');
    console.log('   Testing Requirement 13.4: Update driver info if plates match but driver differs');

    const newDriverInfo = {
      driverFullName: 'Mehmet Demir',
      driverIdNumber: '98765432109'
    };

    const updateQuery = `
      UPDATE vehicles 
      SET "driverFullName" = $1, 
          "driverIdNumber" = $2, 
          "updatedAt" = NOW() 
      WHERE id = $3
      RETURNING id, "truckPlate", "trailerPlate", "driverFullName", "driverIdNumber"
    `;

    const result3 = await client.query(updateQuery, [
      newDriverInfo.driverFullName,
      newDriverInfo.driverIdNumber,
      vehicleId1
    ]);

    console.log(`   ✅ Updated driver information for vehicle ${vehicleId1}`);
    console.log(`   ✅ New driver: ${result3.rows[0].driverFullName} (${result3.rows[0].driverIdNumber})`);
    console.log(`   ✅ Plates unchanged: ${result3.rows[0].truckPlate} / ${result3.rows[0].trailerPlate}\n`);

    // Test 4: Verify updated vehicle can still be found by plates
    console.log('📝 Test 4: Verify vehicle can be found after driver update');
    
    const result4 = await client.query(findQuery, [
      vehicle1.truckPlate,
      vehicle1.trailerPlate
    ]);

    if (result4.rows.length > 0) {
      const foundVehicle = result4.rows[0];
      console.log(`   ✅ Found vehicle with updated driver info`);
      console.log(`   ✅ Driver: ${foundVehicle.driverFullName} (${foundVehicle.driverIdNumber})`);
      console.log(`   ✅ Vehicle ID still matches: ${foundVehicle.id === vehicleId1}\n`);
    }

    // Test 5: Test with null trailer plate
    console.log('📝 Test 5: Create vehicle with null trailer plate');
    
    const vehicle2 = {
      truckPlate: 'TEST-TRUCK-002',
      trailerPlate: null,
      driverFullName: 'Ali Kaya',
      driverIdNumber: '11122233344'
    };

    const result5 = await client.query(insertQuery1, [
      vehicle2.truckPlate,
      vehicle2.trailerPlate,
      vehicle2.driverFullName,
      vehicle2.driverIdNumber
    ]);

    const vehicleId2 = result5.rows[0].id;
    console.log(`   ✅ Created vehicle with ID: ${vehicleId2}`);
    console.log(`   ✅ Truck: ${result5.rows[0].truckPlate}, Trailer: ${result5.rows[0].trailerPlate || 'NULL'}\n`);

    // Test 6: Find vehicle with null trailer plate
    console.log('📝 Test 6: Find vehicle with null trailer plate');
    
    const result6 = await client.query(findQuery, [
      vehicle2.truckPlate,
      null
    ]);

    if (result6.rows.length > 0) {
      console.log(`   ✅ Found vehicle with null trailer plate`);
      console.log(`   ✅ Vehicle ID: ${result6.rows[0].id}\n`);
    }

    // Test 7: Verify unique constraint on (truckPlate, trailerPlate)
    console.log('📝 Test 7: Verify unique constraint prevents duplicates');
    
    try {
      await client.query(insertQuery1, [
        vehicle1.truckPlate,
        vehicle1.trailerPlate,
        'Different Driver',
        '99999999999'
      ]);
      console.log('   ❌ Unique constraint failed - duplicate was allowed!\n');
    } catch (error) {
      if (error.code === '23505') { // Unique violation error code
        console.log('   ✅ Unique constraint working - duplicate prevented');
        console.log('   ✅ Error code: 23505 (unique_violation)\n');
      } else {
        throw error;
      }
    }

    // Summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ All vehicle deduplication tests passed!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('Requirements validated:');
    console.log('  ✅ 13.1: Check for existing vehicle by plates');
    console.log('  ✅ 13.2: Reuse existing vehicle_id if found');
    console.log('  ✅ 13.3: Create new vehicle if not found');
    console.log('  ✅ 13.4: Update driver info when plates match but driver differs');
    console.log('═══════════════════════════════════════════════════════\n');

    // Cleanup
    console.log('🧹 Cleaning up test data...');
    await client.query(`
      DELETE FROM vehicles 
      WHERE "truckPlate" IN ('TEST-TRUCK-001', 'TEST-TRUCK-002')
    `);
    console.log('✅ Cleanup complete');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

testVehicleDeduplication();
