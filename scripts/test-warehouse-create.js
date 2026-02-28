const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function testWarehouseCreate() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected to database');

    // Test warehouse creation
    const testWarehouse = {
      name: 'Test Depo',
      code: `TEST-WH-${Date.now()}`,
      address: 'Test Adres',
      capacity: 1000,
      description: 'Test açıklama'
    };

    console.log('\nInserting test warehouse...');
    console.log('Data:', testWarehouse);

    const result = await client.query(
      `INSERT INTO warehouses (name, code, address, capacity, description, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [
        testWarehouse.name,
        testWarehouse.code,
        testWarehouse.address,
        testWarehouse.capacity,
        testWarehouse.description
      ]
    );

    console.log('\n✓ Warehouse created successfully!');
    console.log('Created warehouse:', result.rows[0]);

    // Clean up - delete test warehouse
    await client.query('DELETE FROM warehouses WHERE code LIKE $1', ['TEST-WH-%']);
    console.log('\n✓ Test warehouse cleaned up');

    await client.end();
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('Stack:', error.stack);
    await client.end();
    process.exit(1);
  }
}

testWarehouseCreate();
