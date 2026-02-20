const { Client } = require('pg');
async function run() {
  const c = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });
  await c.connect();
  const r = await c.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name");
  console.log('All tables:');
  r.rows.forEach(row => console.log('  ' + row.table_name));
  await c.end();
}
run().catch(e => console.error(e));
