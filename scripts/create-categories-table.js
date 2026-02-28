const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function createTable() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    console.log('🔄 Creating product_categories table...');
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS product_categories (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        name TEXT NOT NULL,
        code TEXT,
        description TEXT,
        "parentId" TEXT,
        "sortOrder" INTEGER DEFAULT 0,
        "isActive" BOOLEAN DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        FOREIGN KEY ("parentId") REFERENCES product_categories(id) ON DELETE SET NULL
      );
    `);
    
    console.log('✅ Table created successfully\n');

    // Create indexes
    console.log('🔄 Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_product_categories_parent ON product_categories("parentId");
      CREATE INDEX IF NOT EXISTS idx_product_categories_code ON product_categories(code);
      CREATE INDEX IF NOT EXISTS idx_product_categories_active ON product_categories("isActive");
    `);
    console.log('✅ Indexes created successfully\n');

    // Verify
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_categories'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Table structure:');
    console.log('─'.repeat(80));
    columns.rows.forEach(row => {
      console.log(`${row.column_name.padEnd(30)} ${row.data_type.padEnd(20)} ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    console.log('─'.repeat(80));

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

createTable();
