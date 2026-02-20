const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function run() {
  const c = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });
  await c.connect();
  
  // Verify all users
  const r = await c.query('SELECT id, email, name, role, "isActive", "failedLoginAttempts", "lockedUntil" FROM users');
  console.log('=== ALL USERS ===');
  r.rows.forEach(u => console.log(u.email, '|', u.role, '|', u.name, '| active:', u.isActive, '| failed:', u.failedLoginAttempts, '| locked:', u.lockedUntil));
  
  // Test password
  const admin = await c.query('SELECT password FROM users WHERE email = $1', ['admin@naturafeed.com']);
  if (admin.rows.length > 0) {
    const match = await bcrypt.compare('123456', admin.rows[0].password);
    console.log('\nLogin test admin@naturafeed.com / 123456:', match ? 'OK' : 'FAIL');
  } else {
    console.log('\nWARNING: admin@naturafeed.com not found!');
  }
  
  await c.end();
}
run().catch(e => console.error(e));
