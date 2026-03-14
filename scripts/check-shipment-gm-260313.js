const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkShipment() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    console.log('🔍 Checking shipment GM-260313-8YV...\n');
    
    // Get shipment
    const result = await client.query(`
      SELECT 
        id, code, type, status, weight, 
        "supplierWeighbridge", "naturasWeighbridge",
        documents, "createdAt"
      FROM shipments 
      WHERE code = 'GM-260313-8YV'
    `);
    
    if (result.rows.length === 0) {
      console.log('❌ Shipment not found');
      return;
    }
    
    const shipment = result.rows[0];
    
    console.log('📦 Shipment Details:');
    console.log('   Code:', shipment.code);
    console.log('   Type:', shipment.type);
    console.log('   Status:', shipment.status);
    console.log('   Weight:', shipment.weight);
    console.log('   Supplier Weighbridge:', shipment.supplierWeighbridge);
    console.log('   Naturas Weighbridge:', shipment.naturasWeighbridge);
    console.log('\n📄 Documents:');
    console.log('   Type:', typeof shipment.documents);
    console.log('   Value:', shipment.documents);
    
    if (shipment.documents) {
      const docs = typeof shipment.documents === 'string' 
        ? JSON.parse(shipment.documents) 
        : shipment.documents;
      console.log('   Count:', docs.length);
      docs.forEach((doc, i) => {
        console.log(`\n   Document ${i + 1}:`);
        console.log('     Name:', doc.name);
        console.log('     Type:', doc.type);
        console.log('     URL:', doc.url);
      });
    }
    
    // Get items
    const itemsResult = await client.query(`
      SELECT "productId", quantity, unit, unit_price, has_vat, vat_rate
      FROM shipment_items 
      WHERE "shipmentId" = $1
    `, [shipment.id]);
    
    console.log('\n📦 Items:');
    itemsResult.rows.forEach((item, i) => {
      console.log(`   Item ${i + 1}:`);
      console.log('     Quantity:', item.quantity);
      console.log('     Unit Price:', item.unit_price);
      console.log('     Has VAT:', item.has_vat);
      console.log('     VAT Rate:', item.vat_rate);
      
      const subtotal = item.quantity * (item.unit_price || 0);
      const vatAmount = item.has_vat ? subtotal * (item.vat_rate / 100) : 0;
      const total = subtotal + vatAmount;
      
      console.log('     Subtotal:', subtotal.toFixed(2));
      console.log('     VAT Amount:', vatAmount.toFixed(2));
      console.log('     Total with VAT:', total.toFixed(2));
    });
    
    // Get cari movements
    const cariMovResult = await client.query(`
      SELECT type, amount, description, reference
      FROM cari_movements 
      WHERE reference = $1
    `, [shipment.code]);
    
    console.log('\n💰 Cari Movements:');
    cariMovResult.rows.forEach((mov, i) => {
      console.log(`   Movement ${i + 1}:`);
      console.log('     Type:', mov.type);
      console.log('     Amount:', mov.amount);
      console.log('     Description:', mov.description);
    });
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

checkShipment();
