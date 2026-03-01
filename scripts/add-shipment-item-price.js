const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== ADDING UNIT_PRICE COLUMN TO SHIPMENT_ITEMS ===\n');
    
    // Check if column exists
    const check = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipment_items' AND column_name = 'unit_price'
    `);
    
    if (check.rows.length === 0) {
      console.log('Adding unit_price column...');
      await client.query('ALTER TABLE shipment_items ADD COLUMN unit_price DOUBLE PRECISION DEFAULT 0');
      console.log('✅ unit_price column added');
    } else {
      console.log('⚠️  unit_price column already exists');
    }
    
    // Also add notes column if it doesn't exist
    const checkNotes = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipment_items' AND column_name = 'notes'
    `);
    
    if (checkNotes.rows.length === 0) {
      console.log('Adding notes column...');
      await client.query('ALTER TABLE shipment_items ADD COLUMN notes TEXT');
      console.log('✅ notes column added');
    } else {
      console.log('⚠️  notes column already exists');
    }
    
    // Also add weight column if it doesn't exist
    const checkWeight = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipment_items' AND column_name = 'weight'
    `);
    
    if (checkWeight.rows.length === 0) {
      console.log('Adding weight column...');
      await client.query('ALTER TABLE shipment_items ADD COLUMN weight DOUBLE PRECISION DEFAULT 0');
      console.log('✅ weight column added');
    } else {
      console.log('⚠️  weight column already exists');
    }
    
    console.log('\n=== VERIFICATION ===\n');
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'shipment_items' 
      ORDER BY ordinal_position
    `);
    
    console.log('shipment_items table columns:');
    result.rows.forEach(r => {
      console.log(`  - ${r.column_name}: ${r.data_type}`);
    });
    
    await client.end();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
