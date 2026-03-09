const { Client } = require('pg')

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function checkSchemas() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('Connected to database\n')
    
    const tables = ['stocks', 'stock_movements', 'cari_movements', 'cariler', 'warehouses', 'products']
    
    for (const table of tables) {
      const result = await client.query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 
        ORDER BY ordinal_position
      `, [table])
      
      console.log(`${table} columns:`)
      result.rows.forEach(row => {
        console.log(`  ${row.column_name}`)
      })
      console.log('')
    }
    
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await client.end()
  }
}

checkSchemas()
