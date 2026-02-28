const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function testProductCreate() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected to database');

    // Test product creation
    const testProduct = {
      name: 'Test Ürün',
      code: `TEST-${Date.now()}`,
      category: null,
      categoryId: null,
      typeId: null,
      unit: 'KG',
      description: 'Test açıklama',
      brand: 'Test Marka'
    };

    console.log('\nInserting test product...');
    console.log('Data:', testProduct);

    const result = await client.query(
      `INSERT INTO products (name, code, category, "categoryId", "typeId", unit, description, brand, "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW()) RETURNING *`,
      [
        testProduct.name,
        testProduct.code,
        testProduct.category,
        testProduct.categoryId,
        testProduct.typeId,
        testProduct.unit,
        testProduct.description,
        testProduct.brand
      ]
    );

    console.log('\n✓ Product created successfully!');
    console.log('Created product:', result.rows[0]);

    // Clean up - delete test product
    await client.query('DELETE FROM products WHERE code LIKE $1', ['TEST-%']);
    console.log('\n✓ Test product cleaned up');

    await client.end();
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('Stack:', error.stack);
    await client.end();
    process.exit(1);
  }
}

testProductCreate();
