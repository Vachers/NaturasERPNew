import { PrismaClient } from '@prisma/client'

// 🚨 CRITICAL: FIX DATABASE URL FORMAT **BEFORE** SCHEMA VALIDATION
// This must run IMMEDIATELY when this module loads, before any Prisma operations
// The schema.prisma file references env("DATABASE_URL") directly, so we must
// fix the environment variable before Prisma validates the schema

// IMMEDIATE URL FIXING - Runs when module loads
if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
  console.log('🚨 EMERGENCY URL CONVERSION - Schema validation fix')
  console.log('- Environment:', {
    NODE_ENV: process.env.NODE_ENV,
    VERCEL: process.env.VERCEL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    hasDatabase: !!process.env.DATABASE_URL
  })
  
  const originalUrl = process.env.DATABASE_URL
  console.log('- Original DATABASE_URL protocol:', originalUrl.split('://')[0])
  console.log('- Original URL first 50 chars:', originalUrl.substring(0, 50) + '...')
  
  // Check if conversion is needed
  if (originalUrl.startsWith('postgresql://') || originalUrl.startsWith('postgres://')) {
    // Convert to Prisma Cloud format
    const fixedUrl = originalUrl.replace(/^postgres(ql)?:\/\//, 'prisma://')
    process.env.DATABASE_URL = fixedUrl
    console.log('✅ CONVERTED DATABASE_URL for schema validation')
    console.log('- New DATABASE_URL protocol:', fixedUrl.split('://')[0])
    console.log('- New URL first 50 chars:', fixedUrl.substring(0, 50) + '...')
    console.log('- Conversion completed BEFORE schema validation')
  } else if (originalUrl.startsWith('prisma://') || originalUrl.startsWith('prismapostgres://')) {
    console.log('- URL already in correct Prisma Cloud format')
  } else {
    console.log('- WARNING: Unknown URL format:', originalUrl.split('://')[0])
  }
}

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
    console.log('🔍 DETAILED URL ANALYSIS:')
    console.log('- Original URL length:', fixedUrl.length)
    console.log('- Original URL first 50 chars:', fixedUrl.substring(0, 50) + '...')
    console.log('- Original URL protocol:', fixedUrl.split('://')[0])
    console.log('- Environment context:', {
      NODE_ENV: process.env.NODE_ENV,
      VERCEL: process.env.VERCEL,
      isProduction: process.env.NODE_ENV === 'production',
      isVercel: !!process.env.VERCEL
    })
    
    // MySQL to PostgreSQL conversion
    if (fixedUrl.startsWith('mysql://')) {
      fixedUrl = fixedUrl.replace('mysql://', 'postgresql://')
      console.log('🔄 Converted mysql:// → postgresql://')
    }
    
    // PRODUCTION: Convert to Prisma Cloud format if needed
    if (process.env.NODE_ENV === 'production' && process.env.VERCEL) {
      console.log('🏭 PRODUCTION CONVERSION LOGIC TRIGGERED')
      // If DATABASE_URL exists but missing PostgreSQL env vars, assume Prisma Cloud needed
      const hasPrismaVars = process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL
      console.log('- Has Prisma vars:', hasPrismaVars)
      console.log('- Current URL starts with prisma://', fixedUrl.startsWith('prisma://'))
      console.log('- Current URL starts with prismagres://', fixedUrl.startsWith('prismagres://'))
      
      if (!hasPrismaVars && !fixedUrl.startsWith('prisma://') && !fixedUrl.startsWith('prismagres://')) {
        console.log('🎯 ATTEMPTING URL CONVERSION...')
        
        if (fixedUrl.startsWith('postgresql://') || fixedUrl.startsWith('postgres://')) {
          console.log('✅ Converting postgresql/postgres URL to prisma://')
          fixedUrl = fixedUrl.replace(/^postgres(ql)?:\/\//, 'prisma://')
          console.log('🔄 Production: Converted to Prisma Cloud format (prisma://)')
        } else if (fixedUrl.includes('@') && fixedUrl.includes('/')) {
          console.log('✅ Adding prisma:// protocol to unknown format URL')
          fixedUrl = 'prisma://' + fixedUrl.replace(/^[^:]+:\/\//, '')
          console.log('🔄 Production: Added prisma:// protocol for Prisma Cloud')
        } else {
          console.warn('⚠️ URL format not recognized for conversion:', {
            hasAtSymbol: fixedUrl.includes('@'),
            hasSlash: fixedUrl.includes('/'),
            protocol: fixedUrl.split('://')[0]
          })
        }
        
        console.log('🎯 CONVERSION RESULT:')
        console.log('- New URL protocol:', fixedUrl.split('://')[0])
        console.log('- New URL first 50 chars:', fixedUrl.substring(0, 50) + '...')
      } else {
        console.log('❌ CONVERSION SKIPPED - Conditions not met')
        if (hasPrismaVars) console.log('  - Reason: Prisma vars already present')
        if (fixedUrl.startsWith('prisma://')) console.log('  - Reason: Already prisma:// format')
        if (fixedUrl.startsWith('prismagres://')) console.log('  - Reason: Already prismagres:// format')
      }
    } else {
      console.log('🏠 DEVELOPMENT MODE - No Prisma Cloud conversion needed')
    }
    
    // Add postgresql:// if missing but URL looks valid (development)
    if (!fixedUrl.match(/^(postgres|postgresql|prisma|prismagres):\/\//)) {
      console.log('🔧 URL MISSING PROTOCOL - Adding default protocol')
      if (fixedUrl.includes('@') && fixedUrl.includes('/')) {
        const protocol = (process.env.NODE_ENV === 'production' && process.env.VERCEL) ? 'prisma://' : 'postgresql://'
        fixedUrl = protocol + fixedUrl.replace(/^[^:]+:\/\//, '')
        console.log(`🔄 Added ${protocol} protocol`)
      } else {
        console.error('❌ Invalid URL format, cannot fix automatically')
        console.log('URL analysis:', {
          hasAtSymbol: fixedUrl.includes('@'),
          hasSlash: fixedUrl.includes('/'),
          length: fixedUrl.length,
          sample: fixedUrl.substring(0, 20)
        })
        return availableUrl // Return original if can't fix
      }
    }
    
    console.log('✅ FINAL URL ANALYSIS:')
    console.log('- Final URL protocol:', fixedUrl.split('://')[0])
    console.log('- Final URL first 50 chars:', fixedUrl.substring(0, 50) + '...')
    console.log('- URL validation check:', {
      startsWithPrisma: fixedUrl.startsWith('prisma://'),
      startsWithPrismagres: fixedUrl.startsWith('prismagres://'),
      startsWithPostgreSQL: fixedUrl.startsWith('postgresql://'),
      startsWithPostgres: fixedUrl.startsWith('postgres://')
    })
    
    // Override the environment variable BEFORE Prisma sees it
    if (fixedUrl !== availableUrl) {
      process.env.DATABASE_URL = fixedUrl
      console.log('🔧 Environment variable DATABASE_URL updated successfully')
      console.log('🔧 New DATABASE_URL protocol:', process.env.DATABASE_URL.split('://')[0])
    } else {
      console.log('ℹ️ No URL changes needed - original URL maintained')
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
