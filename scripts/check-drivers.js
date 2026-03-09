const { Client } = require('pg')

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function checkDrivers() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('Connected to database')
    
    // Check if table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'logistics_drivers'
      )
    `)
    console.log('Table exists:', tableCheck.rows[0].exists)
    
    if (tableCheck.rows[0].exists) {
      // Count drivers
      const countResult = await client.query('SELECT COUNT(*) FROM logistics_drivers')
      console.log('Total drivers:', countResult.rows[0].count)
      
      // Get all drivers
      const driversResult = await client.query('SELECT * FROM logistics_drivers LIMIT 5')
      console.log('Sample drivers:', JSON.stringify(driversResult.rows, null, 2))
    }
    
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await client.end()
  }
}

checkDrivers()
