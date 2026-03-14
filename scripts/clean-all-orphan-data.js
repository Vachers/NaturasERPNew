const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function cleanOrphanData() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    await client.query('BEGIN');
    
    console.log('🧹 Cleaning orphan data...\n');
    
    // 1. Check if there are any shipments
    const shipmentCount = await client.query('SELECT COUNT(*) as count FROM shipments');
    console.log(`📦 Shipments in database: ${shipmentCount.rows[0].count}`);
    
    if (shipmentCount.rows[0].count === '0') {
      console.log('\n✅ No shipments found - cleaning all related data...\n');
      
      // Delete all stock movements
      const stockMovResult = await client.query('DELETE FROM stock_movements RETURNING id');
      console.log(`🗑️  Deleted ${stockMovResult.rowCount} stock_movements`);
      
      // Delete all stocks
      const stocksResult = await client.query('DELETE FROM stocks RETURNING id');
      console.log(`🗑️  Deleted ${stocksResult.rowCount} stocks`);
      
      // Delete all cari movements
      const cariMovResult = await client.query('DELETE FROM cari_movements RETURNING id');
      console.log(`🗑️  Deleted ${cariMovResult.rowCount} cari_movements`);
      
      // Delete all account activities
      const actResult = await client.query('DELETE FROM account_activities RETURNING id');
      console.log(`🗑️  Deleted ${actResult.rowCount} account_activities`);
      
      // Delete all shipment items
      const itemsResult = await client.query('DELETE FROM shipment_items RETURNING id');
      console.log(`🗑️  Deleted ${itemsResult.rowCount} shipment_items`);
      
      // Delete all shipment costs
      const costsResult = await client.query('DELETE FROM shipment_costs RETURNING id');
      console.log(`🗑️  Deleted ${costsResult.rowCount} shipment_costs`);
      
      await client.query('COMMIT');
      console.log('\n✅ All orphan data cleaned successfully!');
      
    } else {
      console.log('\n⚠️  Shipments exist - only cleaning orphan records...\n');
      
      // Delete orphan stock movements (no matching shipment)
      const orphanStockMov = await client.query(`
        DELETE FROM stock_movements 
        WHERE reference LIKE 'GM-%' OR reference LIKE 'GD-%' OR reference LIKE 'SV-%'
        AND reference NOT IN (SELECT code FROM shipments)
        RETURNING id
      `);
      console.log(`🗑️  Deleted ${orphanStockMov.rowCount} orphan stock_movements`);
      
      // Delete orphan cari movements
      const orphanCariMov = await client.query(`
        DELETE FROM cari_movements 
        WHERE reference LIKE 'GM-%' OR reference LIKE 'GD-%' OR reference LIKE 'SV-%'
        AND reference NOT IN (SELECT code FROM shipments)
        RETURNING id
      `);
      console.log(`🗑️  Deleted ${orphanCariMov.rowCount} orphan cari_movements`);
      
      // Delete orphan account activities
      const orphanAct = await client.query(`
        DELETE FROM account_activities 
        WHERE "referenceType" = 'SHIPMENT'
        AND "referenceId" NOT IN (SELECT id FROM shipments)
        RETURNING id
      `);
      console.log(`🗑️  Deleted ${orphanAct.rowCount} orphan account_activities`);
      
      // Delete orphan shipment items
      const orphanItems = await client.query(`
        DELETE FROM shipment_items 
        WHERE "shipmentId" NOT IN (SELECT id FROM shipments)
        RETURNING id
      `);
      console.log(`🗑️  Deleted ${orphanItems.rowCount} orphan shipment_items`);
      
      // Delete orphan shipment costs
      const orphanCosts = await client.query(`
        DELETE FROM shipment_costs 
        WHERE "shipmentId" NOT IN (SELECT id FROM shipments)
        RETURNING id
      `);
      console.log(`🗑️  Deleted ${orphanCosts.rowCount} orphan shipment_costs`);
      
      await client.query('COMMIT');
      console.log('\n✅ Orphan data cleaned successfully!');
    }
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\n❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

cleanOrphanData();
