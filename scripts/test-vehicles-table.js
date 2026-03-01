const { Client } = require('pg');
const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkTable() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log('✅ Connected to database');
    
    // Check if vehicles table exists with new structure
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'vehicles' 
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Vehicles table columns:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type}`);
    });
    
    // Check if there are any sample records
    const countResult = await client.query('SELECT COUNT(*) as count FROM vehicles');
    console.log(`\n📊 Total vehicles in table: ${countResult.rows[0].count}`);
    
    // Get a sample record if exists
    const sampleResult = await client.query('SELECT * FROM vehicles LIMIT 1');
    if (sampleResult.rows.length > 0) {
      console.log('\n📝 Sample record:');
      console.log(JSON.stringify(sampleResult.rows[0], null, 2));
    }
    
    await client.end();
    console.log('\n✅ Test completed successfully');
  } catch (error) {
    console.error('❌ Error:', error.message);
    await client.end();
    process.exit(1);
  }
}

checkTable();
