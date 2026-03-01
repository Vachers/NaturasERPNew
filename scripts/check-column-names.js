const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkColumnNames() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    console.log('Vehicles table columns:');
    const vehiclesColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'vehicles' 
      ORDER BY ordinal_position
    `);
    vehiclesColumns.rows.forEach(r => console.log('  -', r.column_name));
    
    console.log('\nShipments table new columns (containing warehouse, payment, vehicle, manufacturer, invoice, tax, shipping):');
    const shipmentsColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipments' 
      AND (
        column_name ILIKE '%warehouse%' OR 
        column_name ILIKE '%payment%' OR 
        column_name ILIKE '%vehicle%' OR
        column_name ILIKE '%manufacturer%' OR
        column_name ILIKE '%invoice%' OR
        column_name ILIKE '%tax%' OR
        column_name ILIKE '%shipping%'
      )
      ORDER BY column_name
    `);
    shipmentsColumns.rows.forEach(r => console.log('  -', r.column_name));
    
    console.log('\nProducts table manufacturer columns:');
    const productsColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'products' 
      AND column_name LIKE '%manufacturer%'
      ORDER BY column_name
    `);
    productsColumns.rows.forEach(r => console.log('  -', r.column_name));
    
    console.log('\nProducts table manufacturer indexes:');
    const productsIndexes = await client.query(`
      SELECT indexname 
      FROM pg_indexes 
      WHERE tablename = 'products' 
      AND indexname LIKE '%manufacturer%'
      ORDER BY indexname
    `);
    if (productsIndexes.rows.length > 0) {
      productsIndexes.rows.forEach(r => console.log('  -', r.indexname));
    } else {
      console.log('  - (none found)');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkColumnNames();
