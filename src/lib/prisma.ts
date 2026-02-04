import { PrismaClient } from '@prisma/client'

// 🚨 FORCE CORRECT DATABASE URL
// Vercel's Neon integration injects POSTGRES_PRISMA_URL which breaks everything
// We need to explicitly override it

const CORRECT_DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

// CRITICAL: Delete all Vercel-injected Neon variables
delete process.env.POSTGRES_PRISMA_URL
delete process.env.POSTGRES_URL
delete process.env.POSTGRES_URL_NON_POOLING
delete process.env.POSTGRES_URL_NO_SSL

// Force our correct URL
process.env.DATABASE_URL = CORRECT_DATABASE_URL

console.log('🔗 FORCED DATABASE URL OVERRIDE')
console.log('Environment:', {
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: !!process.env.VERCEL,
  DATABASE_URL: process.env.DATABASE_URL?.substring(0, 50) + '...'
})

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const createPrismaClient = () => {
  console.log('🛠️ Creating Prisma client with forced URL...')
  
  try {
    const client = new PrismaClient({
      datasources: {
        db: {
          url: CORRECT_DATABASE_URL
        }
      },
      log: ['error', 'warn'],
      errorFormat: 'pretty'
    })
    
    console.log('✅ Prisma client created successfully')
    return client
  } catch (error) {
    console.error('❌ Failed to create Prisma client:', error)
    throw error
  }
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

// Store in global only in development to prevent hot reload issues
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
