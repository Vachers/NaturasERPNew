const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkShipmentData() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check shipment
    const shipment = await client.query(`
      SELECT * FROM shipments 
      WHERE id = '7efdae61-3ec7-4ea2-b060-3159f63f4eb3'
    `);
    
    console.log('📦 SHIPMENT DATA:');
    console.log('Status:', shipment.rows[0]?.status);
    console.log('Cari ID:', shipment.rows[0]?.cari_id);
    console.log('Weight:', shipment.rows[0]?.weight);
    console.log('Documents:', shipment.rows[0]?.documents);
    console.log('Vehicle Info:', shipment.rows[0]?.vehicle_info);
    console.log('\n');

    // Check shipment items
    const items = await client.query(`
      SELECT * FROM shipment_items 
      WHERE shipment_id = '7efdae61-3ec7-4ea2-b060-3159f63f4eb3'
    `);
    
    console.log('📋 SHIPMENT ITEMS:');
    items.rows.forEach((item, i) => {
      console.log(`Item ${i + 1}:`);
      console.log('  Product ID:', item.product_id);
      console.log('  Quantity:', item.quantity);
      console.log('  Unit:', item.unit);
    });
    console.log('\n');

    // Check costs
    const costs = await client.query(`
      SELECT * FROM shipment_costs 
      WHERE shipment_id = '7efdae61-3ec7-4ea2-b060-3159f63f4eb3'
    `);
    
    console.log('💰 COSTS:', costs.rows.length, 'records');
    console.log('\n');

    // Check timeline
    const timeline = await client.query(`
      SELECT * FROM shipment_timeline 
      WHERE shipment_id = '7efdae61-3ec7-4ea2-b060-3159f63f4eb3'
    `);
    
    console.log('⏱️ TIMELINE:', timeline.rows.length, 'records');
    console.log('\n');

    // Check cari account
    if (shipment.rows[0]?.cari_id) {
      const cari = await client.query(`
        SELECT id, name FROM cariler 
        WHERE id = $1
      `, [shipment.rows[0].cari_id]);
      
      console.log('👤 CARI ACCOUNT:');
      console.log('Name:', cari.rows[0]?.name || 'NOT FOUND');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

checkShipmentData();
