const { Client } = require('pg');

async function addWaybillColumn() {
  const client = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    // Check if column exists
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipments' AND column_name = 'supplierWaybillNo'
    `);
    
    if (checkResult.rows.length > 0) {
      console.log('✅ Column supplierWaybillNo already exists');
    } else {
      console.log('Adding supplierWaybillNo column...');
      await client.query(`
        ALTER TABLE shipments 
        ADD COLUMN "supplierWaybillNo" VARCHAR(100)
      `);
      console.log('✅ Column supplierWaybillNo added successfully');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

addWaybillColumn();
