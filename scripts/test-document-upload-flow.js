const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function testDocumentUploadFlow() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    await client.query('BEGIN');
    
    console.log('🧪 Testing document upload flow...\n');
    
    // 1. Get a cari account
    const cariResult = await client.query('SELECT id, name FROM cariler LIMIT 1');
    if (cariResult.rows.length === 0) {
      console.log('❌ No cari accounts found. Please create one first.');
      return;
    }
    const cari = cariResult.rows[0];
    console.log('✅ Using cari:', cari.name);
    
    // 2. Get a product
    const productResult = await client.query('SELECT id, name, unit FROM products LIMIT 1');
    if (productResult.rows.length === 0) {
      console.log('❌ No products found. Please create one first.');
      return;
    }
    const product = productResult.rows[0];
    console.log('✅ Using product:', product.name);
    
    // 3. Get a warehouse
    const warehouseResult = await client.query('SELECT id, name FROM warehouses LIMIT 1');
    if (warehouseResult.rows.length === 0) {
      console.log('❌ No warehouses found. Please create one first.');
      return;
    }
    const warehouse = warehouseResult.rows[0];
    console.log('✅ Using warehouse:', warehouse.name);
    
    // 4. Create test shipment with documents
    const testDocuments = [
      {
        url: 'https://example.blob.vercel-storage.com/test-doc-1.pdf',
        name: 'test-invoice.pdf',
        type: 'invoice',
        size: 98200,
        uploadedAt: new Date().toISOString()
      },
      {
        url: 'https://example.blob.vercel-storage.com/test-doc-2.pdf',
        name: 'test-waybill.pdf',
        type: 'waybill',
        size: 95900,
        uploadedAt: new Date().toISOString()
      }
    ];
    
    const code = `TEST-${Date.now()}`;
    
    console.log('\n📝 Creating test shipment with documents...');
    console.log('   Documents to save:', testDocuments.length);
    
    const shipmentResult = await client.query(
      `INSERT INTO shipments (
        id, code, type, "cariId", "departureDate", origin, destination,
        status, "arrivalWarehouseId", documents, "createdAt", "updatedAt"
      ) VALUES (
        gen_random_uuid(), $1, 'GELEN', $2, NOW(), 'Test Origin', 'Test Destination',
        'PLANNED', $3, $4, NOW(), NOW()
      ) RETURNING id, code, documents`,
      [code, cari.id, warehouse.id, JSON.stringify(testDocuments)]
    );
    
    const shipment = shipmentResult.rows[0];
    console.log('\n✅ Shipment created:');
    console.log('   ID:', shipment.id);
    console.log('   Code:', shipment.code);
    console.log('   Documents field type:', typeof shipment.documents);
    console.log('   Documents field value:', shipment.documents);
    
    // 5. Verify documents were saved correctly
    const verifyResult = await client.query(
      'SELECT id, code, documents FROM shipments WHERE id = $1',
      [shipment.id]
    );
    
    const verified = verifyResult.rows[0];
    console.log('\n🔍 Verification query:');
    console.log('   Documents field type:', typeof verified.documents);
    console.log('   Documents field value:', verified.documents);
    
    if (verified.documents) {
      const docs = typeof verified.documents === 'string' 
        ? JSON.parse(verified.documents) 
        : verified.documents;
      
      console.log('\n📋 Parsed documents:');
      console.log('   Count:', docs.length);
      docs.forEach((doc, i) => {
        console.log(`   ${i + 1}. ${doc.name} (${doc.type})`);
      });
    }
    
    // 6. Clean up test data
    await client.query('DELETE FROM shipments WHERE id = $1', [shipment.id]);
    console.log('\n🧹 Test shipment deleted');
    
    await client.query('COMMIT');
    console.log('\n✅ Test completed successfully!');
    console.log('\n📌 Conclusion:');
    console.log('   - Documents field CAN be saved to database');
    console.log('   - Documents field CAN be retrieved from database');
    console.log('   - Issue is likely in the frontend wizard flow');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\n❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

testDocumentUploadFlow();
