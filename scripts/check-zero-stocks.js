const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkZeroStocks() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    const result = await client.query(`
      SELECT 
        s.id,
        s.quantity,
        p.code as product_code,
        p.name as product_name,
        w.name as warehouse_name
      FROM stocks s
      LEFT JOIN products p ON s."productId" = p.id
      LEFT JOIN warehouses w ON s."warehouseId" = w.id
      WHERE s.quantity = 0 OR s.quantity < 0
      ORDER BY s."updatedAt" DESC
      LIMIT 10
    `);
    
    console.log('\n📦 Zero or Negative Stock Records:', result.rows.length);
    console.log('='.repeat(70));
    
    if (result.rows.length > 0) {
      result.rows.forEach(row => {
        console.log(`${row.product_code} - ${row.product_name}`);
        console.log(`  Warehouse: ${row.warehouse_name}`);
        console.log(`  Quantity: ${row.quantity}`);
        console.log('');
      });
      
      console.log('💡 These records should probably be hidden in the UI');
      console.log('   or filtered with WHERE s.quantity > 0');
    } else {
      console.log('✅ No zero or negative stock records found');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkZeroStocks();
