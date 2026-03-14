const { Client } = require('pg')

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function checkDocuments() {
  const client = new Client({ connectionString })
  
  try {
    await client.connect()
    console.log('✅ Connected to database\n')
    
    // Get the latest shipment with its documents
    const result = await client.query(`
      SELECT 
        id,
        code,
        type,
        documents,
        "cariId",
        "createdAt"
      FROM shipments
      ORDER BY "createdAt" DESC
      LIMIT 5
    `)
    
    console.log(`📦 Found ${result.rows.length} recent shipments:\n`)
    
    result.rows.forEach((shipment, index) => {
      console.log(`${index + 1}. Shipment: ${shipment.code}`)
      console.log(`   ID: ${shipment.id}`)
      console.log(`   Type: ${shipment.type}`)
      console.log(`   Created: ${shipment.createdAt}`)
      console.log(`   Documents field type: ${typeof shipment.documents}`)
      console.log(`   Documents value: ${JSON.stringify(shipment.documents, null, 2)}`)
      
      if (shipment.documents) {
        const docs = typeof shipment.documents === 'string' 
          ? JSON.parse(shipment.documents) 
          : shipment.documents
        console.log(`   📄 Document count: ${Array.isArray(docs) ? docs.length : 0}`)
        if (Array.isArray(docs) && docs.length > 0) {
          docs.forEach((doc, i) => {
            console.log(`      ${i + 1}. ${doc.name} (${doc.type}) - ${doc.url}`)
          })
        }
      } else {
        console.log(`   ⚠️  No documents`)
      }
      console.log('')
    })
    
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await client.end()
  }
}

checkDocuments()
