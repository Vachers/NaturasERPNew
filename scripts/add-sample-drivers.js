const { Client } = require('pg')

const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a8-2enwof8y.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function addSampleDrivers() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('Connected to database')

    // Önce bir nakliye firması oluşturalım
    console.log('\n1. Creating sample logistics company...')
    const companyResult = await client.query(`
      INSERT INTO logistics_companies (
        name, code, contact_person, phone, email, 
        tax_number, tax_office, payment_terms, rating, is_active
      ) VALUES 
        ('Hızlı Nakliyat A.Ş.', 'HNK001', 'Mehmet Yılmaz', '0532 111 2233', 'info@hizlinakliyat.com', 
         '1234567890', 'Ankara', 30, 4.5, true),
        ('Güvenli Lojistik Ltd.', 'GLJ002', 'Ayşe Demir', '0533 222 3344', 'iletisim@guvenlilojistik.com',
         '9876543210', 'İstanbul', 45, 4.2, true),
        ('Ekspres Taşımacılık', 'EKS003', 'Ali Kaya', '0534 333 4455', 'destek@eksprestasima.com',
         '5555555555', 'İzmir', 15, 4.8, true)
      ON CONFLICT (code) DO NOTHING
      RETURNING id, name
    `)
    
    if (companyResult.rows.length > 0) {
      console.log(`✓ Created ${companyResult.rows.length} logistics companies`)
      companyResult.rows.forEach(row => {
        console.log(`  - ${row.name}`)
      })
    } else {
      console.log('✓ Companies already exist, fetching...')
    }

    // Firmaları getir
    const companies = await client.query(`
      SELECT id, name FROM logistics_companies ORDER BY created_at LIMIT 3
    `)

    if (companies.rows.length === 0) {
      console.log('❌ No companies found')
      return
    }

    const company1 = companies.rows[0]
    const company2 = companies.rows[1] || company1
    const company3 = companies.rows[2] || company1

    // Şoförler ekle
    console.log('\n2. Creating sample drivers...')
    const driversResult = await client.query(`
      INSERT INTO logistics_drivers (
        logistics_company_id, full_name, id_number, phone, phone_secondary,
        email, license_number, license_type, license_expiry_date,
        src_number, src_expiry_date, rating, total_trips, is_active
      ) VALUES 
        ($1, 'Ahmet Yıldız', '12345678901', '0532 555 1111', '0533 555 1112',
         'ahmet.yildiz@email.com', 'E12345678', 'CE', '2026-12-31',
         'SRC123456', '2025-12-31', 4.5, 150, true),
        
        ($1, 'Mehmet Kara', '23456789012', '0532 555 2222', NULL,
         'mehmet.kara@email.com', 'E23456789', 'C', '2027-06-30',
         'SRC234567', '2026-06-30', 4.8, 200, true),
        
        ($2, 'Mustafa Beyaz', '34567890123', '0533 666 3333', '0534 666 3334',
         'mustafa.beyaz@email.com', 'E34567890', 'CE', '2026-03-15',
         'SRC345678', '2025-09-30', 4.2, 120, true),
        
        ($2, 'Hasan Demir', '45678901234', '0533 666 4444', NULL,
         NULL, 'E45678901', 'C', '2028-01-20',
         'SRC456789', '2027-01-20', 4.6, 180, true),
        
        ($3, 'İbrahim Şahin', '56789012345', '0534 777 5555', '0535 777 5556',
         'ibrahim.sahin@email.com', 'E56789012', 'CE', '2025-11-10',
         'SRC567890', '2025-05-15', 4.9, 250, true),
        
        ($3, 'Osman Çelik', '67890123456', '0534 777 6666', NULL,
         'osman.celik@email.com', 'E67890123', 'C', '2027-08-25',
         'SRC678901', '2026-12-20', 4.3, 95, true),
        
        (NULL, 'Serbest Şoför - Kemal Arslan', '78901234567', '0535 888 7777', NULL,
         'kemal.arslan@email.com', 'E78901234', 'CE', '2026-05-30',
         'SRC789012', '2025-11-30', 4.7, 175, true),
        
        (NULL, 'Serbest Şoför - Yusuf Aydın', '89012345678', '0535 888 8888', '0536 888 8889',
         NULL, 'E89012345', 'C', '2028-02-14',
         'SRC890123', '2027-08-10', 4.4, 140, true)
      ON CONFLICT (phone) DO NOTHING
      RETURNING id, full_name, phone
    `, [company1.id, company2.id, company3.id])

    console.log(`✓ Created ${driversResult.rows.length} drivers`)
    driversResult.rows.forEach(row => {
      console.log(`  - ${row.full_name} (${row.phone})`)
    })

    // İstatistikler
    const stats = await client.query(`
      SELECT 
        COUNT(*) as total_drivers,
        COUNT(*) FILTER (WHERE logistics_company_id IS NOT NULL) as company_drivers,
        COUNT(*) FILTER (WHERE logistics_company_id IS NULL) as freelance_drivers,
        AVG(rating) as avg_rating
      FROM logistics_drivers
    `)

    console.log('\n📊 Driver Statistics:')
    console.log(`  Total Drivers: ${stats.rows[0].total_drivers}`)
    console.log(`  Company Drivers: ${stats.rows[0].company_drivers}`)
    console.log(`  Freelance Drivers: ${stats.rows[0].freelance_drivers}`)
    console.log(`  Average Rating: ${parseFloat(stats.rows[0].avg_rating).toFixed(2)}`)

    console.log('\n✅ Sample drivers added successfully!')
    
  } catch (error) {
    console.error('❌ Error adding drivers:', error)
    throw error
  } finally {
    await client.end()
  }
}

addSampleDrivers()
  .then(() => {
    console.log('\n🎉 Completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Failed:', error)
    process.exit(1)
  })
