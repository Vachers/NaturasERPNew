-- Add Worksheet System Tables
-- Migration: Add comprehensive worksheet/spreadsheet system

-- 1. Main Worksheet Model
CREATE TABLE "worksheets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "visibility" TEXT NOT NULL DEFAULT 'PRIVATE',
    "tags" TEXT,
    "category" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdByName" TEXT NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    "lastAccessedAt" TIMESTAMP,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "allowComments" BOOLEAN NOT NULL DEFAULT true,
    "allowExport" BOOLEAN NOT NULL DEFAULT true,
    "isTemplate" BOOLEAN NOT NULL DEFAULT false,
    "templateCategory" TEXT,
    "originalFileName" TEXT,
    "importedFromExcel" BOOLEAN NOT NULL DEFAULT false,
    "lastSavedAt" TIMESTAMP
);

-- 2. Worksheet Sheets (Tabs in Excel)
CREATE TABLE "worksheet_sheets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "worksheetId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "rowCount" INTEGER NOT NULL DEFAULT 100,
    "columnCount" INTEGER NOT NULL DEFAULT 26,
    "frozenRows" INTEGER NOT NULL DEFAULT 0,
    "frozenColumns" INTEGER NOT NULL DEFAULT 0,
    "zoomLevel" REAL NOT NULL DEFAULT 1.0,
    "showGridlines" BOOLEAN NOT NULL DEFAULT true,
    "showHeaders" BOOLEAN NOT NULL DEFAULT true,
    "isProtected" BOOLEAN NOT NULL DEFAULT false,
    "protectionPassword" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    CONSTRAINT "worksheet_sheets_worksheetId_fkey" FOREIGN KEY ("worksheetId") REFERENCES "worksheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 3. Cell Formatting
CREATE TABLE "worksheet_cell_formats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "fontFamily" TEXT DEFAULT 'Arial',
    "fontSize" INTEGER DEFAULT 11,
    "fontWeight" TEXT DEFAULT 'normal',
    "fontStyle" TEXT DEFAULT 'normal',
    "textColor" TEXT DEFAULT '#000000',
    "backgroundColor" TEXT,
    "backgroundPattern" TEXT,
    "horizontalAlign" TEXT NOT NULL DEFAULT 'LEFT',
    "verticalAlign" TEXT NOT NULL DEFAULT 'MIDDLE',
    "textWrap" BOOLEAN NOT NULL DEFAULT false,
    "textRotation" INTEGER DEFAULT 0,
    "borderTop" TEXT,
    "borderRight" TEXT,
    "borderBottom" TEXT,
    "borderLeft" TEXT,
    "borderStyle" TEXT NOT NULL DEFAULT 'NONE',
    "borderColor" TEXT DEFAULT '#000000',
    "numberFormat" TEXT,
    "dateFormat" TEXT,
    "customFormat" TEXT,
    "isConditional" BOOLEAN NOT NULL DEFAULT false,
    "conditionalRule" TEXT,
    "isSystemFormat" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL
);

-- 4. Formula Definitions
CREATE TABLE "worksheet_formulas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "expression" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'CALCULATION',
    "category" TEXT,
    "referencedCells" TEXT,
    "referencedRanges" TEXT,
    "externalReferences" TEXT,
    "isVolatile" BOOLEAN NOT NULL DEFAULT false,
    "calculationOrder" INTEGER DEFAULT 0,
    "lastCalculated" TIMESTAMP,
    "calculationTime" REAL,
    "status" TEXT NOT NULL DEFAULT 'VALID',
    "errorMessage" TEXT,
    "warningMessage" TEXT,
    "description" TEXT,
    "parameters" TEXT,
    "returnType" TEXT NOT NULL DEFAULT 'TEXT',
    "createdBy" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL
);

-- 5. Worksheet Cells
CREATE TABLE "worksheet_cells" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sheetId" TEXT NOT NULL,
    "row" INTEGER NOT NULL,
    "column" INTEGER NOT NULL,
    "address" TEXT NOT NULL,
    "rawValue" TEXT,
    "displayValue" TEXT,
    "calculatedValue" TEXT,
    "dataType" TEXT NOT NULL DEFAULT 'TEXT',
    "hasFormula" BOOLEAN NOT NULL DEFAULT false,
    "formula" TEXT,
    "formulaId" TEXT,
    "formatId" TEXT,
    "hasValidation" BOOLEAN NOT NULL DEFAULT false,
    "validationRule" TEXT,
    "validationMessage" TEXT,
    "isValid" BOOLEAN NOT NULL DEFAULT true,
    "dependsOn" TEXT,
    "referencedBy" TEXT,
    "lastModifiedBy" TEXT,
    "lastModifiedAt" TIMESTAMP,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    CONSTRAINT "worksheet_cells_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "worksheet_sheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "worksheet_cells_formatId_fkey" FOREIGN KEY ("formatId") REFERENCES "worksheet_cell_formats" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "worksheet_cells_formulaId_fkey" FOREIGN KEY ("formulaId") REFERENCES "worksheet_formulas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- 6. Version Control
CREATE TABLE "worksheet_versions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "worksheetId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "versionName" TEXT,
    "versionType" TEXT NOT NULL DEFAULT 'AUTO_SAVE',
    "changeDescription" TEXT,
    "changedBy" TEXT NOT NULL,
    "changedByName" TEXT NOT NULL,
    "changeCount" INTEGER NOT NULL DEFAULT 0,
    "sheetData" TEXT,
    "formulaData" TEXT,
    "formatData" TEXT,
    "fileSize" INTEGER,
    "checksum" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "worksheet_versions_worksheetId_fkey" FOREIGN KEY ("worksheetId") REFERENCES "worksheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 7. Collaboration System
CREATE TABLE "worksheet_collaborators" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "worksheetId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "userEmail" TEXT,
    "role" TEXT NOT NULL DEFAULT 'VIEWER',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "canEdit" BOOLEAN NOT NULL DEFAULT false,
    "canComment" BOOLEAN NOT NULL DEFAULT true,
    "canExport" BOOLEAN NOT NULL DEFAULT false,
    "canShare" BOOLEAN NOT NULL DEFAULT false,
    "canDelete" BOOLEAN NOT NULL DEFAULT false,
    "lastAccessedAt" TIMESTAMP,
    "editCount" INTEGER NOT NULL DEFAULT 0,
    "commentCount" INTEGER NOT NULL DEFAULT 0,
    "invitedBy" TEXT,
    "invitedAt" TIMESTAMP,
    "acceptedAt" TIMESTAMP,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    CONSTRAINT "worksheet_collaborators_worksheetId_fkey" FOREIGN KEY ("worksheetId") REFERENCES "worksheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 8. Comments System
CREATE TABLE "worksheet_comments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sheetId" TEXT NOT NULL,
    "cellId" TEXT,
    "content" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "parentCommentId" TEXT,
    "threadId" TEXT,
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "resolvedBy" TEXT,
    "resolvedAt" TIMESTAMP,
    "cellRow" INTEGER,
    "cellColumn" INTEGER,
    "cellAddress" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    "editedAt" TIMESTAMP,
    CONSTRAINT "worksheet_comments_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "worksheet_sheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "worksheet_comments_cellId_fkey" FOREIGN KEY ("cellId") REFERENCES "worksheet_cells" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "worksheet_comments_parentCommentId_fkey" FOREIGN KEY ("parentCommentId") REFERENCES "worksheet_comments" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- 9. Export/Import History
CREATE TABLE "worksheet_exports" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "worksheetId" TEXT NOT NULL,
    "exportType" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT,
    "fileSize" INTEGER,
    "includeFormulas" BOOLEAN NOT NULL DEFAULT true,
    "includeFormatting" BOOLEAN NOT NULL DEFAULT true,
    "includeComments" BOOLEAN NOT NULL DEFAULT false,
    "selectedSheets" TEXT,
    "selectedRange" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PROCESSING',
    "progress" REAL NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "downloadUrl" TEXT,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP,
    "exportedBy" TEXT NOT NULL,
    "exportedByName" TEXT NOT NULL,
    "exportedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP,
    CONSTRAINT "worksheet_exports_worksheetId_fkey" FOREIGN KEY ("worksheetId") REFERENCES "worksheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 10. Audit System
CREATE TABLE "worksheet_audits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "worksheetId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "oldValues" TEXT,
    "newValues" TEXT,
    "changeSet" TEXT,
    "userId" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "userRole" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "sessionId" TEXT,
    "cellAddress" TEXT,
    "sheetName" TEXT,
    "formulaExpression" TEXT,
    "executionTime" REAL,
    "affectedCellCount" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "worksheet_audits_worksheetId_fkey" FOREIGN KEY ("worksheetId") REFERENCES "worksheets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Indexes for Performance
CREATE UNIQUE INDEX "worksheet_sheets_worksheetId_index_key" ON "worksheet_sheets"("worksheetId", "index");
CREATE UNIQUE INDEX "worksheet_cells_sheetId_row_column_key" ON "worksheet_cells"("sheetId", "row", "column");
CREATE INDEX "worksheet_cells_sheetId_address_idx" ON "worksheet_cells"("sheetId", "address");
CREATE UNIQUE INDEX "worksheet_versions_worksheetId_versionNumber_key" ON "worksheet_versions"("worksheetId", "versionNumber");
CREATE UNIQUE INDEX "worksheet_collaborators_worksheetId_userId_key" ON "worksheet_collaborators"("worksheetId", "userId");