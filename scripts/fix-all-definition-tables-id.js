const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function fixAllTables() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✓ Connected to database');

    // List of all tables that need id DEFAULT
    const tables = [
      'warehouses',
      'warehouse_sections',
      'users',
      'current_accounts',
      'shipments',
      'stocks',
      'vehicles',
      'drivers'
    ];

    console.log('\nFixing id columns for all definition tables...\n');

    for (const table of tables) {
      try {
        // Check if table exists
        const tableCheck = await client.query(`
          SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_name = $1
          )
        `, [table]);

        if (!tableCheck.rows[0].exists) {
          console.log(`⚠ Table ${table} does not exist, skipping...`);
          continue;
        }

        // Check if id column exists
        const columnCheck = await client.query(`
          SELECT column_name, data_type, column_default
          FROM information_schema.columns
          WHERE table_name = $1 AND column_name = 'id'
        `, [table]);

        if (columnCheck.rows.length === 0) {
          console.log(`⚠ Table ${table} has no id column, skipping...`);
          continue;
        }

        const currentDefault = columnCheck.rows[0].column_default;
        
        if (currentDefault && currentDefault.includes('gen_random_uuid')) {
          console.log(`✓ ${table}.id already has UUID default`);
          continue;
        }

        // Add DEFAULT
        await client.query(`
          ALTER TABLE ${table} 
          ALTER COLUMN id SET DEFAULT gen_random_uuid()::text
        `);
        console.log(`✓ ${table}.id now has DEFAULT gen_random_uuid()::text`);
      } catch (error) {
        console.error(`❌ Error fixing ${table}:`, error.message);
      }
    }

    console.log('\n✅ All tables processed!');
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
    process.exit(1);
  }
}

fixAllTables();
