const { Client } = require('pg');
const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function testAutocomplete() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log('✅ Connected to database\n');
    
    // First, insert some test vehicles
    console.log('🔄 Inserting test vehicles...');
    await client.query(`
      INSERT INTO vehicles ("truckPlate", "trailerPlate", "driverFullName", "driverIdNumber", "createdAt", "updatedAt")
      VALUES 
        ('34ABC123', '34DEF456', 'Ahmet Yılmaz', '12345678901', NOW(), NOW()),
        ('06XYZ789', '06GHI012', 'Mehmet Demir', '98765432109', NOW(), NOW()),
        ('34TEST01', '34TEST02', 'Ali Kaya', '11111111111', NOW(), NOW()),
        ('35ABC999', NULL, 'Ayşe Şahin', '22222222222', NOW(), NOW())
      ON CONFLICT ("truckPlate", "trailerPlate") DO NOTHING
    `);
    console.log('✅ Test vehicles inserted\n');
    
    // Test 1: Search by truck plate with "34"
    console.log('📋 Test 1: Search truck plates containing "34"');
    const test1 = await client.query(`
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE "truckPlate" ILIKE $1
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `, ['%34%']);
    console.log(`  Found ${test1.rows.length} results:`);
    test1.rows.forEach(v => {
      console.log(`    - ${v.truckPlate} / ${v.trailerPlate || 'N/A'} - ${v.driverFullName}`);
    });
    
    // Test 2: Search by trailer plate with "DEF"
    console.log('\n📋 Test 2: Search trailer plates containing "DEF"');
    const test2 = await client.query(`
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE "trailerPlate" ILIKE $1
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `, ['%DEF%']);
    console.log(`  Found ${test2.rows.length} results:`);
    test2.rows.forEach(v => {
      console.log(`    - ${v.truckPlate} / ${v.trailerPlate || 'N/A'} - ${v.driverFullName}`);
    });
    
    // Test 3: Search by driver name with "Ahmet"
    console.log('\n📋 Test 3: Search driver names containing "Ahmet"');
    const test3 = await client.query(`
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE "driverFullName" ILIKE $1
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `, ['%Ahmet%']);
    console.log(`  Found ${test3.rows.length} results:`);
    test3.rows.forEach(v => {
      console.log(`    - ${v.truckPlate} / ${v.trailerPlate || 'N/A'} - ${v.driverFullName}`);
    });
    
    // Test 4: Search all fields with "34"
    console.log('\n📋 Test 4: Search all fields containing "34"');
    const test4 = await client.query(`
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE ("truckPlate" ILIKE $1 OR "trailerPlate" ILIKE $1 OR "driverFullName" ILIKE $1)
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `, ['%34%']);
    console.log(`  Found ${test4.rows.length} results:`);
    test4.rows.forEach(v => {
      console.log(`    - ${v.truckPlate} / ${v.trailerPlate || 'N/A'} - ${v.driverFullName}`);
    });
    
    // Test 5: Case-insensitive search
    console.log('\n📋 Test 5: Case-insensitive search with "abc"');
    const test5 = await client.query(`
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE "truckPlate" ILIKE $1
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `, ['%abc%']);
    console.log(`  Found ${test5.rows.length} results:`);
    test5.rows.forEach(v => {
      console.log(`    - ${v.truckPlate} / ${v.trailerPlate || 'N/A'} - ${v.driverFullName}`);
    });
    
    // Test 6: Minimum 2 characters (test with 1 character - should return empty in API)
    console.log('\n📋 Test 6: Search with single character "3" (for reference)');
    const test6 = await client.query(`
      SELECT 
        id,
        "truckPlate",
        "trailerPlate",
        "driverFullName",
        "driverIdNumber",
        "updatedAt" as "lastUsed"
      FROM vehicles
      WHERE "truckPlate" ILIKE $1
      ORDER BY "updatedAt" DESC
      LIMIT 10
    `, ['%3%']);
    console.log(`  Found ${test6.rows.length} results (API would return 0 due to min 2 chars requirement)`);
    
    await client.end();
    console.log('\n✅ All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    await client.end();
    process.exit(1);
  }
}

testAutocomplete();
