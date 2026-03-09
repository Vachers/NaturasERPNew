const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function cleanApprovedShipment() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Veritabanına bağlanıldı');

    // Find approved shipment
    const shipmentResult = await client.query(`
      SELECT id, code, status, type, "cariId", origin, destination
      FROM shipments 
      WHERE status = 'APPROVED'
      ORDER BY "createdAt" DESC
      LIMIT 1
    `);

    if (shipmentResult.rows.length === 0) {
      console.log('❌ Onaylanan sevkiyat bulunamadı');
      return;
    }

    const shipment = shipmentResult.rows[0];
    console.log('\n📦 Bulunan Sevkiyat:');
    console.log(`   ID: ${shipment.id}`);
    console.log(`   Kod: ${shipment.code}`);
    console.log(`   Durum: ${shipment.status}`);
    console.log(`   Tür: ${shipment.type}`);
    console.log(`   Cari ID: ${shipment.cariId}`);
    console.log(`   Çıkış: ${shipment.origin}`);
    console.log(`   Varış: ${shipment.destination}`);

    // Delete related records first (foreign key constraints)
    console.log('\n🗑️  İlişkili kayıtlar siliniyor...');

    // Delete shipment items
    const itemsResult = await client.query(
      'DELETE FROM shipment_items WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${itemsResult.rowCount} ürün kaydı silindi`);

    // Delete shipment costs
    const costsResult = await client.query(
      'DELETE FROM shipment_costs WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${costsResult.rowCount} maliyet kaydı silindi`);

    // Delete shipment trackings
    const trackingsResult = await client.query(
      'DELETE FROM shipment_trackings WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${trackingsResult.rowCount} takip kaydı silindi`);

    // Delete shipment audit logs
    const auditResult = await client.query(
      'DELETE FROM shipment_audit_logs WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${auditResult.rowCount} denetim kaydı silindi`);

    // Delete shipment approvals
    const approvalsResult = await client.query(
      'DELETE FROM shipment_approvals WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${approvalsResult.rowCount} onay kaydı silindi`);

    // Delete shipment documents
    const documentsResult = await client.query(
      'DELETE FROM shipment_documents WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${documentsResult.rowCount} belge kaydı silindi`);

    // Delete stock reservations
    const reservationsResult = await client.query(
      'DELETE FROM stock_reservations WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${reservationsResult.rowCount} stok rezervasyon kaydı silindi`);

    // Delete integration logs
    const integrationResult = await client.query(
      'DELETE FROM shipment_integration_logs WHERE "shipmentId" = $1 RETURNING id',
      [shipment.id]
    );
    console.log(`   ✓ ${integrationResult.rowCount} entegrasyon log kaydı silindi`);

    // Finally delete the shipment itself
    console.log('\n🗑️  Ana sevkiyat kaydı siliniyor...');
    await client.query('DELETE FROM shipments WHERE id = $1', [shipment.id]);
    console.log('   ✓ Sevkiyat kaydı silindi');

    console.log('\n✅ Tüm kayıtlar başarıyla temizlendi!');

  } catch (error) {
    console.error('❌ Hata:', error.message);
    console.error(error);
  } finally {
    await client.end();
  }
}

cleanApprovedShipment();
