/**
 * Clean orphan cari_movements records
 * Removes movement records that reference deleted shipments
 */

const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-a2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function cleanOrphanMovements() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Connected to database');
    
    // Find orphan movements (reference field contains shipment code but shipment doesn't exist)
    const findOrphansQuery = `
      SELECT cm.id, cm."cariId", cm.type, cm.amount, cm.date, cm.description, cm.reference, cm."createdAt",
             c.name as "cariName", c.code as "cariCode"
      FROM cari_movements cm
      LEFT JOIN cariler c ON cm."cariId" = c.id
      WHERE cm.reference LIKE 'SV-%'
        OR cm.reference LIKE 'GM-%'
        OR cm.reference LIKE 'GD-%'
      ORDER BY cm."createdAt" DESC
    `;
    
    const allMovementsResult = await client.query(findOrphansQuery);
    
    // Check which ones are orphans (shipment doesn't exist)
    const orphans = [];
    for (const movement of allMovementsResult.rows) {
      const shipmentCheck = await client.query(
        'SELECT id FROM shipments WHERE code = $1',
        [movement.reference]
      );
      
      if (shipmentCheck.rows.length === 0) {
        orphans.push(movement);
      }
    }
    
    const orphanCount = orphans.length;
    
    if (orphanCount === 0) {
      console.log('✅ No orphan movements found. Database is clean!');
      return;
    }
    
    console.log(`\n⚠️  Found ${orphanCount} orphan movement records:`);
    orphans.forEach((row, index) => {
      const typeLabel = row.type === 'BORC' ? 'Borç' : 'Alacak';
      const amount = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(row.amount);
      console.log(`  ${index + 1}. ${row.cariName} (${row.cariCode}) - ${typeLabel}: ${amount} - Ref: ${row.reference} (${row.createdAt.toISOString().split('T')[0]})`);
    });
    
    // Calculate total impact per account
    const accountImpact = {};
    orphans.forEach(movement => {
      if (!accountImpact[movement.cariId]) {
        accountImpact[movement.cariId] = {
          name: movement.cariName,
          code: movement.cariCode,
          totalBorc: 0,
          totalAlacak: 0
        };
      }
      
      if (movement.type === 'BORC') {
        accountImpact[movement.cariId].totalBorc += parseFloat(movement.amount);
      } else {
        accountImpact[movement.cariId].totalAlacak += parseFloat(movement.amount);
      }
    });
    
    console.log(`\n📊 Impact per account:`);
    Object.values(accountImpact).forEach(acc => {
      const fmt = (val) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);
      console.log(`  ${acc.name} (${acc.code}): Borç ${fmt(acc.totalBorc)}, Alacak ${fmt(acc.totalAlacak)}`);
    });
    
    // Delete orphan movements
    console.log(`\n🗑️  Deleting ${orphanCount} orphan movements...`);
    
    for (const movement of orphans) {
      await client.query('DELETE FROM cari_movements WHERE id = $1', [movement.id]);
    }
    
    console.log(`✅ Deleted ${orphanCount} orphan movement records`);
    
    // Verify cleanup
    const verifyOrphans = [];
    const verifyResult = await client.query(findOrphansQuery);
    for (const movement of verifyResult.rows) {
      const shipmentCheck = await client.query(
        'SELECT id FROM shipments WHERE code = $1',
        [movement.reference]
      );
      
      if (shipmentCheck.rows.length === 0) {
        verifyOrphans.push(movement);
      }
    }
    
    if (verifyOrphans.length === 0) {
      console.log('✅ Cleanup verified - no orphan movements remaining');
    } else {
      console.log(`⚠️  Warning: ${verifyOrphans.length} orphan movements still exist`);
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
cleanOrphanMovements()
  .then(() => {
    console.log('\n✅ Cleanup completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  });
