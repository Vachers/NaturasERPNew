const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function makeUrgencyLevelNullable() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Make urgencyLevel column nullable
    console.log('Making urgencyLevel column nullable...');
    await client.query(`
      ALTER TABLE shipments 
      ALTER COLUMN "urgencyLevel" DROP NOT NULL;
    `);
    console.log('✓ urgencyLevel column is now nullable');

    // Set default value for existing rows
    console.log('Setting default urgencyLevel for existing rows...');
    await client.query(`
      UPDATE shipments 
      SET "urgencyLevel" = 'STANDARD' 
      WHERE "urgencyLevel" IS NULL;
    `);
    console.log('✓ Default urgencyLevel set');

    console.log('\n✅ All done!');

  } catch (error) {
    console.error('Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

makeUrgencyLevelNullable();
