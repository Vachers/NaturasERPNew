const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    console.log('🔄 Adding missing columns to products table...');
    
    await client.query(`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS "categoryId" TEXT,
      ADD COLUMN IF NOT EXISTS "typeId" TEXT,
      ADD COLUMN IF NOT EXISTS brand TEXT;
    `);
    
    console.log('✅ Columns added successfully\n');

    // Add foreign keys
    console.log('🔄 Adding foreign key constraints...');
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_products_category'
        ) THEN
          ALTER TABLE products 
          ADD CONSTRAINT fk_products_category 
          FOREIGN KEY ("categoryId") REFERENCES product_categories(id) ON DELETE SET NULL;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_products_type'
        ) THEN
          ALTER TABLE products 
          ADD CONSTRAINT fk_products_type 
          FOREIGN KEY ("typeId") REFERENCES product_types(id) ON DELETE SET NULL;
        END IF;
      END $$;
    `);
    console.log('✅ Foreign keys added\n');

    // Verify
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'products'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Updated table structure:');
    console.log('─'.repeat(80));
    columns.rows.forEach(row => {
      console.log(`${row.column_name.padEnd(30)} ${row.data_type.padEnd(20)} ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    console.log('─'.repeat(80));

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

addColumns();
