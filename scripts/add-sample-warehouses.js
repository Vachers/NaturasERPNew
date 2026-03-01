const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function addSampleWarehouses() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Check if warehouses table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'warehouses'
      );
    `);

    if (!tableCheck.rows[0].exists) {
      console.log('Warehouses table does not exist. Creating...');
      await client.query(`
        CREATE TABLE warehouses (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          code VARCHAR(50) UNIQUE NOT NULL,
          name VARCHAR(255) NOT NULL,
          location TEXT,
          capacity DECIMAL(10,2),
          "isActive" BOOLEAN DEFAULT true,
          "createdAt" TIMESTAMP DEFAULT NOW(),
          "updatedAt" TIMESTAMP DEFAULT NOW()
        );
      `);
      console.log('Warehouses table created');
    }

    // Check if warehouses already exist
    const existingCount = await client.query('SELECT COUNT(*) as count FROM warehouses');
    if (parseInt(existingCount.rows[0].count) > 0) {
      console.log(`Found ${existingCount.rows[0].count} existing warehouses`);
      return;
    }

    // Sample warehouses
    const warehouses = [
      { code: 'WH-001', name: 'Ana Depo', location: 'İstanbul Merkez', capacity: 10000 },
      { code: 'WH-002', name: 'Ankara Deposu', location: 'Ankara Sincan', capacity: 5000 },
      { code: 'WH-003', name: 'İzmir Deposu', location: 'İzmir Kemalpaşa', capacity: 7500 },
      { code: 'WH-004', name: 'Bursa Deposu', location: 'Bursa Nilüfer', capacity: 4000 },
      { code: 'WH-005', name: 'Antalya Deposu', location: 'Antalya Organize Sanayi', capacity: 3000 }
    ];

    console.log('Adding sample warehouses...');
    
    for (const warehouse of warehouses) {
      await client.query(
        `INSERT INTO warehouses (code, name, location, capacity, "isActive", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, true, NOW(), NOW())`,
        [warehouse.code, warehouse.name, warehouse.location, warehouse.capacity]
      );
      console.log(`✓ Added warehouse: ${warehouse.name}`);
    }

    console.log('\n✅ Successfully added all sample warehouses');

    // Verify
    const result = await client.query('SELECT * FROM warehouses ORDER BY code');
    console.log(`\nTotal warehouses in database: ${result.rows.length}`);
    result.rows.forEach(w => {
      console.log(`  - ${w.code}: ${w.name} (${w.location})`);
    });

  } catch (error) {
    console.error('Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

addSampleWarehouses();
