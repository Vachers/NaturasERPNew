#!/bin/bash

# Clean all Vercel Neon injected variables before Prisma generate
unset POSTGRES_PRISMA_URL
unset POSTGRES_URL
unset POSTGRES_URL_NON_POOLING
unset POSTGRES_URL_NO_SSL
unset PGHOST
unset PGUSER
unset PGPASSWORD
unset PGDATABASE

# Set our correct DATABASE_URL
export DATABASE_URL="postgresql://neondb_owner:npg_iXMf53mxqZIp@ep-late-rice-aenwof8y.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require"

echo "🧹 Cleaned Vercel Neon variables"
echo "✅ Set correct DATABASE_URL"

# Run Prisma generate and Next.js build
prisma generate && next build
