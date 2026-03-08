const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function deleteAllTestData() {
  const client = await pool.connect();
  
  try {
    console.log('🗑️  Deleting all test data from database...\n');
    
    // Delete in correct order (respecting foreign keys)
    
    // 1. Shipment related data
    console.log('📦 Deleting shipment items...');
    const itemsResult = await client.query('DELETE FROM shipment_items RETURNING id');
    console.log(`   ✅ Deleted ${itemsResult.rowCount} shipment items`);
    
    console.log('🚚 Deleting shipments...');
    const shipmentsResult = await client.query('DELETE FROM shipments RETURNING id, code');
    console.log(`   ✅ Deleted ${shipmentsResult.rowCount} shipments`);
    
    // 2. Stock reservations (references products)
    console.log('📋 Deleting stock reservations...');
    const reservationsResult = await client.query('DELETE FROM stock_reservations RETURNING id');
    console.log(`   ✅ Deleted ${reservationsResult.rowCount} stock reservations`);
    
    // 3. Stock movements (references stocks)
    console.log('📊 Deleting stock movements...');
    const movementsResult = await client.query('DELETE FROM stock_movements RETURNING id');
    console.log(`   ✅ Deleted ${movementsResult.rowCount} stock movements`);
    
    // 4. Production materials (references products)
    console.log('🔧 Deleting production materials...');
    const prodMaterialsResult = await client.query('DELETE FROM production_materials RETURNING id');
    console.log(`   ✅ Deleted ${prodMaterialsResult.rowCount} production materials`);
    
    // 5. Lab results (references products and productions)
    console.log('🧪 Deleting lab results...');
    const labResultsResult = await client.query('DELETE FROM lab_results RETURNING id');
    console.log(`   ✅ Deleted ${labResultsResult.rowCount} lab results`);
    
    // 6. Dosage items (references products)
    console.log('💊 Deleting dosage items...');
    const dosageItemsResult = await client.query('DELETE FROM dosage_items RETURNING id');
    console.log(`   ✅ Deleted ${dosageItemsResult.rowCount} dosage items`);
    
    // 7. Dosage execution items (references bunker configs)
    console.log('📝 Deleting dosage execution items...');
    const dosageExecItemsResult = await client.query('DELETE FROM dosage_execution_items RETURNING id');
    console.log(`   ✅ Deleted ${dosageExecItemsResult.rowCount} dosage execution items`);
    
    // 8. Dosage executions
    console.log('⚙️ Deleting dosage executions...');
    const dosageExecsResult = await client.query('DELETE FROM dosage_executions RETURNING id');
    console.log(`   ✅ Deleted ${dosageExecsResult.rowCount} dosage executions`);
    
    // 9. Dosage recipe items (references bunker configs)
    console.log('📋 Deleting dosage recipe items...');
    const dosageRecipeItemsResult = await client.query('DELETE FROM dosage_recipe_items RETURNING id');
    console.log(`   ✅ Deleted ${dosageRecipeItemsResult.rowCount} dosage recipe items`);
    
    // 10. Dosage recipes
    console.log('📖 Deleting dosage recipes...');
    const dosageRecipesResult = await client.query('DELETE FROM dosage_recipes RETURNING id');
    console.log(`   ✅ Deleted ${dosageRecipesResult.rowCount} dosage recipes`);
    
    // 11. Advanced bunker configs (references products)
    console.log('🏗️ Deleting advanced bunker configs...');
    const bunkerConfigsResult = await client.query('DELETE FROM advanced_bunker_configs RETURNING id');
    console.log(`   ✅ Deleted ${bunkerConfigsResult.rowCount} bunker configs`);
    
    // 12. Automation productions (references products via bunker fields)
    console.log('🤖 Deleting automation productions...');
    const autoProdsResult = await client.query('DELETE FROM automation_productions RETURNING id');
    console.log(`   ✅ Deleted ${autoProdsResult.rowCount} automation productions`);
    
    // 13. Productions (references products)
    console.log('🏭 Deleting productions...');
    const productionsResult = await client.query('DELETE FROM productions RETURNING id');
    console.log(`   ✅ Deleted ${productionsResult.rowCount} production records`);
    
    // 14. Stocks (references products)
    console.log('📊 Deleting stocks...');
    const stocksResult = await client.query('DELETE FROM stocks RETURNING id');
    console.log(`   ✅ Deleted ${stocksResult.rowCount} stock records`);
    
    // 15. Finally delete products
    console.log('📦 Deleting products...');
    const productsResult = await client.query('DELETE FROM products RETURNING id, name');
    console.log(`   ✅ Deleted ${productsResult.rowCount} products`);
    
    // 16. Automations
    console.log('🤖 Deleting automations...');
    const automationsResult = await client.query('DELETE FROM automations RETURNING id, name');
    console.log(`   ✅ Deleted ${automationsResult.rowCount} automations`);
    
    // 17. Warehouses
    console.log('🏭 Deleting warehouses...');
    const warehousesResult = await client.query('DELETE FROM warehouses RETURNING id, name');
    console.log(`   ✅ Deleted ${warehousesResult.rowCount} warehouses`);
    
    // 18. Cari accounts
    console.log('👥 Deleting cari accounts...');
    const cariResult = await client.query('DELETE FROM cariler RETURNING id, name');
    console.log(`   ✅ Deleted ${cariResult.rowCount} cari accounts`);
    
    // 19. Logistics drivers
    console.log('🚗 Deleting logistics drivers...');
    const driversResult = await client.query('DELETE FROM logistics_drivers RETURNING id, full_name');
    console.log(`   ✅ Deleted ${driversResult.rowCount} drivers`);
    
    // 20. Vehicles
    console.log('🚙 Deleting vehicles...');
    const vehiclesResult = await client.query('DELETE FROM vehicles RETURNING id');
    console.log(`   ✅ Deleted ${vehiclesResult.rowCount} vehicles`);
    
    // 21. Logistics companies (if table exists)
    try {
      console.log('🏢 Deleting logistics companies...');
      const companiesResult = await client.query('DELETE FROM logistics_companies RETURNING id, name');
      console.log(`   ✅ Deleted ${companiesResult.rowCount} companies`);
    } catch (error) {
      console.log('   ⚠️  Logistics companies table not found or already empty');
    }
    
    console.log('\n✅ All test data deleted successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

deleteAllTestData();
