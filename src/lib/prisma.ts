import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Enhanced PrismaClient configuration for production
const createPrismaClient = () => {
  // Environment variable validation
  let databaseUrl = process.env.DATABASE_URL ||
                    process.env.POSTGRES_URL ||
                    process.env.POSTGRES_PRISMA_URL ||
                    process.env.POSTGRES_URL_NON_POOLING

  // URL Format transformation for PostgreSQL compatibility
  if (databaseUrl) {
    databaseUrl = databaseUrl.trim()
    console.log('🔍 Original URL protocol:', databaseUrl.substring(0, databaseUrl.indexOf('://') + 3))
    
    // Transform mysql:// to postgresql://
    if (databaseUrl.startsWith('mysql://')) {
      databaseUrl = databaseUrl.replace('mysql://', 'postgresql://')
      console.log('🔄 Transformed mysql:// to postgresql://')
    }
    
    // Add postgresql:// protocol if missing but URL looks valid
    if (!databaseUrl.match(/^(postgres|postgresql|prisma):\/\//)) {
      if (databaseUrl.includes('@') && databaseUrl.includes('/')) {
        // Remove any existing protocol and add postgresql://
        databaseUrl = 'postgresql://' + databaseUrl.replace(/^[^:]+:\/\//, '')
        console.log('🔄 Added postgresql:// protocol to database URL')
      } else {
        console.error('❌ Invalid database URL format:', databaseUrl.substring(0, 50) + '...')
      }
    }
    
    console.log('✅ Final URL protocol:', databaseUrl.substring(0, databaseUrl.indexOf('://') + 3))
  }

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
