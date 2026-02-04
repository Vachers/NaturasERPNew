import { PrismaClient } from '@prisma/client'

// 🚨 SIMPLIFIED PRISMA CLIENT FOR VERCEL DEPLOYMENT
// Using hardcoded connection string in schema.prisma to bypass Vercel Neon integration issues

console.log('🔗 SIMPLIFIED PRISMA CLIENT INITIALIZATION')
console.log('📍 Connection string is hardcoded in prisma/schema.prisma')
console.log('Environment:', {
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: !!process.env.VERCEL
})

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const createSimplePrismaClient = () => {
  console.log('🛠️ Creating Prisma client...')
  
  try {
    const client = new PrismaClient({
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

export const prisma = globalForPrisma.prisma ?? createSimplePrismaClient()

// Store in global only in development to prevent hot reload issues
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
