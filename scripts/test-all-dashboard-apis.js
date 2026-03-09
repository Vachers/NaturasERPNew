const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a08y-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function testAPI(name, queryFn) {
  const client = new Client({ connectionString: DATABASE_URL });
  try {
    await client.connect();
    console.log(`\n🔍 Testing: ${name}`);
    await queryFn(client);
    console.log(`✅ ${name} - OK`);
    await client.end();
    return { name, status: 'OK' };
  } catch (error) {
    console.error(`❌ ${name} - FAILED`);
    console.error(`   Error: ${error.message}`);
    try { await client.end(); } catch {}
    return { name, status: 'FAILED', error: error.message };
  }
}

async function runAllTests() {
  console.log('🚀 Testing All Dashboard APIs...\n');
  const results = [];

  // Test 1: Cari Stats
  results.push(await testAPI('Cari Stats', async (client) => {
    await client.query(
      'SELECT COUNT(*) as "totalAccounts", ' +
      'COUNT(CASE WHEN "isActive" = true THEN 1 END) as "activeAccounts", ' +
      'COUNT(CASE WHEN type = \'MUSTERI\' THEN 1 END) as "customerCount", ' +
      'COUNT(CASE WHEN type = \'TEDARIKCI\' THEN 1 END) as "supplierCount" ' +
      'FROM cariler'
    );
  }));

  // Test 2: Balance Stats
  results.push(await testAPI('Balance Stats', async (client) => {
    await client.query(
      'SELECT ' +
      'COALESCE(SUM(CASE WHEN balance > 0 THEN balance ELSE 0 END), 0) as "totalReceivable", ' +
      'COALESCE(SUM(CASE WHEN balance < 0 THEN ABS(balance) ELSE 0 END), 0) as "totalPayable", ' +
      'COALESCE(SUM(balance), 0) as "netBalance" ' +
      'FROM (' +
      '  SELECT c.id, ' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'ALACAK\') - ' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'BORC\') as balance ' +
      '  FROM cariler c' +
      ') as balances'
    );
  }));

  // Test 3: Stock Stats
  results.push(await testAPI('Stock Stats', async (client) => {
    await client.query(
      'SELECT ' +
      'COUNT(*) as "totalStockItems", ' +
      'COALESCE(SUM(s.quantity), 0) as "totalQuantity", ' +
      'COUNT(CASE WHEN s.quantity <= COALESCE(s."minLevel", 10) THEN 1 END) as "lowStockCount", ' +
      'COUNT(CASE WHEN s.quantity = 0 THEN 1 END) as "outOfStockCount" ' +
      'FROM stocks s LEFT JOIN products p ON s."productId" = p.id'
    );
  }));

  // Test 4: Shipment Stats
  results.push(await testAPI('Shipment Stats', async (client) => {
    await client.query(
      'SELECT ' +
      'COUNT(*) as "totalShipments", ' +
      'COUNT(CASE WHEN status = \'PLANNED\' THEN 1 END) as "plannedCount", ' +
      'COUNT(CASE WHEN status = \'IN_TRANSIT\' THEN 1 END) as "inTransitCount", ' +
      'COUNT(CASE WHEN status = \'DELIVERED\' THEN 1 END) as "deliveredCount", ' +
      'COUNT(CASE WHEN status = \'CANCELLED\' THEN 1 END) as "cancelledCount", ' +
      'COUNT(CASE WHEN type = \'GIDEN\' THEN 1 END) as "outgoingCount", ' +
      'COUNT(CASE WHEN type = \'GELEN\' THEN 1 END) as "incomingCount" ' +
      'FROM shipments'
    );
  }));

  // Test 5: Production Stats
  results.push(await testAPI('Production Stats', async (client) => {
    await client.query(
      'SELECT ' +
      'COUNT(*) as "totalProductions", ' +
      'COUNT(CASE WHEN status = \'PLANNED\' THEN 1 END) as "plannedCount", ' +
      'COUNT(CASE WHEN status = \'IN_PROGRESS\' THEN 1 END) as "inProgressCount", ' +
      'COUNT(CASE WHEN status = \'COMPLETED\' THEN 1 END) as "completedCount", ' +
      'COALESCE(SUM(CASE WHEN status = \'COMPLETED\' THEN quantity ELSE 0 END), 0) as "totalProduced" ' +
      'FROM productions'
    );
  }));

  // Test 6: Recent Shipments
  results.push(await testAPI('Recent Shipments', async (client) => {
    await client.query(
      'SELECT sh.id, sh.code, sh.type, sh.status, sh.origin, sh.destination, ' +
      'sh."departureDate" as "departureDate", sh."arrivalDate" as "arrivalDate", sh.weight, sh.cost, ' +
      'c.name as "cariName" ' +
      'FROM shipments sh ' +
      'LEFT JOIN cariler c ON sh."cariId" = c.id ' +
      'ORDER BY sh."createdAt" DESC LIMIT 5'
    );
  }));

  // Test 7: Recent Movements
  results.push(await testAPI('Recent Movements', async (client) => {
    await client.query(
      'SELECT sm.id, sm.type, sm.quantity, sm.description, sm."createdAt" as "createdAt", sm.reference, ' +
      'p.code as "productCode", p.name as "productName", ' +
      'w.name as "warehouseName" ' +
      'FROM stock_movements sm ' +
      'LEFT JOIN stocks s ON sm."stockId" = s.id ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'LEFT JOIN warehouses w ON s."warehouseId" = w.id ' +
      'ORDER BY sm."createdAt" DESC LIMIT 5'
    );
  }));

  // Test 8: Warehouse & Product Count
  results.push(await testAPI('Warehouse Count', async (client) => {
    await client.query('SELECT COUNT(*) as count FROM warehouses WHERE "isActive" = true');
  }));

  results.push(await testAPI('Product Count', async (client) => {
    await client.query('SELECT COUNT(*) as count FROM products WHERE "isActive" = true');
  }));

  // Test 9: Movement Trend
  results.push(await testAPI('Movement Trend', async (client) => {
    await client.query(
      'SELECT ' +
      'TO_CHAR(date_trunc(\'month\', "createdAt"), \'YYYY-MM\') as month, ' +
      'COALESCE(SUM(CASE WHEN type = \'BORC\' THEN amount ELSE 0 END), 0) as "totalDebit", ' +
      'COALESCE(SUM(CASE WHEN type = \'ALACAK\' THEN amount ELSE 0 END), 0) as "totalCredit", ' +
      'COUNT(*) as "movementCount" ' +
      'FROM cari_movements ' +
      'WHERE "createdAt" >= NOW() - INTERVAL \'6 months\' ' +
      'GROUP BY date_trunc(\'month\', "createdAt") ' +
      'ORDER BY month ASC'
    );
  }));

  // Test 10: Stock by Category
  results.push(await testAPI('Stock by Category', async (client) => {
    await client.query(
      'SELECT COALESCE(p.category, \'Kategorisiz\') as category, ' +
      'COUNT(*) as count, ' +
      'COALESCE(SUM(s.quantity), 0) as "totalQuantity" ' +
      'FROM stocks s ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'GROUP BY p.category ORDER BY "totalQuantity" DESC LIMIT 10'
    );
  }));

  // Test 11: Top Moved Products
  results.push(await testAPI('Top Moved Products', async (client) => {
    await client.query(
      'SELECT p.code, p.name, COUNT(sm.id) as "movementCount", ' +
      'COALESCE(SUM(CASE WHEN sm.type = \'IN\' THEN sm.quantity ELSE 0 END), 0) as "totalIn", ' +
      'COALESCE(SUM(CASE WHEN sm.type = \'OUT\' THEN sm.quantity ELSE 0 END), 0) as "totalOut" ' +
      'FROM stock_movements sm ' +
      'LEFT JOIN stocks s ON sm."stockId" = s.id ' +
      'LEFT JOIN products p ON s."productId" = p.id ' +
      'GROUP BY p.code, p.name ORDER BY "movementCount" DESC LIMIT 5'
    );
  }));

  // Test 12: Cari by Type
  results.push(await testAPI('Cari by Type', async (client) => {
    await client.query(
      'SELECT c.type, COUNT(*) as count, ' +
      'COALESCE(SUM(' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'ALACAK\') - ' +
      '  (SELECT COALESCE(SUM(amount), 0) FROM cari_movements WHERE cari_movements."cariId" = c.id AND cari_movements.type = \'BORC\')' +
      '), 0) as "totalBalance" ' +
      'FROM cariler c GROUP BY c.type ORDER BY count DESC'
    );
  }));

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(50));
  
  const passed = results.filter(r => r.status === 'OK').length;
  const failed = results.filter(r => r.status === 'FAILED').length;
  
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Total: ${results.length}`);
  
  if (failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.filter(r => r.status === 'FAILED').forEach(r => {
      console.log(`   - ${r.name}: ${r.error}`);
    });
  }
  
  process.exit(failed > 0 ? 1 : 0);
}

runAllTests();
