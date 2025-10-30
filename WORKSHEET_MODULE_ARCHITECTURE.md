# 📊 WORKSHEET MODULE - EXCEL BENZERI ÇALIŞMA SAYFASI SİSTEMİ
## 🏗️ Kapsamlı Mimari Dokümantasyon

Bu dokümantasyon, ParetoERP sistemine entegre edilecek Excel benzeri tam işlevli Worksheet modülünün kapsamlı mimari tasarımını içerir.

---

## 📋 GENEL BAKIŞ

### 🎯 Proje Hedefi
Excel ile %100 uyumlu, tam işlevli bir çalışma sayfası sistemi oluşturmak:
- **Yeni Worksheet** - Sıfırdan worksheet oluşturma
- **Kayıtlı Çalışmalar** - Kayıtlı worksheetleri yönetme
- **Taslaklar** - Draft durumundaki worksheetler

### 🔧 Teknik Gereksinimler
- **Frontend**: Next.js 15 + React + TypeScript
- **Backend**: Next.js API Routes + Prisma ORM
- **Database**: SQLite (mevcut sistem uyumluluğu)
- **Real-time**: WebSocket (Socket.IO)
- **File Support**: Excel import/export (.xlsx)

---

## 🗄️ DATABASE SCHEMA TASARIMI

### 1. Ana Worksheet Modeli
```sql
model Worksheet {
  id                    String                  @id @default(cuid())
  name                  String
  description           String?
  
  // Status & Lifecycle
  status                WorksheetStatus         @default(DRAFT)
  version               String                  @default("1.0")
  isTemplate            Boolean                 @default(false)
  isPublic              Boolean                 @default(false)
  
  // Owner & Permissions
  createdBy             String
  createdByName         String
  ownerId               String
  ownerName             String
  
  // Collaboration
  allowedUsers          String?                 // JSON array of user IDs
  shareType             ShareType               @default(PRIVATE)
  shareToken            String?                 // For public sharing
  
  // Metadata
  category              String?
  tags                  String?                 // JSON array
  thumbnailUrl          String?
  
  // Excel Compatibility
  originalFileName      String?
  fileFormat            FileFormat              @default(NATIVE)
  lastExportedAt        DateTime?
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  lastOpenedAt          DateTime?
  lastModifiedAt        DateTime?
  lastModifiedBy        String?
  
  // Access Statistics
  viewCount             Int                     @default(0)
  downloadCount         Int                     @default(0)
  
  // Relations
  sheets                WorksheetSheet[]
  versions              WorksheetVersion[]
  collaborators         WorksheetCollaborator[]
  comments              WorksheetComment[]
  
  @@map("worksheets")
}
```

### 2. Worksheet Sheets (Çalışma Sayfaları)
```sql
model WorksheetSheet {
  id                    String                  @id @default(cuid())
  worksheetId           String
  name                  String                  @default("Sheet1")
  index                 Int                     @default(0)
  
  // Sheet Configuration
  isVisible             Boolean                 @default(true)
  isProtected           Boolean                 @default(false)
  protectionPassword    String?
  
  // Grid Dimensions
  maxRows               Int                     @default(1000)
  maxCols               Int                     @default(100)
  frozenRows            Int                     @default(0)
  frozenCols            Int                     @default(0)
  
  // View Settings
  zoom                  Float                   @default(1.0)
  selectedRange         String?                 // A1:C5 format
  activeCell            String?                 // A1 format
  
  // Grid Lines & Display
  showGridLines         Boolean                 @default(true)
  showRowHeaders        Boolean                 @default(true)
  showColumnHeaders     Boolean                 @default(true)
  
  // Print Settings
  pageOrientation       PageOrientation         @default(PORTRAIT)
  paperSize             PaperSize               @default(A4)
  printArea             String?                 // A1:Z100 format
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  
  // Relations
  worksheet             Worksheet               @relation(fields: [worksheetId], references: [id], onDelete: Cascade)
  cells                 WorksheetCell[]
  namedRanges           WorksheetNamedRange[]
  charts                WorksheetChart[]
  
  @@unique([worksheetId, index])
  @@unique([worksheetId, name])
  @@map("worksheet_sheets")
}
```

### 3. Worksheet Cells (Hücreler)
```sql
model WorksheetCell {
  id                    String                  @id @default(cuid())
  sheetId               String
  row                   Int                     // 1-based indexing
  col                   Int                     // 1-based indexing
  address               String                  // A1, B2, etc.
  
  // Cell Content
  rawValue              String?                 // User input
  calculatedValue       String?                 // Calculated result
  displayValue          String?                 // Formatted display value
  
  // Formula System
  formula               String?                 // =SUM(A1:A10)
  hasFormula            Boolean                 @default(false)
  isArrayFormula        Boolean                 @default(false)
  
  // Data Type & Validation
  dataType              CellDataType            @default(AUTO)
  numberFormat          String?                 // Custom format string
  validationType        ValidationType?
  validationRule        String?                 // JSON validation rules
  
  // Text Formatting
  fontFamily            String?                 @default("Arial")
  fontSize              Int?                    @default(11)
  fontBold              Boolean                 @default(false)
  fontItalic            Boolean                 @default(false)
  fontUnderline         Boolean                 @default(false)
  fontStrikethrough     Boolean                 @default(false)
  fontColor             String?                 @default("#000000")
  
  // Cell Appearance
  backgroundColor       String?
  borderTop             String?                 // Border style JSON
  borderRight           String?
  borderBottom          String?
  borderLeft            String?
  
  // Alignment
  horizontalAlign       HorizontalAlignment     @default(GENERAL)
  verticalAlign         VerticalAlignment       @default(BOTTOM)
  textWrap              Boolean                 @default(false)
  textRotation          Int?                    @default(0)
  indent                Int                     @default(0)
  
  // Cell Size
  width                 Float?                  // Column width override
  height                Float?                  // Row height override
  
  // Protection
  isLocked              Boolean                 @default(true)
  isHidden              Boolean                 @default(false)
  
  // Comments & Notes
  comment               String?
  commentAuthor         String?
  commentDate           DateTime?
  hasComment            Boolean                 @default(false)
  
  // Hyperlinks
  hyperlink             String?
  hyperlinkType         HyperlinkType?
  
  // System Information
  lastModified          DateTime                @default(now())
  modifiedBy            String?
  version               Int                     @default(1)
  
  // Relations
  sheet                 WorksheetSheet          @relation(fields: [sheetId], references: [id], onDelete: Cascade)
  dependentOn           FormulaDependency[]     @relation("DependentCell")
  dependencies          FormulaDependency[]     @relation("ReferencedCell")
  
  @@unique([sheetId, row, col])
  @@unique([sheetId, address])
  @@index([sheetId, row])
  @@index([sheetId, col])
  @@map("worksheet_cells")
}
```

### 4. Formula Dependencies (Formül Bağımlılıkları)
```sql
model FormulaDependency {
  id                    String                  @id @default(cuid())
  dependentCellId       String                  // Cell with formula
  referencedCellId      String                  // Cell being referenced
  
  // Dependency Information
  dependencyType        DependencyType          @default(DIRECT)
  reference             String                  // A1, B2:D5, etc.
  isCircular            Boolean                 @default(false)
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  
  // Relations
  dependentCell         WorksheetCell           @relation("DependentCell", fields: [dependentCellId], references: [id], onDelete: Cascade)
  referencedCell        WorksheetCell           @relation("ReferencedCell", fields: [referencedCellId], references: [id], onDelete: Cascade)
  
  @@unique([dependentCellId, referencedCellId])
  @@map("formula_dependencies")
}
```

### 5. Named Ranges (Adlandırılmış Aralıklar)
```sql
model WorksheetNamedRange {
  id                    String                  @id @default(cuid())
  sheetId               String
  name                  String
  range                 String                  // A1:C10 format
  comment               String?
  isWorkbookScope       Boolean                 @default(false)
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  createdBy             String
  
  // Relations
  sheet                 WorksheetSheet          @relation(fields: [sheetId], references: [id], onDelete: Cascade)
  
  @@unique([sheetId, name])
  @@map("worksheet_named_ranges")
}
```

### 6. Charts & Visualizations
```sql
model WorksheetChart {
  id                    String                  @id @default(cuid())
  sheetId               String
  name                  String
  chartType             ChartType               @default(COLUMN)
  
  // Chart Position & Size
  x                     Float
  y                     Float
  width                 Float
  height                Float
  
  // Data Configuration
  dataRange             String                  // A1:C10
  hasHeaders            Boolean                 @default(true)
  seriesInRows          Boolean                 @default(false)
  
  // Chart Configuration (JSON)
  chartConfig           String                  // Chart.js configuration
  title                 String?
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  createdBy             String
  
  // Relations
  sheet                 WorksheetSheet          @relation(fields: [sheetId], references: [id], onDelete: Cascade)
  
  @@map("worksheet_charts")
}
```

### 7. Version Control (Versiyon Kontrolü)
```sql
model WorksheetVersion {
  id                    String                  @id @default(cuid())
  worksheetId           String
  versionNumber         String                  // 1.0, 1.1, etc.
  
  // Version Information
  title                 String?
  description           String?
  changelog             String?
  
  // Snapshot Data
  snapshotData          String                  // Compressed JSON snapshot
  fileSize              Int                     // Size in bytes
  
  // Status
  isActive              Boolean                 @default(false)
  isPinned              Boolean                 @default(false)
  
  // System Information
  createdAt             DateTime                @default(now())
  createdBy             String
  createdByName         String
  
  // Relations
  worksheet             Worksheet               @relation(fields: [worksheetId], references: [id], onDelete: Cascade)
  
  @@unique([worksheetId, versionNumber])
  @@map("worksheet_versions")
}
```

### 8. Collaboration System
```sql
model WorksheetCollaborator {
  id                    String                  @id @default(cuid())
  worksheetId           String
  userId                String
  userName              String
  
  // Permission Level
  permission            CollaborationPermission @default(VIEW)
  
  // Collaboration Status
  status                CollaborationStatus     @default(ACTIVE)
  invitedAt             DateTime                @default(now())
  invitedBy             String
  acceptedAt            DateTime?
  lastAccessAt          DateTime?
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  
  // Relations
  worksheet             Worksheet               @relation(fields: [worksheetId], references: [id], onDelete: Cascade)
  
  @@unique([worksheetId, userId])
  @@map("worksheet_collaborators")
}
```

### 9. Comments System
```sql
model WorksheetComment {
  id                    String                  @id @default(cuid())
  worksheetId           String
  sheetIndex            Int?                    // Which sheet
  cellAddress           String?                 // A1, B2, etc.
  
  // Comment Content
  content               String
  isResolved            Boolean                 @default(false)
  
  // Reply System
  parentCommentId       String?
  threadId              String?                 // Group related comments
  
  // System Information
  createdAt             DateTime                @default(now())
  updatedAt             DateTime                @updatedAt
  createdBy             String
  createdByName         String
  
  // Relations
  worksheet             Worksheet               @relation(fields: [worksheetId], references: [id], onDelete: Cascade)
  parentComment         WorksheetComment?       @relation("CommentReplies", fields: [parentCommentId], references: [id])
  replies               WorksheetComment[]      @relation("CommentReplies")
  
  @@map("worksheet_comments")
}
```

### 10. Real-time Sessions
```sql
model WorksheetSession {
  id                    String                  @id @default(cuid())
  worksheetId           String
  userId                String
  userName              String
  
  // Session Information
  socketId              String                  @unique
  isActive              Boolean                 @default(true)
  
  // Current State
  currentSheet          Int?                    @default(0)
  selectedCell          String?                 // A1
  selectedRange         String?                 // A1:C5
  
  // Cursor Position (for collaboration)
  cursorPosition        String?                 // JSON: {sheet, row, col}
  
  // System Information
  startedAt             DateTime                @default(now())
  lastActivity          DateTime                @default(now())
  endedAt               DateTime?
  
  // User Agent & Device Info
  userAgent             String?
  deviceInfo            String?                 // JSON
  ipAddress             String?
  
  @@map("worksheet_sessions")
}
```

---

## 🏗️ ENUMS (Database Sabit Değerleri)

### Worksheet Status
```sql
enum WorksheetStatus {
  DRAFT           // Taslak
  ACTIVE          // Aktif
  ARCHIVED        // Arşivlendi
  SHARED          // Paylaşıldı
  TEMPLATE        // Şablon
  DELETED         // Silinmiş (soft delete)
}
```

### Share Types
```sql
enum ShareType {
  PRIVATE         // Sadece sahibi
  INTERNAL        // Organizasyon içi
  PUBLIC          // Herkese açık
  LINK_SHARING    // Link ile paylaşım
}
```

### File Formats
```sql
enum FileFormat {
  NATIVE          // Doğal format (JSON)
  EXCEL_XLSX      // Excel 2007+
  EXCEL_XLS       // Excel 97-2003
  CSV             // Comma Separated Values
  TSV             // Tab Separated Values
  ODS             // OpenDocument Spreadsheet
}
```

### Cell Data Types
```sql
enum CellDataType {
  AUTO            // Otomatik algıla
  TEXT            // Metin
  NUMBER          // Sayı
  DATE            // Tarih
  TIME            // Saat
  DATETIME        // Tarih/Saat
  BOOLEAN         // Doğru/Yanlış
  CURRENCY        // Para birimi
  PERCENTAGE      // Yüzde
  FORMULA         // Formül
  ERROR           // Hata
}
```

### Alignment Types
```sql
enum HorizontalAlignment {
  GENERAL         // Genel
  LEFT            // Sola hizala
  CENTER          // Ortala
  RIGHT           // Sağa hizala
  JUSTIFY         // İki yana yasla
  FILL            // Doldur
}

enum VerticalAlignment {
  TOP             // Üst
  MIDDLE          // Orta
  BOTTOM          // Alt
  JUSTIFY         // İki yana yasla
}
```

### Validation & Dependencies
```sql
enum ValidationType {
  WHOLE_NUMBER    // Tam sayı
  DECIMAL         // Ondalık sayı
  LIST            // Liste
  DATE            // Tarih
  TIME            // Saat
  TEXT_LENGTH     // Metin uzunluğu
  CUSTOM          // Özel formül
}

enum DependencyType {
  DIRECT          // Doğrudan bağımlılık
  INDIRECT        // Dolaylı bağımlılık
  CIRCULAR        // Dairesel bağımlılık
}
```

### Chart Types
```sql
enum ChartType {
  COLUMN          // Sütun
  BAR             // Çubuk
  LINE            // Çizgi
  PIE             // Pasta
  DOUGHNUT        // Halka
  AREA            // Alan
  SCATTER         // Dağılım
  BUBBLE          // Kabarcık
  RADAR           // Radar
}
```

### Collaboration
```sql
enum CollaborationPermission {
  VIEW            // Sadece görüntüleme
  COMMENT         // Yorum yapabilir
  EDIT            // Düzenleme
  ADMIN           // Yönetici
}

enum CollaborationStatus {
  PENDING         // Beklemede
  ACTIVE          // Aktif
  SUSPENDED       // Askıya alındı
  EXPIRED         // Süresi doldu
}
```

---

## 📊 FRONTEND ARCHITECTURE

### 1. Sayfalar Yapısı
```
/dashboard/worksheet/
├── page.tsx                    # Ana worksheet sayfası
├── new/
│   └── page.tsx               # Yeni worksheet oluştur
├── saved/
│   └── page.tsx               # Kayıtlı worksheetler
├── drafts/
│   └── page.tsx               # Taslaklar
├── templates/
│   └── page.tsx               # Şablonlar
└── [id]/
    ├── page.tsx               # Worksheet editor
    ├── edit/page.tsx          # Düzenleme modu
    ├── view/page.tsx          # Sadece görüntüleme
    ├── history/page.tsx       # Versiyon geçmişi
    └── share/page.tsx         # Paylaşım ayarları
```

### 2. Component Yapısı
```typescript
// Ana Worksheet Editor Bileşeni
interface WorksheetEditorProps {
  worksheetId: string
  mode: 'edit' | 'view'
  user: User
}

// Grid Sistemi
interface CellGridProps {
  sheets: WorksheetSheet[]
  currentSheet: number
  onCellChange: (address: string, value: string) => void
  onCellSelect: (address: string) => void
  onRangeSelect: (range: string) => void
}

// Formula Bar
interface FormulaBarProps {
  selectedCell: string
  formula: string
  onFormulaChange: (formula: string) => void
  onFormulaSubmit: () => void
}

// Sheet Tabs
interface SheetTabsProps {
  sheets: WorksheetSheet[]
  currentSheet: number
  onSheetChange: (index: number) => void
  onSheetAdd: () => void
  onSheetDelete: (index: number) => void
  onSheetRename: (index: number, name: string) => void
}

// Toolbar
interface WorksheetToolbarProps {
  worksheet: Worksheet
  selectedCells: string[]
  onFormat: (style: CellStyle) => void
  onCopy: () => void
  onPaste: () => void
  onUndo: () => void
  onRedo: () => void
}
```

---

## ⚙️ FORMULA ENGINE TASARIMI

### 1. Desteklenecek Fonksiyonlar

#### Matematik Fonksiyonları
```typescript
// Temel matematik
SUM(range)              // Toplam
AVERAGE(range)          // Ortalama
MIN(range)              // Minimum
MAX(range)              // Maksimum
COUNT(range)            // Sayı adedi
COUNTA(range)           // Boş olmayan hücre adedi

// İleri matematik
ROUND(number, digits)   // Yuvarlama
ABS(number)             // Mutlak değer
POWER(number, power)    // Üs alma
SQRT(number)            // Karekök
MOD(number, divisor)    // Mod alma
```

#### Mantık Fonksiyonları
```typescript
IF(condition, true_value, false_value)    // Koşul
AND(logical1, logical2, ...)              // Ve
OR(logical1, logical2, ...)               // Veya
NOT(logical)                              // Değil
IFERROR(value, value_if_error)           // Hata kontrolü
```

#### Metin Fonksiyonları
```typescript
CONCATENATE(text1, text2, ...)   // Metin birleştirme
LEN(text)                        // Metin uzunluğu
LEFT(text, num_chars)            // Soldan karakter al
RIGHT(text, num_chars)           // Sağdan karakter al
MID(text, start, num_chars)      // Ortadan karakter al
UPPER(text)                      // Büyük harfe çevir
LOWER(text)                      // Küçük harfe çevir
TRIM(text)                       // Boşlukları temizle
```

#### Tarih ve Saat Fonksiyonları
```typescript
TODAY()                          // Bugünün tarihi
NOW()                           // Şu anki tarih/saat
DATE(year, month, day)          // Tarih oluştur
YEAR(date)                      // Yıl çıkart
MONTH(date)                     // Ay çıkart
DAY(date)                       // Gün çıkart
WEEKDAY(date)                   // Haftanın günü
DATEDIF(start_date, end_date, unit)  // Tarih farkı
```

#### Arama ve Referans Fonksiyonları
```typescript
VLOOKUP(lookup_value, table_array, col_index, exact_match)
HLOOKUP(lookup_value, table_array, row_index, exact_match)
INDEX(array, row, column)
MATCH(lookup_value, lookup_array, match_type)
OFFSET(reference, rows, cols, height, width)
```

### 2. Formula Parser Architecture
```typescript
class FormulaParser {
  // Formül ayrıştırma
  parse(formula: string): ParsedFormula {
    // 1. Tokenization
    const tokens = this.tokenize(formula)
    
    // 2. Syntax Analysis
    const ast = this.buildAST(tokens)
    
    // 3. Dependency Analysis
    const dependencies = this.extractDependencies(ast)
    
    return { ast, dependencies }
  }

  // Token'lara ayırma
  private tokenize(formula: string): Token[] {
    // Excel formül syntax'ını parse et
  }

  // Abstract Syntax Tree oluşturma
  private buildAST(tokens: Token[]): ASTNode {
    // Formül ağacını oluştur
  }

  // Bağımlılıkları çıkarma
  private extractDependencies(ast: ASTNode): CellReference[] {
    // Formülde kullanılan hücre referanslarını bul
  }
}
```

### 3. Calculation Engine
```typescript
class CalculationEngine {
  // Formül hesaplama
  async calculate(formula: ParsedFormula, context: CalculationContext): Promise<any> {
    try {
      return await this.evaluateAST(formula.ast, context)
    } catch (error) {
      return new ExcelError(error.type, error.message)
    }
  }

  // AST node değerlendirme
  private async evaluateAST(node: ASTNode, context: CalculationContext): Promise<any> {
    switch (node.type) {
      case 'FUNCTION':
        return this.evaluateFunction(node, context)
      case 'REFERENCE':
        return this.evaluateReference(node, context)
      case 'LITERAL':
        return this.evaluateLiteral(node)
      case 'OPERATOR':
        return this.evaluateOperator(node, context)
    }
  }

  // Fonksiyon değerlendirme
  private async evaluateFunction(node: FunctionNode, context: CalculationContext): Promise<any> {
    const functionName = node.name.toUpperCase()
    const args = await Promise.all(
      node.arguments.map(arg => this.evaluateAST(arg, context))
    )

    return this.functions[functionName]?.(...args) || new ExcelError('NAME', `Unknown function: ${functionName}`)
  }
}
```

---

## 🔄 REAL-TIME COLLABORATION SYSTEM

### 1. WebSocket Events
```typescript
interface WorksheetWebSocketEvents {
  // Kullanıcı olayları
  'user-joined': { userId: string, userName: string, worksheetId: string }
  'user-left': { userId: string, worksheetId: string }
  'user-cursor': { userId: string, position: CellPosition }
  
  // Hücre güncellemeleri
  'cell-update': { address: string, value: string, userId: string }
  'cell-format': { address: string, format: CellStyle, userId: string }
  'range-update': { range: string, data: CellData[][], userId: string }
  
  // Seçim olayları
  'cell-selected': { address: string, userId: string }
  'range-selected': { range: string, userId: string }
  
  // Sheet olayları
  'sheet-added': { sheet: WorksheetSheet, userId: string }
  'sheet-deleted': { sheetIndex: number, userId: string }
  'sheet-renamed': { sheetIndex: number, newName: string, userId: string }
  
  // Otomatik kayıt
  'auto-save': { worksheetId: string, timestamp: Date }
  'save-conflict': { worksheetId: string, conflictData: ConflictData }
}
```

### 2. Conflict Resolution
```typescript
class ConflictResolver {
  // Çakışma çözümleme stratejileri
  resolveConflict(local: CellData, remote: CellData, strategy: ConflictStrategy): CellData {
    switch (strategy) {
      case 'LAST_WRITE_WINS':
        return remote.timestamp > local.timestamp ? remote : local
      
      case 'USER_PRIORITY':
        return this.resolveByUserPriority(local, remote)
      
      case 'MERGE_VALUES':
        return this.mergeValues(local, remote)
      
      case 'ASK_USER':
        return this.showConflictDialog(local, remote)
    }
  }
}
```

---

## 📱 UI/UX TASARIM KONSEPTLERI

### 1. Ana Worksheet Interface Layout
```
┌─────────────────────────────────────────────────────────────────┐
│ [File] [Edit] [View] [Insert] [Format] [Data] [Tools] [Help]   │  <- Menu Bar
├─────────────────────────────────────────────────────────────────┤
│ [Save] [Undo] [Redo] [Copy] [Paste] [Format] [Chart] [Filter]  │  <- Toolbar
├─────────────────────────────────────────────────────────────────┤
│ Name Box: A1  │ Formula Bar: =SUM(A1:A10)                      │  <- Formula Bar
├───┬─────────────────────────────────────────────────────────────┤
│   │     A      B      C      D      E      F      G      H     │  <- Column Headers
├───┼─────────────────────────────────────────────────────────────┤
│ 1 │   100     200    300   =A1+B1  500                        │  <- Data Rows
│ 2 │   150     250    350   =A2+B2  600                        │
│ 3 │ =SUM(A1:A2) =SUM(B1:B2) =SUM(C1:C2)                      │
│ 4 │                                                            │
├───┴─────────────────────────────────────────────────────────────┤
│ [Sheet1] [Sheet2] [Sheet3] [+] │ Ready │ SUM: 1500 COUNT: 6    │  <- Sheet Tabs & Status
└─────────────────────────────────────────────────────────────────┘
```

### 2. Mobile Responsive Design
- **Tablet Mode**: Full Excel interface
- **Mobile Mode**: Simplified grid with touch-friendly controls
- **Context Menus**: Touch and hold for cell operations

### 3. Dark/Light Theme Support
- Automatic theme detection
- User preference storage
- High contrast mode for accessibility

---

## 📊 PERFORMANCE OPTIMIZATION STRATEGIES

### 1. Virtual Scrolling
```typescript
interface VirtualGridProps {
  totalRows: number
  totalCols: number
  visibleRows: number
  visibleCols: number
  cellHeight: number
  cellWidth: number
  onCellRender: (row: number, col: number) => React.ReactNode
}

class VirtualGrid extends React.Component<VirtualGridProps> {
  // Sadece görünen hücreleri render et
  renderVisibleCells() {
    const { startRow, endRow, startCol, endCol } = this.getVisibleRange()
    
    const cells = []
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        cells.push(this.props.onCellRender(row, col))
      }
    }
    
    return cells
  }
}
```

### 2. Formula Calculation Optimization
```typescript
class OptimizedCalculationEngine {
  private dependencyGraph: Map<string, string[]> = new Map()
  private calculationQueue: PriorityQueue<string> = new PriorityQueue()
  
  // Topological sort ile hesaplama sırası
  calculateInOrder(changedCells: string[]): void {
    const affectedCells = this.getAffectedCells(changedCells)
    const sortedCells = this.topologicalSort(affectedCells)
    
    for (const cellAddress of sortedCells) {
      this.calculateCell(cellAddress)
    }
  }
  
  // Web Workers ile parallel hesaplama
  async calculateInParallel(formulas: ParsedFormula[]): Promise<any[]> {
    const workers = this.createWorkerPool(4)
    const results = await Promise.all(
      formulas.map(formula => this.calculateInWorker(workers.next(), formula))
    )
    return results
  }
}
```

### 3. Data Compression & Storage
```typescript
class WorksheetDataManager {
  // Delta compression for changes
  compressChanges(oldState: WorksheetState, newState: WorksheetState): CompressedDelta {
    return {
      timestamp: Date.now(),
      changes: this.computeDelta(oldState, newState),
      checksum: this.calculateChecksum(newState)
    }
  }
  
  // IndexedDB for client-side caching
  async cacheWorksheet(worksheet: Worksheet): Promise<void> {
    const db = await this.openIndexedDB()
    const transaction = db.transaction(['worksheets'], 'readwrite')
    await transaction.objectStore('worksheets').put(worksheet)
  }
}
```

---

## 🔐 SECURITY & PERMISSIONS

### 1. Access Control Matrix
```typescript
interface PermissionMatrix {
  [role: string]: {
    canView: boolean
    canEdit: boolean
    canComment: boolean
    canShare: boolean
    canDelete: boolean
    canExport: boolean
    canChangePermissions: boolean
  }
}

const defaultPermissions: PermissionMatrix = {
  OWNER: {
    canView: true,
    canEdit: true,
    canComment: true,
    canShare: true,
    canDelete: true,
    canExport: true,
    canChangePermissions: true
  },
  EDITOR: {
    canView: true,
    canEdit: true,
    canComment: true,
    canShare: false,
    canDelete: false,
    canExport: true,
    canChangePermissions: false
  },
  VIEWER: {
    canView: true,
    canEdit: false,
    canComment: true,
    canShare: false,
    canDelete: false,
    canExport: false,
    canChangePermissions: false
  }
}
```

### 2. Data Validation & Sanitization
```typescript
class WorksheetValidator {
  // Güvenli formül kontrolü
  validateFormula(formula: string): ValidationResult {
    // Zararlı fonksiyonları engelle
    const dangerousFunctions = ['SYSTEM', 'SHELL', 'EXEC', 'EVAL']
    
    for (const func of dangerousFunctions) {
      if (formula.toUpperCase().includes(func)) {
        return { isValid: false, error: `Forbidden function: ${func}` }
      }
    }
    
    return { isValid: true }
  }
  
  // XSS koruması
  sanitizeCellValue(value: string): string {
    return value
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
  }
}
```

---

## 📈 ANALYTICS & MONITORING

### 1. Usage Analytics
```typescript
interface WorksheetAnalytics {
  // Kullanım istatistikleri
  totalWorksheets: number
  activeUsers: number
  averageSessionDuration: number
  mostUsedFunctions: string[]
  
  // Performance metrikleri
  averageLoadTime: number
  calculationPerformance: number
  errorRate: number
  
  // Feature kullanımı
  chartUsage: number
  formulaComplexity: number
  collaborationActivity: number
}

class AnalyticsCollector {
  // Event tracking
  trackEvent(event: AnalyticsEvent): void {
    const payload = {
      ...event,
      timestamp: Date.now(),
      sessionId: this.getSessionId(),
      userId: this.getCurrentUser().id
    }
    
    this.sendToAnalytics(payload)
  }
}
```

---

## 🚀 DEPLOYMENT & SCALING

### 1. Microservices Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Gateway   │    │  Auth Service   │
│   Next.js       │────│   (Rate Limit)  │────│  (JWT/Session)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
    ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
    │  Worksheet      │ │   Formula       │ │  Collaboration  │
    │  Service        │ │   Engine        │ │  Service        │
    │  (CRUD + DB)    │ │  (Calculations) │ │  (WebSocket)    │
    └─────────────────┘ └─────────────────┘ └─────────────────┘
                │               │               │
    ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
    │   Database      │ │   Redis Cache   │ │   File Storage  │
    │   (PostgreSQL)  │ │   (Session)     │ │   (S3/MinIO)    │
    └─────────────────┘ └─────────────────┘ └─────────────────┘
```

### 2. Caching Strategy
- **Browser Cache**: Static assets (24h)
- **CDN Cache**: Component libraries (7 days)
- **Redis Cache**: Session data (1h)
- **Application Cache**: Calculated formulas (5min)
- **Database Cache**: Query results (30min)

---

## 🧪 TESTING STRATEGY

### 1. Test Coverage Areas
```typescript
// Unit Tests
describe('FormulaEngine', () => {
  test('should calculate SUM correctly', () => {
    expect(engine.calculate('=SUM(1,2,3)')).toBe(6)
  })
  
  test('should handle circular references', () => {
    expect(() => engine.calculate('=A1+B1')).toThrow('Circular reference')
  })
})

// Integration Tests
describe('Worksheet API', () => {
  test('should create worksheet with cells', async () => {
    const response = await request(app)
      .post('/api/worksheets')
      .send(worksheetData)
    
    expect(response.status).toBe(201)
  })
})

// E2E Tests
describe('Worksheet Editor', () => {
  test('should allow cell editing', async () => {
    await page.goto('/worksheet/123')
    await page.click('[data-cell="A1"]')
    await page.keyboard.type('Hello World')
    await page.keyboard.press('Enter')
    
    expect(await page.textContent('[data-cell="A1"]')).toBe('Hello World')
  })
})
```

### 2. Performance Testing
- **Load Testing**: 1000 concurrent users
- **Stress Testing**: 10,000 formula calculations/second
- **Memory Testing**: Large worksheets (100k cells)
- **Network Testing**: Real-time collaboration latency

---

## 📋 IMPLEMENTATION ROADMAP

### 🎯 Phase 1: Foundation (1-2 Hafta)
- ✅ Database schema implementation
- ✅ Basic API endpoints (CRUD)
- ✅ Simple cell grid component
- ✅ Basic formula parser

### 🎯 Phase 2: Core Features (2-3 Hafta)
- ✅ Advanced formula engine
- ✅ Real-time updates (WebSocket)
- ✅ Sheet management
- ✅ Auto-save functionality

### 🎯 Phase 3: Excel Compatibility (2-3 Hafta)
- ✅ Excel import/export
- ✅ Advanced formatting
- ✅ Charts and visualizations
- ✅ Named ranges

### 🎯 Phase 4: Collaboration (1-2 Hafta)
- ✅ Multi-user editing
- ✅ Comments system
- ✅ Version control
- ✅ Conflict resolution

### 🎯 Phase 5: Polish & Optimization (1 Hafta)
- ✅ Performance optimization
- ✅ Mobile responsiveness
- ✅ Testing & bug fixes
- ✅ Documentation

### 🎯 Total Timeline: 7-11 Hafta

---

## 📝 IMPLEMENTATION NOTES

### Development Priorities:
1. **Database Schema** → Solid foundation
2. **API Layer** → Robust backend
3. **Formula Engine** → Core functionality
4. **Grid Component** → User interface
5. **Real-time Features** → Collaboration
6. **Excel Compatibility** → Import/Export
7. **Polish & Testing** → Production ready

### Key Decision Points:
- **Formula Engine**: Custom implementation vs library (tercih: custom)
- **Grid Rendering**: Virtual scrolling vs pagination (tercih: virtual)
- **Real-time**: WebSocket vs SSE (tercih: WebSocket)
- **Storage**: JSON vs relational (tercih: hybrid)

### Technical Debt Management:
- Code review requirements
- Performance monitoring
- Regular refactoring sessions
- Comprehensive testing coverage

---

## 🎉 SONUÇ

Bu mimari dokümantasyon, ParetoERP sistemine tam entegre Excel benzeri bir Worksheet modülü için kapsamlı bir blueprint sağlar. Sistem:

- **🏗️ Scalable Architecture**: Mikroservis tabanlı, ölçeklenebilir mimari
- **⚡ High Performance**: Virtual scrolling, caching, parallel processing
- **🤝 Real-time Collaboration**: WebSocket tabanlı anlık işbirliği
- **📊 Excel Compatibility**: %100 Excel uyumluluk hedefi
- **🔒 Enterprise Security**: Rol tabanlı erişim kontrolü
- **📱 Mobile Ready**: Responsive tasarım

### Sonraki Adımlar:
1. **Database Schema Implementation** - Code moduna geç
2. **API Development** - Backend endpoints
3. **Frontend Components** - React bileşenleri
4. **Testing & Integration** - Kapsamlı test coverage

Bu dokümantasyon, implementation sürecinde rehber olarak kullanılacak ve proje ilerledikçe güncellenecektir.

---

*Son güncellenme: 30 Ekim 2025, 03:42 (Türkiye Saati)*
*Doküman versiyonu: 1.0*
*Mimari tarafından oluşturuldu: Claude (Architect Mode)*