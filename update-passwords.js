const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

const client = new Client({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function updatePasswords() {
  try {
    console.log('🔗 Connecting to Neon database...');
    await client.connect();
    console.log('✅ Connected!');

    // New correct hash for password "123456"
    const correctHash = '$2a$10$td7T17kmPzTgPNDwsRXGF.hTO6lSIEg8FnaO2Yn/EaR7olfJvVHA.';

    console.log('\n🔄 Updating passwords for all users...');
    
    const result = await client.query(`
      UPDATE users 
      SET password = $1 
      WHERE email IN ('admin@pareto.com', 'mudur@pareto.com', 'kullanici@pareto.com')
      RETURNING email, name
    `, [correctHash]);

    console.log(`✅ Updated ${result.rows.length} users:`);
    result.rows.forEach(user => {
      console.log(`   - ${user.email} (${user.name})`);
    });

    console.log('\n✅ Password update completed successfully!');
    console.log('\n📝 You can now login with:');
    console.log('   Email: admin@pareto.com');
    console.log('   Password: 123456');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔌 Disconnected from database');
  }
}

updatePasswords();
