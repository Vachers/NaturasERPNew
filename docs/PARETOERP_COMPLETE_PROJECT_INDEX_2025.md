# ParetoERP - Complete Project Index 2025

## 📋 Project Overview

**Project Name:** ParetoERP  
**Version:** 0.1.0  
**Framework:** Next.js 15.3.5 with App Router  
**Language:** TypeScript 5.9.3  
**Database:** PostgreSQL (Neon Serverless)  
**ORM:** Prisma 6.14.0  
**UI Framework:** Tailwind CSS 4 + shadcn/ui  
**Deployment:** Vercel  

---

## 🏗️ Architecture Overview

### Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Next.js (App Router) | 15.3.5 |
| UI Components | shadcn/ui + Radix UI | Latest |
| Styling | Tailwind CSS | 4.x |
| State Management | Zustand | 5.0.6 |
| Data Fetching | TanStack React Query | 5.82.0 |
| Forms | React Hook Form + Zod | 7.60.0 / 4.0.2 |
| Charts | Recharts | 2.15.4 |
| Tables | TanStack React Table | 8.21.3 |
| Backend | Next.js API Routes | 15.3.5 |
| Database | PostgreSQL (Neon) | - |
| ORM | Prisma | 6.14.0 |
| Real-time | Socket.io | 4.8.1 |
| Authentication | NextAuth.js | 4.24.11 |
| Excel Processing | xlsx | 0.18.5 |
| PDF Generation | jsPDF | 3.0.3 |

---

## 📁 Project Structure

```
ParetoERP/
├── prisma/                    # Database schema and migrations
│   ├── schema.prisma          # 3684-line comprehensive schema
│   ├── seed.ts                # Database seeding script
│   └── migrations/            # PostgreSQL migrations
├── public/                    # Static assets
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── api/               # API routes (100+ endpoints)
│   │   ├── dashboard/         # Dashboard pages (50+ pages)
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── analytics/         # Analytics dashboard components
│   │   ├── auth/              # Authentication components
│   │   ├── automation/        # Automation module components
│   │   ├── current-accounts/  # Current accounts components
│   │   ├── dosage/            # Dosage system components
│   │   ├── layout/            # Layout components (sidebar, topbar)
│   │   ├── personnel/         # HR module components
│   │   ├── ui/                # shadcn/ui components (50+)
│   │   └── worksheet/         # Excel-like worksheet components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   │   ├── dosage/            # Dosage calculation engine
│   │   └── worksheet/         # Worksheet processing
│   └── types/                 # TypeScript type definitions
├── package.json               # Dependencies (100+ packages)
├── next.config.ts             # Next.js configuration
├── vercel.json                # Vercel deployment config
└── tsconfig.json              # TypeScript configuration
```

---

## 🗄️ Database Schema (Prisma)

### Core Models (3684 lines total)

#### User & Authentication
- `User` - User accounts with roles (ADMIN, MANAGER, USER, VIEWER)
- `Account` - OAuth provider accounts
- `Session` - User sessions

#### Current Accounts (Cari İşlemler)
- `cariler` - Main current accounts table
- `cari_movements` - Account movements (debit/credit)
- `account_contacts` - Contact persons
- `account_documents` - Attached documents
- `account_communications` - Communication history
- `account_relationships` - Account relationships
- `account_activities` - Activity audit log

#### Inventory & Stock
- `Product` - Products catalog
- `Warehouse` - Warehouse definitions
- `Stock` - Stock levels per warehouse
- `StockMovement` - Stock movements
- `StockReservation` - Stock reservations for shipments

#### Production
- `Production` - Production orders
- `ProductionMaterial` - Production materials

#### Shipment & Logistics
- `Shipment` - Shipment records
- `ShipmentItem` - Shipment line items
- `ShipmentTracking` - GPS tracking
- `ShipmentApproval` - Approval workflow
- `ShipmentCost` - Cost tracking
- `LogisticCompany` - Logistics companies
- `LogisticDriver` - External drivers
- `LogisticVehicle` - External vehicles
- `Vehicle` - Internal vehicles

#### Advanced Dosage System (4-Bunker)
- `AdvancedBunkerConfig` - Bunker configurations
- `DosageRecipe` - Dosage recipes
- `DosageRecipeItem` - Recipe items
- `DosageExecution` - Execution tracking
- `DosageExecutionItem` - Execution details
- `QualityControlCheck` - Quality checks
- `DosageCalculationLog` - Calculation logs
- `BunkerMaintenanceRecord` - Maintenance records
- `DosageAlert` - Alert system
- `DosageSystemSettings` - System settings
- `DosageOptimization` - AI/ML optimization
- `DosageAuditLog` - Audit trail
- `DosageSystemIntegration` - External integrations

#### Automation Module
- `Automation` - Automation definitions
- `DosageItem` - Dosage items
- `AutomationProduction` - Automation production
- `AutomationBatch` - Batch data
- `BunkerAnalysisData` - Bunker analysis

#### HR System
- `Employee` - Employee records (comprehensive)
- `Department` - Department hierarchy
- `Position` - Job positions
- `Attendance` - Attendance tracking
- `Salary` - Salary records
- `EmployeeSkill` - Skills management
- `EmployeeDocument` - HR documents
- `EmployeeEmergencyContact` - Emergency contacts
- `EmployeeBenefit` - Benefits
- `OvertimeRequest` - Overtime management
- `OvertimeRate` - Overtime rates
- `BenefitType` - Benefit types
- `PerformanceReview` - Performance reviews
- `TrainingRecord` - Training records
- `DisciplinaryAction` - Disciplinary actions
- `LeaveRequest` - Leave management

#### Worksheet Module (Excel-like)
- `Worksheet` - Main worksheet
- `WorksheetSheet` - Sheets (tabs)
- `WorksheetCell` - Cell data
- `WorksheetCellFormat` - Cell formatting
- `WorksheetFormula` - Formula definitions
- `WorksheetVersion` - Version control
- `WorksheetCollaborator` - Collaboration
- `WorksheetComment` - Comments
- `WorksheetExport` - Export history
- `WorksheetAudit` - Audit log

#### Laboratory
- `LabResult` - Lab test results

#### Tasks & Projects
- `Task` - Task management
- `TaskComment` - Task comments
- `ArgeProject` - R&D projects

#### Documents
- `Document` - Document management

#### System
- `SystemSetting` - System settings

---

## 🌐 API Endpoints (100+ Routes)

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Current Accounts
- `GET/POST /api/current-accounts` - List/Create accounts
- `GET/PUT/DELETE /api/current-accounts/[id]` - Account CRUD
- `GET/POST /api/current-accounts/[id]/movements` - Account movements
- `GET/POST /api/current-accounts/[id]/contacts` - Account contacts
- `GET/POST /api/current-accounts/[id]/documents` - Account documents
- `GET/POST /api/current-accounts/[id]/communications` - Communications
- `GET/POST /api/current-accounts/[id]/relationships` - Relationships
- `GET /api/current-accounts/[id]/activities` - Activity history
- `GET /api/current-accounts/export` - Export data
- `GET /api/current-accounts/reports` - Reports

### Automation
- `GET/POST /api/automation/production` - Production list/create
- `GET/PUT/DELETE /api/automation/production/[id]` - Production CRUD
- `GET /api/automation/production/batch-number` - Generate batch number
- `GET/POST /api/automation/batches` - Batch data
- `GET/POST /api/automation/bunker-analysis` - Bunker analysis

### Dosage System
- `GET/POST /api/dosage/bunkers` - Bunker configurations
- `GET/PUT/DELETE /api/dosage/bunkers/[id]` - Bunker CRUD
- `GET/POST /api/dosage/recipes` - Recipe management
- `GET/PUT/DELETE /api/dosage/recipes/[id]` - Recipe CRUD
- `POST /api/dosage/calculate` - Dosage calculation
- `GET/POST /api/dosage/executions` - Execution tracking
- `GET/PUT /api/dosage/executions/[id]` - Execution details
- `GET/POST /api/dosage/quality-checks` - Quality control

### Personnel/HR
- `GET/POST /api/personnel` - Personnel list
- `GET/PUT/DELETE /api/personnel/[id]` - Personnel CRUD
- `GET/POST /api/personnel/employees` - Employee management
- `GET/PUT/DELETE /api/personnel/employees/[id]` - Employee CRUD
- `GET/POST /api/personnel/employees/[id]/skills` - Skills
- `GET/POST /api/personnel/employees/[id]/documents` - Documents
- `GET/POST /api/personnel/employees/[id]/emergency-contacts` - Contacts
- `GET/POST /api/personnel/employees/[id]/benefits` - Benefits
- `GET/POST /api/personnel/employees/[id]/overtime` - Overtime
- `GET/POST /api/personnel/employees/[id]/leaves` - Leave requests
- `GET/POST /api/personnel/employees/[id]/payroll` - Payroll
- `GET /api/personnel/employees/[id]/activity` - Activity log
- `GET/POST /api/personnel/departments` - Departments
- `GET/PUT/DELETE /api/personnel/departments/[id]` - Department CRUD
- `GET/POST /api/personnel/positions` - Positions
- `GET/PUT/DELETE /api/personnel/positions/[id]` - Position CRUD
- `GET/POST /api/personnel/overtime/requests` - Overtime requests
- `GET/POST /api/personnel/overtime/approvals` - Overtime approvals
- `GET/POST /api/personnel/leaves` - Leave management
- `GET/PUT /api/personnel/leaves/[id]` - Leave CRUD
- `GET/POST /api/personnel/attendance` - Attendance
- `GET/POST /api/personnel/salary` - Salary management
- `GET/POST /api/personnel/payroll` - Payroll processing
- `GET/POST /api/personnel/benefit-types` - Benefit types
- `GET /api/personnel/analytics` - HR analytics

### Shipments
- `GET/POST /api/shipments` - Shipment list/create
- `GET /api/shipments/tracking` - Tracking overview
- `GET/POST /api/shipments/[id]/tracking` - Shipment tracking

### Logistics
- `GET/POST /api/logistics/companies` - Logistics companies
- `GET/POST /api/logistics/drivers` - Logistics drivers
- `GET/POST /api/logistics/vehicles` - Logistics vehicles

### Inventory
- `GET/POST /api/inventory` - Inventory overview
- `GET/POST /api/inventory/products` - Products

### Stock
- `GET/POST /api/stock/reservations` - Stock reservations

### Vehicles
- `GET/POST /api/vehicles` - Vehicle management
- `GET/PUT/DELETE /api/vehicles/[id]` - Vehicle CRUD

### Drivers
- `GET/POST /api/drivers` - Driver management

### Production
- `GET/POST /api/production` - Production management

### Laboratory
- `GET/POST /api/laboratory` - Lab results
- `GET/PUT/DELETE /api/laboratory/[id]` - Lab result CRUD

### Documents
- `GET/POST /api/documents` - Document management
- `GET/PUT/DELETE /api/documents/[id]` - Document CRUD

### Tasks
- `GET/POST /api/tasks` - Task management

### Worksheets
- `GET/POST /api/worksheets` - Worksheet list/create
- `GET/PUT/DELETE /api/worksheets/[id]` - Worksheet CRUD
- `GET /api/worksheets/[id]/export` - Export worksheet
- `GET/POST /api/worksheets/[id]/sheets/[sheetId]/cells` - Cell data
- `GET/POST /api/worksheets/[id]/versions` - Version history
- `POST /api/worksheets/[id]/versions/[versionId]/restore` - Restore version
- `GET /api/worksheets/[id]/ws` - WebSocket connection
- `POST /api/worksheets/auto-save` - Auto-save
- `POST /api/worksheets/import` - Import Excel

### Health & Debug
- `GET /api/health` - Health check
- `GET /api/health/database` - Database health
- `GET /api/debug-connection` - Connection diagnostics
- `GET /api/test-db` - Database test

---

## 📄 Dashboard Pages (50+ Pages)

### Main Dashboard
- `/dashboard` - Main dashboard with KPIs

### Analytics
- `/dashboard/analytics` - Comprehensive analytics

### Current Accounts
- `/dashboard/current-accounts` - Overview
- `/dashboard/current-accounts/cards` - Account cards list
- `/dashboard/current-accounts/cards/new` - New account
- `/dashboard/current-accounts/cards/[id]` - Account profile
- `/dashboard/current-accounts/cards/[id]/edit` - Edit account
- `/dashboard/current-accounts/movements` - All movements
- `/dashboard/current-accounts/reports` - Reports

### Shipment
- `/dashboard/shipment` - Shipment list
- `/dashboard/shipment/new` - New shipment
- `/dashboard/shipment/tracking` - GPS tracking
- `/dashboard/shipment/logistics/companies` - Logistics companies
- `/dashboard/shipment/logistics/drivers` - Logistics drivers
- `/dashboard/shipment/logistics/vehicles` - Logistics vehicles

### Production
- `/dashboard/production` - Production overview
- `/dashboard/production/summary` - Production summary
- `/dashboard/production/new` - New production
- `/dashboard/production/planning` - Production planning
- `/dashboard/production/movements` - Production movements
- `/dashboard/production/recipes` - Recipes

### Inventory
- `/dashboard/inventory` - Inventory overview
- `/dashboard/inventory/summary` - Stock summary
- `/dashboard/inventory/warehouses` - Warehouses
- `/dashboard/inventory/products` - Products
- `/dashboard/inventory/movements` - Stock movements
- `/dashboard/inventory/counting` - Stock counting

### Automation
- `/dashboard/automation` - Automation overview
- `/dashboard/automation/production` - Automation production list
- `/dashboard/automation/production/new` - New automation production
- `/dashboard/automation/data` - Automation data
- `/dashboard/automation/mixing` - Mixing recipes
- `/dashboard/automation/sensors` - Sensor data

### Dosage
- `/dashboard/dosage` - Dosage system
- `/dashboard/advanced-dosage` - Advanced dosage

### Documents
- `/dashboard/documents` - Documents overview
- `/dashboard/documents/management` - Document management
- `/dashboard/documents/templates` - Templates
- `/dashboard/documents/workflow` - Workflows

### Worksheet
- `/dashboard/worksheet` - Worksheet list
- `/dashboard/worksheet/new` - New worksheet
- `/dashboard/worksheet/edit/[id]` - Edit worksheet
- `/dashboard/worksheet/templates` - Templates
- `/dashboard/worksheet/shared` - Shared worksheets
- `/dashboard/worksheet/import` - Import Excel
- `/dashboard/worksheet/export` - Export Excel

### Reports
- `/dashboard/reports` - Reports overview
- `/dashboard/reports/financial` - Financial reports
- `/dashboard/reports/operational` - Operational reports
- `/dashboard/reports/hr` - HR reports
- `/dashboard/reports/analytics` - Advanced analytics

### Laboratory
- `/dashboard/laboratory` - Lab overview
- `/dashboard/laboratory/analyses` - Analyses
- `/dashboard/laboratory/analyses/new` - New analysis
- `/dashboard/laboratory/samples` - Samples
- `/dashboard/laboratory/samples/new` - New sample
- `/dashboard/laboratory/results` - Results

### Personnel/HR
- `/dashboard/personnel` - Personnel overview
- `/dashboard/personnel/employees` - Employee list
- `/dashboard/personnel/employees/[id]` - Employee profile
- `/dashboard/personnel/departments` - Departments
- `/dashboard/personnel/positions` - Positions
- `/dashboard/personnel/overtime` - Overtime management
- `/dashboard/personnel/overtime/my` - My overtime
- `/dashboard/personnel/analytics` - HR analytics
- `/dashboard/personnel/salary` - Salary management
- `/dashboard/personnel/attendance` - Attendance
- `/dashboard/personnel/leave` - Leave management
- `/dashboard/personnel/hierarchy` - Org hierarchy

### Users
- `/dashboard/users/list` - User list
- `/dashboard/users/roles` - Roles & permissions
- `/dashboard/users/logs` - Activity logs

### Tasks
- `/dashboard/tasks/projects` - Projects
- `/dashboard/tasks/assignments` - Task assignments

### R&D
- `/dashboard/arge` - R&D overview

### System
- `/dashboard/system/settings` - System settings
- `/dashboard/system/backup` - Backup management

---

## 🧩 Components Library

### UI Components (shadcn/ui - 50+)
- Accordion, Alert, AlertDialog, AspectRatio
- Avatar, Badge, Breadcrumb, Button
- Calendar, Card, Carousel, Chart
- Checkbox, Collapsible, Command, ContextMenu
- Dialog, Drawer, DropdownMenu, Form
- HoverCard, Input, InputOTP, Label
- Menubar, NavigationMenu, Pagination, Popover
- Progress, RadioGroup, Resizable, ScrollArea
- Select, Separator, Sheet, Sidebar
- Skeleton, Slider, Sonner, Switch
- Table, Tabs, Textarea, Toast, Toaster
- Toggle, ToggleGroup, Tooltip

### Custom Components

#### Analytics
- `analytics-header.tsx` - Analytics page header
- `customer-section.tsx` - Customer analytics
- `financial-section.tsx` - Financial analytics
- `hr-section.tsx` - HR analytics
- `kpi-cards.tsx` - KPI card components
- `operational-section.tsx` - Operational analytics
- `sales-section.tsx` - Sales analytics

#### Authentication
- `auth-provider.tsx` - Auth context provider
- `protected-route.tsx` - Route protection

#### Automation
- `BunkerGrid.tsx` - Bunker grid display
- `BunkerInfoModal.tsx` - Bunker info modal
- `DateApplyButton.tsx` - Date apply button
- `ExcelDataGrid.tsx` - Excel-like data grid
- `ProductionInfoModal.tsx` - Production info modal

#### Current Accounts
- `accounts-overview.tsx` - Accounts overview
- `activity-history.tsx` - Activity history
- `advanced-document-uploader.tsx` - Document uploader
- `alerts-panel.tsx` - Alerts panel
- `communication-log.tsx` - Communication log
- `contacts-manager.tsx` - Contacts manager
- `credit-limit-alert.tsx` - Credit limit alerts
- `current-account-card.tsx` - Account card
- `current-accounts-table.tsx` - Accounts table
- `documents-manager.tsx` - Documents manager
- `export-options.tsx` - Export options
- `global-search-bar.tsx` - Global search
- `new-movement-modal-generic.tsx` - New movement modal
- `quick-stats.tsx` - Quick statistics
- `recent-activities.tsx` - Recent activities
- `relationship-graph.tsx` - Relationship visualization
- `report-customizer.tsx` - Report customizer
- `saved-filters-manager.tsx` - Saved filters
- `scheduled-reports.tsx` - Scheduled reports
- `view-movement-modal.tsx` - View movement modal

#### Current Accounts Forms
- `additional-info-form.tsx` - Additional info form
- `basic-info-form.tsx` - Basic info form
- `contact-info-form.tsx` - Contact info form
- `financial-info-form.tsx` - Financial info form
- `tax-info-form.tsx` - Tax info form

#### Current Accounts Profile
- `account-details-tab.tsx` - Account details tab
- `account-financial-summary.tsx` - Financial summary
- `account-movements-tab.tsx` - Movements tab
- `account-profile-header.tsx` - Profile header
- `edit-account-modal.tsx` - Edit account modal
- `new-movement-modal.tsx` - New movement modal

#### Dosage
- `bunker-selection-matrix.tsx` - Bunker selection
- `real-time-control-panel.tsx` - Real-time control
- `recipe-configuration.tsx` - Recipe configuration

#### Layout
- `main-layout.tsx` - Main layout wrapper
- `sidebar.tsx` - Navigation sidebar (895 lines)
- `topbar.tsx` - Top navigation bar

#### Personnel
- `create-department-modal.tsx` - Create department
- `create-position-modal.tsx` - Create position

#### Worksheet
- `excel-grid.tsx` - Excel-like grid component

---

## 📚 Utility Libraries

### Core Libraries
- `prisma.ts` - Prisma client configuration
- `prisma-emergency.ts` - Emergency Prisma client
- `db.ts` - Database utilities
- `utils.ts` - General utilities
- `socket.ts` - Socket.io configuration

### Current Accounts
- `current-accounts-schema.ts` - Zod schemas
- `current-accounts-transformer.ts` - Data transformers
- `current-accounts-utils.ts` - Utility functions
- `api/current-accounts.ts` - API client

### Dosage System
- `dosage/advanced-algorithms.ts` - Advanced algorithms
- `dosage/calculation-engine.ts` - Calculation engine
- `dosage/calculation-helpers.ts` - Helper functions

### Worksheet
- `worksheet/auto-save.ts` - Auto-save functionality
- `worksheet/excel-processor.ts` - Excel processing
- `worksheet/formula-engine.ts` - Formula calculation
- `worksheet/websocket-client.ts` - WebSocket client

### Analytics
- `analytics-utils.ts` - Analytics utilities
- `mock-analytics-data.ts` - Mock data

---

## 🎣 Custom Hooks

- `use-sidebar.tsx` - Sidebar state management
- `use-toast.ts` - Toast notifications

---

## 📝 TypeScript Types

### Analytics Types (`src/types/analytics.ts` - 334 lines)
- `DateRange`, `FilterOptions`
- `KPIMetric`, `FinancialData`, `CashFlowData`
- `SalesData`, `ProductPerformance`, `CustomerSegment`
- `OperationalMetrics`, `InventoryData`, `ProductionData`
- `CustomerMetrics`, `ChurnAnalysis`
- `HRMetrics`, `EmployeePerformance`, `DepartmentMetrics`
- `ChartData`, `TimeSeriesData`, `PieChartData`
- `AnalyticsDashboard`, `ApiResponse`

### Current Accounts Types (`src/types/current-accounts.ts` - 590 lines)
- Enums: `CurrentAccountType`, `MovementType`, `DocumentType`, `PaymentMethod`, `CurrentAccountCategory`, `RiskLevel`, `AccountStatus`
- Interfaces: `AddressInfo`, `ContactInfo`, `TaxInfo`, `FinancialLimits`
- `CurrentAccount`, `CurrentAccountMovement`, `AttachmentInfo`
- `CurrentAccountFilters`, `MovementFilters`
- `PaginationParams`, `SortingParams`
- `AccountStatistics`, `MovementStatistics`, `AgingAnalysis`, `RiskAnalysis`
- `ReportConfig`, `ImportConfig`, `AuditLog`

---

## 🔧 Configuration Files

### package.json Scripts
```json
{
  "dev": "next dev",
  "build": "prisma generate && next build",
  "vercel:build": "prisma generate && prisma migrate resolve --rolled-back ... && prisma migrate deploy && next build",
  "start": "next start",
  "lint": "next lint",
  "db:push": "prisma db push",
  "db:generate": "prisma generate",
  "db:migrate": "prisma migrate dev",
  "db:reset": "prisma migrate reset",
  "db:seed": "tsx prisma/seed.ts",
  "db:studio": "prisma studio"
}
```

### next.config.ts Features
- Gzip compression enabled
- Image optimization (WebP, AVIF)
- Security headers (X-Frame-Options, X-Content-Type-Options)
- Static asset caching (1 year)
- API route caching (5 minutes)
- Webpack optimization with vendor splitting
- SVG handling with @svgr/webpack

### vercel.json
- Build command configuration
- Environment variable handling

---

## 🔐 Security Features

- NextAuth.js authentication
- Role-based access control (ADMIN, MANAGER, USER, VIEWER)
- Protected routes
- Security headers
- Input validation with Zod
- SQL injection prevention via Prisma

---

## 📊 Key Features Summary

### 1. Current Accounts (Cari İşlemler)
- Complete account management
- Movement tracking (debit/credit)
- Contact management
- Document management
- Communication history
- Relationship mapping
- Activity audit trail
- Risk analysis
- Aging reports

### 2. Shipment & Logistics
- Shipment management
- GPS tracking
- Logistics company management
- Driver management
- Vehicle management
- Cost tracking
- Approval workflows
- Stock reservation integration

### 3. Production & Automation
- Production planning
- Automation production
- 4-bunker dosage system
- Recipe management
- Batch tracking
- Quality control

### 4. Inventory Management
- Multi-warehouse support
- Stock tracking
- Stock movements
- Stock counting
- Reservation system

### 5. HR System
- Employee management
- Department hierarchy
- Position management
- Attendance tracking
- Leave management
- Overtime management
- Salary/Payroll
- Performance reviews
- Training records
- Benefits management

### 6. Worksheet Module
- Excel-like spreadsheet
- Formula support
- Cell formatting
- Version control
- Collaboration
- Import/Export Excel

### 7. Laboratory
- Sample management
- Analysis tracking
- Result management

### 8. Analytics & Reporting
- KPI dashboards
- Financial analytics
- Operational analytics
- HR analytics
- Custom reports

---

## 📈 Statistics

| Metric | Count |
|--------|-------|
| Total Files | 200+ |
| API Endpoints | 100+ |
| Dashboard Pages | 50+ |
| UI Components | 50+ |
| Database Models | 60+ |
| Enums | 80+ |
| TypeScript Lines | 10,000+ |
| Prisma Schema Lines | 3,684 |

---

## 🚀 Deployment

- **Platform:** Vercel
- **Database:** Neon PostgreSQL (Serverless)
- **Domain:** paretoerp.com
- **Build:** Automatic on push to main branch
- **Environment Variables:** DATABASE_URL, NEXTAUTH_SECRET, etc.

---

## 📅 Last Updated

**Date:** January 5, 2025  
**Version:** Complete Project Index 2025  
**Author:** AI Assistant (Claude)

---

## 🔗 Related Documentation

- `PARETOERP_ARCHITECTURE_ANALYSIS.md` - Architecture analysis
- `HR_SYSTEM_MODERNIZATION_PLAN.md` - HR system plan
- `PARETOERP_FEATURE_RECOMMENDATIONS.md` - Feature recommendations
- `ADVANCED_DOSAGE_SYSTEM_ARCHITECTURE.md` - Dosage system docs
- `SHIPMENT_INVENTORY_ARCHITECTURE.md` - Shipment/inventory docs
- `DATABASE_CONNECTION_CRISIS_ANALYSIS.md` - Database troubleshooting
