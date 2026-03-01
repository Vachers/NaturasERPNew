/**
 * Test Data Setup Script
 * 
 * This script creates minimal test data required for API endpoint verification:
 * - 2 warehouses (for departure and arrival)
 * - 1 customer (cari)
 * - 1 product
 */

const { Client } = require('pg')
require('dotenv').config({ path: '.env.local' })

// Use the same connection approach as the API
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL

async function setupTestData() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })
  
  try {
    await client.connect()
    console.log('✓ Connected to database')
    
    await client.query('BEGIN')
    
    // 1. Create test warehouses
    console.log('\n=== Creating Test Warehouses ===')
    
    const warehouse1Result = await client.query(`
      INSERT INTO warehouses (name, code, location, capacity, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      RETURNING id, name, code
    `, ['Test Departure Warehouse', 'TEST-WH-01', 'Test Location 1', 1000])
    
    console.log(`✓ Created warehouse: ${warehouse1Result.rows[0].name} (${warehouse1Result.rows[0].code})`)
    
    const warehouse2Result = await client.query(`
      INSERT INTO warehouses (name, code, location, capacity, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      RETURNING id, name, code
    `, ['Test Arrival Warehouse', 'TEST-WH-02', 'Test Location 2', 1000])
    
    console.log(`✓ Created warehouse: ${warehouse2Result.rows[0].name} (${warehouse2Result.rows[0].code})`)
    
    // 2. Create test customer (cari)
    console.log('\n=== Creating Test Customer ===')
    
    const customerResult = await client.query(`
      INSERT INTO cariler (name, code, type, phone, email, address, "taxNumber", "taxOffice", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      RETURNING id, name, code
    `, [
      'Test Customer Company',
      'TEST-CARI-01',
      'SUPPLIER',
      '+90 555 123 4567',
      'test@testcompany.com',
      'Test Address, Istanbul',
      '1234567890',
      'Test Tax Office'
    ])
    
    console.log(`✓ Created customer: ${customerResult.rows[0].name} (${customerResult.rows[0].code})`)

    // 3. Create test product
    console.log('\n=== Creating Test Product ===')
    
    const productResult = await client.query(`
      INSERT INTO products (name, code, unit, "minStock", "maxStock", "reorderPoint", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      RETURNING id, name, code
    `, [
      'Test Product',
      'TEST-PROD-01',
      'ADET',
      10,
      1000,
      50
    ])
    
    console.log(`✓ Created product: ${productResult.rows[0].name} (${productResult.rows[0].code})`)
    
    await client.query('COMMIT')
    
    console.log('\n╔════════════════════════════════════════════════════════════════╗')
    console.log('║                   TEST DATA SETUP COMPLETE                     ║')
    console.log('╚════════════════════════════════════════════════════════════════╝')
    console.log('\nCreated:')
    console.log(`  - 2 Warehouses: ${warehouse1Result.rows[0].code}, ${warehouse2Result.rows[0].code}`)
    console.log(`  - 1 Customer: ${customerResult.rows[0].code}`)
    console.log(`  - 1 Product: ${productResult.rows[0].code}`)
    console.log('\nYou can now run: node scripts/verify-api-endpoints.js')
    
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('\n✗ Error setting up test data:', error.message)
    console.error('\nDetails:', error)
    process.exit(1)
  } finally {
    await client.end()
  }
}

// Run setup
setupTestData().catch(error => {
  console.error('\n✗ Fatal error:', error)
  process.exit(1)
})
