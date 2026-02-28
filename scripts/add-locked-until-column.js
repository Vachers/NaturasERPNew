const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function addColumn() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Add lockedUntil column
    console.log('🔄 Adding lockedUntil column...');
    await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS "lockedUntil" TIMESTAMP;
    `);
    console.log('✅ Column added successfully\n');

    // Verify
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users' AND column_name = 'lockedUntil';
    `);

    if (result.rows.length > 0) {
      console.log('✅ Verification successful:');
      console.log(`   Column: ${result.rows[0].column_name}`);
      console.log(`   Type: ${result.rows[0].data_type}`);
      console.log(`   Nullable: ${result.rows[0].is_nullable}`);
    } else {
      console.log('❌ Column not found after creation');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

addColumn();
