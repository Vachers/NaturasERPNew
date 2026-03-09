/**
 * Clean orphan account_activities records
 * Removes activity records that reference deleted shipments
 */

const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function cleanOrphanActivities() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Connected to database');
    
    // Find orphan activities (referenceType = 'SHIPMENT' but shipment doesn't exist)
    const findOrphansQuery = `
      SELECT aa.id, aa."accountId", aa.title, aa.description, aa."referenceId", aa."createdAt"
      FROM account_activities aa
      WHERE aa."referenceType" = 'SHIPMENT'
        AND NOT EXISTS (
          SELECT 1 FROM shipments s WHERE s.id = aa."referenceId"
        )
      ORDER BY aa."createdAt" DESC
    `;
    
    const orphansResult = await client.query(findOrphansQuery);
    const orphanCount = orphansResult.rows.length;
    
    if (orphanCount === 0) {
      console.log('✅ No orphan activities found. Database is clean!');
      return;
    }
    
    console.log(`\n⚠️  Found ${orphanCount} orphan activity records:`);
    orphansResult.rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.title} - ${row.description} (Created: ${row.createdAt.toISOString().split('T')[0]})`);
    });
    
    // Delete orphan activities
    console.log(`\n🗑️  Deleting ${orphanCount} orphan activities...`);
    
    const deleteQuery = `
      DELETE FROM account_activities
      WHERE "referenceType" = 'SHIPMENT'
        AND NOT EXISTS (
          SELECT 1 FROM shipments s WHERE s.id = "referenceId"
        )
    `;
    
    const deleteResult = await client.query(deleteQuery);
    console.log(`✅ Deleted ${deleteResult.rowCount} orphan activity records`);
    
    // Verify cleanup
    const verifyResult = await client.query(findOrphansQuery);
    if (verifyResult.rows.length === 0) {
      console.log('✅ Cleanup verified - no orphan activities remaining');
    } else {
      console.log(`⚠️  Warning: ${verifyResult.rows.length} orphan activities still exist`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await client.end();
    console.log('\n✅ Database connection closed');
  }
}

// Run the cleanup
cleanOrphanActivities()
  .then(() => {
    console.log('\n✅ Cleanup completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  });
