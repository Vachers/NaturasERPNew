const { getDbClient } = require('../src/lib/db-direct.js');

(async () => {
  const client = await getDbClient();
  try {
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'vehicles' 
      ORDER BY ordinal_position
    `);
    console.log('Vehicles table schema:');
    console.log(JSON.stringify(result.rows, null, 2));
  } finally {
    await client.end();
  }
})();
