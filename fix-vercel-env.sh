#!/bin/bash

# Script to fix Vercel environment variables for Neon PostgreSQL
# This removes the problematic POSTGRES_PRISMA_URL that uses prisma:// protocol

echo "🔧 Fixing Vercel Environment Variables..."
echo ""

# Remove POSTGRES_PRISMA_URL from production
echo "Removing POSTGRES_PRISMA_URL from production environment..."
vercel env rm POSTGRES_PRISMA_URL production --yes

# Ensure DATABASE_URL is set correctly in production
echo ""
echo "Setting DATABASE_URL in production environment..."
vercel env add DATABASE_URL production

echo ""
echo "✅ Environment variables updated!"
echo ""
echo "Next steps:"
echo "1. When prompted, paste this connection string:"
echo "   postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require"
echo ""
echo "2. Redeploy your application:"
echo "   vercel --prod"
echo ""
echo "3. Test the seed endpoint:"
echo "   curl -X POST https://www.paretoerp.com/api/seed"
