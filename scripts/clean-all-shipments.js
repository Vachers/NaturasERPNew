/**
 * Clean All Shipments Script
 * Deletes all shipment records and related data from the database
 */

const { Client } = require('pg')

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

async function cleanAllShipments() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  })

  try {
    await client.connect()
    console.log('Connected to database')

    await client.query('BEGIN')

    // 1. Delete shipment-related records (in order to avoid foreign key constraints)
    console.log('Deleting shipment audit logs...')
    const auditResult = await client.query('DELETE FROM shipment_audit_logs')
    console.log(`Deleted ${auditResult.rowCount} audit log records`)

    console.log('Deleting shipment trackings...')
    const trackingResult = await client.query('DELETE FROM shipment_trackings')
    console.log(`Deleted ${trackingResult.rowCount} tracking records`)

    console.log('Deleting shipment approvals...')
    const approvalResult = await client.query('DELETE FROM shipment_approvals')
    console.log(`Deleted ${approvalResult.rowCount} approval records`)

    console.log('Deleting shipment costs...')
    const costResult = await client.query('DELETE FROM shipment_costs')
    console.log(`Deleted ${costResult.rowCount} cost records`)

    console.log('Deleting shipment documents...')
    const docResult = await client.query('DELETE FROM shipment_documents')
    console.log(`Deleted ${docResult.rowCount} document records`)

    console.log('Deleting shipment integration logs...')
    const integrationResult = await client.query('DELETE FROM shipment_integration_logs')
    console.log(`Deleted ${integrationResult.rowCount} integration log records`)

    console.log('Deleting shipment items...')
    const itemsResult = await client.query('DELETE FROM shipment_items')
    console.log(`Deleted ${itemsResult.rowCount} item records`)

    // 2. Delete stock reservations related to shipments
    console.log('Deleting stock reservations...')
    const reservationResult = await client.query('DELETE FROM stock_reservations WHERE "shipmentId" IS NOT NULL')
    console.log(`Deleted ${reservationResult.rowCount} stock reservation records`)

    // 3. Delete stock movements created by shipments
    console.log('Deleting stock movements created by shipments...')
    const movementResult = await client.query('DELETE FROM stock_movements WHERE "shipmentId" IS NOT NULL')
    console.log(`Deleted ${movementResult.rowCount} stock movement records`)

    // 3.5. Delete all stock records (not just reset to zero)
    console.log('Deleting all stock records...')
    const stockDeleteResult = await client.query('DELETE FROM stocks')
    console.log(`Deleted ${stockDeleteResult.rowCount} stock records`)

    // 4. Delete cari movements created by shipments
    console.log('Deleting cari movements created by shipments...')
    const cariMovementResult = await client.query(`DELETE FROM cari_movements WHERE reference LIKE 'GM-%' OR reference LIKE 'GD-%' OR reference LIKE 'SV-%'`)
    console.log(`Deleted ${cariMovementResult.rowCount} cari movement records`)

    // 5. Delete account activities created by shipments
    console.log('Deleting account activities...')
    const activityResult = await client.query(`DELETE FROM account_activities WHERE "referenceType" = 'SHIPMENT'`)
    console.log(`Deleted ${activityResult.rowCount} account activity records`)

    // 6. Finally, delete shipments
    console.log('Deleting shipments...')
    const shipmentResult = await client.query('DELETE FROM shipments')
    console.log(`Deleted ${shipmentResult.rowCount} shipment records`)

    await client.query('COMMIT')
    console.log('\n✅ All shipment data deleted successfully!')

  } catch (error) {
    await client.query('ROLLBACK')
    console.error('❌ Error cleaning shipments:', error)
    throw error
  } finally {
    await client.end()
    console.log('Database connection closed')
  }
}

// Run the script
cleanAllShipments()
  .then(() => {
    console.log('\n🎉 Script completed successfully')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Script failed:', error)
    process.exit(1)
  })
