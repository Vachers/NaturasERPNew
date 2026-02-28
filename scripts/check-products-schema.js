const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkSchema() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected to database');

    // Check if products table exists
    const productsTable = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'products'
      ORDER BY ordinal_position
    `);
    
    console.log('\n=== PRODUCTS TABLE ===');
    if (productsTable.rows.length === 0) {
      console.log('❌ products table does NOT exist!');
    } else {
      console.log('✓ products table exists with columns:');
      productsTable.rows.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }

    // Check if product_types table exists
    const typesTable = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_types'
      ORDER BY ordinal_position
    `);
    
    console.log('\n=== PRODUCT_TYPES TABLE ===');
    if (typesTable.rows.length === 0) {
      console.log('❌ product_types table does NOT exist!');
    } else {
      console.log('✓ product_types table exists with columns:');
      typesTable.rows.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }

    // Check if product_categories table exists
    const categoriesTable = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_categories'
      ORDER BY ordinal_position
    `);
    
    console.log('\n=== PRODUCT_CATEGORIES TABLE ===');
    if (categoriesTable.rows.length === 0) {
      console.log('❌ product_categories table does NOT exist!');
    } else {
      console.log('✓ product_categories table exists with columns:');
      categoriesTable.rows.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }

    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
}

checkSchema();
