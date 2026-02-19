#!/bin/bash

# Tüm Prisma import'larını pg import'larına çevir

echo "🔄 Starting bulk import migration..."

# Find all files with Prisma imports
files=$(grep -r "from '@/lib/prisma'" src/app/api --include="*.ts" -l)

count=0
for file in $files; do
    echo "📝 Migrating: $file"
    
    # Replace prisma import with getDbClient
    sed -i "s/import { prisma } from '@\/lib\/prisma'/import { getDbClient } from '@\/lib\/db-direct'/g" "$file"
    sed -i "s/import prisma from '@\/lib\/prisma'/import { getDbClient } from '@\/lib\/db-direct'/g" "$file"
    
    ((count++))
done

echo "✅ Migrated $count files!"
echo "⚠️  Note: You still need to update the actual database calls in each file"
