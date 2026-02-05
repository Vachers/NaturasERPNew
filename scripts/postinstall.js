#!/usr/bin/env node

// This script runs after npm install to ensure correct DATABASE_URL for Prisma

const fs = require('fs');
const path = require('path');

console.log('🔧 POST-INSTALL: Setting up Prisma with correct DATABASE_URL');

// Force the correct DATABASE_URL
const CORRECT_URL = 'postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

// Remove bad environment variables
delete process.env.POSTGRES_PRISMA_URL;
delete process.env.POSTGRES_URL;
delete process.env.POSTGRES_URL_NON_POOLING;

// Set correct URL
process.env.DATABASE_URL = CORRECT_URL;

console.log('✅ DATABASE_URL set correctly');
console.log('📍 URL:', CORRECT_URL.substring(0, 50) + '...');

// Update .env file if it exists
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Remove old DATABASE_URL lines
  envContent = envContent.split('\n')
    .filter(line => !line.startsWith('DATABASE_URL='))
    .join('\n');
  
  // Add correct DATABASE_URL
  envContent += `\nDATABASE_URL="${CORRECT_URL}"\n`;
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Updated .env file');
}

console.log('✅ Post-install completed');
