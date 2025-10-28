-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,
    CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "plate" TEXT NOT NULL,
    "brand" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "capacity" REAL,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "shipments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "cariId" TEXT NOT NULL,
    "vehicleId" TEXT,
    "departureDate" DATETIME NOT NULL,
    "arrivalDate" DATETIME,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "weight" REAL,
    "volume" REAL,
    "cost" REAL,
    "notes" TEXT,
    "logisticCompanyId" TEXT,
    "logisticDriverId" TEXT,
    "logisticVehicleId" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "urgencyLevel" TEXT NOT NULL DEFAULT 'STANDARD',
    "specialInstructions" TEXT,
    "requiresApproval" BOOLEAN NOT NULL DEFAULT false,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" DATETIME,
    "approvedBy" TEXT,
    "estimatedCost" REAL,
    "actualCost" REAL,
    "stockProcessed" BOOLEAN NOT NULL DEFAULT false,
    "stockProcessedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "shipments_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES "cariler" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "shipments_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_logisticCompanyId_fkey" FOREIGN KEY ("logisticCompanyId") REFERENCES "logistic_companies" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_logisticDriverId_fkey" FOREIGN KEY ("logisticDriverId") REFERENCES "logistic_drivers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_logisticVehicleId_fkey" FOREIGN KEY ("logisticVehicleId") REFERENCES "logistic_vehicles" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipmentId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    CONSTRAINT "shipment_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "shipment_items_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "productions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "plannedDate" DATETIME NOT NULL,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "cost" REAL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "productions_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "production_materials" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productionId" TEXT NOT NULL,
    "materialId" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    CONSTRAINT "production_materials_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "production_materials_productionId_fkey" FOREIGN KEY ("productionId") REFERENCES "productions" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "warehouses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "address" TEXT,
    "capacity" REAL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "stocks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "quantity" REAL NOT NULL DEFAULT 0,
    "minLevel" REAL,
    "maxLevel" REAL,
    "unit" TEXT NOT NULL,
    "location" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "stocks_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "stocks_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "stockId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "reference" TEXT,
    "description" TEXT NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shipmentId" TEXT,
    "reservationId" TEXT,
    "processedBy" TEXT,
    "isAutomatic" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "stock_movements_stockId_fkey" FOREIGN KEY ("stockId") REFERENCES "stocks" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "unit" TEXT NOT NULL,
    "price" REAL,
    "cost" REAL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "automations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "dosage_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "automationId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "ratio" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    CONSTRAINT "dosage_items_automationId_fkey" FOREIGN KEY ("automationId") REFERENCES "automations" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "dosage_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "advanced_bunker_configs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bunkerNumber" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "productId" TEXT,
    "capacity" REAL NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "location" TEXT,
    "dimensions" TEXT,
    "materialType" TEXT,
    "minLevel" REAL DEFAULT 0,
    "maxLevel" REAL,
    "optimalLevel" REAL,
    "fillRate" REAL,
    "dischargeRate" REAL,
    "temperatureRange" TEXT,
    "humidityRange" TEXT,
    "plcAddress" TEXT,
    "sensorIds" TEXT,
    "lastMaintenanceDate" DATETIME,
    "nextMaintenanceDate" DATETIME,
    "calibrationDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    CONSTRAINT "advanced_bunker_configs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_recipes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "recipeType" TEXT NOT NULL DEFAULT 'STANDARD',
    "category" TEXT,
    "targetProduct" TEXT,
    "targetProtein" REAL,
    "targetFat" REAL,
    "targetMoisture" REAL,
    "targetAsh" REAL,
    "toleranceProtein" REAL DEFAULT 0.5,
    "toleranceFat" REAL DEFAULT 0.3,
    "toleranceMoisture" REAL DEFAULT 1.0,
    "toleranceAsh" REAL DEFAULT 0.2,
    "batchSize" REAL NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "productionTime" REAL,
    "optimizationAlgorithm" TEXT NOT NULL DEFAULT 'WEIGHTED_AVERAGE',
    "calculationMethod" TEXT NOT NULL DEFAULT 'LEAST_COST',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" DATETIME,
    "approvedBy" TEXT,
    "timesUsed" INTEGER NOT NULL DEFAULT 0,
    "lastUsedAt" DATETIME,
    "successRate" REAL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT
);

-- CreateTable
CREATE TABLE "dosage_recipe_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "recipeId" TEXT NOT NULL,
    "bunkerConfigId" TEXT NOT NULL,
    "minPercentage" REAL NOT NULL,
    "maxPercentage" REAL NOT NULL,
    "targetPercentage" REAL NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "proteinContribution" REAL,
    "fatContribution" REAL,
    "moistureContribution" REAL,
    "ashContribution" REAL,
    "costPerKg" REAL,
    "availabilityFactor" REAL NOT NULL DEFAULT 1.0,
    "qualityFactor" REAL NOT NULL DEFAULT 1.0,
    "minBatchSize" REAL,
    "maxBatchSize" REAL,
    "dischargeDuration" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "dosage_recipe_items_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "dosage_recipes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "dosage_recipe_items_bunkerConfigId_fkey" FOREIGN KEY ("bunkerConfigId") REFERENCES "advanced_bunker_configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_executions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "executionCode" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "plannedStartTime" DATETIME NOT NULL,
    "actualStartTime" DATETIME,
    "plannedEndTime" DATETIME,
    "actualEndTime" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "progress" REAL NOT NULL DEFAULT 0,
    "currentPhase" TEXT,
    "plannedBatchSize" REAL NOT NULL,
    "actualBatchSize" REAL,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "actualProtein" REAL,
    "actualFat" REAL,
    "actualMoisture" REAL,
    "actualAsh" REAL,
    "qualityScore" REAL,
    "efficiency" REAL,
    "accuracy" REAL,
    "wastePercentage" REAL DEFAULT 0,
    "temperature" REAL,
    "humidity" REAL,
    "pressure" REAL,
    "operatorId" TEXT,
    "operatorName" TEXT,
    "shiftId" TEXT,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "warningCount" INTEGER NOT NULL DEFAULT 0,
    "lastErrorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "dosage_executions_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "dosage_recipes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_execution_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "executionId" TEXT NOT NULL,
    "bunkerConfigId" TEXT NOT NULL,
    "plannedAmount" REAL NOT NULL,
    "actualAmount" REAL,
    "plannedPercentage" REAL NOT NULL,
    "actualPercentage" REAL,
    "startTime" DATETIME,
    "endTime" DATETIME,
    "duration" REAL,
    "materialQuality" TEXT,
    "dischargeBehavior" TEXT,
    "accuracy" REAL,
    "efficiency" REAL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "dosage_execution_items_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "dosage_executions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "dosage_execution_items_bunkerConfigId_fkey" FOREIGN KEY ("bunkerConfigId") REFERENCES "advanced_bunker_configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "quality_control_checks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "recipeId" TEXT,
    "executionId" TEXT,
    "checkType" TEXT NOT NULL,
    "checkPhase" TEXT NOT NULL,
    "sampleId" TEXT,
    "protein" REAL,
    "fat" REAL,
    "moisture" REAL,
    "ash" REAL,
    "digestibility" REAL,
    "ffa" REAL,
    "peroxide" REAL,
    "tvbn" REAL,
    "result" TEXT NOT NULL,
    "score" REAL,
    "deviationFromTarget" REAL,
    "testedBy" TEXT,
    "testMethod" TEXT,
    "equipment" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "notes" TEXT,
    "images" TEXT,
    "certificateUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "quality_control_checks_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "dosage_recipes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "quality_control_checks_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "dosage_executions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_calculation_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "recipeId" TEXT,
    "executionId" TEXT,
    "calculationType" TEXT NOT NULL,
    "algorithm" TEXT NOT NULL,
    "inputParameters" TEXT NOT NULL,
    "outputParameters" TEXT NOT NULL,
    "iterations" INTEGER,
    "convergenceScore" REAL,
    "executionTime" REAL,
    "accuracy" REAL,
    "efficiency" REAL,
    "cpuUsage" REAL,
    "memoryUsage" REAL,
    "status" TEXT NOT NULL DEFAULT 'SUCCESS',
    "errorMessage" TEXT,
    "warningMessages" TEXT,
    "version" TEXT,
    "environment" TEXT DEFAULT 'production',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dosage_calculation_logs_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "dosage_recipes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "dosage_calculation_logs_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "dosage_executions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bunker_maintenance_records" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bunkerConfigId" TEXT NOT NULL,
    "maintenanceType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "scheduledDate" DATETIME NOT NULL,
    "completedDate" DATETIME,
    "workOrder" TEXT,
    "technician" TEXT,
    "duration" REAL,
    "cost" REAL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "partsUsed" TEXT,
    "materialsUsed" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "qualityRating" INTEGER,
    "notes" TEXT,
    "nextMaintenanceDate" DATETIME,
    "nextMaintenanceType" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    CONSTRAINT "bunker_maintenance_records_bunkerConfigId_fkey" FOREIGN KEY ("bunkerConfigId") REFERENCES "advanced_bunker_configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_alerts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bunkerConfigId" TEXT,
    "executionId" TEXT,
    "alertType" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "code" TEXT,
    "source" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'OPERATIONAL',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "acknowledgedBy" TEXT,
    "acknowledgedAt" DATETIME,
    "resolvedBy" TEXT,
    "resolvedAt" DATETIME,
    "resolution" TEXT,
    "escalationLevel" INTEGER NOT NULL DEFAULT 1,
    "escalatedAt" DATETIME,
    "escalatedTo" TEXT,
    "data" TEXT,
    "affectedSystems" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "dosage_alerts_bunkerConfigId_fkey" FOREIGN KEY ("bunkerConfigId") REFERENCES "advanced_bunker_configs" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "dosage_alerts_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "dosage_executions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_system_settings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "category" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "dataType" TEXT NOT NULL DEFAULT 'STRING',
    "description" TEXT,
    "unit" TEXT,
    "minValue" REAL,
    "maxValue" REAL,
    "defaultValue" TEXT,
    "isReadonly" BOOLEAN NOT NULL DEFAULT false,
    "requiresRestart" BOOLEAN NOT NULL DEFAULT false,
    "validationRule" TEXT,
    "environment" TEXT NOT NULL DEFAULT 'production',
    "version" TEXT,
    "lastModifiedBy" TEXT,
    "lastModifiedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "dosage_optimizations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "recipeId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "optimizationType" TEXT NOT NULL,
    "algorithm" TEXT NOT NULL,
    "constraints" TEXT NOT NULL,
    "objectives" TEXT NOT NULL,
    "historicalData" TEXT,
    "optimizedParameters" TEXT NOT NULL,
    "improvementScore" REAL,
    "confidenceLevel" REAL,
    "expectedSavings" REAL,
    "executionTime" REAL,
    "iterations" INTEGER,
    "convergenceRate" REAL,
    "backtestResults" TEXT,
    "validationScore" REAL,
    "status" TEXT NOT NULL DEFAULT 'RUNNING',
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "errorMessage" TEXT,
    "isImplemented" BOOLEAN NOT NULL DEFAULT false,
    "implementedAt" DATETIME,
    "implementedBy" TEXT,
    "modelVersion" TEXT,
    "environment" TEXT NOT NULL DEFAULT 'production',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "dosage_optimizations_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "dosage_recipes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_audit_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "executionId" TEXT,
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
    "businessReason" TEXT,
    "approvalRequired" BOOLEAN NOT NULL DEFAULT false,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "sessionId" TEXT,
    "transactionId" TEXT,
    "correlationId" TEXT,
    "regulatoryFlag" BOOLEAN NOT NULL DEFAULT false,
    "retentionPeriod" INTEGER,
    "executionTime" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dosage_audit_logs_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "dosage_executions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosage_system_integrations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "integrationName" TEXT NOT NULL,
    "integrationType" TEXT NOT NULL,
    "endpoint" TEXT,
    "protocol" TEXT NOT NULL DEFAULT 'HTTP',
    "authentication" TEXT,
    "configuration" TEXT NOT NULL,
    "mapping" TEXT,
    "status" TEXT NOT NULL DEFAULT 'INACTIVE',
    "isHealthy" BOOLEAN NOT NULL DEFAULT false,
    "lastHealthCheck" DATETIME,
    "healthCheckInterval" INTEGER NOT NULL DEFAULT 300,
    "successCount" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "avgResponseTime" REAL,
    "uptimePercentage" REAL,
    "retryPolicy" TEXT,
    "lastError" TEXT,
    "lastErrorAt" DATETIME,
    "lastSyncAt" DATETIME,
    "nextSyncAt" DATETIME,
    "syncInterval" INTEGER,
    "dataVersion" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "cariId" TEXT,
    "total" REAL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "documents_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES "cariler" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "documents_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "lab_results" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "productionId" TEXT,
    "productId" TEXT NOT NULL,
    "testDate" DATETIME NOT NULL,
    "result" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "testedBy" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "lab_results_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "lab_results_productionId_fkey" FOREIGN KEY ("productionId") REFERENCES "productions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "employees" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "mobile" TEXT,
    "departmentId" TEXT,
    "positionId" TEXT,
    "employeeNumber" TEXT,
    "hireDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "employmentType" TEXT NOT NULL DEFAULT 'FULL_TIME',
    "workLocation" TEXT NOT NULL DEFAULT 'OFFICE',
    "contractType" TEXT NOT NULL DEFAULT 'PERMANENT',
    "probationEndDate" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "dateOfBirth" DATETIME,
    "nationalId" TEXT,
    "maritalStatus" TEXT NOT NULL DEFAULT 'SINGLE',
    "gender" TEXT,
    "nationality" TEXT DEFAULT 'Turkish',
    "bloodType" TEXT,
    "homeAddress" TEXT,
    "homeCity" TEXT,
    "homePostalCode" TEXT,
    "homeCountry" TEXT DEFAULT 'Türkiye',
    "workAddress" TEXT,
    "workCity" TEXT,
    "workPostalCode" TEXT,
    "baseSalary" REAL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "bankAccountNumber" TEXT,
    "bankName" TEXT,
    "bankBranch" TEXT,
    "iban" TEXT,
    "healthInsurance" BOOLEAN NOT NULL DEFAULT false,
    "lifeInsurance" BOOLEAN NOT NULL DEFAULT false,
    "transportAllowance" REAL DEFAULT 0,
    "mealAllowance" REAL DEFAULT 0,
    "phoneAllowance" REAL DEFAULT 0,
    "performanceRating" TEXT,
    "lastPromotionDate" DATETIME,
    "nextReviewDate" DATETIME,
    "careerLevel" TEXT NOT NULL DEFAULT 'JUNIOR',
    "notes" TEXT,
    "tags" TEXT,
    "profilePicture" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    CONSTRAINT "employees_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "employees_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "attendances" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "checkIn" DATETIME,
    "checkOut" DATETIME,
    "breakTime" REAL DEFAULT 0,
    "overtime" REAL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "attendances_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "salaries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "grossSalary" REAL NOT NULL,
    "netSalary" REAL NOT NULL,
    "deductions" REAL,
    "bonuses" REAL,
    "paymentDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "salaries_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "assignedTo" TEXT,
    "dueDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "tasks_assignedTo_fkey" FOREIGN KEY ("assignedTo") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "task_comments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "task_comments_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "task_comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "arge_projects" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "startDate" DATETIME,
    "endDate" DATETIME,
    "budget" REAL,
    "progress" REAL NOT NULL DEFAULT 0,
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "arge_projects_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "system_settings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "cari_movements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cariId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" DATETIME,
    "description" TEXT NOT NULL,
    "documentType" TEXT,
    "documentNumber" TEXT,
    "documentDate" DATETIME,
    "reference" TEXT,
    "paymentMethod" TEXT,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "paidDate" DATETIME,
    "paidAmount" REAL,
    "remainingAmount" REAL,
    "category" TEXT,
    "subCategory" TEXT,
    "costCenter" TEXT,
    "project" TEXT,
    "originalMovementId" TEXT,
    "relatedInvoiceId" TEXT,
    "relatedOrderId" TEXT,
    "notes" TEXT,
    "tags" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "runningBalance" REAL,
    "agingDays" INTEGER DEFAULT 0,
    "isOverdue" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "cari_movements_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cariler" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'REGULAR',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "phone" TEXT,
    "mobile" TEXT,
    "fax" TEXT,
    "email" TEXT,
    "website" TEXT,
    "contactPerson" TEXT,
    "contactTitle" TEXT,
    "contactPhone" TEXT,
    "contactEmail" TEXT,
    "billingStreet" TEXT,
    "billingDistrict" TEXT,
    "billingCity" TEXT,
    "billingPostalCode" TEXT,
    "billingCountry" TEXT DEFAULT 'Türkiye',
    "billingFullAddress" TEXT,
    "shippingStreet" TEXT,
    "shippingDistrict" TEXT,
    "shippingCity" TEXT,
    "shippingPostalCode" TEXT,
    "shippingCountry" TEXT,
    "shippingFullAddress" TEXT,
    "taxNumber" TEXT,
    "taxOffice" TEXT,
    "identityNumber" TEXT,
    "mersisNumber" TEXT,
    "tradeRegisterNumber" TEXT,
    "isVatExempt" BOOLEAN NOT NULL DEFAULT false,
    "vatRate" REAL DEFAULT 0.20,
    "creditLimit" REAL,
    "riskLimit" REAL,
    "paymentTermDays" INTEGER DEFAULT 30,
    "discountRate" REAL DEFAULT 0,
    "earlyPaymentDiscount" REAL DEFAULT 0,
    "latePaymentInterest" REAL DEFAULT 0,
    "currentBalance" REAL NOT NULL DEFAULT 0,
    "riskLevel" TEXT NOT NULL DEFAULT 'LOW',
    "riskScore" REAL,
    "parentAccountId" TEXT,
    "groupCode" TEXT,
    "salesRepresentativeId" TEXT,
    "notes" TEXT,
    "tags" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "totalDebitAmount" REAL DEFAULT 0,
    "totalCreditAmount" REAL DEFAULT 0,
    "movementCount" INTEGER DEFAULT 0,
    "lastMovementDate" DATETIME,
    "overdueAmount" REAL DEFAULT 0
);

-- CreateTable
CREATE TABLE "playing_with_neon" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "value" REAL
);

-- CreateTable
CREATE TABLE "account_contacts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "title" TEXT,
    "department" TEXT,
    "role" TEXT NOT NULL DEFAULT 'OTHER',
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "email" TEXT,
    "phone" TEXT,
    "mobile" TEXT,
    "extension" TEXT,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT DEFAULT 'Türkiye',
    "birthday" DATETIME,
    "notes" TEXT,
    "tags" TEXT,
    "preferredContactMethod" TEXT NOT NULL DEFAULT 'EMAIL',
    "allowMarketing" BOOLEAN NOT NULL DEFAULT false,
    "language" TEXT NOT NULL DEFAULT 'tr',
    "createdBy" TEXT NOT NULL,
    "createdByName" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "lastContactDate" DATETIME,
    "contactCount" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "account_contacts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "account_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "originalFileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileType" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "description" TEXT,
    "tags" TEXT,
    "uploadedBy" TEXT NOT NULL,
    "uploadedByName" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "checksum" TEXT,
    CONSTRAINT "account_documents_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "account_communications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'TELEFON_GORUSMESI',
    "direction" TEXT NOT NULL DEFAULT 'GIDEN',
    "subject" TEXT,
    "content" TEXT NOT NULL,
    "participantName" TEXT,
    "participantEmail" TEXT,
    "participantPhone" TEXT,
    "duration" INTEGER,
    "scheduledAt" DATETIME,
    "completedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'TAMAMLANDI',
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "tags" TEXT,
    "followUpRequired" BOOLEAN NOT NULL DEFAULT false,
    "followUpDate" DATETIME,
    "followUpCompleted" BOOLEAN NOT NULL DEFAULT false,
    "reminderSet" BOOLEAN NOT NULL DEFAULT false,
    "reminderDate" DATETIME,
    "location" TEXT,
    "meetingLink" TEXT,
    "outcome" TEXT,
    "nextAction" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdByName" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "account_communications_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "account_relationships" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fromAccountId" TEXT NOT NULL,
    "toAccountId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'BUSINESS_PARTNER',
    "strength" TEXT NOT NULL DEFAULT 'MEDIUM',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "description" TEXT,
    "establishedDate" DATETIME,
    "lastInteractionDate" DATETIME,
    "notes" TEXT,
    "tags" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdByName" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "account_relationships_fromAccountId_fkey" FOREIGN KEY ("fromAccountId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "account_relationships_toAccountId_fkey" FOREIGN KEY ("toAccountId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "account_activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'SISTEM_EYLEMI',
    "category" TEXT NOT NULL DEFAULT 'KULLANICI_EYLEMI',
    "title" TEXT NOT NULL,
    "description" TEXT,
    "amount" REAL,
    "currency" TEXT DEFAULT 'TRY',
    "referenceId" TEXT,
    "referenceType" TEXT,
    "documentNumber" TEXT,
    "status" TEXT NOT NULL DEFAULT 'BASARILI',
    "priority" TEXT NOT NULL DEFAULT 'ORTA',
    "userId" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "userRole" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "metadata" TEXT,
    "tags" TEXT,
    "relatedActivities" TEXT,
    "parentActivityId" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "deviceInfo" TEXT,
    CONSTRAINT "account_activities_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "cariler" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "logistic_companies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contactPerson" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "taxNumber" TEXT,
    "contractStart" DATETIME,
    "contractEnd" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "rating" REAL DEFAULT 5.0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "logistic_drivers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "licenseNumber" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "rating" REAL DEFAULT 5.0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "logistic_drivers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "logistic_companies" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "logistic_vehicles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "plate" TEXT NOT NULL,
    "brand" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "capacity" REAL,
    "vehicleType" TEXT NOT NULL DEFAULT 'TRUCK',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "logistic_vehicles_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "logistic_companies" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_trackings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipmentId" TEXT NOT NULL,
    "driverId" TEXT,
    "latitude" REAL,
    "longitude" REAL,
    "address" TEXT,
    "status" TEXT NOT NULL,
    "description" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estimatedTime" DATETIME,
    CONSTRAINT "shipment_trackings_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shipment_trackings_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "logistic_drivers" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_approvals" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipmentId" TEXT NOT NULL,
    "approverUserId" TEXT NOT NULL,
    "approverName" TEXT NOT NULL,
    "approvalType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "requestedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" DATETIME,
    CONSTRAINT "shipment_approvals_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_costs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipmentId" TEXT NOT NULL,
    "companyId" TEXT,
    "costType" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "description" TEXT,
    "invoiceNumber" TEXT,
    "invoiceDate" DATETIME,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "paidDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "shipment_costs_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "logistic_companies" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "stock_reservations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipmentId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "reservationType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RESERVED',
    "reservedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiredAt" DATETIME,
    "releasedAt" DATETIME,
    CONSTRAINT "stock_reservations_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "stock_reservations_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "stock_reservations_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "automation_productions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'PLANNING',
    "notes" TEXT,
    "bunker1ProductId" TEXT,
    "bunker2ProductId" TEXT,
    "bunker3ProductId" TEXT,
    "bunker4ProductId" TEXT,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "automation_productions_bunker1ProductId_fkey" FOREIGN KEY ("bunker1ProductId") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "automation_productions_bunker2ProductId_fkey" FOREIGN KEY ("bunker2ProductId") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "automation_productions_bunker3ProductId_fkey" FOREIGN KEY ("bunker3ProductId") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "automation_productions_bunker4ProductId_fkey" FOREIGN KEY ("bunker4ProductId") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "automation_batches" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productionId" TEXT NOT NULL,
    "rowNumber" INTEGER NOT NULL,
    "date" DATETIME NOT NULL,
    "bunker1Amount" REAL DEFAULT 0,
    "bunker2Amount" REAL DEFAULT 0,
    "bunker3Amount" REAL DEFAULT 0,
    "bunker4Amount" REAL DEFAULT 0,
    "bunker1Percentage" REAL DEFAULT 0,
    "bunker1Sigma" REAL DEFAULT 0,
    "bunker2Percentage" REAL DEFAULT 0,
    "bunker2Sigma" REAL DEFAULT 0,
    "bunker3Percentage" REAL DEFAULT 0,
    "bunker3Sigma" REAL DEFAULT 0,
    "bunker4Percentage" REAL DEFAULT 0,
    "bunker4Sigma" REAL DEFAULT 0,
    "totalAmount" REAL DEFAULT 0,
    "totalProtein" REAL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "automation_batches_productionId_fkey" FOREIGN KEY ("productionId") REFERENCES "automation_productions" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bunker_analysis_data" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productionId" TEXT NOT NULL,
    "bunkerNumber" INTEGER NOT NULL,
    "protein" REAL DEFAULT 0,
    "fat" REAL DEFAULT 0,
    "ash" REAL DEFAULT 0,
    "moisture" REAL DEFAULT 0,
    "digestibility" REAL DEFAULT 0,
    "ffa" REAL DEFAULT 0,
    "peroxide" REAL DEFAULT 0,
    "tvbn" REAL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    CONSTRAINT "bunker_analysis_data_productionId_fkey" FOREIGN KEY ("productionId") REFERENCES "automation_productions" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "parentDepartmentId" TEXT,
    "managerId" TEXT,
    "costCenter" TEXT,
    "budget" REAL,
    "location" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "level" INTEGER NOT NULL DEFAULT 1,
    "path" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    CONSTRAINT "departments_parentDepartmentId_fkey" FOREIGN KEY ("parentDepartmentId") REFERENCES "departments" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "positions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "departmentId" TEXT NOT NULL,
    "jobGrade" TEXT,
    "jobFamily" TEXT,
    "minSalary" REAL,
    "maxSalary" REAL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "requiredExperience" INTEGER,
    "requiredEducation" TEXT,
    "requiredSkills" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "positions_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "employee_skills" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "skillName" TEXT NOT NULL,
    "skillCategory" TEXT NOT NULL DEFAULT 'TECHNICAL',
    "proficiencyLevel" TEXT NOT NULL DEFAULT 'BEGINNER',
    "yearsOfExperience" INTEGER DEFAULT 0,
    "lastUsed" DATETIME,
    "certificationNumber" TEXT,
    "certificationDate" DATETIME,
    "expiryDate" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "employee_skills_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "employee_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "originalFileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT,
    "documentNumber" TEXT,
    "issueDate" DATETIME,
    "expiryDate" DATETIME,
    "issuingAuthority" TEXT,
    "isConfidential" BOOLEAN NOT NULL DEFAULT false,
    "isExpired" BOOLEAN NOT NULL DEFAULT false,
    "requiresRenewal" BOOLEAN NOT NULL DEFAULT false,
    "renewalDueDate" DATETIME,
    "notes" TEXT,
    "uploadedBy" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "lastDownloaded" DATETIME,
    CONSTRAINT "employee_documents_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "employee_emergency_contacts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "mobile" TEXT,
    "email" TEXT,
    "address" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'PRIMARY',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "employee_emergency_contacts_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "overtime_requests" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestNumber" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "startDateTime" DATETIME NOT NULL,
    "endDateTime" DATETIME NOT NULL,
    "totalHours" REAL NOT NULL,
    "overtimeType" TEXT NOT NULL DEFAULT 'WEEKDAY',
    "reason" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "requestedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "rejectionReason" TEXT,
    "hourlyRate" REAL,
    "multiplier" REAL NOT NULL DEFAULT 1.5,
    "totalPayment" REAL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "overtime_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "overtime_requests_approvedBy_fkey" FOREIGN KEY ("approvedBy") REFERENCES "employees" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "overtime_rates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "overtimeType" TEXT NOT NULL,
    "multiplier" REAL NOT NULL DEFAULT 1.5,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "departmentId" TEXT,
    "positionId" TEXT,
    "employeeType" TEXT,
    "effectiveFrom" DATETIME NOT NULL,
    "effectiveTo" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT,
    CONSTRAINT "overtime_rates_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "overtime_rates_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "benefit_types" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL DEFAULT 'HEALTH',
    "isMonetary" BOOLEAN NOT NULL DEFAULT false,
    "taxable" BOOLEAN NOT NULL DEFAULT false,
    "currency" TEXT DEFAULT 'TRY',
    "minimumTenure" INTEGER,
    "eligiblePositions" TEXT,
    "eligibleDepartments" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "employee_benefits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "benefitTypeId" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "amount" REAL,
    "currency" TEXT DEFAULT 'TRY',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "assignedBy" TEXT NOT NULL,
    "assignedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "employee_benefits_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "employee_benefits_benefitTypeId_fkey" FOREIGN KEY ("benefitTypeId") REFERENCES "benefit_types" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "performance_reviews" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "reviewPeriodStart" DATETIME NOT NULL,
    "reviewPeriodEnd" DATETIME NOT NULL,
    "overallRating" TEXT NOT NULL,
    "technicalSkills" INTEGER,
    "communicationSkills" INTEGER,
    "teamwork" INTEGER,
    "leadership" INTEGER,
    "problemSolving" INTEGER,
    "strengths" TEXT,
    "areasForImprovement" TEXT,
    "goals" TEXT,
    "developmentPlan" TEXT,
    "managerComments" TEXT,
    "employeeComments" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "reviewerId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "performance_reviews_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "training_records" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "trainingType" TEXT NOT NULL DEFAULT 'INTERNAL',
    "provider" TEXT,
    "location" TEXT,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "duration" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "completionRate" REAL DEFAULT 0,
    "grade" TEXT,
    "certificateNumber" TEXT,
    "certificateUrl" TEXT,
    "cost" REAL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "training_records_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "disciplinary_actions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "actionType" TEXT NOT NULL DEFAULT 'VERBAL_WARNING',
    "reason" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "incidentDate" DATETIME NOT NULL,
    "actionTaken" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'LOW',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "expiryDate" DATETIME,
    "issuedBy" TEXT NOT NULL,
    "issuedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "disciplinary_actions_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "leave_requests" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestNumber" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "leaveType" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "totalDays" INTEGER NOT NULL,
    "reason" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "requestedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "rejectionReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "leave_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "leave_requests_approvedBy_fkey" FOREIGN KEY ("approvedBy") REFERENCES "employees" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_providerAccountId_key" ON "accounts"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_sessionToken_key" ON "sessions"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_plate_key" ON "vehicles"("plate");

-- CreateIndex
CREATE UNIQUE INDEX "shipments_code_key" ON "shipments"("code");

-- CreateIndex
CREATE UNIQUE INDEX "productions_code_key" ON "productions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "warehouses_code_key" ON "warehouses"("code");

-- CreateIndex
CREATE UNIQUE INDEX "stocks_productId_warehouseId_key" ON "stocks"("productId", "warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "products_code_key" ON "products"("code");

-- CreateIndex
CREATE UNIQUE INDEX "automations_code_key" ON "automations"("code");

-- CreateIndex
CREATE UNIQUE INDEX "advanced_bunker_configs_bunkerNumber_key" ON "advanced_bunker_configs"("bunkerNumber");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_recipes_code_key" ON "dosage_recipes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_recipe_items_recipeId_bunkerConfigId_key" ON "dosage_recipe_items"("recipeId", "bunkerConfigId");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_executions_executionCode_key" ON "dosage_executions"("executionCode");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_execution_items_executionId_bunkerConfigId_key" ON "dosage_execution_items"("executionId", "bunkerConfigId");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_system_settings_category_key_environment_key" ON "dosage_system_settings"("category", "key", "environment");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_optimizations_sessionId_key" ON "dosage_optimizations"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "dosage_system_integrations_integrationName_key" ON "dosage_system_integrations"("integrationName");

-- CreateIndex
CREATE UNIQUE INDEX "documents_code_key" ON "documents"("code");

-- CreateIndex
CREATE UNIQUE INDEX "lab_results_code_key" ON "lab_results"("code");

-- CreateIndex
CREATE UNIQUE INDEX "employees_code_key" ON "employees"("code");

-- CreateIndex
CREATE UNIQUE INDEX "employees_email_key" ON "employees"("email");

-- CreateIndex
CREATE UNIQUE INDEX "employees_employeeNumber_key" ON "employees"("employeeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "employees_nationalId_key" ON "employees"("nationalId");

-- CreateIndex
CREATE UNIQUE INDEX "attendances_employeeId_date_key" ON "attendances"("employeeId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "salaries_employeeId_month_year_key" ON "salaries"("employeeId", "month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "system_settings_key_key" ON "system_settings"("key");

-- CreateIndex
CREATE UNIQUE INDEX "cariler_code_key" ON "cariler"("code");

-- CreateIndex
CREATE UNIQUE INDEX "account_relationships_fromAccountId_toAccountId_key" ON "account_relationships"("fromAccountId", "toAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "logistic_companies_code_key" ON "logistic_companies"("code");

-- CreateIndex
CREATE UNIQUE INDEX "logistic_drivers_licenseNumber_key" ON "logistic_drivers"("licenseNumber");

-- CreateIndex
CREATE UNIQUE INDEX "logistic_vehicles_plate_key" ON "logistic_vehicles"("plate");

-- CreateIndex
CREATE UNIQUE INDEX "stock_reservations_shipmentId_productId_warehouseId_key" ON "stock_reservations"("shipmentId", "productId", "warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "automation_productions_code_key" ON "automation_productions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "automation_batches_productionId_rowNumber_key" ON "automation_batches"("productionId", "rowNumber");

-- CreateIndex
CREATE UNIQUE INDEX "bunker_analysis_data_productionId_bunkerNumber_key" ON "bunker_analysis_data"("productionId", "bunkerNumber");

-- CreateIndex
CREATE UNIQUE INDEX "departments_code_key" ON "departments"("code");

-- CreateIndex
CREATE UNIQUE INDEX "positions_code_key" ON "positions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "employee_skills_employeeId_skillName_key" ON "employee_skills"("employeeId", "skillName");

-- CreateIndex
CREATE UNIQUE INDEX "overtime_requests_requestNumber_key" ON "overtime_requests"("requestNumber");

-- CreateIndex
CREATE UNIQUE INDEX "benefit_types_code_key" ON "benefit_types"("code");

-- CreateIndex
CREATE UNIQUE INDEX "employee_benefits_employeeId_benefitTypeId_startDate_key" ON "employee_benefits"("employeeId", "benefitTypeId", "startDate");

-- CreateIndex
CREATE UNIQUE INDEX "leave_requests_requestNumber_key" ON "leave_requests"("requestNumber");
