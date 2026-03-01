const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function createVehiclesTable() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Create vehicles table
    console.log('🔄 Creating vehicles table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        "truckPlate" VARCHAR(20) NOT NULL,
        "trailerPlate" VARCHAR(20),
        "driverFullName" VARCHAR(255),
        "driverIdNumber" VARCHAR(11),
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    console.log('✅ vehicles table created\n');

    // Add unique constraint on truckPlate and trailerPlate combination
    console.log('🔄 Adding unique constraint on (truckPlate, trailerPlate)...');
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'unique_vehicle_plates'
        ) THEN
          ALTER TABLE vehicles 
          ADD CONSTRAINT unique_vehicle_plates 
          UNIQUE ("truckPlate", "trailerPlate");
        END IF;
      END $$;
    `);
    console.log('✅ Unique constraint added\n');

    // Create indexes for autocomplete performance
    console.log('🔄 Creating indexes for autocomplete performance...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_vehicles_truck_plate ON vehicles("truckPlate");
      CREATE INDEX IF NOT EXISTS idx_vehicles_trailer_plate ON vehicles("trailerPlate");
      CREATE INDEX IF NOT EXISTS idx_vehicles_driver_name ON vehicles("driverFullName");
    `);
    console.log('✅ Indexes created\n');

    // Verify table structure
    console.log('🔍 Verifying table structure...');
    const tableInfo = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        character_maximum_length,
        is_nullable,
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'vehicles'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Table structure:');
    tableInfo.rows.forEach(col => {
      const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      console.log(`  ✅ ${col.column_name}: ${col.data_type}${length} ${nullable}${defaultVal}`);
    });

    // Verify indexes
    console.log('\n🔍 Verifying indexes...');
    const indexes = await client.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'vehicles'
      ORDER BY indexname;
    `);

    console.log('📋 Indexes:');
    indexes.rows.forEach(idx => {
      console.log(`  ✅ ${idx.indexname}`);
    });

    // Verify constraints
    console.log('\n🔍 Verifying constraints...');
    const constraints = await client.query(`
      SELECT conname, contype, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'vehicles'::regclass
      ORDER BY conname;
    `);

    console.log('📋 Constraints:');
    constraints.rows.forEach(con => {
      const type = con.contype === 'p' ? 'PRIMARY KEY' : 
                   con.contype === 'u' ? 'UNIQUE' : 
                   con.contype === 'f' ? 'FOREIGN KEY' : 'OTHER';
      console.log(`  ✅ ${con.conname} (${type})`);
    });

    console.log('\n✅ Vehicles table setup completed successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

createVehiclesTable();
