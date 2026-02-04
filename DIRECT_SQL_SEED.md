# Direct SQL Seed for Neon Database

## Problem
Vercel deployment'ta Prisma hala `prisma://` protokolü kullanıyor ve seed endpoint çalışmıyor.

## Solution
Doğrudan Neon Console'dan SQL ile kullanıcı ekleyin.

## Steps

1. Neon Console'a gidin: https://console.neon.tech/
2. Project: `cool-tree-25036715` seçin
3. SQL Editor'ü açın
4. Aşağıdaki SQL'i çalıştırın:

```sql
-- Check if users table exists
SELECT COUNT(*) FROM users;

-- Insert demo users
-- Password for all users: 123456
-- Bcrypt hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

INSERT INTO users (id, email, name, password, role, department, "isActive", "createdAt", "updatedAt")
VALUES 
  (
    'clzadmin001',
    'admin@pareto.com',
    'Sistem Yöneticisi',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'ADMIN',
    'Bilgi İşlem',
    true,
    NOW(),
    NOW()
  ),
  (
    'clzmudur001',
    'mudur@pareto.com',
    'Ahmet Yılmaz',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'MANAGER',
    'Üretim',
    true,
    NOW(),
    NOW()
  ),
  (
    'clzuser001',
    'kullanici@pareto.com',
    'Fatma Demir',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'USER',
    'Kalite Kontrol',
    true,
    NOW(),
    NOW()
  )
ON CONFLICT (email) DO NOTHING;

-- Verify users were created
SELECT id, email, name, role, department FROM users;
```

## Test Login

After running the SQL:
- URL: https://pareto-erp.vercel.app/auth/login
- Email: admin@pareto.com
- Password: 123456

## Alternative Users

- mudur@pareto.com / 123456 (MANAGER)
- kullanici@pareto.com / 123456 (USER)

## Root Cause

Vercel's Neon integration automatically injects `POSTGRES_PRISMA_URL` which uses `prisma://` protocol.
This is incompatible with direct Prisma Client connections.

## Long-term Fix

Need to either:
1. Remove Neon integration from Vercel project completely
2. Use Vercel's Postgres instead of Neon
3. Configure Prisma to ignore POSTGRES_PRISMA_URL at build time
