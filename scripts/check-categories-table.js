const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkTable() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check if table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'product_categories'
      );
    `);

    if (!tableCheck.rows[0].exists) {
      console.log('❌ Table "product_categories" does not exist\n');
      
      // List all tables
      const tables = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name;
      `);
      
      console.log('📋 Available tables:');
      tables.rows.forEach(row => console.log(`  - ${row.table_name}`));
      
      await client.end();
      return;
    }

    console.log('✅ Table "product_categories" exists\n');

    // Get table structure
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'product_categories'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Table structure:');
    console.log('─'.repeat(80));
    columns.rows.forEach(row => {
      console.log(`${row.column_name.padEnd(30)} ${row.data_type.padEnd(20)} ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    console.log('─'.repeat(80));

    // Get row count
    const count = await client.query('SELECT COUNT(*) as count FROM product_categories');
    console.log(`\nTotal rows: ${count.rows[0].count}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

checkTable();
