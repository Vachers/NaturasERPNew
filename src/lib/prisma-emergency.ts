import { PrismaClient } from '@prisma/client'

// 🚨 EMERGENCY DATABASE CONNECTION - SIMPLIFIED APPROACH
// This is a simplified, production-ready database connection
// Removing all complex URL conversion logic that may be causing issues

console.log('🆘 EMERGENCY PRISMA CLIENT INITIALIZATION')
console.log('Environment:', {
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: !!process.env.VERCEL,
  hasDatabase: !!process.env.DATABASE_URL,
  hasPostgres: !!process.env.POSTGRES_URL,
  hasPrismaUrl: !!process.env.POSTGRES_PRISMA_URL
})

// EMERGENCY DATABASE URL PRIORITY
function getEmergencyDatabaseUrl(): string | null {
  // Try environment variables in production-proven order
  const candidates = [
    process.env.POSTGRES_PRISMA_URL,     // Vercel Postgres (pooled)
    process.env.POSTGRES_URL,            // Vercel Postgres (direct)
    process.env.DATABASE_URL,            // General fallback
    process.env.POSTGRES_URL_NON_POOLING // Vercel Postgres (non-pooled)
  ]
  
  for (const url of candidates) {
    if (url && url.trim()) {
      console.log(`✅ Found database URL: ${url.split('://')[0]}://...`)
      return url.trim()
    }
  }
  
  console.error('❌ NO DATABASE URL FOUND!')
  return null
}

const databaseUrl = getEmergencyDatabaseUrl()

if (!databaseUrl && process.env.NODE_ENV === 'production') {
  throw new Error('🚨 EMERGENCY: No database URL available in production!')
}

// SIMPLIFIED PRISMA CLIENT - NO COMPLEX LOGIC
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const createEmergencyPrismaClient = () => {
  console.log('🔗 Creating emergency Prisma client...')
  
  if (!databaseUrl) {
    throw new Error('Database URL not found')
  }
  
  const client = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl
      }
    },
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error'],
    errorFormat: 'pretty'
  })
  
  // Test connection immediately
  client.$connect()
    .then(() => {
      console.log('✅ Emergency database connection established')
    })
    .catch((error) => {
      console.error('❌ Emergency database connection failed:', error)
      console.error('URL being used:', databaseUrl?.substring(0, 50) + '...')
    })
  
  return client
}

export const prisma = globalForPrisma.prisma ?? createEmergencyPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma

// Emergency connection test function
export async function testDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1 as test`
    console.log('✅ Database connection test successful')
    return true
  } catch (error) {
    console.error('❌ Database connection test failed:', error)
    return false
  }
}