const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function fixCarilerId() {
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    console.log('Checking cariler table id column...');
    
    // Check current column definition
    const checkResult = await client.query(`
      SELECT column_name, column_default, data_type
      FROM information_schema.columns
      WHERE table_name = 'cariler' AND column_name = 'id'
    `);
    
    console.log('Current id column:', checkResult.rows[0]);
    
    if (!checkResult.rows[0] || !checkResult.rows[0].column_default || !checkResult.rows[0].column_default.includes('gen_random_uuid')) {
      console.log('Fixing id column to have DEFAULT gen_random_uuid()::text...');
      
      await client.query(`
        ALTER TABLE cariler 
        ALTER COLUMN id SET DEFAULT gen_random_uuid()::text
      `);
      
      console.log('✅ Fixed cariler.id column');
    } else {
      console.log('✅ cariler.id already has DEFAULT UUID');
    }
    
    // Verify
    const verifyResult = await client.query(`
      SELECT column_name, column_default
      FROM information_schema.columns
      WHERE table_name = 'cariler' AND column_name = 'id'
    `);
    
    console.log('After fix:', verifyResult.rows[0]);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

fixCarilerId();
