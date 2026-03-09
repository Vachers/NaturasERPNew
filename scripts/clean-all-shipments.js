const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function cleanAllShipments() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Veritabanına bağlanıldı');
    
    await client.query('BEGIN');
    
    // 1. Sevkiyat ile ilgili tüm kayıtları sil
    console.log('\n🗑️  Sevkiyat kayıtları siliniyor...');
    
    // Shipment items
    const itemsResult = await client.query('DELETE FROM shipment_items RETURNING id');
    console.log(`   ✓ ${itemsResult.rowCount} shipment_items silindi`);
    
    // Shipment costs
    const costsResult = await client.query('DELETE FROM shipment_costs RETURNING id');
    console.log(`   ✓ ${costsResult.rowCount} shipment_costs silindi`);
    
    // Stock movements (ALL - to ensure clean state)
    const stockMovResult = await client.query('DELETE FROM stock_movements RETURNING id');
    console.log(`   ✓ ${stockMovResult.rowCount} stock_movements (tümü) silindi`);
    
    // Stocks (ALL - to reset inventory)
    const stocksResult = await client.query('DELETE FROM stocks RETURNING id');
    console.log(`   ✓ ${stocksResult.rowCount} stocks (tümü) silindi`);
    
    // Cari movements (shipment related - reference starts with 'SV-')
    const cariMovResult = await client.query("DELETE FROM cari_movements WHERE reference LIKE 'SV-%' RETURNING id");
    console.log(`   ✓ ${cariMovResult.rowCount} cari_movements (shipment related) silindi`);
    
    // Account activities (shipment related)
    const activityResult = await client.query("DELETE FROM account_activities WHERE \"referenceType\" = 'SHIPMENT' RETURNING id");
    console.log(`   ✓ ${activityResult.rowCount} account_activities (shipment related) silindi`);
    
    // Shipments
    const shipmentsResult = await client.query('DELETE FROM shipments RETURNING id');
    console.log(`   ✓ ${shipmentsResult.rowCount} shipments silindi`);
    
    await client.query('COMMIT');
    
    console.log('\n✅ Tüm sevkiyat kayıtları başarıyla temizlendi!');
    console.log('\n📊 Özet:');
    console.log(`   - Sevkiyatlar: ${shipmentsResult.rowCount}`);
    console.log(`   - Sevkiyat kalemleri: ${itemsResult.rowCount}`);
    console.log(`   - Maliyet kayıtları: ${costsResult.rowCount}`);
    console.log(`   - Stok hareketleri: ${stockMovResult.rowCount}`);
    console.log(`   - Stok kayıtları: ${stocksResult.rowCount}`);
    console.log(`   - Cari hareketler: ${cariMovResult.rowCount}`);
    console.log(`   - Aktivite kayıtları: ${activityResult.rowCount}`);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Hata:', error.message);
    throw error;
  } finally {
    await client.end();
    console.log('\n✅ Veritabanı bağlantısı kapatıldı');
  }
}

cleanAllShipments()
  .then(() => {
    console.log('\n✨ İşlem tamamlandı!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 İşlem başarısız:', error);
    process.exit(1);
  });
