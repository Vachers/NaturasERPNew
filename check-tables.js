const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require';

const client = new Client({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function checkTables() {
  try {
    console.log('🔗 Connecting to Neon database...');
    await client.connect();
    console.log('✅ Connected!');

    // List all tables
    console.log('\n📊 All tables in database:');
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log(`Found ${result.rows.length} tables:\n`);
    result.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    // Check if users table exists
    const hasUsers = result.rows.some(row => row.table_name === 'users');
    console.log(`\n❓ Users table exists: ${hasUsers ? '✅ YES' : '❌ NO'}`);

    if (hasUsers) {
      // Count users
      const countResult = await client.query('SELECT COUNT(*) FROM users');
      console.log(`   Users count: ${countResult.rows[0].count}`);
      
      // Show users
      if (countResult.rows[0].count > 0) {
        const usersResult = await client.query('SELECT id, email, name, role FROM users');
        console.log('\n   Existing users:');
        usersResult.rows.forEach(user => {
          console.log(`      - ${user.email} (${user.role})`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await client.end();
    console.log('\n🔌 Disconnected from database');
  }
}

checkTables();
