const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== TESTING PRODUCTS API QUERY ===\n');
    
    // Simulate the API query
    const limit = 200;
    const page = 1;
    const pageSize = 50;
    
    const productsQuery = `
      SELECT 
        p.*,
        COALESCE(SUM(s.quantity), 0) as "currentStock",
        w.name as "warehouseName",
        s.location as "warehouseLocation"
      FROM products p
      LEFT JOIN stocks s ON s."productId" = p.id
      LEFT JOIN warehouses w ON s."warehouseId" = w.id
      GROUP BY p.id, w.name, s.location
      ORDER BY p."createdAt" DESC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await client.query(productsQuery, [limit, (page - 1) * pageSize]);
    
    console.log(`Query returned ${result.rows.length} products\n`);
    
    if (result.rows.length > 0) {
      console.log('Sample products:');
      result.rows.slice(0, 5).forEach(p => {
        console.log(`  - ${p.code} | ${p.name} | ${p.unit} | ${p.price} ₺ | Stock: ${p.currentStock}`);
      });
      
      console.log('\n=== FORMATTED API RESPONSE ===\n');
      const formatted = result.rows.slice(0, 3).map(product => ({
        id: product.id,
        code: product.code,
        name: product.name,
        category: product.category,
        unit: product.unit,
        unitPrice: parseFloat(product.price || 0),
        cost: parseFloat(product.cost || 0),
        description: product.description,
        isActive: product.isActive,
        currentStock: parseFloat(product.currentStock || 0),
        warehouseLocation: product.warehouseName 
          ? `${product.warehouseName}${product.warehouseSectionName ? ' - ' + product.warehouseSectionName : ''}`
          : undefined,
      }));
      
      console.log(JSON.stringify(formatted, null, 2));
    } else {
      console.log('❌ No products found!');
    }
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    await client.end();
    process.exit(1);
  }
})();
