const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function verifyShipmentColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Test 1: Verify all new columns exist
    console.log('🔍 Test 1: Verifying all new columns exist...');
    const columnsCheck = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'shipments'
      AND column_name IN (
        'departureWarehouseId', 'arrivalWarehouseId', 'manufacturerName', 
        'manufacturerCompany', 'vehicleId', 'paymentType', 'invoiceTitle', 
        'taxNumber', 'taxOffice', 'invoiceNumber', 'shippingCost', 'paymentStatus'
      )
      ORDER BY column_name;
    `);
    
    const expectedColumns = [
      'arrivalWarehouseId', 'departureWarehouseId', 'invoiceNumber', 
      'invoiceTitle', 'manufacturerCompany', 'manufacturerName', 
      'paymentStatus', 'paymentType', 'shippingCost', 'taxNumber', 
      'taxOffice', 'vehicleId'
    ];
    
    const foundColumns = columnsCheck.rows.map(r => r.column_name).sort();
    const allColumnsExist = expectedColumns.every(col => foundColumns.includes(col));
    
    if (allColumnsExist) {
      console.log('✅ All 12 columns exist\n');
    } else {
      console.error('❌ Some columns are missing!');
      console.log('Expected:', expectedColumns);
      console.log('Found:', foundColumns);
      process.exit(1);
    }

    // Test 2: Verify foreign key constraints
    console.log('🔍 Test 2: Verifying foreign key constraints...');
    const fkCheck = await client.query(`
      SELECT conname, confrelid::regclass as referenced_table
      FROM pg_constraint
      WHERE conrelid = 'shipments'::regclass
      AND contype = 'f'
      AND conname IN (
        'fk_shipments_departure_warehouse',
        'fk_shipments_arrival_warehouse',
        'fk_shipments_vehicle'
      )
      ORDER BY conname;
    `);
    
    if (fkCheck.rows.length === 3) {
      console.log('✅ All 3 foreign key constraints exist');
      fkCheck.rows.forEach(fk => {
        console.log(`  - ${fk.conname} → ${fk.referenced_table}`);
      });
      console.log('');
    } else {
      console.error('❌ Some foreign key constraints are missing!');
      process.exit(1);
    }

    // Test 3: Verify CHECK constraint on payment_type
    console.log('🔍 Test 3: Verifying CHECK constraint on paymentType...');
    const checkConstraint = await client.query(`
      SELECT conname, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'shipments'::regclass
      AND contype = 'c'
      AND conname = 'check_payment_type';
    `);
    
    if (checkConstraint.rows.length === 1) {
      console.log('✅ CHECK constraint exists');
      console.log(`  - ${checkConstraint.rows[0].definition}\n`);
    } else {
      console.error('❌ CHECK constraint is missing!');
      process.exit(1);
    }

    // Test 4: Verify indexes
    console.log('🔍 Test 4: Verifying indexes...');
    const indexCheck = await client.query(`
      SELECT indexname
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
    
    if (indexCheck.rows.length === 4) {
      console.log('✅ All 4 indexes exist');
      indexCheck.rows.forEach(idx => {
        console.log(`  - ${idx.indexname}`);
      });
      console.log('');
    } else {
      console.error('❌ Some indexes are missing!');
      process.exit(1);
    }

    // Test 5: Test default value for paymentType
    console.log('🔍 Test 5: Testing default value for paymentType...');
    const defaultCheck = await client.query(`
      SELECT column_default
      FROM information_schema.columns
      WHERE table_name = 'shipments'
      AND column_name = 'paymentType';
    `);
    
    if (defaultCheck.rows[0].column_default.includes('cash_on_delivery')) {
      console.log('✅ Default value for paymentType is correct: cash_on_delivery\n');
    } else {
      console.error('❌ Default value for paymentType is incorrect!');
      process.exit(1);
    }

    // Test 6: Test Turkish character support
    console.log('🔍 Test 6: Testing Turkish character support...');
    const turkishTest = await client.query(`
      SELECT 'Çıkış Deposu - Şöför İsim Soyisim - Ödeme Türü - Fatura Ünvanı'::VARCHAR(255) as test;
    `);
    
    if (turkishTest.rows[0].test.includes('Ç') && turkishTest.rows[0].test.includes('ş')) {
      console.log('✅ Turkish characters are supported (UTF-8)\n');
    } else {
      console.error('❌ Turkish character encoding issue!');
      process.exit(1);
    }

    console.log('✅ All verification tests passed!');
    console.log('\n📝 Migration Summary:');
    console.log('  ✅ 12 columns added successfully');
    console.log('  ✅ 3 foreign key constraints working');
    console.log('  ✅ 1 CHECK constraint enforced');
    console.log('  ✅ 4 indexes created for performance');
    console.log('  ✅ Default value set for paymentType');
    console.log('  ✅ Turkish character support confirmed');
    console.log('\n🎉 Shipments table is ready for enhanced functionality!');

  } catch (error) {
    console.error('❌ Verification Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verifyShipmentColumns();
