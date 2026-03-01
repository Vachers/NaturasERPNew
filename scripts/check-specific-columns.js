const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkSpecificColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    console.log('Vehicles id column:');
    const vehiclesId = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'vehicles' AND column_name = 'id'
    `);
    console.log(JSON.stringify(vehiclesId.rows, null, 2));
    
    console.log('\nShipments warehouse/vehicle columns:');
    const shipmentsWV = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'shipments' 
      AND (column_name = 'arrivalWarehouseId' OR column_name = 'departureWarehouseId' OR column_name = 'vehicleId')
      ORDER BY column_name
    `);
    console.log(JSON.stringify(shipmentsWV.rows, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkSpecificColumns();
