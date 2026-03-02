const { Client } = require('pg')

const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a8-2enwof8y.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function createLogisticsTables() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('Connected to database')

    // 1. Nakliye Firmaları Tablosu
    console.log('\n1. Creating logistics_companies table...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS logistics_companies (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        code VARCHAR(50) UNIQUE NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(50),
        email VARCHAR(255),
        address TEXT,
        tax_number VARCHAR(50),
        tax_office VARCHAR(255),
        payment_terms INTEGER DEFAULT 30,
        rating DECIMAL(2,1) DEFAULT 0,
        notes TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `)
    console.log('✓ logistics_companies table created')

    // 2. Nakliye Faturaları Tablosu
    console.log('\n2. Creating logistics_invoices table...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS logistics_invoices (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        shipment_id TEXT REFERENCES shipments(id) ON DELETE CASCADE,
        logistics_company_id UUID REFERENCES logistics_companies(id),
        
        invoice_number VARCHAR(100) NOT NULL,
        invoice_date DATE NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'TRY',
        tax_amount DECIMAL(15,2) DEFAULT 0,
        total_amount DECIMAL(15,2) NOT NULL,
        
        payment_status VARCHAR(20) DEFAULT 'PENDING',
        due_date DATE NOT NULL,
        paid_amount DECIMAL(15,2) DEFAULT 0,
        paid_date DATE,
        payment_method VARCHAR(50),
        
        truck_plate VARCHAR(20),
        trailer_plate VARCHAR(20),
        driver_name VARCHAR(255),
        driver_phone VARCHAR(50),
        
        distance DECIMAL(10,2),
        duration DECIMAL(10,2),
        
        notes TEXT,
        attachments JSONB,
        
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        
        UNIQUE(invoice_number)
      )
    `)
    console.log('✓ logistics_invoices table created')

    // 3. Ödeme Planı Tablosu
    console.log('\n3. Creating payment_schedules table...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS payment_schedules (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        invoice_id UUID REFERENCES logistics_invoices(id) ON DELETE CASCADE,
        
        installment_number INTEGER NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        due_date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'PENDING',
        
        paid_amount DECIMAL(15,2) DEFAULT 0,
        paid_date DATE,
        payment_method VARCHAR(50),
        
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `)
    console.log('✓ payment_schedules table created')

    // 4. İndeksler
    console.log('\n4. Creating indexes...')
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_invoices_shipment 
      ON logistics_invoices(shipment_id)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_invoices_company 
      ON logistics_invoices(logistics_company_id)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_invoices_status 
      ON logistics_invoices(payment_status)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_logistics_invoices_due_date 
      ON logistics_invoices(due_date)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_payment_schedules_invoice 
      ON payment_schedules(invoice_id)
    `)
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_payment_schedules_status 
      ON payment_schedules(status)
    `)
    console.log('✓ Indexes created')

    console.log('\n✅ All logistics tables created successfully!')
    
  } catch (error) {
    console.error('❌ Error creating tables:', error)
    throw error
  } finally {
    await client.end()
  }
}

createLogisticsTables()
  .then(() => {
    console.log('\n🎉 Migration completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Migration failed:', error)
    process.exit(1)
  })
