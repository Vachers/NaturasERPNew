const { Client } = require('pg');

async function checkCariTypes() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await client.connect();
    console.log('Veritabanına bağlanıldı\n');

    // Tip bazında sayım
    const typeResult = await client.query(`
      SELECT type, COUNT(*) as count 
      FROM cariler 
      GROUP BY type 
      ORDER BY count DESC
    `);

    console.log('Cari Hesap Tipleri:');
    console.log('==================');
    typeResult.rows.forEach(row => {
      console.log(`  ${row.type.padEnd(20)} : ${row.count}`);
    });

    // Toplam sayı
    const totalResult = await client.query('SELECT COUNT(*) as total FROM cariler');
    console.log('\nToplam Cari Hesap:', totalResult.rows[0].total);

    // Örnek kayıtlar
    const sampleResult = await client.query(`
      SELECT code, name, type 
      FROM cariler 
      ORDER BY "createdAt" DESC 
      LIMIT 5
    `);

    console.log('\nSon 5 Kayıt:');
    console.log('============');
    sampleResult.rows.forEach(row => {
      console.log(`  ${row.code} - ${row.name} (${row.type})`);
    });

  } catch (error) {
    console.error('Hata:', error.message);
  } finally {
    await client.end();
  }
}

checkCariTypes();
