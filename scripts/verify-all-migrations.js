const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function verifyAllMigrations() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  let allTestsPassed = true;
  const results = {
    vehiclesTable: false,
    vehiclesIndexes: false,
    vehiclesConstraint: false,
    productsColumns: false,
    productsIndex: false,
    shipmentsColumns: false,
    shipmentsIndexes: false,
    shipmentsConstraints: false,
    shipmentsCheckConstraint: false,
    shipmentsDefault: false,
    turkishSupport: false
  };

  try {
    await client.connect();
    console.log('✅ Connected to NeonDB PostgreSQL\n');
    console.log('='.repeat(70));
    console.log('🔍 COMPREHENSIVE DATABASE MIGRATION VERIFICATION');
    console.log('   Spec: incoming-shipment-enhancement');
    console.log('='.repeat(70));
    console.log('');

    // ========================================================================
    // TASK 1.1: Verify vehicles table
    // ========================================================================
    console.log('📦 TASK 1.1: Verifying vehicles table...\n');
    
    // Check if vehicles table exists
    const vehiclesTableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'vehicles'
      );
    `);
    
    if (vehiclesTableCheck.rows[0].exists) {
      console.log('  ✅ vehicles table exists');
      results.vehiclesTable = true;
      
      // Verify columns
      const vehiclesColumns = await client.query(`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'vehicles'
        ORDER BY ordinal_position;
      `);
      
      const expectedVehicleColumns = [
        { name: 'id', type: ['uuid', 'text'], nullable: 'NO' },
        { name: 'truckPlate', type: 'character varying', nullable: 'NO' },
        { name: 'trailerPlate', type: 'character varying', nullable: 'YES' },
        { name: 'driverFullName', type: 'character varying', nullable: 'YES' },
        { name: 'driverIdNumber', type: 'character varying', nullable: 'YES' },
        { name: 'createdAt', type: 'timestamp without time zone', nullable: 'NO' },
        { name: 'updatedAt', type: 'timestamp without time zone', nullable: 'NO' }
      ];
      
      console.log('  📋 Column verification:');
      let allColumnsCorrect = true;
      expectedVehicleColumns.forEach(expected => {
        const found = vehiclesColumns.rows.find(col => col.column_name === expected.name);
        const typeMatch = Array.isArray(expected.type) 
          ? expected.type.includes(found?.data_type)
          : found?.data_type === expected.type;
        if (found && typeMatch && found.is_nullable === expected.nullable) {
          console.log(`     ✅ ${expected.name} (${found.data_type}, nullable: ${expected.nullable})`);
        } else {
          console.log(`     ❌ ${expected.name} - INCORRECT OR MISSING`);
          allColumnsCorrect = false;
        }
      });
      
      if (!allColumnsCorrect) {
        allTestsPassed = false;
      }
      
      // Verify unique constraint
      const vehiclesUniqueConstraint = await client.query(`
        SELECT conname, pg_get_constraintdef(oid) as definition
        FROM pg_constraint
        WHERE conrelid = 'vehicles'::regclass
        AND contype = 'u'
        AND conname = 'unique_vehicle_plates';
      `);
      
      if (vehiclesUniqueConstraint.rows.length === 1) {
        console.log('  ✅ unique_vehicle_plates constraint exists');
        console.log(`     ${vehiclesUniqueConstraint.rows[0].definition}`);
        results.vehiclesConstraint = true;
      } else {
        console.log('  ❌ unique_vehicle_plates constraint MISSING');
        allTestsPassed = false;
      }
      
      // Verify indexes
      const vehiclesIndexes = await client.query(`
        SELECT indexname, indexdef
        FROM pg_indexes
        WHERE tablename = 'vehicles'
        AND indexname IN (
          'idx_vehicles_truck_plate',
          'idx_vehicles_trailer_plate',
          'idx_vehicles_driver_name'
        )
        ORDER BY indexname;
      `);
      
      const expectedVehicleIndexes = [
        'idx_vehicles_truck_plate',
        'idx_vehicles_trailer_plate',
        'idx_vehicles_driver_name'
      ];
      
      console.log('  📋 Index verification:');
      let allIndexesExist = true;
      expectedVehicleIndexes.forEach(expectedIndex => {
        const found = vehiclesIndexes.rows.find(idx => idx.indexname === expectedIndex);
        if (found) {
          console.log(`     ✅ ${expectedIndex}`);
        } else {
          console.log(`     ❌ ${expectedIndex} - MISSING`);
          allIndexesExist = false;
        }
      });
      
      if (allIndexesExist) {
        results.vehiclesIndexes = true;
      } else {
        allTestsPassed = false;
      }
      
    } else {
      console.log('  ❌ vehicles table DOES NOT EXIST');
      allTestsPassed = false;
    }
    
    console.log('');

    // ========================================================================
    // TASK 1.3: Verify products table manufacturer columns
    // ========================================================================
    console.log('📦 TASK 1.3: Verifying products table manufacturer columns...\n');
    
    const productsColumns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'products'
      AND column_name IN ('manufacturer_name', 'manufacturer_company')
      ORDER BY column_name;
    `);
    
    if (productsColumns.rows.length === 2) {
      console.log('  ✅ manufacturer_name column exists');
      console.log('  ✅ manufacturer_company column exists');
      results.productsColumns = true;
      
      // Verify index
      const productsIndex = await client.query(`
        SELECT indexname
        FROM pg_indexes
        WHERE tablename = 'products'
        AND (indexname = 'idx_products_manufacturer' OR indexname = 'idx_products_manufacturer_company');
      `);
      
      if (productsIndex.rows.length >= 1) {
        console.log(`  ✅ manufacturer index exists (${productsIndex.rows[0].indexname})`);
        results.productsIndex = true;
      } else {
        console.log('  ❌ manufacturer index MISSING');
        allTestsPassed = false;
      }
    } else {
      console.log('  ❌ manufacturer columns MISSING');
      allTestsPassed = false;
    }
    
    console.log('');

    // ========================================================================
    // TASK 1.4: Verify shipments table new columns
    // ========================================================================
    console.log('📦 TASK 1.4: Verifying shipments table new columns...\n');
    
    const shipmentsColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'shipments'
      AND column_name IN (
        'departureWarehouseId', 'arrivalWarehouseId', 'manufacturerName',
        'manufacturerCompany', 'vehicleId', 'paymentType', 'invoiceTitle',
        'taxNumber', 'taxOffice', 'invoiceNumber', 'shippingCost', 'paymentStatus'
      )
      ORDER BY column_name;
    `);
    
    const expectedShipmentColumns = [
      { name: 'arrivalWarehouseId', type: ['uuid', 'text'], nullable: 'YES' },
      { name: 'departureWarehouseId', type: ['uuid', 'text'], nullable: 'YES' },
      { name: 'invoiceNumber', type: 'character varying', nullable: 'YES' },
      { name: 'invoiceTitle', type: 'character varying', nullable: 'YES' },
      { name: 'manufacturerCompany', type: 'character varying', nullable: 'YES' },
      { name: 'manufacturerName', type: 'character varying', nullable: 'YES' },
      { name: 'paymentStatus', type: 'boolean', nullable: 'YES' },
      { name: 'paymentType', type: 'character varying', nullable: 'YES' },
      { name: 'shippingCost', type: 'numeric', nullable: 'YES' },
      { name: 'taxNumber', type: 'character varying', nullable: 'YES' },
      { name: 'taxOffice', type: 'character varying', nullable: 'YES' },
      { name: 'vehicleId', type: ['uuid', 'text'], nullable: 'YES' }
    ];
    
    console.log('  📋 Column verification:');
    let allShipmentColumnsCorrect = true;
    expectedShipmentColumns.forEach(expected => {
      const found = shipmentsColumns.rows.find(col => col.column_name === expected.name);
      const typeMatch = Array.isArray(expected.type) 
        ? expected.type.includes(found?.data_type)
        : found?.data_type === expected.type;
      if (found && typeMatch && found.is_nullable === expected.nullable) {
        console.log(`     ✅ ${expected.name} (${found.data_type})`);
      } else {
        console.log(`     ❌ ${expected.name} - INCORRECT OR MISSING`);
        allShipmentColumnsCorrect = false;
      }
    });
    
    if (allShipmentColumnsCorrect && shipmentsColumns.rows.length === 12) {
      results.shipmentsColumns = true;
    } else {
      allTestsPassed = false;
    }
    
    // Verify default value for payment_type
    const paymentTypeDefault = shipmentsColumns.rows.find(col => col.column_name === 'paymentType');
    if (paymentTypeDefault && paymentTypeDefault.column_default && 
        paymentTypeDefault.column_default.includes('cash_on_delivery')) {
      console.log('  ✅ paymentType default value: cash_on_delivery');
      results.shipmentsDefault = true;
    } else {
      console.log('  ❌ paymentType default value INCORRECT');
      allTestsPassed = false;
    }
    
    console.log('');

    // ========================================================================
    // TASK 1.5: Verify indexes and foreign key constraints
    // ========================================================================
    console.log('📦 TASK 1.5: Verifying indexes and foreign key constraints...\n');
    
    // Verify indexes
    const shipmentsIndexes = await client.query(`
      SELECT indexname, indexdef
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
    
    const expectedShipmentIndexes = [
      'idx_shipments_departure_warehouse',
      'idx_shipments_arrival_warehouse',
      'idx_shipments_vehicle',
      'idx_shipments_payment_type'
    ];
    
    console.log('  📋 Index verification:');
    let allShipmentIndexesExist = true;
    expectedShipmentIndexes.forEach(expectedIndex => {
      const found = shipmentsIndexes.rows.find(idx => idx.indexname === expectedIndex);
      if (found) {
        console.log(`     ✅ ${expectedIndex}`);
      } else {
        console.log(`     ❌ ${expectedIndex} - MISSING`);
        allShipmentIndexesExist = false;
      }
    });
    
    if (allShipmentIndexesExist) {
      results.shipmentsIndexes = true;
    } else {
      allTestsPassed = false;
    }
    
    // Verify foreign key constraints
    const shipmentsFKs = await client.query(`
      SELECT conname, pg_get_constraintdef(oid) as definition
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
    
    const expectedFKs = [
      'fk_shipments_departure_warehouse',
      'fk_shipments_arrival_warehouse',
      'fk_shipments_vehicle'
    ];
    
    console.log('  📋 Foreign key constraint verification:');
    let allFKsExist = true;
    expectedFKs.forEach(expectedFK => {
      const found = shipmentsFKs.rows.find(fk => fk.conname === expectedFK);
      if (found) {
        console.log(`     ✅ ${expectedFK}`);
      } else {
        console.log(`     ❌ ${expectedFK} - MISSING`);
        allFKsExist = false;
      }
    });
    
    if (allFKsExist) {
      results.shipmentsConstraints = true;
    } else {
      allTestsPassed = false;
    }
    
    // Verify CHECK constraint
    const checkConstraint = await client.query(`
      SELECT conname, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'shipments'::regclass
      AND contype = 'c'
      AND conname = 'check_payment_type';
    `);
    
    if (checkConstraint.rows.length === 1) {
      console.log('  ✅ check_payment_type constraint exists');
      console.log(`     ${checkConstraint.rows[0].definition}`);
      results.shipmentsCheckConstraint = true;
    } else {
      console.log('  ❌ check_payment_type constraint MISSING');
      allTestsPassed = false;
    }
    
    console.log('');

    // ========================================================================
    // Additional Verification: Turkish character support
    // ========================================================================
    console.log('🌐 ADDITIONAL: Verifying Turkish character support...\n');
    
    const turkishTest = await client.query(`
      SELECT 'Çıkış Deposu - Şöför İsim Soyisim - Ödeme Türü - Fatura Ünvanı - Üretici Şirketi'::VARCHAR(255) as test;
    `);
    
    const testString = turkishTest.rows[0].test;
    if (testString.includes('Ç') && testString.includes('ş') && testString.includes('İ') && 
        testString.includes('Ü') && testString.includes('ö')) {
      console.log('  ✅ Turkish characters (Ç, ş, İ, Ü, ö) are properly supported (UTF-8)');
      results.turkishSupport = true;
    } else {
      console.log('  ❌ Turkish character encoding issue detected');
      allTestsPassed = false;
    }
    
    console.log('');

    // ========================================================================
    // SUMMARY
    // ========================================================================
    console.log('='.repeat(70));
    console.log('📊 VERIFICATION SUMMARY');
    console.log('='.repeat(70));
    console.log('');
    
    console.log('Task 1.1 - Vehicles Table:');
    console.log(`  ${results.vehiclesTable ? '✅' : '❌'} Table structure`);
    console.log(`  ${results.vehiclesConstraint ? '✅' : '❌'} Unique constraint`);
    console.log(`  ${results.vehiclesIndexes ? '✅' : '❌'} Indexes (3)`);
    console.log('');
    
    console.log('Task 1.3 - Products Table:');
    console.log(`  ${results.productsColumns ? '✅' : '❌'} Manufacturer columns (2)`);
    console.log(`  ${results.productsIndex ? '✅' : '❌'} Manufacturer index`);
    console.log('');
    
    console.log('Task 1.4 - Shipments Table Columns:');
    console.log(`  ${results.shipmentsColumns ? '✅' : '❌'} New columns (12)`);
    console.log(`  ${results.shipmentsDefault ? '✅' : '❌'} Default value for payment_type`);
    console.log('');
    
    console.log('Task 1.5 - Shipments Table Constraints:');
    console.log(`  ${results.shipmentsIndexes ? '✅' : '❌'} Indexes (4)`);
    console.log(`  ${results.shipmentsConstraints ? '✅' : '❌'} Foreign key constraints (3)`);
    console.log(`  ${results.shipmentsCheckConstraint ? '✅' : '❌'} CHECK constraint`);
    console.log('');
    
    console.log('Additional Checks:');
    console.log(`  ${results.turkishSupport ? '✅' : '❌'} Turkish character support`);
    console.log('');
    
    console.log('='.repeat(70));
    
    if (allTestsPassed) {
      console.log('✅ ALL MIGRATIONS VERIFIED SUCCESSFULLY!');
      console.log('');
      console.log('🎉 Database is ready for incoming-shipment-enhancement feature!');
      console.log('');
      console.log('Next steps:');
      console.log('  - Task 3: Implement Vehicle Management API');
      console.log('  - Task 4: Enhance Shipments API');
      console.log('  - Task 6: Develop Frontend Components');
      process.exit(0);
    } else {
      console.log('❌ SOME MIGRATIONS ARE INCOMPLETE OR INCORRECT!');
      console.log('');
      console.log('Please review the failed checks above and run the appropriate migration scripts.');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Verification Error:', error.message);
    console.error('');
    console.error('Stack trace:');
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verifyAllMigrations();
