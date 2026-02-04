import { PrismaClient } from '@prisma/client'

// 🚨 ULTRA-SIMPLIFIED DATABASE CONNECTION FOR NEON POSTGRESQL
// Focusing only on DATABASE_URL with enhanced error reporting

console.log('🔗 ULTRA-SIMPLE PRISMA CLIENT INITIALIZATION')

// CRITICAL: Explicitly ignore POSTGRES_PRISMA_URL which uses prisma:// protocol
// This is auto-injected by Vercel's Neon integration but causes issues
// We want direct PostgreSQL connections only

// Get the exact DATABASE_URL the user provided
// Try multiple environment variables in order of preference
// EXPLICITLY SKIP POSTGRES_PRISMA_URL
const databaseUrl = process.env.DATABASE_URL || 
                    process.env.POSTGRES_URL || 
                    process.env.DATABASE_URL_UNPOOLED ||
                    process.env.POSTGRES_URL_NON_POOLING

console.log('Environment Check:', {
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: !!process.env.VERCEL,
  HAS_DATABASE_URL: !!process.env.DATABASE_URL,
  HAS_POSTGRES_URL: !!process.env.POSTGRES_URL,
  HAS_POSTGRES_PRISMA_URL: !!process.env.POSTGRES_PRISMA_URL,
  USING_URL: databaseUrl ? databaseUrl.substring(0, 30) + '...' : 'NOT SET',
  URL_PROTOCOL: databaseUrl ? databaseUrl.split(':')[0] : 'NONE'
})

if (!databaseUrl) {
  console.error('❌ NO DATABASE_URL FOUND!')
  console.error('Available environment variables:', Object.keys(process.env).filter(key => key.includes('DATABASE') || key.includes('POSTGRES')))
  throw new Error('DATABASE_URL environment variable is required')
}

// CRITICAL VALIDATION: Ensure we're not using prisma:// protocol
if (databaseUrl.startsWith('prisma://') || databaseUrl.startsWith('prisma+postgres://')) {
  console.error('❌ INVALID DATABASE URL PROTOCOL!')
  console.error('Detected prisma:// protocol which is not supported for direct connections')
  console.error('This usually means POSTGRES_PRISMA_URL is being used instead of DATABASE_URL')
  throw new Error('Invalid database URL protocol. Please use postgresql:// connection string.')
}

// Ultra-simple Prisma client - no complex logic, just direct connection
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const createUltraSimplePrismaClient = () => {
  console.log('🛠️ Creating ultra-simple Prisma client...')
  
  try {
    const client = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl
        }
      },
      log: process.env.NODE_ENV === 'development' 
        ? ['query', 'error', 'warn', 'info']
        : ['error'],
      errorFormat: 'pretty'
    })
    
    console.log('✅ Prisma client created successfully')
    return client
  } catch (error) {
    console.error('❌ Failed to create Prisma client:', error)
    throw error
  }
}

export const prisma = globalForPrisma.prisma ?? createUltraSimplePrismaClient()

// Store in global only in development to prevent hot reload issues
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma

// Simple connection test function
export async function testDatabaseConnection() {
  try {
    console.log('🧪 Testing database connection...')
    await prisma.$queryRaw`SELECT 1 as test`
    console.log('✅ Database connection test SUCCESSFUL')
    return { success: true, error: null }
  } catch (error: any) {
    console.error('❌ Database connection test FAILED:', error)
    return { success: false, error: error.message }
  }
}

// Enhanced connection test with detailed error reporting
export async function detailedConnectionTest() {
  try {
    console.log('🔍 Running detailed connection test...')
    
    // Test basic connection
    await prisma.$connect()
    console.log('✅ Prisma $connect successful')
    
    // Test simple query
    const result = await prisma.$queryRaw`SELECT version() as db_version`
    console.log('✅ Database query successful:', result)
    
    // Test if we can access tables (without failing if they don't exist)
    try {
      await prisma.$queryRaw`SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'`
      console.log('✅ Can access database schema')
    } catch (schemaError: any) {
      console.log('⚠️ Schema access issue (may be normal):', schemaError.message)
    }
    
    return { 
      success: true, 
      error: null,
      details: 'All connection tests passed'
    }
  } catch (error: any) {
    console.error('❌ Detailed connection test failed:', error)
    return {
      success: false,
      error: error.message,
      details: error.stack
    }
  }
}
