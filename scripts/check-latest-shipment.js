const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkLatestShipment() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    // Get latest shipment
    const shipmentResult = await client.query(`
      SELECT s.*, c.name as cari_name
      FROM shipments s
      LEFT JOIN cariler c ON s."cariId" = c.id
      ORDER BY s."createdAt" DESC
      LIMIT 1
    `);
    
    if (shipmentResult.rows.length === 0) {
      console.log('No shipments found');
      return;
    }
    
    const shipment = shipmentResult.rows[0];
    console.log('\n📦 Latest Shipment:');
    console.log('ID:', shipment.id);
    console.log('Code:', shipment.code);
    console.log('Type:', shipment.type);
    console.log('Cari ID:', shipment.cariId);
    console.log('Cari Name:', shipment.cari_name);
    console.log('Status:', shipment.status);
    
    // Get items
    const itemsResult = await client.query(`
      SELECT si.*, p.name as product_name
      FROM shipment_items si
      LEFT JOIN products p ON si."productId" = p.id
      WHERE si."shipmentId" = $1
    `, [shipment.id]);
    
    console.log('\n📋 Items:', itemsResult.rows.length);
    itemsResult.rows.forEach(item => {
      console.log(`  - ${item.product_name}: ${item.quantity} ${item.unit}`);
    });
    
    // Check stock movements
    const stockResult = await client.query(`
      SELECT * FROM stock_movements
      WHERE reference = $1
    `, [shipment.code]);
    
    console.log('\n📊 Stock Movements:', stockResult.rows.length);
    
    // Check cari movements
    const cariMovResult = await client.query(`
      SELECT * FROM cari_movements
      WHERE reference = $1
    `, [shipment.code]);
    
    console.log('💰 Cari Movements:', cariMovResult.rows.length);
    
    // Check activities
    const actResult = await client.query(`
      SELECT * FROM account_activities
      WHERE "accountId" = $1
      ORDER BY "createdAt" DESC
      LIMIT 5
    `, [shipment.cariId]);
    
    console.log('📝 Cari Activities:', actResult.rows.length);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkLatestShipment();
