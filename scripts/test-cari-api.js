const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== TESTING CARI API QUERY ===\n');
    
    // Simulate the API query for TEDARIKCI
    const type = 'TEDARIKCI';
    const query = `
      SELECT 
        c.*,
        (SELECT COUNT(*) FROM cari_movements WHERE "cariId" = c.id) as "movementCount",
        (SELECT COUNT(*) FROM shipments WHERE "cariId" = c.id) as "shipmentCount",
        (SELECT COUNT(*) FROM documents WHERE "cariId" = c.id) as "documentCount"
      FROM cariler c
      WHERE c.type = $1
      ORDER BY c."createdAt" DESC
      LIMIT 50
    `;
    
    const result = await client.query(query, [type]);
    
    console.log(`Query: SELECT * FROM cariler WHERE type = '${type}'`);
    console.log(`Results: ${result.rows.length} accounts found\n`);
    
    if (result.rows.length > 0) {
      console.log('✅ API will return these accounts:\n');
      result.rows.forEach(row => {
        console.log(`  - ${row.code} | ${row.name} | Active: ${row.isActive}`);
      });
    } else {
      console.log('❌ No accounts found!');
    }
    
    console.log('\n=== TESTING MUSTERI QUERY ===\n');
    
    // Test MUSTERI query
    const musteriResult = await client.query(query, ['MUSTERI']);
    console.log(`Query: SELECT * FROM cariler WHERE type = 'MUSTERI'`);
    console.log(`Results: ${musteriResult.rows.length} accounts found`);
    
    await client.end();
    console.log('\n✅ Test complete!');
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
