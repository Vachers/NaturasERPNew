const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function fixColumn() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check current structure
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'products'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Current products table structure:');
    console.log('─'.repeat(80));
    columns.rows.forEach(row => {
      console.log(`${row.column_name.padEnd(30)} ${row.data_type.padEnd(20)} ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    console.log('─'.repeat(80));

    // Make code column nullable
    console.log('\n🔄 Making code column nullable...');
    await client.query(`
      ALTER TABLE products 
      ALTER COLUMN code DROP NOT NULL;
    `);
    console.log('✅ Column updated\n');

    // Verify
    const finalColumns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'products' AND column_name = 'code';
    `);

    console.log('📋 Verification:');
    console.log(`code column is now: ${finalColumns.rows[0].is_nullable === 'YES' ? 'NULLABLE' : 'NOT NULL'}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

fixColumn();
