@echo off
REM Script to fix Vercel environment variables for Neon PostgreSQL
REM This removes the problematic POSTGRES_PRISMA_URL that uses prisma:// protocol

echo 🔧 Fixing Vercel Environment Variables...
echo.

REM Remove POSTGRES_PRISMA_URL from production
echo Removing POSTGRES_PRISMA_URL from production environment...
call vercel env rm POSTGRES_PRISMA_URL production --yes

REM Ensure DATABASE_URL is set correctly in production
echo.
echo Setting DATABASE_URL in production environment...
call vercel env add DATABASE_URL production

echo.
echo ✅ Environment variables updated!
echo.
echo Next steps:
echo 1. When prompted, paste this connection string:
echo    postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require
echo.
echo 2. Redeploy your application:
echo    vercel --prod
echo.
echo 3. Test the seed endpoint:
echo    curl -X POST https://www.paretoerp.com/api/seed
