const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function addDriverPhoneColumn() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Adding driverPhone column to shipments table...');
    
    // Add driverPhone column
    await client.query(`
      ALTER TABLE shipments 
      ADD COLUMN IF NOT EXISTS "driverPhone" VARCHAR(20);
    `);
    
    console.log('✅ Column added successfully');
    
    // Verify
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'shipments' 
      AND column_name = 'driverPhone';
    `);
    
    console.log('📋 Verification:', result.rows);
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

addDriverPhoneColumn();
