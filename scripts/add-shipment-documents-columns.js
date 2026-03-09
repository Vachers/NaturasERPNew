const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function addShipmentDocumentsColumns() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Adding documents column to shipments table...');
    
    // Add documents column (JSONB array to store multiple document URLs)
    await client.query(`
      ALTER TABLE shipments 
      ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb;
    `);
    
    console.log('✅ Documents column added successfully');
    
    // Verify
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'shipments' 
      AND column_name = 'documents';
    `);
    
    console.log('📋 Verification:', result.rows);
    console.log('📝 Column structure: documents (JSONB array)');
    console.log('📝 Example: [{"url": "https://...", "name": "invoice.pdf", "type": "invoice", "uploadedAt": "2024-01-01"}]');
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

addShipmentDocumentsColumns();
