const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function addColumns() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Add weighbridge columns
    console.log('Adding weighbridge columns...');
    await client.query(`
      ALTER TABLE shipments 
      ADD COLUMN IF NOT EXISTS "supplierWeighbridge" DECIMAL(10,2),
      ADD COLUMN IF NOT EXISTS "naturasWeighbridge" DECIMAL(10,2);
    `);
    console.log('✓ Weighbridge columns added');

    // Add vehicle info columns
    console.log('Adding vehicle info columns...');
    await client.query(`
      ALTER TABLE shipments 
      ADD COLUMN IF NOT EXISTS "truckPlate" VARCHAR(20),
      ADD COLUMN IF NOT EXISTS "trailerPlate" VARCHAR(20),
      ADD COLUMN IF NOT EXISTS "driverFullName" VARCHAR(255),
      ADD COLUMN IF NOT EXISTS "driverIdNumber" VARCHAR(11);
    `);
    console.log('✓ Vehicle info columns added');

    // Add payment type column
    console.log('Adding payment type column...');
    await client.query(`
      ALTER TABLE shipments 
      ADD COLUMN IF NOT EXISTS "paymentType" VARCHAR(50) DEFAULT 'cash_on_delivery';
    `);
    console.log('✓ Payment type column added');

    console.log('\n✅ All columns added successfully');

  } catch (error) {
    console.error('Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

addColumns();
