const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkWeight() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    // Get latest shipment with items
    const result = await client.query(`
      SELECT
        s.id,
        s.code,
        s.weight as shipment_weight,
        (
          SELECT COALESCE(SUM(si.quantity), 0)
          FROM shipment_items si
          WHERE si."shipmentId" = s.id
        ) as "totalQuantity",
        (
          SELECT json_agg(json_build_object(
            'productId', si."productId",
            'quantity', si.quantity,
            'weight', si.weight,
            'unit', si.unit
          ))
          FROM shipment_items si
          WHERE si."shipmentId" = s.id
        ) as items
      FROM shipments s
      ORDER BY s."createdAt" DESC
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
      console.log('No shipments found');
      return;
    }
    
    const shipment = result.rows[0];
    console.log('\n📦 Shipment:', shipment.code);
    console.log('Weight field in shipments table:', shipment.shipment_weight);
    console.log('Total Quantity (SUM of items):', shipment.totalQuantity);
    console.log('\n📋 Items:');
    if (shipment.items) {
      shipment.items.forEach(item => {
        console.log(`  - Quantity: ${item.quantity} ${item.unit}, Weight: ${item.weight || 'NULL'}`);
      });
    }
    
    console.log('\n🔍 Analysis:');
    console.log('If weight shows 2x, check if:');
    console.log('1. Frontend is summing item quantities AND showing shipment.weight');
    console.log('2. shipment.weight is being calculated as SUM of item weights somewhere');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkWeight();
