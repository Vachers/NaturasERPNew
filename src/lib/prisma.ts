import { PrismaClient } from '@prisma/client'

// 🚨 FORCE CORRECT DATABASE URL - BYPASS ALL VERCEL INJECTIONS
const CORRECT_DATABASE_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require'

// Delete ALL Vercel/Neon injected variables
delete (globalThis as any).process?.env?.POSTGRES_PRISMA_URL
delete (globalThis as any).process?.env?.POSTGRES_URL
delete (globalThis as any).process?.env?.POSTGRES_URL_NON_POOLING
delete (globalThis as any).process?.env?.POSTGRES_URL_NO_SSL

// Force our URL
if (typeof process !== 'undefined' && process.env) {
  process.env.DATABASE_URL = CORRECT_DATABASE_URL
}

console.log('🔗 PRISMA CLIENT - FORCED CORRECT URL')
console.log('📍 Using:', CORRECT_DATABASE_URL.substring(0, 60) + '...')

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const createPrismaClient = () => {
  console.log('🛠️ Creating Prisma client with forced datasource URL...')
  
  try {
    // Create client with explicit datasource URL override
    const client = new PrismaClient({
      datasources: {
        db: {
          url: CORRECT_DATABASE_URL
        }
      },
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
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

// Store in global only in development
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
