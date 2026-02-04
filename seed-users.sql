-- Seed users directly into Neon PostgreSQL database
-- Password for all users: 123456
-- Hashed with bcrypt (10 rounds): $2a$10$YourHashedPasswordHere

-- First, check if users table exists and is empty
SELECT COUNT(*) FROM users;

-- Insert demo users
-- Note: You need to generate bcrypt hash for '123456' first
-- Using bcrypt with 10 rounds: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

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
