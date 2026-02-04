#!/usr/bin/env node

// Clean all Vercel Neon injected variables before Prisma generate
delete process.env.POSTGRES_PRISMA_URL
delete process.env.POSTGRES_URL
delete process.env.POSTGRES_URL_NON_POOLING
delete process.env.POSTGRES_URL_NO_SSL
delete process.env.PGHOST
delete process.env.PGUSER
delete process.env.PGPASSWORD
delete process.env.PGDATABASE

// Set our correct DATABASE_URL
process.env.DATABASE_URL = "postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require"

console.log('🧹 Cleaned Vercel Neon variables')
console.log('✅ Set correct DATABASE_URL')
console.log('📍 DATABASE_URL:', process.env.DATABASE_URL.substring(0, 50) + '...')

// Run the actual build
const { execSync } = require('child_process')

try {
  console.log('\n🔨 Running prisma generate...')
  execSync('prisma generate', { stdio: 'inherit', env: process.env })
  
  console.log('\n🏗️  Running next build...')
  execSync('next build', { stdio: 'inherit', env: process.env })
  
  console.log('\n✅ Build completed successfully!')
} catch (error) {
  console.error('\n❌ Build failed:', error.message)
  process.exit(1)
}
