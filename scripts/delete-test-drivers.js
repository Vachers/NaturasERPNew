const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function deleteTestDrivers() {
  const client = await pool.connect();
  
  try {
    console.log('🗑️  Deleting all test drivers...');
    
    const result = await client.query(`
      DELETE FROM logistics_drivers
      RETURNING id, full_name;
    `);
    
    console.log(`✅ Deleted ${result.rowCount} drivers`);
    result.rows.forEach(row => {
      console.log(`   - ${row.full_name} (${row.id})`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

deleteTestDrivers();
