const { getDbClient } = require('../src/lib/db-direct.ts');

(async () => {
  const client = await getDbClient();
  try {
    const result = await client.query(`
      SELECT conname, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'vehicles'::regclass
      AND contype = 'u'
    `);
    console.log('Unique constraints on vehicles table:');
    console.log(JSON.stringify(result.rows, null, 2));
  } finally {
    await client.end();
  }
})();
