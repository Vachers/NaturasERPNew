const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function verifyIndexesAndConstraints() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Verify indexes
    console.log('🔍 Verifying indexes on shipments table...\n');
    const indexes = await client.query(`
      SELECT 
        indexname, 
        indexdef
      FROM pg_indexes
      WHERE tablename = 'shipments'
      AND indexname IN (
        'idx_shipments_departure_warehouse',
        'idx_shipments_arrival_warehouse',
        'idx_shipments_vehicle',
        'idx_shipments_payment_type'
      )
      ORDER BY indexname;
    `);

    const expectedIndexes = [
      'idx_shipments_departure_warehouse',
      'idx_shipments_arrival_warehouse',
      'idx_shipments_vehicle',
      'idx_shipments_payment_type'
    ];

    console.log('📋 Index Verification Results:');
    let allIndexesExist = true;
    expectedIndexes.forEach(expectedIndex => {
      const found = indexes.rows.find(idx => idx.indexname === expectedIndex);
      if (found) {
        console.log(`  ✅ ${expectedIndex} - EXISTS`);
        console.log(`     ${found.indexdef}`);
      } else {
        console.log(`  ❌ ${expectedIndex} - MISSING`);
        allIndexesExist = false;
      }
    });

    // Verify foreign key constraints
    console.log('\n🔍 Verifying foreign key constraints on shipments table...\n');
    const constraints = await client.query(`
      SELECT 
        conname, 
        contype,
        pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'shipments'::regclass
      AND conname IN (
        'fk_shipments_departure_warehouse',
        'fk_shipments_arrival_warehouse',
        'fk_shipments_vehicle'
      )
      ORDER BY conname;
    `);

    const expectedConstraints = [
      'fk_shipments_departure_warehouse',
      'fk_shipments_arrival_warehouse',
      'fk_shipments_vehicle'
    ];

    console.log('📋 Foreign Key Constraint Verification Results:');
    let allConstraintsExist = true;
    expectedConstraints.forEach(expectedConstraint => {
      const found = constraints.rows.find(con => con.conname === expectedConstraint);
      if (found) {
        console.log(`  ✅ ${expectedConstraint} - EXISTS`);
        console.log(`     ${found.definition}`);
      } else {
        console.log(`  ❌ ${expectedConstraint} - MISSING`);
        allConstraintsExist = false;
      }
    });

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 VERIFICATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Indexes: ${allIndexesExist ? '✅ ALL PRESENT' : '❌ SOME MISSING'} (${indexes.rows.length}/${expectedIndexes.length})`);
    console.log(`Foreign Keys: ${allConstraintsExist ? '✅ ALL PRESENT' : '❌ SOME MISSING'} (${constraints.rows.length}/${expectedConstraints.length})`);
    
    if (allIndexesExist && allConstraintsExist) {
      console.log('\n✅ Task 1.5 is COMPLETE - All indexes and foreign key constraints exist!');
      process.exit(0);
    } else {
      console.log('\n❌ Task 1.5 is INCOMPLETE - Some indexes or constraints are missing!');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verifyIndexesAndConstraints();
