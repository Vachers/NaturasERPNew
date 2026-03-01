const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addManufacturerColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check if products table exists
    console.log('🔍 Checking if products table exists...');
    const tableExists = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'products'
      );
    `);

    if (!tableExists.rows[0].exists) {
      console.error('❌ products table does not exist!');
      process.exit(1);
    }
    console.log('✅ products table exists\n');

    // Add manufacturer_name column
    console.log('🔄 Adding manufacturer_name column...');
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'products' AND column_name = 'manufacturer_name'
        ) THEN
          ALTER TABLE products ADD COLUMN manufacturer_name VARCHAR(255);
          RAISE NOTICE 'manufacturer_name column added';
        ELSE
          RAISE NOTICE 'manufacturer_name column already exists';
        END IF;
      END $$;
    `);
    console.log('✅ manufacturer_name column ready\n');

    // Add manufacturer_company column
    console.log('🔄 Adding manufacturer_company column...');
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'products' AND column_name = 'manufacturer_company'
        ) THEN
          ALTER TABLE products ADD COLUMN manufacturer_company VARCHAR(255);
          RAISE NOTICE 'manufacturer_company column added';
        ELSE
          RAISE NOTICE 'manufacturer_company column already exists';
        END IF;
      END $$;
    `);
    console.log('✅ manufacturer_company column ready\n');

    // Create index on manufacturer_company for query performance
    console.log('🔄 Creating index on manufacturer_company...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_products_manufacturer_company 
      ON products(manufacturer_company);
    `);
    console.log('✅ Index created\n');

    // Verify the changes
    console.log('🔍 Verifying table structure...');
    const tableInfo = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        character_maximum_length,
        is_nullable,
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'products' 
        AND column_name IN ('manufacturer_name', 'manufacturer_company')
      ORDER BY ordinal_position;
    `);

    console.log('📋 Manufacturer columns:');
    tableInfo.rows.forEach(col => {
      const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      console.log(`  ✅ ${col.column_name}: ${col.data_type}${length} ${nullable}${defaultVal}`);
    });

    // Verify index
    console.log('\n🔍 Verifying index...');
    const indexes = await client.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'products' 
        AND indexname = 'idx_products_manufacturer_company';
    `);

    if (indexes.rows.length > 0) {
      console.log('📋 Index:');
      indexes.rows.forEach(idx => {
        console.log(`  ✅ ${idx.indexname}`);
      });
    } else {
      console.log('⚠️  Index not found');
    }

    console.log('\n✅ Manufacturer columns added to products table successfully!');
    console.log('📝 Summary:');
    console.log('   - manufacturer_name column: VARCHAR(255), nullable');
    console.log('   - manufacturer_company column: VARCHAR(255), nullable');
    console.log('   - Index on manufacturer_company for query performance');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

addManufacturerColumns();
