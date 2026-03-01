const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database');
    
    // Check all cari accounts and their types
    const result = await client.query('SELECT id, code, name, type, "isActive" FROM cariler ORDER BY type, name LIMIT 50');
    
    console.log('\n=== CARI ACCOUNTS IN DATABASE ===');
    console.log('Total accounts:', result.rows.length);
    console.log('');
    
    // Group by type
    const byType = {};
    result.rows.forEach(row => {
      if (!byType[row.type]) byType[row.type] = [];
      byType[row.type].push(row);
    });
    
    Object.keys(byType).forEach(type => {
      console.log(`${type}: ${byType[type].length} accounts`);
      byType[type].forEach(acc => {
        console.log(`  - ${acc.code} | ${acc.name} | Active: ${acc.isActive}`);
      });
      console.log('');
    });
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
