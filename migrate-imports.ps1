# PowerShell script to migrate all Prisma imports to pg

Write-Host "🔄 Starting bulk import migration..." -ForegroundColor Cyan

# Find all TypeScript files with Prisma imports
$files = Get-ChildItem -Path "src/app/api" -Recurse -Filter "*.ts" | 
    Where-Object { (Get-Content $_.FullName -Raw) -match "from ['`"]@/lib/prisma" }

$count = 0
$total = $files.Count

Write-Host "Found $total files to migrate" -ForegroundColor Yellow

foreach ($file in $files) {
    $count++
    Write-Host "[$count/$total] Migrating: $($file.Name)" -ForegroundColor Green
    
    $content = Get-Content $file.FullName -Raw
    
    # Replace Prisma imports
    $content = $content -replace "import \{ prisma \} from '@/lib/prisma'", "import { getDbClient } from '@/lib/db-direct'"
    $content = $content -replace "import prisma from '@/lib/prisma'", "import { getDbClient } from '@/lib/db-direct'"
    
    # Save the file
    Set-Content -Path $file.FullName -Value $content -NoNewline
}

Write-Host "`n✅ Successfully migrated $count files!" -ForegroundColor Green
Write-Host "⚠️  Note: You still need to update the actual database calls in each file" -ForegroundColor Yellow
