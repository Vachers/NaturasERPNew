const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function fixTable() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check current structure
    const columns = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'product_types'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Current columns:', columns.rows.map(r => r.column_name).join(', '));

    // Remove categoryId column if exists (not needed)
    console.log('\n🔄 Removing categoryId column if exists...');
    await client.query(`
      ALTER TABLE product_types 
      DROP COLUMN IF EXISTS "categoryId";
    `);
    console.log('✅ Column removed\n');

    // Verify final structure
    const finalColumns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_types'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Final table structure:');
    console.log('─'.repeat(80));
    finalColumns.rows.forEach(row => {
      console.log(`${row.column_name.padEnd(30)} ${row.data_type.padEnd(20)} ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    console.log('─'.repeat(80));

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

fixTable();
