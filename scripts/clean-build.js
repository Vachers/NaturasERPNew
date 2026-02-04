#!/usr/bin/env node

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🧹 AGGRESSIVE CLEAN BUILD SCRIPT')
console.log('=' .repeat(50))

// Clean all Vercel Neon injected variables
const badVars = [
  'POSTGRES_PRISMA_URL',
  'POSTGRES_URL', 
  'POSTGRES_URL_NON_POOLING',
  'POSTGRES_URL_NO_SSL',
  'PGHOST',
  'PGUSER', 
  'PGPASSWORD',
  'PGDATABASE',
  'PGHOST_UNPOOLED',
  'NEON_AUTH_BASE_URL',
  'NEON_PROJECT_ID'
]

console.log('\n🗑️  Removing Vercel Neon variables:')
badVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(`   ❌ Deleted: ${varName}`)
    delete process.env[varName]
  }
})

// Set our correct DATABASE_URL
const CORRECT_URL = "postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require"
process.env.DATABASE_URL = CORRECT_URL

console.log('\n✅ Set DATABASE_URL:', CORRECT_URL.substring(0, 60) + '...')

// Clean Prisma cache
console.log('\n🧹 Cleaning Prisma cache...')
const prismaDir = path.join(process.cwd(), 'node_modules', '.prisma')
if (fs.existsSync(prismaDir)) {
  fs.rmSync(prismaDir, { recursive: true, force: true })
  console.log('   ✅ Removed .prisma directory')
}

// Clean Prisma engines
const enginesDir = path.join(process.cwd(), 'node_modules', '@prisma', 'engines')
if (fs.existsSync(enginesDir)) {
  fs.rmSync(enginesDir, { recursive: true, force: true })
  console.log('   ✅ Removed @prisma/engines directory')
}

console.log('\n' + '='.repeat(50))

try {
  console.log('\n🔨 Running prisma generate...')
  execSync('prisma generate', { 
    stdio: 'inherit', 
    env: process.env 
  })
  
  console.log('\n🏗️  Running next build...')
  execSync('next build', { 
    stdio: 'inherit', 
    env: process.env 
  })
  
  console.log('\n✅ BUILD COMPLETED SUCCESSFULLY!')
  console.log('=' .repeat(50))
} catch (error) {
  console.error('\n❌ BUILD FAILED:', error.message)
  process.exit(1)
}
