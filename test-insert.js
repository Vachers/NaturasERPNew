const { Client } = require('pg');
async function run() {
  const c = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });
  await c.connect();
  
  try {
    const r = await c.query(
      `INSERT INTO automation_productions (id, code, "batchNumber", date, status, notes, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), 'TEST-001', 'BATCH-TEST', NOW(), 'PLANNING', 'test', NOW(), NOW()) RETURNING *`
    );
    console.log('INSERT success:', JSON.stringify(r.rows[0], null, 2));
    
    // Clean up
    await c.query('DELETE FROM automation_productions WHERE code = $1', ['TEST-001']);
    console.log('Cleanup done');
  } catch (e) {
    console.error('Error:', e.message);
  }
  
  await c.end();
}
run();
