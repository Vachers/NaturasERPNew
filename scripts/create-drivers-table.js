const { Client } = require('pg')

const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a8-2enwof8y.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function createDriversTable() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('Connected to database')

    // Şoförler Tablosu
    console.log('\n1. Creating logistics_drivers table...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS logistics_drivers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        logistics_company_id UUID REFERENCES logistics_companies(id) ON DELETE SET NULL,
        
        -- Kişisel Bilgiler
        full_name VARCHAR(255) NOT NULL,
        id_number VARCHAR(11), -- TC Kimlik No
        phone VARCHAR(50) NOT NULL,
        phone_secondary VARCHAR(50),
        email VARCHAR(255),
        address TEXT,
        
        -- Ehliyet Bilgileri
        license_number VARCHAR(50),
        license_type VARCHAR(10), -- B, C, CE, etc.
        license_expiry_date DATE,
        
        -- SRC Belgesi
        src_number VARCHAR(50),
        src_expiry_date DATE,
        
        -- Çalışma Bilgileri
        is_active BOOLEAN DEFAULT true,
        rating DECIMAL(2,1) DEFAULT 0, -- 0-5 yıldız
        total_trips INTEGER DEFAULT 0,
        
        -- Notlar
        notes TEXT,
        
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        
        UNIQUE(phone)
      )
    `)
    console.log('✓ logistics_drivers table created')

    // İndeksler
    console.log('\n2. Creating indexes...')
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_drivers_company 
      ON logistics_drivers(logistics_company_id)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_drivers_phone 
      ON logistics_drivers(phone)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_drivers_active 
      ON logistics_drivers(is_active)
    `)
    console.log('✓ Indexes created')

    // logistics_invoices tablosuna driver_id kolonu ekle
    console.log('\n3. Adding driver_id to logistics_invoices...')
    await client.query(`
      ALTER TABLE logistics_invoices 
      ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES logistics_drivers(id)
    `)
    console.log('✓ driver_id column added')

    console.log('\n✅ Drivers table created successfully!')
    
  } catch (error) {
    console.error('❌ Error creating table:', error)
    throw error
  } finally {
    await client.end()
  }
}

createDriversTable()
  .then(() => {
    console.log('\n🎉 Migration completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Migration failed:', error)
    process.exit(1)
  })
