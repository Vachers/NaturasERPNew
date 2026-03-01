const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== ADDING PRICE AND COST COLUMNS ===\n');
    
    // Check if columns exist
    const checkPrice = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'products' AND column_name = 'price'
    `);
    
    const checkCost = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'products' AND column_name = 'cost'
    `);
    
    if (checkPrice.rows.length === 0) {
      console.log('Adding price column...');
      await client.query('ALTER TABLE products ADD COLUMN price DOUBLE PRECISION DEFAULT 0');
      console.log('✅ Price column added');
    } else {
      console.log('⚠️  Price column already exists');
    }
    
    if (checkCost.rows.length === 0) {
      console.log('Adding cost column...');
      await client.query('ALTER TABLE products ADD COLUMN cost DOUBLE PRECISION DEFAULT 0');
      console.log('✅ Cost column added');
    } else {
      console.log('⚠️  Cost column already exists');
    }
    
    console.log('\n=== VERIFICATION ===\n');
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'products' AND column_name IN ('price', 'cost')
    `);
    
    result.rows.forEach(r => {
      console.log(`  ✅ ${r.column_name}: ${r.data_type}`);
    });
    
    await client.end();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
