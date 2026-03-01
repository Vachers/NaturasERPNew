const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkShipmentItemsSchema() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check shipment_items table structure
    console.log('🔍 Checking shipment_items table structure...\n');
    const columns = await client.query(`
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

    console.log('📋 Current columns in shipment_items:');
    columns.rows.forEach(col => {
      const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      console.log(`  - ${col.column_name}: ${col.data_type}${length} ${nullable}${defaultVal}`);
    });

    // Check if manufacturer columns exist
    const hasManufacturerName = columns.rows.some(col => col.column_name === 'manufacturerName' || col.column_name === 'manufacturer_name');
    const hasManufacturerCompany = columns.rows.some(col => col.column_name === 'manufacturerCompany' || col.column_name === 'manufacturer_company');

    console.log('\n📊 Manufacturer columns status:');
    console.log(`  ${hasManufacturerName ? '✅' : '❌'} manufacturerName column`);
    console.log(`  ${hasManufacturerCompany ? '✅' : '❌'} manufacturerCompany column`);

    if (!hasManufacturerName || !hasManufacturerCompany) {
      console.log('\n⚠️  Manufacturer columns are MISSING from shipment_items table!');
      console.log('   These columns need to be added to support Requirement 2.3, 10.3, 10.4');
    } else {
      console.log('\n✅ Manufacturer columns exist in shipment_items table');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

checkShipmentItemsSchema();
