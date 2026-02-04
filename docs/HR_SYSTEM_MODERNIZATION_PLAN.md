# 🏗️ GELİŞMİŞ HR SİSTEMİ MODERNİZASYON PLANI

## 📊 MEVCUT DURUM ANALİZİ

### **Problemler:**
- Employee modeli çok basit (sadece 11 alan)
- Tüm butonlar çalışmıyor (mock UI)
- Departmanlar hardcoded
- Personel profil sayfaları yok
- Yan haklar sistemi yok
- Mesai girişi sistemsiz
- HR analytics yok
- API entegrasyonu eksik

## 🎯 HEDEF SİSTEM ÖZELLİKLERİ

### **Öncelik Sırası:**
1. **Department Management** - Dinamik departman/pozisyon yönetimi
2. **Employee Profiles** - Detaylı personel profil sayfaları
3. **Overtime Management** - Toplu/bireysel mesai sistemi  
4. **HR Analytics** - Personel maliyeti & verimlilik analizleri

## 📋 PHASE 1: DATABASE SCHEMA TASARIMI

### **Yeni Modeller:**

#### 1. Department Management
```prisma
model Department {
  id            String   @id @default(cuid())
  name          String
  code          String   @unique
  description   String?
  parentId      String?
  managerId     String?
  costCenter    String?
  isActive      Boolean  @default(true)
  
  // Hierarchy
  parent        Department?  @relation("DepartmentHierarchy", fields: [parentId], references: [id])
  children      Department[] @relation("DepartmentHierarchy")
  
  // Relationships
  manager       Employee?    @relation("DepartmentManager", fields: [managerId], references: [id])
  employees     Employee[]   @relation("EmployeeDepartment")
  positions     Position[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Position {
  id            String   @id @default(cuid())
  title         String
  code          String   @unique
  departmentId  String
  description   String?
  requirements  String?  // JSON string
  salaryMin     Float?
  salaryMax     Float?
  isActive      Boolean  @default(true)
  
  department    Department @relation(fields: [departmentId], references: [id])
  employees     Employee[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

#### 2. Enhanced Employee Model
```prisma
model Employee {
  // Mevcut alanlar korunacak + yeni alanlar eklenecek
  
  // Personal Information
  firstName         String
  lastName          String
  middleName        String?
  nationalId        String?   @unique
  birthDate         DateTime?
  birthPlace        String?
  maritalStatus     MaritalStatus?
  gender            Gender?
  nationality       String?   @default("Turkish")
  
  // Contact Information
  personalEmail     String?
  workEmail         String?   @unique
  personalPhone     String?
  workPhone         String?
  emergencyContact  String?
  emergencyPhone    String?
  
  // Address Information
  homeAddress       String?
  workAddress       String?
  city             String?
  district         String?
  postalCode       String?
  
  // Employment Information
  employeeNumber    String    @unique
  departmentId      String
  positionId        String
  managerId         String?
  hireDate          DateTime
  endDate           DateTime?
  employmentType    EmploymentType
  workLocation      WorkLocation  @default(OFFICE)
  contractType      ContractType  @default(PERMANENT)
  
  // Salary Information
  baseSalary        Float?
  currency          String    @default("TRY")
  salaryGrade       String?
  payrollFrequency  PayrollFrequency @default(MONTHLY)
  
  // Bank Information
  bankName          String?
  bankBranch        String?
  accountNumber     String?
  iban              String?
  
  // Professional Information
  education         String?
  certifications    String?   // JSON string array
  languages         String?   // JSON string array
  previousExp       Int?      @default(0) // years
  
  // System Information
  isActive          Boolean   @default(true)
  profilePhoto      String?
  notes             String?
  
  // Relationships
  department        Department @relation("EmployeeDepartment", fields: [departmentId], references: [id])
  position          Position   @relation(fields: [positionId], references: [id])
  manager           Employee?  @relation("EmployeeManager", fields: [managerId], references: [id])
  subordinates      Employee[] @relation("EmployeeManager")
  
  // New relationships
  skills            EmployeeSkill[]
  documents         EmployeeDocument[]
  benefits          EmployeeBenefit[]
  overtimeRequests  OvertimeRequest[]
  attendances       Attendance[]
  salaries          Salary[]
  
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
}
```

#### 3. Skills & Documents
```prisma
model Skill {
  id            String          @id @default(cuid())
  name          String          @unique
  category      SkillCategory
  description   String?
  
  employees     EmployeeSkill[]
  
  createdAt     DateTime        @default(now())
}

model EmployeeSkill {
  id            String    @id @default(cuid())
  employeeId    String
  skillId       String
  level         SkillLevel
  yearsExp      Int?
  certified     Boolean   @default(false)
  certifiedDate DateTime?
  notes         String?
  
  employee      Employee  @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  skill         Skill     @relation(fields: [skillId], references: [id])
  
  @@unique([employeeId, skillId])
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model EmployeeDocument {
  id              String        @id @default(cuid())
  employeeId      String
  documentType    DocumentType
  title           String
  fileName        String
  fileSize        Int
  filePath        String
  uploadedBy      String
  expiryDate      DateTime?
  isVerified      Boolean       @default(false)
  verifiedBy      String?
  verifiedAt      DateTime?
  tags            String?       // JSON array
  
  employee        Employee      @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}
```

#### 4. Overtime Management
```prisma
model OvertimeRequest {
  id              String            @id @default(cuid())
  employeeId      String
  requestDate     DateTime          @default(now())
  workDate        DateTime
  startTime       DateTime
  endTime         DateTime
  totalHours      Float
  reason          String
  status          RequestStatus     @default(PENDING)
  
  // Approval workflow
  approvedBy      String?
  approvedAt      DateTime?
  rejectedReason  String?
  
  // Rate calculation
  overtimeRate    Float?            // multiplier (1.5x, 2.0x etc)
  calculatedPay   Float?
  
  employee        Employee          @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  approvals       OvertimeApproval[]
  
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
}

model OvertimeApproval {
  id                String          @id @default(cuid())
  overtimeRequestId String
  approverId        String
  approverLevel     Int             // 1st level, 2nd level manager
  status            ApprovalStatus
  comments          String?
  approvedAt        DateTime?
  
  overtimeRequest   OvertimeRequest @relation(fields: [overtimeRequestId], references: [id], onDelete: Cascade)
  
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt
}

model OvertimeRate {
  id              String    @id @default(cuid())
  departmentId    String?
  positionId      String?
  employeeType    EmploymentType
  weekdayRate     Float     @default(1.5)  // 1.5x base rate
  weekendRate     Float     @default(2.0)  // 2.0x base rate
  holidayRate     Float     @default(2.5)  // 2.5x base rate
  effectiveFrom   DateTime
  effectiveTo     DateTime?
  isActive        Boolean   @default(true)
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}
```

#### 5. Employee Benefits
```prisma
model BenefitType {
  id              String            @id @default(cuid())
  name            String            @unique
  category        BenefitCategory
  description     String?
  isMonetary      Boolean           @default(false)
  defaultAmount   Float?
  calculationType CalculationType   @default(FIXED)
  isActive        Boolean           @default(true)
  
  benefits        EmployeeBenefit[]
  
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
}

model EmployeeBenefit {
  id              String       @id @default(cuid())
  employeeId      String
  benefitTypeId   String
  amount          Float
  currency        String       @default("TRY")
  startDate       DateTime
  endDate         DateTime?
  isActive        Boolean      @default(true)
  
  // Cost tracking
  monthlyCost     Float?
  annualCost      Float?
  
  employee        Employee     @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  benefitType     BenefitType  @relation(fields: [benefitTypeId], references: [id])
  
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
}
```

#### 6. HR Analytics Support
```prisma
model ProductionEmployee {
  id              String    @id @default(cuid())
  productionId    String
  employeeId      String
  hoursWorked     Float
  efficiency      Float?    // percentage
  outputQuality   Float?    // percentage
  costPerHour     Float
  
  production      Production @relation(fields: [productionId], references: [id])
  employee        Employee   @relation(fields: [employeeId], references: [id])
  
  @@unique([productionId, employeeId])
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}

model EmployeeMetric {
  id              String    @id @default(cuid())
  employeeId      String
  metricType      MetricType
  value           Float
  unit            String
  periodStart     DateTime
  periodEnd       DateTime
  notes           String?
  
  employee        Employee  @relation(fields: [employeeId], references: [id])
  
  createdAt       DateTime  @default(now())
}
```

### **Yeni Enum'lar:**
```prisma
enum MaritalStatus {
  SINGLE
  MARRIED
  DIVORCED
  WIDOWED
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum WorkLocation {
  OFFICE
  REMOTE
  HYBRID
  FIELD
}

enum ContractType {
  PERMANENT
  TEMPORARY
  CONTRACT
  INTERNSHIP
}

enum PayrollFrequency {
  WEEKLY
  BIWEEKLY
  MONTHLY
  QUARTERLY
}

enum SkillCategory {
  TECHNICAL
  SOFT_SKILLS
  LANGUAGES
  CERTIFICATIONS
  MANAGEMENT
}

enum SkillLevel {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}

enum DocumentType {
  CV
  DIPLOMA
  CERTIFICATE
  CONTRACT
  ID_COPY
  MEDICAL_REPORT
  REFERENCE_LETTER
  OTHER
}

enum RequestStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
}

enum BenefitCategory {
  MEAL
  TRANSPORT
  HEALTH
  EDUCATION
  PHONE
  CAR
  OTHER
}

enum CalculationType {
  FIXED
  PERCENTAGE_OF_SALARY
  HOURS_BASED
  PERFORMANCE_BASED
}

enum MetricType {
  PRODUCTIVITY
  QUALITY
  ATTENDANCE
  CUSTOMER_SATISFACTION
  TRAINING_HOURS
  COST_PER_UNIT
}
```

## 📋 PHASE 2: UI/UX SİSTEM TASARIMI

### **Sayfa Yapısı:**

#### **Department Management**
- `/dashboard/personnel/departments` - Department listesi
- `/dashboard/personnel/departments/new` - Yeni department
- `/dashboard/personnel/departments/[id]/edit` - Department düzenleme
- `/dashboard/personnel/positions` - Position listesi
- `/dashboard/personnel/positions/new` - Yeni position

#### **Employee Profiles**
- `/dashboard/personnel/employees` - Gelişmiş employee listesi
- `/dashboard/personnel/employees/new` - Yeni employee (multi-step form)
- `/dashboard/personnel/employees/[id]` - Employee profile sayfası
  - **Tabs:** Overview, Personal Info, Employment, Skills, Documents, Benefits, Timeline
- `/dashboard/personnel/employees/[id]/edit` - Employee düzenleme

#### **Overtime Management**
- `/dashboard/personnel/overtime` - Overtime dashboard
- `/dashboard/personnel/overtime/requests` - Request listesi
- `/dashboard/personnel/overtime/bulk-entry` - Toplu mesai girişi
- `/dashboard/personnel/overtime/approvals` - Approval yönetimi

#### **HR Analytics**
- `/dashboard/personnel/analytics` - Ana analytics dashboard
- **Sections:**
  - Departman maliyeti analizi
  - Birim başına personel maliyeti
  - Verimlilik metrikleri
  - Üretim-personel ilişki analizleri

### **API Endpoints:**

#### **Department Management**
```
GET/POST  /api/personnel/departments
GET/PUT/DELETE  /api/personnel/departments/[id]
GET/POST  /api/personnel/positions
GET/PUT/DELETE  /api/personnel/positions/[id]
GET  /api/personnel/departments/[id]/hierarchy
```

#### **Employee Management** 
```
GET/POST  /api/personnel/employees
GET/PUT/DELETE  /api/personnel/employees/[id]
GET/PUT  /api/personnel/employees/[id]/profile
GET/POST  /api/personnel/employees/[id]/skills
GET/POST  /api/personnel/employees/[id]/documents
GET/POST  /api/personnel/employees/[id]/benefits
GET  /api/personnel/employees/[id]/timeline
```

#### **Overtime Management**
```
GET/POST  /api/personnel/overtime/requests
GET/PUT/DELETE  /api/personnel/overtime/requests/[id]
POST  /api/personnel/overtime/bulk-entry
GET/PUT  /api/personnel/overtime/approvals
GET  /api/personnel/overtime/rates
```

#### **HR Analytics**
```
GET  /api/personnel/analytics/dashboard
GET  /api/personnel/analytics/department-costs
GET  /api/personnel/analytics/productivity
GET  /api/personnel/analytics/cost-per-unit
GET  /api/personnel/analytics/production-efficiency
```

## 📋 PHASE 3: KOMPONENT MİMARİSİ

### **Reusable Components:**

#### **Department Management**
- `DepartmentCard` - Department özet kartı
- `DepartmentHierarchy` - Org chart component
- `PositionSelector` - Position seçimi
- `DepartmentForm` - Department CRUD formu

#### **Employee Profile**
- `EmployeeCard` - Employee özet kartı
- `EmployeeProfileHeader` - Profile header
- `EmployeeTimeline` - Activity timeline
- `SkillMatrix` - Skills görselleştirme
- `DocumentManager` - Document upload/management
- `BenefitsOverview` - Benefits özet

#### **Forms**
- `AdvancedEmployeeForm` - Multi-step employee form
- `OvertimeRequestForm` - Overtime talep formu
- `BulkOvertimeEntry` - Toplu mesai girişi
- `SkillAssignmentForm` - Skill atama formu

#### **Analytics**
- `HRDashboard` - Ana dashboard
- `CostAnalysisChart` - Maliyet analizi
- `ProductivityMetrics` - Verimlilik metrikleri
- `DepartmentComparison` - Departman karşılaştırma

## 📋 PHASE 4: İMPLEMENTASYON SIRASI

### **Prioritized Roadmap:**

1. **Database Schema Update** ✓
   - Yeni modelleri prisma schema'ya ekle
   - Migration oluştur
   - Seed data hazırla

2. **Department Management** 🔄
   - API endpoints
   - UI components
   - Department/Position CRUD

3. **Enhanced Employee Profiles** 📅
   - Employee model güncellemesi
   - Profile sayfaları
   - Document management

4. **Overtime Management** 📅
   - Overtime request system
   - Approval workflow
   - Bulk entry interface

5. **HR Analytics** 📅
   - Analytics API endpoints
   - Dashboard components
   - Reporting system

6. **Integration & Testing** 📅
   - API integration
   - UI testing
   - Performance optimization

## 🎯 SUCCESS METRICS

### **Teknik Metrikler:**
- ✅ Database query performance < 500ms
- ✅ UI component reusability > 80%
- ✅ API response time < 200ms
- ✅ Test coverage > 85%

### **İş Metrikler:**
- ✅ Employee profile completion rate > 90%
- ✅ Overtime request processing time < 24h
- ✅ HR analytics dashboard usage > 80%
- ✅ Department management efficiency +50%

---

**🚀 Bu plan, mevcut basit personel modülünü enterprise-grade HR sistemine dönüştürecek kapsamlı bir modernizasyon roadmap'i içermektedir.**