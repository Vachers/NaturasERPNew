const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    // Check products table
    const result = await client.query('SELECT id, code, name, unit, price, "isActive" FROM products LIMIT 20');
    
    console.log('=== PRODUCTS IN DATABASE ===');
    console.log('Total products:', result.rows.length);
    console.log('');
    
    if (result.rows.length > 0) {
      result.rows.forEach(row => {
        console.log(`- ${row.code} | ${row.name} | ${row.unit} | ${row.price} ₺ | Active: ${row.isActive}`);
      });
    } else {
      console.log('No products found in database!');
    }
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
