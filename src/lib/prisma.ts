import { PrismaClient } from '@prisma/client'

// FIX DATABASE URL FORMAT BEFORE PRISMA SEES IT
// This must happen before any Prisma operations
function fixDatabaseUrl() {
  // In production, prefer POSTGRES_* env vars over DATABASE_URL
  // DATABASE_URL might be MySQL/other format incompatible with PostgreSQL
  const urls = process.env.NODE_ENV === 'production' ? [
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL  // Last resort in production
  ] : [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING
  ]
  
  console.log('🔍 Environment variable priority order:', {
    NODE_ENV: process.env.NODE_ENV,
    order: process.env.NODE_ENV === 'production' ?
      ['POSTGRES_URL', 'POSTGRES_PRISMA_URL', 'POSTGRES_URL_NON_POOLING', 'DATABASE_URL'] :
      ['DATABASE_URL', 'POSTGRES_URL', 'POSTGRES_PRISMA_URL', 'POSTGRES_URL_NON_POOLING']
  })
  
  const availableUrl = urls.find(url => url && url.trim().length > 0)
  
  if (availableUrl) {
    let fixedUrl = availableUrl.trim()
    console.log('🔍 Original URL format:', fixedUrl.substring(0, Math.min(30, fixedUrl.length)) + '...')
    
    // MySQL to PostgreSQL conversion
    if (fixedUrl.startsWith('mysql://')) {
      fixedUrl = fixedUrl.replace('mysql://', 'postgresql://')
      console.log('🔄 Converted mysql:// → postgresql://')
    }
    
    // PRODUCTION: Convert to Prisma Cloud format if needed
    if (process.env.NODE_ENV === 'production' && process.env.VERCEL) {
      // If DATABASE_URL exists but missing PostgreSQL env vars, assume Prisma Cloud needed
      const hasPrismaVars = process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL
      
      if (!hasPrismaVars && !fixedUrl.startsWith('prisma://') && !fixedUrl.startsWith('prismagres://')) {
        if (fixedUrl.startsWith('postgresql://') || fixedUrl.startsWith('postgres://')) {
          // Convert PostgreSQL URL to Prisma Cloud format for production
          fixedUrl = fixedUrl.replace(/^postgres(ql)?:\/\//, 'prisma://')
          console.log('🔄 Production: Converted to Prisma Cloud format (prisma://)')
        } else if (fixedUrl.includes('@') && fixedUrl.includes('/')) {
          // Add prisma:// for production Vercel deployment
          fixedUrl = 'prisma://' + fixedUrl.replace(/^[^:]+:\/\//, '')
          console.log('🔄 Production: Added prisma:// protocol for Prisma Cloud')
        }
      }
    }
    
    // Add postgresql:// if missing but URL looks valid (development)
    if (!fixedUrl.match(/^(postgres|postgresql|prisma|prismagres):\/\//)) {
      if (fixedUrl.includes('@') && fixedUrl.includes('/')) {
        const protocol = (process.env.NODE_ENV === 'production' && process.env.VERCEL) ? 'prisma://' : 'postgresql://'
        fixedUrl = protocol + fixedUrl.replace(/^[^:]+:\/\//, '')
        console.log(`🔄 Added ${protocol} protocol`)
      } else {
        console.error('❌ Invalid URL format, cannot fix automatically')
        return availableUrl // Return original if can't fix
      }
    }
    
    console.log('✅ Fixed URL format:', fixedUrl.substring(0, Math.min(30, fixedUrl.length)) + '...')
    
    // Override the environment variable BEFORE Prisma sees it
    if (fixedUrl !== availableUrl) {
      process.env.DATABASE_URL = fixedUrl
      console.log('🔧 Environment variable DATABASE_URL updated')
    }
    
    return fixedUrl
  }
  
  return null
}

// Fix URL format immediately
const databaseUrl = fixDatabaseUrl()

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Enhanced PrismaClient configuration for production
const createPrismaClient = () => {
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
        url: databaseUrl || undefined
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
