const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addShipmentEnhancementColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check if shipments table exists
    console.log('🔍 Checking if shipments table exists...');
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'shipments'
      );
    `);
    
    if (!tableCheck.rows[0].exists) {
      console.error('❌ Shipments table does not exist!');
      process.exit(1);
    }
    console.log('✅ Shipments table exists\n');

    // Check if warehouses table exists
    console.log('🔍 Checking if warehouses table exists...');
    const warehousesCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'warehouses'
      );
    `);
    
    if (!warehousesCheck.rows[0].exists) {
      console.error('❌ Warehouses table does not exist!');
      process.exit(1);
    }
    console.log('✅ Warehouses table exists\n');

    // Check if vehicles table exists
    console.log('🔍 Checking if vehicles table exists...');
    const vehiclesCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'vehicles'
      );
    `);
    
    if (!vehiclesCheck.rows[0].exists) {
      console.error('❌ Vehicles table does not exist! Please run create-vehicles-table.js first.');
      process.exit(1);
    }
    console.log('✅ Vehicles table exists\n');

    // Add new columns to shipments table
    console.log('🔄 Adding new columns to shipments table...');
    
    // Add departure_warehouse_id column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'departureWarehouseId'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "departureWarehouseId" TEXT;
          RAISE NOTICE 'Added departureWarehouseId column';
        ELSE
          RAISE NOTICE 'departureWarehouseId column already exists';
        END IF;
      END $$;
    `);

    // Add arrival_warehouse_id column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'arrivalWarehouseId'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "arrivalWarehouseId" TEXT;
          RAISE NOTICE 'Added arrivalWarehouseId column';
        ELSE
          RAISE NOTICE 'arrivalWarehouseId column already exists';
        END IF;
      END $$;
    `);

    // Add manufacturer_name column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'manufacturerName'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "manufacturerName" VARCHAR(255);
          RAISE NOTICE 'Added manufacturerName column';
        ELSE
          RAISE NOTICE 'manufacturerName column already exists';
        END IF;
      END $$;
    `);

    // Add manufacturer_company column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'manufacturerCompany'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "manufacturerCompany" VARCHAR(255);
          RAISE NOTICE 'Added manufacturerCompany column';
        ELSE
          RAISE NOTICE 'manufacturerCompany column already exists';
        END IF;
      END $$;
    `);

    // Add vehicle_id column (note: vehicleId already exists, but we need to ensure it references vehicles table)
    console.log('🔍 Checking vehicleId column...');
    const vehicleIdCheck = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'shipments' AND column_name = 'vehicleId';
    `);
    
    if (vehicleIdCheck.rows.length > 0) {
      console.log('✅ vehicleId column already exists\n');
    }

    // Add payment_type column with CHECK constraint
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'paymentType'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "paymentType" VARCHAR(50) DEFAULT 'cash_on_delivery';
          RAISE NOTICE 'Added paymentType column';
        ELSE
          RAISE NOTICE 'paymentType column already exists';
        END IF;
      END $$;
    `);

    // Add CHECK constraint for payment_type
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'check_payment_type'
        ) THEN
          ALTER TABLE shipments 
          ADD CONSTRAINT check_payment_type 
          CHECK ("paymentType" IN ('paid', 'cash_on_delivery'));
          RAISE NOTICE 'Added check_payment_type constraint';
        ELSE
          RAISE NOTICE 'check_payment_type constraint already exists';
        END IF;
      END $$;
    `);

    // Add invoice_title column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'invoiceTitle'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "invoiceTitle" VARCHAR(255);
          RAISE NOTICE 'Added invoiceTitle column';
        ELSE
          RAISE NOTICE 'invoiceTitle column already exists';
        END IF;
      END $$;
    `);

    // Add tax_number column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'taxNumber'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "taxNumber" VARCHAR(50);
          RAISE NOTICE 'Added taxNumber column';
        ELSE
          RAISE NOTICE 'taxNumber column already exists';
        END IF;
      END $$;
    `);

    // Add tax_office column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'taxOffice'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "taxOffice" VARCHAR(255);
          RAISE NOTICE 'Added taxOffice column';
        ELSE
          RAISE NOTICE 'taxOffice column already exists';
        END IF;
      END $$;
    `);

    // Add invoice_number column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'invoiceNumber'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "invoiceNumber" VARCHAR(100);
          RAISE NOTICE 'Added invoiceNumber column';
        ELSE
          RAISE NOTICE 'invoiceNumber column already exists';
        END IF;
      END $$;
    `);

    // Add shipping_cost column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'shippingCost'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "shippingCost" DECIMAL(15,2);
          RAISE NOTICE 'Added shippingCost column';
        ELSE
          RAISE NOTICE 'shippingCost column already exists';
        END IF;
      END $$;
    `);

    // Add payment_status column
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'shipments' AND column_name = 'paymentStatus'
        ) THEN
          ALTER TABLE shipments ADD COLUMN "paymentStatus" BOOLEAN;
          RAISE NOTICE 'Added paymentStatus column';
        ELSE
          RAISE NOTICE 'paymentStatus column already exists';
        END IF;
      END $$;
    `);

    console.log('✅ All columns added successfully\n');

    // Create indexes for performance
    console.log('🔄 Creating indexes...');
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_shipments_departure_warehouse 
      ON shipments("departureWarehouseId");
    `);
    console.log('✅ Created index on departureWarehouseId');

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_shipments_arrival_warehouse 
      ON shipments("arrivalWarehouseId");
    `);
    console.log('✅ Created index on arrivalWarehouseId');

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_shipments_vehicle 
      ON shipments("vehicleId");
    `);
    console.log('✅ Created index on vehicleId');

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_shipments_payment_type 
      ON shipments("paymentType");
    `);
    console.log('✅ Created index on paymentType\n');

    // Add foreign key constraints
    console.log('🔄 Adding foreign key constraints...');
    
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'fk_shipments_departure_warehouse'
        ) THEN
          ALTER TABLE shipments 
          ADD CONSTRAINT fk_shipments_departure_warehouse 
          FOREIGN KEY ("departureWarehouseId") REFERENCES warehouses(id);
          RAISE NOTICE 'Added foreign key constraint for departureWarehouseId';
        ELSE
          RAISE NOTICE 'Foreign key constraint for departureWarehouseId already exists';
        END IF;
      END $$;
    `);

    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'fk_shipments_arrival_warehouse'
        ) THEN
          ALTER TABLE shipments 
          ADD CONSTRAINT fk_shipments_arrival_warehouse 
          FOREIGN KEY ("arrivalWarehouseId") REFERENCES warehouses(id);
          RAISE NOTICE 'Added foreign key constraint for arrivalWarehouseId';
        ELSE
          RAISE NOTICE 'Foreign key constraint for arrivalWarehouseId already exists';
        END IF;
      END $$;
    `);

    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'fk_shipments_vehicle'
        ) THEN
          ALTER TABLE shipments 
          ADD CONSTRAINT fk_shipments_vehicle 
          FOREIGN KEY ("vehicleId") REFERENCES vehicles(id);
          RAISE NOTICE 'Added foreign key constraint for vehicleId';
        ELSE
          RAISE NOTICE 'Foreign key constraint for vehicleId already exists';
        END IF;
      END $$;
    `);

    console.log('✅ All foreign key constraints added successfully\n');

    // Verify table structure
    console.log('🔍 Verifying updated table structure...');
    const tableInfo = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        character_maximum_length,
        numeric_precision,
        numeric_scale,
        is_nullable,
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'shipments'
      AND column_name IN (
        'departureWarehouseId', 'arrivalWarehouseId', 'manufacturerName', 
        'manufacturerCompany', 'vehicleId', 'paymentType', 'invoiceTitle', 
        'taxNumber', 'taxOffice', 'invoiceNumber', 'shippingCost', 'paymentStatus'
      )
      ORDER BY ordinal_position;
    `);

    console.log('📋 New columns in shipments table:');
    tableInfo.rows.forEach(col => {
      const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
      const precision = col.numeric_precision && col.numeric_scale 
        ? `(${col.numeric_precision},${col.numeric_scale})` 
        : '';
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      console.log(`  ✅ ${col.column_name}: ${col.data_type}${length}${precision} ${nullable}${defaultVal}`);
    });

    // Verify indexes
    console.log('\n🔍 Verifying indexes...');
    const indexes = await client.query(`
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

    console.log('📋 New indexes:');
    indexes.rows.forEach(idx => {
      console.log(`  ✅ ${idx.indexname}`);
    });

    // Verify constraints
    console.log('\n🔍 Verifying constraints...');
    const constraints = await client.query(`
      SELECT conname, contype, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'shipments'::regclass
      AND conname IN (
        'fk_shipments_departure_warehouse',
        'fk_shipments_arrival_warehouse',
        'fk_shipments_vehicle',
        'check_payment_type'
      )
      ORDER BY conname;
    `);

    console.log('📋 New constraints:');
    constraints.rows.forEach(con => {
      const type = con.contype === 'p' ? 'PRIMARY KEY' : 
                   con.contype === 'u' ? 'UNIQUE' : 
                   con.contype === 'f' ? 'FOREIGN KEY' : 
                   con.contype === 'c' ? 'CHECK' : 'OTHER';
      console.log(`  ✅ ${con.conname} (${type})`);
    });

    console.log('\n✅ Shipments table enhancement completed successfully!');
    console.log('\n📝 Summary:');
    console.log('  - Added 11 new columns to shipments table');
    console.log('  - Created 4 indexes for query performance');
    console.log('  - Added 3 foreign key constraints');
    console.log('  - Added 1 CHECK constraint for payment_type');
    console.log('  - All columns support Turkish characters (UTF-8)');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

addShipmentEnhancementColumns();
