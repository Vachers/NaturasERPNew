const { Client } = require('pg');

async function checkTable() {
  const client = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    // Check if table exists and get columns
    const columnsResult = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'logistics_drivers'
      ORDER BY ordinal_position
    `);
    
    console.log('\n=== logistics_drivers table columns ===');
    columnsResult.rows.forEach(row => {
      console.log(`${row.column_name}: ${row.data_type}`);
    });
    
    // Get sample data
    const dataResult = await client.query('SELECT * FROM logistics_drivers LIMIT 3');
    console.log('\n=== Sample data (first 3 rows) ===');
    console.log(JSON.stringify(dataResult.rows, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkTable();
