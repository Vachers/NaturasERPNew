const { Client } = require('pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addTruckTrailerColumns() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Veritabanına bağlanıldı');
    
    // Check if columns exist
    const checkQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'logistics_drivers' 
      AND column_name IN ('truck_plate', 'trailer_plate')
    `;
    
    const existingColumns = await client.query(checkQuery);
    const existingColumnNames = existingColumns.rows.map(r => r.column_name);
    
    console.log('\n📋 Mevcut kolonlar:', existingColumnNames);
    
    // Add truck_plate if not exists
    if (!existingColumnNames.includes('truck_plate')) {
      await client.query(`
        ALTER TABLE logistics_drivers 
        ADD COLUMN truck_plate VARCHAR(20)
      `);
      console.log('✅ truck_plate kolonu eklendi');
    } else {
      console.log('ℹ️  truck_plate kolonu zaten mevcut');
    }
    
    // Add trailer_plate if not exists
    if (!existingColumnNames.includes('trailer_plate')) {
      await client.query(`
        ALTER TABLE logistics_drivers 
        ADD COLUMN trailer_plate VARCHAR(20)
      `);
      console.log('✅ trailer_plate kolonu eklendi');
    } else {
      console.log('ℹ️  trailer_plate kolonu zaten mevcut');
    }
    
    console.log('\n✅ İşlem tamamlandı!');
    
  } catch (error) {
    console.error('❌ Hata:', error.message);
    throw error;
  } finally {
    await client.end();
    console.log('✅ Veritabanı bağlantısı kapatıldı');
  }
}

addTruckTrailerColumns()
  .then(() => {
    console.log('\n✨ Başarılı!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 İşlem başarısız:', error);
    process.exit(1);
  });
