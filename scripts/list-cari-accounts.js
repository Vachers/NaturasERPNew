const { getDbClient } = require('../src/lib/db-direct.ts');

async function listCariAccounts() {
  const client = await getDbClient();
  
  try {
    console.log('Cari Hesapları Listeleniyor...\n');
    
    // Tip bazında sayım
    const typeResult = await client.query(`
      SELECT type, COUNT(*) as count 
      FROM cariler 
      GROUP BY type 
      ORDER BY type
    `);
    
    console.log('Tip Bazında Sayım:');
    console.log('==================');
    typeResult.rows.forEach(row => {
      console.log(`  ${row.type.padEnd(20)}: ${row.count}`);
    });
    
    // Toplam
    const totalResult = await client.query('SELECT COUNT(*) as total FROM cariler');
    console.log(`\nToplam: ${totalResult.rows[0].total}\n`);
    
    // Tüm kayıtları listele
    const allResult = await client.query(`
      SELECT code, name, type, "isActive"
      FROM cariler 
      ORDER BY type, code
    `);
    
    console.log('Tüm Cari Hesaplar:');
    console.log('==================');
    allResult.rows.forEach(row => {
      const status = row.isActive ? '✓' : '✗';
      console.log(`${status} ${row.code.padEnd(12)} ${row.type.padEnd(20)} ${row.name}`);
    });
    
  } catch (error) {
    console.error('Hata:', error.message);
  } finally {
    await client.end();
  }
}

listCariAccounts();
