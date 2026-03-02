const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function makePriorityNullable() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Make priority column nullable
    console.log('Making priority column nullable...');
    await client.query(`
      ALTER TABLE shipments 
      ALTER COLUMN priority DROP NOT NULL;
    `);
    console.log('✓ Priority column is now nullable');

    // Set default value for existing rows
    console.log('Setting default priority for existing rows...');
    await client.query(`
      UPDATE shipments 
      SET priority = 'NORMAL' 
      WHERE priority IS NULL;
    `);
    console.log('✓ Default priority set');

    console.log('\n✅ All done!');

  } catch (error) {
    console.error('Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

makePriorityNullable();
