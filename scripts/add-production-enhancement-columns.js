const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function addProductionEnhancementColumns() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Adding production enhancement columns...\n');
    
    await client.query('BEGIN');
    
    // 1. Add automation recipe reference
    console.log('📋 Adding automationRecipeId column...');
    await client.query(`
      ALTER TABLE productions 
      ADD COLUMN IF NOT EXISTS "automationRecipeId" TEXT
    `);
    console.log('   ✅ automationRecipeId added');
    
    // 2. Add output product tracking
    console.log('📦 Adding output product columns...');
    await client.query(`
      ALTER TABLE productions 
      ADD COLUMN IF NOT EXISTS "outputProductId" TEXT,
      ADD COLUMN IF NOT EXISTS "outputProductName" TEXT,
      ADD COLUMN IF NOT EXISTS "plannedOutputQuantity" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "actualOutputQuantity" DOUBLE PRECISION
    `);
    console.log('   ✅ Output product columns added');
    
    // 3. Add lab values for output
    console.log('🧪 Adding output lab values columns...');
    await client.query(`
      ALTER TABLE productions 
      ADD COLUMN IF NOT EXISTS "outputLabValues" JSONB
    `);
    console.log('   ✅ Output lab values column added');
    
    // 4. Add performance metrics
    console.log('📊 Adding performance metrics columns...');
    await client.query(`
      ALTER TABLE productions 
      ADD COLUMN IF NOT EXISTS "efficiency" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "waste" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "wastePercentage" DOUBLE PRECISION
    `);
    console.log('   ✅ Performance metrics columns added');
    
    // 5. Add operator info
    console.log('👤 Adding operator info columns...');
    await client.query(`
      ALTER TABLE productions 
      ADD COLUMN IF NOT EXISTS "operatorId" TEXT,
      ADD COLUMN IF NOT EXISTS "operatorName" TEXT
    `);
    console.log('   ✅ Operator info columns added');
    
    // 6. Enhance production_materials with lab values
    console.log('🔬 Adding lab values to production_materials...');
    await client.query(`
      ALTER TABLE production_materials 
      ADD COLUMN IF NOT EXISTS "labValues" JSONB,
      ADD COLUMN IF NOT EXISTS "lotNumber" TEXT,
      ADD COLUMN IF NOT EXISTS "supplierName" TEXT
    `);
    console.log('   ✅ Lab values columns added to production_materials');
    
    await client.query('COMMIT');
    console.log('\n✅ All production enhancement columns added successfully!');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

addProductionEnhancementColumns();
