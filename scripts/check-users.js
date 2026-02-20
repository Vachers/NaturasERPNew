const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function run() {
  const c = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });
  await c.connect();
  
  // Check current admin password
  const r = await c.query('SELECT id, email, name, password, role FROM users WHERE email = $1', ['admin@naturafeed.com']);
  if (r.rows.length > 0) {
    const user = r.rows[0];
    console.log('User:', user.email, '| Role:', user.role);
    console.log('Password hash:', user.password);
    console.log('Hash starts with $2:', user.password.startsWith('$2'));
    console.log('Hash length:', user.password.length);
    
    // Test various passwords
    const test123456 = await bcrypt.compare('123456', user.password);
    console.log('\n123456 matches:', test123456);
    
    // Reset to 123456 for testing
    const newHash = await bcrypt.hash('123456', 12);
    await c.query('UPDATE users SET password = $1, "failedLoginAttempts" = 0, "lockedUntil" = NULL WHERE email = $2', [newHash, 'admin@naturafeed.com']);
    console.log('\nPassword reset to 123456');
    
    // Verify
    const verify = await c.query('SELECT password FROM users WHERE email = $1', ['admin@naturafeed.com']);
    const match = await bcrypt.compare('123456', verify.rows[0].password);
    console.log('Verification:', match);
  }
  
  await c.end();
}
run().catch(e => console.error(e));
