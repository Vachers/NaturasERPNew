const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require';

const client = new Client({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function runMigrations() {
  try {
    console.log('🔗 Connecting to Neon database...');
    await client.connect();
    console.log('✅ Connected!');

    // Read migration file
    const migrationPath = path.join(__dirname, 'prisma', 'migrations', '20251103122500_add_worksheet_system_postgresql', 'migration.sql');
    console.log('\n📄 Reading migration file:', migrationPath);
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    console.log(`Migration file size: ${migrationSQL.length} bytes`);

    // Run migration
    console.log('\n🚀 Running migration...');
    await client.query(migrationSQL);
    console.log('✅ Migration completed successfully!');

    // Verify tables
    console.log('\n🔍 Verifying tables...');
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log(`\nCreated ${result.rows.length} tables:`);
    result.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('already exists')) {
      console.log('\n⚠️  Tables already exist. This is OK.');
    } else {
      console.error('Stack:', error.stack);
    }
  } finally {
    await client.end();
    console.log('\n🔌 Disconnected from database');
  }
}

runMigrations();
