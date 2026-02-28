import { Client } from 'pg'

// Direct PostgreSQL connection - create new client for each request
const connectionString = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

export async function getDbClient() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })
  
  await client.connect()
  return client
}

export { connectionString }

