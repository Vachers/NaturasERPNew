const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function checkStocks() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected to database');

    // Check if stocks table exists
    const stocksTable = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'stocks'
      ORDER BY ordinal_position
    `);
    
    console.log('\n=== STOCKS TABLE ===');
    if (stocksTable.rows.length === 0) {
      console.log('❌ stocks table does NOT exist!');
      console.log('\nCreating stocks table...');
      
      await client.query(`
        CREATE TABLE IF NOT EXISTS stocks (
          id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
          "productId" TEXT NOT NULL,
          "warehouseId" TEXT,
          "sectionId" TEXT,
          quantity DECIMAL(15, 3) NOT NULL DEFAULT 0,
          "reservedQuantity" DECIMAL(15, 3) DEFAULT 0,
          "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
          FOREIGN KEY ("productId") REFERENCES products(id) ON DELETE CASCADE
        )
      `);
      
      console.log('✓ stocks table created successfully!');
      
      // Create indexes
      await client.query('CREATE INDEX IF NOT EXISTS idx_stocks_product ON stocks("productId")');
      await client.query('CREATE INDEX IF NOT EXISTS idx_stocks_warehouse ON stocks("warehouseId")');
      console.log('✓ Indexes created');
      
    } else {
      console.log('✓ stocks table exists with columns:');
      stocksTable.rows.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }

    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
}

checkStocks();
