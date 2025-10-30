-- Vercel PostgreSQL Migration Script
-- Run this script in Vercel PostgreSQL database to create tables

-- First, ensure we're using PostgreSQL syntax
SET client_min_messages TO WARNING;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- Create unique index
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

-- Worksheets table
CREATE TABLE IF NOT EXISTS "worksheets" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "visibility" TEXT NOT NULL DEFAULT 'PRIVATE',
    "tags" TEXT,
    "category" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdByName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAccessedAt" TIMESTAMP(3),
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "allowComments" BOOLEAN NOT NULL DEFAULT true,
    "allowExport" BOOLEAN NOT NULL DEFAULT true,
    "isTemplate" BOOLEAN NOT NULL DEFAULT false,
    "templateCategory" TEXT,
    "originalFileName" TEXT,
    "importedFromExcel" BOOLEAN NOT NULL DEFAULT false,
    "lastSavedAt" TIMESTAMP(3),

    CONSTRAINT "worksheets_pkey" PRIMARY KEY ("id")
);

-- Worksheet Sheets table
CREATE TABLE IF NOT EXISTS "worksheet_sheets" (
    "id" TEXT NOT NULL,
    "worksheetId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "rowCount" INTEGER NOT NULL DEFAULT 100,
    "columnCount" INTEGER NOT NULL DEFAULT 26,
    "frozenRows" INTEGER NOT NULL DEFAULT 0,
    "frozenColumns" INTEGER NOT NULL DEFAULT 0,
    "zoomLevel" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "showGridlines" BOOLEAN NOT NULL DEFAULT true,
    "showHeaders" BOOLEAN NOT NULL DEFAULT true,
    "isProtected" BOOLEAN NOT NULL DEFAULT false,
    "protectionPassword" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "worksheet_sheets_pkey" PRIMARY KEY ("id")
);

-- Create foreign key constraints
ALTER TABLE "worksheet_sheets" 
ADD CONSTRAINT "worksheet_sheets_worksheetId_fkey" 
FOREIGN KEY ("worksheetId") REFERENCES "worksheets"("id") 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Create unique indexes
CREATE UNIQUE INDEX IF NOT EXISTS "worksheet_sheets_worksheetId_index_key" 
ON "worksheet_sheets"("worksheetId", "index");

-- Insert sample data
INSERT INTO "users" ("id", "email", "name", "password", "role") 
VALUES ('user_1', 'admin@paretoerp.com', 'Admin User', '$2a$10$hash', 'ADMIN')
ON CONFLICT ("email") DO NOTHING;

-- Success message
SELECT 'Database migration completed successfully!' AS status;