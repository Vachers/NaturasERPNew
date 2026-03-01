const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

const bothAccounts = [
  {
    code: 'BOTH-001',
    name: 'Global Ticaret A.Ş.',
    taxNumber: '1111222233',
    taxOffice: 'İstanbul Vergi Dairesi',
    phone: '+90 212 555 1001',
    email: 'info@globalticaret.com',
    billingCity: 'İstanbul',
    billingFullAddress: 'Levent Mahallesi, Büyükdere Cad. No:200 Şişli/İstanbul',
    contactPerson: 'Can Özdemir',
    contactTitle: 'Genel Müdür',
    contactPhone: '+90 532 555 1001',
    creditLimit: 1000000,
    paymentTermDays: 45
  },
  {
    code: 'BOTH-002',
    name: 'Mega Endüstri Ltd. Şti.',
    taxNumber: '4444555566',
    taxOffice: 'Ankara Vergi Dairesi',
    phone: '+90 312 555 1002',
    email: 'iletisim@megaendustri.com',
    billingCity: 'Ankara',
    billingFullAddress: 'Ostim Sanayi, 5. Cadde No:100 Yenimahalle/Ankara',
    contactPerson: 'Zeynep Arslan',
    contactTitle: 'Satış ve Satınalma Müdürü',
    contactPhone: '+90 533 555 1002',
    creditLimit: 800000,
    paymentTermDays: 60
  },
  {
    code: 'BOTH-003',
    name: 'Akdeniz Gıda Sanayi A.Ş.',
    taxNumber: '7777888800',
    taxOffice: 'Antalya Vergi Dairesi',
    phone: '+90 242 555 1003',
    email: 'bilgi@akdenizgida.com',
    billingCity: 'Antalya',
    billingFullAddress: 'Organize Sanayi Bölgesi, Gıda Cad. No:45 Kepez/Antalya',
    contactPerson: 'Murat Yılmaz',
    contactTitle: 'İş Geliştirme Müdürü',
    contactPhone: '+90 534 555 1003',
    creditLimit: 600000,
    paymentTermDays: 30
  }
];

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== ADDING MUSTERI_TEDARIKCI ACCOUNTS ===\n');
    
    for (const account of bothAccounts) {
      try {
        // Check if code already exists
        const existing = await client.query('SELECT id FROM cariler WHERE code = $1', [account.code]);
        
        if (existing.rows.length > 0) {
          console.log(`⚠️  ${account.code} already exists, skipping...`);
          continue;
        }
        
        const insertQuery = `
          INSERT INTO cariler (
            code, name, type, "taxNumber", "taxOffice",
            "billingCity", "billingFullAddress",
            phone, email,
            "contactPerson", "contactTitle", "contactPhone",
            "creditLimit", "paymentTermDays", "currentBalance", "isActive",
            "createdAt", "updatedAt"
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW(), NOW()
          ) RETURNING id, code, name
        `;
        
        const result = await client.query(insertQuery, [
          account.code,
          account.name,
          'MUSTERI_TEDARIKCI',
          account.taxNumber,
          account.taxOffice,
          account.billingCity,
          account.billingFullAddress,
          account.phone,
          account.email,
          account.contactPerson,
          account.contactTitle,
          account.contactPhone,
          account.creditLimit,
          account.paymentTermDays,
          0, // currentBalance
          true // isActive
        ]);
        
        console.log(`✅ Created: ${result.rows[0].code} - ${result.rows[0].name}`);
      } catch (error) {
        console.error(`❌ Error creating ${account.code}:`, error.message);
      }
    }
    
    console.log('\n=== VERIFICATION ===\n');
    
    // Verify all account types
    const verification = await client.query(
      'SELECT type, COUNT(*) as count FROM cariler GROUP BY type ORDER BY type'
    );
    
    console.log('Account types in database:');
    verification.rows.forEach(row => {
      console.log(`  - ${row.type}: ${row.count} accounts`);
    });
    
    console.log('\n=== TEST API QUERIES ===\n');
    
    // Test TEDARIKCI query (should include MUSTERI_TEDARIKCI)
    const tedarikciQuery = await client.query(
      "SELECT code, name, type FROM cariler WHERE type = 'TEDARIKCI' OR type = 'MUSTERI_TEDARIKCI' ORDER BY code"
    );
    console.log(`TEDARIKCI query (includes MUSTERI_TEDARIKCI): ${tedarikciQuery.rows.length} accounts`);
    tedarikciQuery.rows.forEach(row => {
      console.log(`  - ${row.code} | ${row.name} | ${row.type}`);
    });
    
    console.log('');
    
    // Test MUSTERI query (should include MUSTERI_TEDARIKCI)
    const musteriQuery = await client.query(
      "SELECT code, name, type FROM cariler WHERE type = 'MUSTERI' OR type = 'MUSTERI_TEDARIKCI' ORDER BY code LIMIT 10"
    );
    console.log(`MUSTERI query (includes MUSTERI_TEDARIKCI): ${musteriQuery.rows.length} accounts (showing first 10)`);
    musteriQuery.rows.forEach(row => {
      console.log(`  - ${row.code} | ${row.name} | ${row.type}`);
    });
    
    await client.end();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
