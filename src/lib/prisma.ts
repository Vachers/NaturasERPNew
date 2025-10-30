import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Enhanced PrismaClient configuration for production
const createPrismaClient = () => {
  // Environment variable validation
  const databaseUrl = process.env.DATABASE_URL ||
                     process.env.POSTGRES_URL ||
                     process.env.POSTGRES_PRISMA_URL ||
                     process.env.POSTGRES_URL_NON_POOLING

  // Development fallback
  if (!databaseUrl && process.env.NODE_ENV === 'development') {
    console.warn('⚠️  No database URL found, using development fallback')
  }

  // Production validation
  if (!databaseUrl && process.env.NODE_ENV === 'production') {
    console.error('❌ CRITICAL: No PostgreSQL database URL found in production!')
    console.error('Available env vars:', {
      NODE_ENV: process.env.NODE_ENV,
      POSTGRES_URL: !!process.env.POSTGRES_URL,
      DATABASE_URL: !!process.env.DATABASE_URL,
      POSTGRES_PRISMA_URL: !!process.env.POSTGRES_PRISMA_URL,
      POSTGRES_URL_NON_POOLING: !!process.env.POSTGRES_URL_NON_POOLING
    })
    throw new Error('Database configuration missing in production')
  }

  console.log(`🔗 Connecting to database in ${process.env.NODE_ENV} mode`)

  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: databaseUrl
      }
    },
    errorFormat: 'pretty'
  })

  // Enhanced error handling
  client.$on('error' as never, (e: any) => {
    console.error('💥 Prisma Client Error:', e)
  })

  // Connection test
  client.$connect().then(() => {
    console.log('✅ Database connection established')
  }).catch((error) => {
    console.error('❌ Database connection failed:', error)
  })

  return client
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
