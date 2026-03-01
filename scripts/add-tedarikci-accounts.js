const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

const suppliers = [
  {
    code: 'TED-001',
    name: 'ABC Hammadde Tedarik A.Ş.',
    taxNumber: '1234567890',
    taxOffice: 'İstanbul Vergi Dairesi',
    phone: '+90 212 555 0001',
    email: 'info@abchammadde.com',
    billingCity: 'İstanbul',
    billingFullAddress: 'Maslak Mahallesi, Büyükdere Cad. No:123 Sarıyer/İstanbul',
    contactPerson: 'Ahmet Yılmaz',
    contactTitle: 'Satış Müdürü',
    contactPhone: '+90 532 555 0001',
    creditLimit: 500000,
    paymentTermDays: 30
  },
  {
    code: 'TED-002',
    name: 'XYZ Kimya Sanayi Ltd. Şti.',
    taxNumber: '9876543210',
    taxOffice: 'Ankara Vergi Dairesi',
    phone: '+90 312 555 0002',
    email: 'satis@xyzkimya.com',
    billingCity: 'Ankara',
    billingFullAddress: 'Ostim Sanayi Sitesi, 1234. Cadde No:56 Yenimahalle/Ankara',
    contactPerson: 'Mehmet Demir',
    contactTitle: 'Genel Müdür',
    contactPhone: '+90 533 555 0002',
    creditLimit: 750000,
    paymentTermDays: 45
  },
  {
    code: 'TED-003',
    name: 'Doğa Tarım Ürünleri A.Ş.',
    taxNumber: '5555666677',
    taxOffice: 'İzmir Vergi Dairesi',
    phone: '+90 232 555 0003',
    email: 'bilgi@dogatarim.com',
    billingCity: 'İzmir',
    billingFullAddress: 'Bornova Mahallesi, Ege Cad. No:789 Bornova/İzmir',
    contactPerson: 'Ayşe Kaya',
    contactTitle: 'Satış Sorumlusu',
    contactPhone: '+90 534 555 0003',
    creditLimit: 300000,
    paymentTermDays: 30
  },
  {
    code: 'TED-004',
    name: 'Ege Ambalaj Sanayi Tic. Ltd.',
    taxNumber: '7777888899',
    taxOffice: 'Bursa Vergi Dairesi',
    phone: '+90 224 555 0004',
    email: 'info@egeambalaj.com',
    billingCity: 'Bursa',
    billingFullAddress: 'Organize Sanayi Bölgesi, 15. Cadde No:34 Nilüfer/Bursa',
    contactPerson: 'Fatma Şahin',
    contactTitle: 'Müşteri İlişkileri',
    contactPhone: '+90 535 555 0004',
    creditLimit: 200000,
    paymentTermDays: 60
  },
  {
    code: 'TED-005',
    name: 'Marmara Lojistik Hizmetleri A.Ş.',
    taxNumber: '3333444455',
    taxOffice: 'Kocaeli Vergi Dairesi',
    phone: '+90 262 555 0005',
    email: 'destek@marmaralojistik.com',
    billingCity: 'Kocaeli',
    billingFullAddress: 'Gebze Organize Sanayi, Lojistik Cad. No:12 Gebze/Kocaeli',
    contactPerson: 'Ali Yıldız',
    contactTitle: 'Operasyon Müdürü',
    contactPhone: '+90 536 555 0005',
    creditLimit: 400000,
    paymentTermDays: 30
  }
];

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== ADDING TEDARIKCI ACCOUNTS ===\n');
    
    for (const supplier of suppliers) {
      try {
        // Check if code already exists
        const existing = await client.query('SELECT id FROM cariler WHERE code = $1', [supplier.code]);
        
        if (existing.rows.length > 0) {
          console.log(`⚠️  ${supplier.code} already exists, skipping...`);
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
          supplier.code,
          supplier.name,
          'TEDARIKCI',
          supplier.taxNumber,
          supplier.taxOffice,
          supplier.billingCity,
          supplier.billingFullAddress,
          supplier.phone,
          supplier.email,
          supplier.contactPerson,
          supplier.contactTitle,
          supplier.contactPhone,
          supplier.creditLimit,
          supplier.paymentTermDays,
          0, // currentBalance
          true // isActive
        ]);
        
        console.log(`✅ Created: ${result.rows[0].code} - ${result.rows[0].name}`);
      } catch (error) {
        console.error(`❌ Error creating ${supplier.code}:`, error.message);
      }
    }
    
    console.log('\n=== VERIFICATION ===\n');
    
    // Verify the accounts were created
    const verification = await client.query(
      'SELECT code, name, type FROM cariler WHERE type = $1 ORDER BY code',
      ['TEDARIKCI']
    );
    
    console.log(`Total TEDARIKCI accounts: ${verification.rows.length}`);
    verification.rows.forEach(row => {
      console.log(`  - ${row.code} | ${row.name}`);
    });
    
    await client.end();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
