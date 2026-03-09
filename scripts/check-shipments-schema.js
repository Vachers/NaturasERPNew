const { Client } = require('pg')

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function checkSchema() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('Connected to database')
    
    // Get shipments table columns
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'shipments' 
      ORDER BY ordinal_position
    `)
    
    console.log('Shipments table columns:')
    result.rows.forEach(row => {
      console.log(`  ${row.column_name}: ${row.data_type}`)
    })
    
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await client.end()
  }
}

checkSchema()
