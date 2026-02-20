const { Client } = require('pg');
async function run() {
  const c = new Client({
    connectionString: 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require',
    ssl: { rejectUnauthorized: false }
  });
  await c.connect();
  
  const r1 = await c.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='automation_productions' ORDER BY ordinal_position");
  console.log('automation_productions columns:');
  r1.rows.forEach(row => console.log('  ' + row.column_name + ' (' + row.data_type + ')'));
  
  console.log('');
  
  const r2 = await c.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='automation_batches' ORDER BY ordinal_position");
  console.log('automation_batches columns:');
  r2.rows.forEach(row => console.log('  ' + row.column_name + ' (' + row.data_type + ')'));

  // Also check bunker_analysis_data
  const r3 = await c.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='bunker_analysis_data' ORDER BY ordinal_position");
  console.log('\nbunker_analysis_data columns:');
  r3.rows.forEach(row => console.log('  ' + row.column_name + ' (' + row.data_type + ')'));
  
  await c.end();
}
run().catch(e => console.error(e));
