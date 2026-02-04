const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require';

const client = new Client({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function seedUsers() {
  try {
    console.log('🔗 Connecting to Neon database...');
    await client.connect();
    console.log('✅ Connected!');

    // Check if users exist
    console.log('\n📊 Checking existing users...');
    const checkResult = await client.query('SELECT COUNT(*) FROM users');
    console.log(`Found ${checkResult.rows[0].count} existing users`);

    if (checkResult.rows[0].count > 0) {
      console.log('⚠️  Users already exist. Skipping seed.');
      await client.end();
      return;
    }

    // Insert users
    console.log('\n🌱 Seeding users...');
    const insertSQL = `
      INSERT INTO users (id, email, name, password, role, department, "isActive", "createdAt", "updatedAt")
      VALUES 
        ('clzadmin001', 'admin@pareto.com', 'Sistem Yöneticisi', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', 'Bilgi İşlem', true, NOW(), NOW()),
        ('clzmudur001', 'mudur@pareto.com', 'Ahmet Yılmaz', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'MANAGER', 'Üretim', true, NOW(), NOW()),
        ('clzuser001', 'kullanici@pareto.com', 'Fatma Demir', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', 'Kalite Kontrol', true, NOW(), NOW())
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email, name, role;
    `;

    const result = await client.query(insertSQL);
    console.log(`✅ Created ${result.rows.length} users:`);
    result.rows.forEach(user => {
      console.log(`   - ${user.email} (${user.role})`);
    });

    // Verify
    console.log('\n🔍 Verifying users...');
    const verifyResult = await client.query('SELECT id, email, name, role, department FROM users ORDER BY role');
    console.log('\nAll users in database:');
    verifyResult.rows.forEach(user => {
      console.log(`   ${user.email} - ${user.name} (${user.role}) - ${user.department}`);
    });

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📝 You can now login with:');
    console.log('   Email: admin@pareto.com');
    console.log('   Password: 123456');
    console.log('   URL: https://pareto-erp.vercel.app/auth/login');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await client.end();
    console.log('\n🔌 Disconnected from database');
  }
}

seedUsers();
