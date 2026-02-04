# Vercel Deployment Guide

## Environment Variables

Vercel Dashboard'da aşağıdaki environment variable'ları ayarlayın:

### Required Variables

1. **DATABASE_URL**
   ```
   postgresql://username:password@host:5432/database?schema=public
   ```
   - Vercel Postgres kullanıyorsanız otomatik oluşturulur
   - Harici PostgreSQL kullanıyorsanız connection string'i girin

2. **JWT_SECRET**
   ```
   your-super-secret-jwt-key-change-this-in-production
   ```
   - Güçlü bir random string kullanın

3. **NEXTAUTH_URL**
   ```
   https://your-app.vercel.app
   ```
   - Vercel deployment URL'iniz

4. **NEXTAUTH_SECRET**
   ```
   your-nextauth-secret-change-this-in-production
   ```
   - `openssl rand -base64 32` ile oluşturabilirsiniz

5. **NODE_ENV**
   ```
   production
   ```

## Vercel Postgres Setup

1. Vercel Dashboard'da projenize gidin
2. Storage sekmesine tıklayın
3. "Create Database" > "Postgres" seçin
4. Database oluşturulduktan sonra otomatik olarak DATABASE_URL eklenir

## Build Configuration

Vercel otomatik olarak `vercel:build` script'ini çalıştırır:

```json
{
  "scripts": {
    "vercel:build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

## Migration Issues

Eğer migration hataları alırsanız:

1. Local'de migration'ları temizleyin:
   ```bash
   rm -rf prisma/migrations
   ```

2. Yeni bir migration oluşturun:
   ```bash
   npx prisma migrate dev --name init
   ```

3. Commit ve push:
   ```bash
   git add .
   git commit -m "fix: Reset migrations for Vercel"
   git push
   ```

## Troubleshooting

### Error: the URL must start with the protocol `file:`

Bu hata DATABASE_URL'in ayarlanmadığını gösterir. Vercel Dashboard'da environment variable'ı kontrol edin.

### Migration Errors

Vercel'de migration sorunları yaşıyorsanız:

1. Vercel Postgres kullanın (önerilen)
2. Veya harici PostgreSQL database kullanın
3. SQLite Vercel'de çalışmaz (serverless environment)

## Deployment Steps

1. GitHub'a push yapın
2. Vercel otomatik deploy eder
3. Environment variable'ları kontrol edin
4. Database migration'ları otomatik çalışır
5. Build başarılı olursa deploy tamamlanır

## Important Notes

- ⚠️ SQLite Vercel'de ÇALIŞMAZ
- ✅ PostgreSQL kullanmalısınız
- ✅ Vercel Postgres ücretsiz tier'da kullanılabilir
- ✅ Environment variable'lar production için ayrı ayarlanmalı
