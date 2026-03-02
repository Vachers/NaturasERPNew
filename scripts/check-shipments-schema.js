const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function checkSchema() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined
  });

  try {
    await client.connect();
    console.log('Connected to database\n');

    // Get all columns from shipments table
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'shipments'
      ORDER BY ordinal_position;
    `);

    console.log('Shipments table columns:');
    console.log('========================\n');
    
    result.rows.forEach(col => {
      console.log(`${col.column_name.padEnd(30)} ${col.data_type.padEnd(20)} ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    console.log('\n\nRequired columns for new system:');
    console.log('=================================');
    const requiredColumns = [
      'truckPlate',
      'trailerPlate', 
      'driverFullName',
      'driverIdNumber',
      'paymentType',
      'supplierWeighbridge',
      'naturasWeighbridge'
    ];

    const existingColumns = result.rows.map(r => r.column_name);
    
    requiredColumns.forEach(col => {
      const exists = existingColumns.includes(col);
      console.log(`${col.padEnd(30)} ${exists ? '✓ EXISTS' : '✗ MISSING'}`);
    });

  } catch (error) {
    console.error('Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

checkSchema();
