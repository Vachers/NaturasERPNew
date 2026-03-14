const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkLatestShipmentDocuments() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    console.log('🔍 Checking latest shipment documents...\n');
    
    // Get latest shipment
    const result = await client.query(`
      SELECT id, code, type, status, documents, "createdAt"
      FROM shipments 
      ORDER BY "createdAt" DESC 
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
      console.log('❌ No shipments found in database');
      return;
    }
    
    const shipment = result.rows[0];
    
    console.log('📦 Latest Shipment:');
    console.log('   ID:', shipment.id);
    console.log('   Code:', shipment.code);
    console.log('   Type:', shipment.type);
    console.log('   Status:', shipment.status);
    console.log('   Created:', shipment.createdAt);
    console.log('\n📄 Documents Field:');
    console.log('   Type:', typeof shipment.documents);
    console.log('   Value:', shipment.documents);
    
    if (shipment.documents) {
      const docs = typeof shipment.documents === 'string' 
        ? JSON.parse(shipment.documents) 
        : shipment.documents;
      
      console.log('\n📋 Parsed Documents:');
      console.log('   Count:', docs.length);
      
      if (docs.length > 0) {
        docs.forEach((doc, index) => {
          console.log(`\n   Document ${index + 1}:`);
          console.log('     Name:', doc.name);
          console.log('     Type:', doc.type);
          console.log('     URL:', doc.url);
          console.log('     Size:', doc.size);
          console.log('     Uploaded:', doc.uploadedAt);
        });
      } else {
        console.log('   ⚠️  Documents array is empty');
      }
    } else {
      console.log('   ⚠️  Documents field is NULL or empty');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

checkLatestShipmentDocuments();
