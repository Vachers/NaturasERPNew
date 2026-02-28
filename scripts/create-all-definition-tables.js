const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function createTables() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // 1. Product Types
    console.log('🔄 Creating product_types table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS product_types (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        name TEXT NOT NULL,
        code TEXT,
        description TEXT,
        "isActive" BOOLEAN DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    console.log('✅ product_types created\n');

    // 2. Warehouse Sections
    console.log('🔄 Creating warehouse_sections table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS warehouse_sections (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        "warehouseId" TEXT NOT NULL,
        name TEXT NOT NULL,
        code TEXT,
        description TEXT,
        capacity DECIMAL(10,2),
        "currentLoad" DECIMAL(10,2) DEFAULT 0,
        "isActive" BOOLEAN DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        FOREIGN KEY ("warehouseId") REFERENCES warehouses(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ warehouse_sections created\n');

    // Create indexes
    console.log('🔄 Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_product_types_code ON product_types(code);
      CREATE INDEX IF NOT EXISTS idx_product_types_active ON product_types("isActive");
      CREATE INDEX IF NOT EXISTS idx_warehouse_sections_warehouse ON warehouse_sections("warehouseId");
      CREATE INDEX IF NOT EXISTS idx_warehouse_sections_code ON warehouse_sections(code);
    `);
    console.log('✅ Indexes created\n');

    // Verify all tables
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('product_categories', 'product_types', 'warehouse_sections')
      ORDER BY table_name;
    `);

    console.log('📋 Created tables:');
    tables.rows.forEach(row => console.log(`  ✅ ${row.table_name}`));

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await client.end();
  }
}

createTables();
