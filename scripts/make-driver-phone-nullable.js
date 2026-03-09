const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function makePhoneNullable() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Make phone column nullable
    await client.query(`
      ALTER TABLE logistics_drivers 
      ALTER COLUMN phone DROP NOT NULL
    `);
    
    console.log('✅ Phone column is now nullable');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await client.end();
  }
}

makePhoneNullable();
