const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addVatColumns() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Veritabanına bağlanıldı');

    // Check if columns already exist
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipment_items' 
      AND column_name IN ('has_vat', 'vat_rate')
    `);

    const existingColumns = checkResult.rows.map(row => row.column_name);
    
    if (existingColumns.includes('has_vat') && existingColumns.includes('vat_rate')) {
      console.log('✅ Kolonlar zaten mevcut');
      return;
    }

    console.log('\n🔧 KDV kolonları ekleniyor...');

    // Add has_vat column
    if (!existingColumns.includes('has_vat')) {
      await client.query(`
        ALTER TABLE shipment_items 
        ADD COLUMN has_vat BOOLEAN DEFAULT false
      `);
      console.log('   ✓ has_vat kolonu eklendi');
    }

    // Add vat_rate column
    if (!existingColumns.includes('vat_rate')) {
      await client.query(`
        ALTER TABLE shipment_items 
        ADD COLUMN vat_rate NUMERIC(5,2) DEFAULT 0
      `);
      console.log('   ✓ vat_rate kolonu eklendi');
    }

    // Verify columns
    const verifyResult = await client.query(`
      SELECT column_name, data_type, column_default
      FROM information_schema.columns 
      WHERE table_name = 'shipment_items' 
      AND column_name IN ('has_vat', 'vat_rate')
      ORDER BY column_name
    `);

    console.log('\n✅ Kolonlar başarıyla eklendi:');
    verifyResult.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type} (default: ${row.column_default})`);
    });

  } catch (error) {
    console.error('❌ Hata:', error.message);
    console.error(error);
  } finally {
    await client.end();
  }
}

addVatColumns();
