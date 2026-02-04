@echo off
echo Setting DATABASE_URL...
echo postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require | vercel env add DATABASE_URL production

echo.
echo Setting DATABASE_URL_UNPOOLED...
echo postgresql://neondb_owner:npg_UsQWLbYif4R5@ep-twilight-pond-agepttjg.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require | vercel env add DATABASE_URL_UNPOOLED production

echo.
echo Done!
