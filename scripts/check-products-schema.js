const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'products' 
      ORDER BY ordinal_position
    `);
    
    console.log('=== PRODUCTS TABLE SCHEMA ===\n');
    result.rows.forEach(r => {
      console.log(`  - ${r.column_name}: ${r.data_type}`);
    });
    
    console.log('\n=== SAMPLE DATA ===\n');
    const data = await client.query('SELECT * FROM products LIMIT 3');
    console.log(`Found ${data.rows.length} products`);
    if (data.rows.length > 0) {
      console.log(JSON.stringify(data.rows[0], null, 2));
    }
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
