const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkDocuments() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    const result = await client.query(`
      SELECT code, documents
      FROM shipments
      ORDER BY "createdAt" DESC
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
      console.log('No shipments found');
      return;
    }
    
    const shipment = result.rows[0];
    console.log('\n📦 Shipment:', shipment.code);
    console.log('Documents field:', shipment.documents);
    console.log('Type:', typeof shipment.documents);
    
    if (shipment.documents) {
      const docs = typeof shipment.documents === 'string' ? JSON.parse(shipment.documents) : shipment.documents;
      console.log('\n📄 Parsed documents:', docs.length);
      if (docs.length > 0) {
        docs.forEach((doc, i) => {
          console.log(`  ${i + 1}. ${doc.name} (${doc.type})`);
        });
      }
    } else {
      console.log('\n❌ No documents found in this shipment');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkDocuments();
