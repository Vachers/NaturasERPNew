const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function fixProductsId() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected to database');

    // Add DEFAULT value for id column
    console.log('\nAdding DEFAULT gen_random_uuid() to products.id column...');
    await client.query(`
      ALTER TABLE products 
      ALTER COLUMN id SET DEFAULT gen_random_uuid()::text
    `);
    console.log('✓ products.id now has DEFAULT gen_random_uuid()::text');

    // Do the same for product_types
    console.log('\nAdding DEFAULT gen_random_uuid() to product_types.id column...');
    await client.query(`
      ALTER TABLE product_types 
      ALTER COLUMN id SET DEFAULT gen_random_uuid()::text
    `);
    console.log('✓ product_types.id now has DEFAULT gen_random_uuid()::text');

    // Do the same for product_categories
    console.log('\nAdding DEFAULT gen_random_uuid() to product_categories.id column...');
    await client.query(`
      ALTER TABLE product_categories 
      ALTER COLUMN id SET DEFAULT gen_random_uuid()::text
    `);
    console.log('✓ product_categories.id now has DEFAULT gen_random_uuid()::text');

    console.log('\n✅ All tables fixed successfully!');
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
}

fixProductsId();
