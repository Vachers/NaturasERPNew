const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addManufacturerColumnsToShipmentItems() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');
    console.log('='.repeat(70));
    console.log('📦 Adding manufacturer columns to shipment_items table');
    console.log('   Spec: incoming-shipment-enhancement');
    console.log('   Task: 6.4 - Add manufacturer fields to product items');
    console.log('   Requirements: 2.3, 10.3, 10.4');
    console.log('='.repeat(70));
    console.log('');

    // Check if shipment_items table exists
    console.log('🔍 Checking if shipment_items table exists...');
    const tableExists = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'shipment_items'
      );
    `);

    if (!tableExists.rows[0].exists) {
      console.error('❌ shipment_items table does not exist!');
      process.exit(1);
    }
    console.log('✅ shipment_items table exists\n');

    // Add manufacturerName column
    console.log('🔄 Adding manufacturerName column...');
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipment_items' 
          AND (column_name = 'manufacturerName' OR column_name = 'manufacturer_name')
        ) THEN
          ALTER TABLE shipment_items ADD COLUMN "manufacturerName" VARCHAR(255);
          RAISE NOTICE 'manufacturerName column added';
        ELSE
          RAISE NOTICE 'manufacturerName column already exists';
        END IF;
      END $$;
    `);
    console.log('✅ manufacturerName column ready\n');

    // Add manufacturerCompany column
    console.log('🔄 Adding manufacturerCompany column...');
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipment_items' 
          AND (column_name = 'manufacturerCompany' OR column_name = 'manufacturer_company')
        ) THEN
          ALTER TABLE shipment_items ADD COLUMN "manufacturerCompany" VARCHAR(255);
          RAISE NOTICE 'manufacturerCompany column added';
        ELSE
          RAISE NOTICE 'manufacturerCompany column already exists';
        END IF;
      END $$;
    `);
    console.log('✅ manufacturerCompany column ready\n');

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
      WHERE table_name = 'shipment_items'
      ORDER BY ordinal_position;
    `);

    console.log('📋 All columns in shipment_items:');
    tableInfo.rows.forEach(col => {
      const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      const isNew = col.column_name === 'manufacturerName' || col.column_name === 'manufacturerCompany';
      const marker = isNew ? '✨' : '  ';
      console.log(`  ${marker} ${col.column_name}: ${col.data_type}${length} ${nullable}${defaultVal}`);
    });

    console.log('\n✅ Manufacturer columns added to shipment_items table successfully!');
    console.log('📝 Summary:');
    console.log('   - manufacturerName column: VARCHAR(255), nullable');
    console.log('   - manufacturerCompany column: VARCHAR(255), nullable');
    console.log('   - Product-level manufacturer information can now be stored independently');
    console.log('');
    console.log('🎯 Requirements satisfied:');
    console.log('   ✅ Requirement 2.3: Manufacturer fields for each Product_Item');
    console.log('   ✅ Requirement 10.3: Manufacturer info can be specified per product');
    console.log('   ✅ Requirement 10.4: Product-level manufacturer info stored independently');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

addManufacturerColumnsToShipmentItems();
