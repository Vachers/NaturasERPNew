const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'
});

const sampleProducts = [
  {
    code: 'PRD-00001',
    name: 'Buğday',
    category: 'Tahıl',
    unit: 'KG',
    price: 12.50,
    cost: 10.00,
    description: 'Yerli buğday, yem üretimi için'
  },
  {
    code: 'PRD-00002',
    name: 'Mısır',
    category: 'Tahıl',
    unit: 'KG',
    price: 11.00,
    cost: 9.00,
    description: 'İthal mısır, yem üretimi için'
  },
  {
    code: 'PRD-00003',
    name: 'Arpa',
    category: 'Tahıl',
    unit: 'KG',
    price: 10.50,
    cost: 8.50,
    description: 'Yerli arpa, yem üretimi için'
  },
  {
    code: 'PRD-00004',
    name: 'Soya Küspesi',
    category: 'Protein Kaynağı',
    unit: 'KG',
    price: 25.00,
    cost: 22.00,
    description: 'İthal soya küspesi, %44 protein'
  },
  {
    code: 'PRD-00005',
    name: 'Ayçiçeği Küspesi',
    category: 'Protein Kaynağı',
    unit: 'KG',
    price: 18.00,
    cost: 15.00,
    description: 'Yerli ayçiçeği küspesi'
  },
  {
    code: 'PRD-00006',
    name: 'Balık Unu',
    category: 'Protein Kaynağı',
    unit: 'KG',
    price: 45.00,
    cost: 40.00,
    description: 'İthal balık unu, %65 protein'
  },
  {
    code: 'PRD-00007',
    name: 'Kalsiyum Karbonat',
    category: 'Mineral',
    unit: 'KG',
    price: 3.50,
    cost: 2.50,
    description: 'Kalsiyum takviyesi'
  },
  {
    code: 'PRD-00008',
    name: 'Tuz',
    category: 'Mineral',
    unit: 'KG',
    price: 2.00,
    cost: 1.50,
    description: 'Yem tuzu'
  },
  {
    code: 'PRD-00009',
    name: 'Vitamin Premiksi',
    category: 'Katkı Maddesi',
    unit: 'KG',
    price: 120.00,
    cost: 100.00,
    description: 'A, D3, E vitamin karışımı'
  },
  {
    code: 'PRD-00010',
    name: 'Mineral Premiksi',
    category: 'Katkı Maddesi',
    unit: 'KG',
    price: 80.00,
    cost: 65.00,
    description: 'Çoklu mineral karışımı'
  },
  {
    code: 'PRD-00011',
    name: 'Kanatlı Yemi (Broiler)',
    category: 'Hazır Yem',
    unit: 'KG',
    price: 18.50,
    cost: 15.00,
    description: 'Etlik piliç yemi'
  },
  {
    code: 'PRD-00012',
    name: 'Süt İneği Yemi',
    category: 'Hazır Yem',
    unit: 'KG',
    price: 16.00,
    cost: 13.00,
    description: 'Süt verimi artırıcı yem'
  },
  {
    code: 'PRD-00013',
    name: 'Koyun-Keçi Yemi',
    category: 'Hazır Yem',
    unit: 'KG',
    price: 14.50,
    cost: 12.00,
    description: 'Küçükbaş hayvan yemi'
  },
  {
    code: 'PRD-00014',
    name: 'Balık Yemi',
    category: 'Hazır Yem',
    unit: 'KG',
    price: 22.00,
    cost: 18.00,
    description: 'Alabalık yemi'
  },
  {
    code: 'PRD-00015',
    name: 'Yem Çuvalı (50kg)',
    category: 'Ambalaj',
    unit: 'ADET',
    price: 8.00,
    cost: 6.00,
    description: 'Polipropilen yem çuvalı'
  }
];

(async () => {
  try {
    await client.connect();
    console.log('Connected to Neon database\n');
    
    console.log('=== ADDING SAMPLE PRODUCTS ===\n');
    
    for (const product of sampleProducts) {
      try {
        // Check if code already exists
        const existing = await client.query('SELECT id FROM products WHERE code = $1', [product.code]);
        
        if (existing.rows.length > 0) {
          console.log(`⚠️  ${product.code} already exists, skipping...`);
          continue;
        }
        
        const insertQuery = `
          INSERT INTO products (
            id, code, name, category, unit, price, cost, description, "isActive",
            "createdAt", "updatedAt"
          ) VALUES (
            gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()
          ) RETURNING id, code, name, price
        `;
        
        const result = await client.query(insertQuery, [
          product.code,
          product.name,
          product.category,
          product.unit,
          product.price,
          product.cost,
          product.description,
          true
        ]);
        
        console.log(`✅ Created: ${result.rows[0].code} - ${result.rows[0].name} (${result.rows[0].price} ₺)`);
      } catch (error) {
        console.error(`❌ Error creating ${product.code}:`, error.message);
      }
    }
    
    console.log('\n=== VERIFICATION ===\n');
    
    // Verify the products were created
    const verification = await client.query(
      'SELECT code, name, category, unit, price FROM products WHERE code LIKE $1 ORDER BY code',
      ['PRD-%']
    );
    
    console.log(`Total products: ${verification.rows.length}`);
    
    // Group by category
    const byCategory = {};
    verification.rows.forEach(row => {
      if (!byCategory[row.category]) byCategory[row.category] = [];
      byCategory[row.category].push(row);
    });
    
    Object.keys(byCategory).forEach(category => {
      console.log(`\n${category}: ${byCategory[category].length} products`);
      byCategory[category].forEach(p => {
        console.log(`  - ${p.code} | ${p.name} | ${p.price} ₺/${p.unit}`);
      });
    });
    
    await client.end();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
})();
