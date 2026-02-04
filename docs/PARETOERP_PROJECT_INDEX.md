# ParetoERP - Proje İndeksi ve Mimari Dokümantasyonu

## 📋 Genel Bakış

**ParetoERP**, Pareto Global Trading için geliştirilmiş kapsamlı bir Kurumsal Kaynak Planlama (ERP) sistemidir. Balık unu ve hayvan yemi üretimi sektörüne özel olarak tasarlanmış bu sistem, üretim, stok, sevkiyat, personel, laboratuvar ve cari hesap yönetimi gibi kritik iş süreçlerini entegre bir şekilde yönetir.

---

## 🏗️ Teknoloji Yığını

| Kategori | Teknoloji | Versiyon |
|----------|-----------|----------|
| **Framework** | Next.js (App Router) | 15.3.5 |
| **Dil** | TypeScript | 5.9.3 |
| **Veritabanı** | PostgreSQL (Neon) | - |
| **ORM** | Prisma | 6.17.1 |
| **UI Kütüphanesi** | shadcn/ui | - |
| **Stil** | Tailwind CSS | 4.1.7 |
| **Form Yönetimi** | React Hook Form + Zod | - |
| **Kimlik Doğrulama** | JWT (jose, jsonwebtoken) | - |
| **Şifreleme** | bcryptjs | - |
| **Grafikler** | Recharts | - |
| **Deployment** | Vercel | - |

---

## 📁 Proje Yapısı

```
ParetoERP/
├── prisma/
│   ├── schema.prisma          # Veritabanı şeması (3686 satır)
│   └── seed.ts                # Demo veri oluşturma scripti
├── src/
│   ├── app/                   # Next.js App Router sayfaları
│   │   ├── api/               # API Routes
│   │   ├── auth/              # Kimlik doğrulama sayfaları
│   │   └── dashboard/         # Ana uygulama sayfaları
│   ├── components/            # React bileşenleri
│   │   ├── analytics/         # Analitik bileşenleri
│   │   ├── auth/              # Kimlik doğrulama bileşenleri
│   │   ├── automation/        # Otomasyon modülü bileşenleri
│   │   ├── current-accounts/  # Cari hesap bileşenleri
│   │   ├── layout/            # Layout bileşenleri
│   │   └── ui/                # shadcn/ui bileşenleri
│   ├── hooks/                 # Custom React hooks
│   └── lib/                   # Yardımcı fonksiyonlar ve utilities
├── public/                    # Statik dosyalar
└── db/                        # Yerel veritabanı dosyaları
```

---

## 🗄️ Veritabanı Şeması

### Ana Modeller (Toplam: 60+ model)

#### 1. Kullanıcı ve Kimlik Doğrulama
| Model | Açıklama |
|-------|----------|
| `User` | Sistem kullanıcıları (ADMIN, MANAGER, USER, VIEWER rolleri) |
| `Account` | OAuth hesap bağlantıları |
| `Session` | Kullanıcı oturumları |

#### 2. Üretim ve Otomasyon
| Model | Açıklama |
|-------|----------|
| `Production` | Üretim emirleri |
| `ProductionMaterial` | Üretim malzemeleri |
| `AutomationProduction` | Otomasyon üretim kayıtları |
| `AutomationBatch` | Batch verileri |
| `BunkerAnalysisData` | Bunker analiz değerleri |

#### 3. Gelişmiş Dozajlama Sistemi
| Model | Açıklama |
|-------|----------|
| `AdvancedBunkerConfig` | 4-bunker konfigürasyonu |
| `DosageRecipe` | Dozaj reçeteleri |
| `DosageRecipeItem` | Reçete kalemleri |
| `DosageExecution` | Dozaj yürütme takibi |
| `DosageExecutionItem` | Yürütme detayları |
| `QualityControlCheck` | Kalite kontrol |
| `DosageCalculationLog` | Hesaplama logları |
| `DosageOptimization` | AI/ML optimizasyon |
| `DosageAlert` | Uyarı sistemi |
| `DosageAuditLog` | Denetim logları |

#### 4. Stok ve Depo Yönetimi
| Model | Açıklama |
|-------|----------|
| `Warehouse` | Depolar |
| `Stock` | Stok kayıtları |
| `StockMovement` | Stok hareketleri |
| `StockReservation` | Stok rezervasyonları |
| `Product` | Ürünler |

#### 5. Sevkiyat ve Lojistik
| Model | Açıklama |
|-------|----------|
| `Shipment` | Sevkiyatlar |
| `ShipmentItem` | Sevkiyat kalemleri |
| `ShipmentTracking` | Sevkiyat takibi |
| `ShipmentApproval` | Sevkiyat onayları |
| `ShipmentCost` | Sevkiyat maliyetleri |
| `LogisticCompany` | Lojistik firmaları |
| `LogisticDriver` | Şoförler |
| `LogisticVehicle` | Araçlar |
| `Vehicle` | Şirket araçları |

#### 6. Cari Hesaplar
| Model | Açıklama |
|-------|----------|
| `cariler` | Cari hesaplar (Müşteri/Tedarikçi) |
| `cari_movements` | Cari hareketler |
| `account_contacts` | İlgili kişiler |
| `account_documents` | Belgeler |
| `account_communications` | İletişim kayıtları |
| `account_relationships` | İlişkiler |
| `account_activities` | Aktivite geçmişi |

#### 7. İnsan Kaynakları (HR)
| Model | Açıklama |
|-------|----------|
| `Employee` | Çalışanlar (kapsamlı profil) |
| `Department` | Departmanlar |
| `Position` | Pozisyonlar |
| `Attendance` | Devam kayıtları |
| `Salary` | Maaş bordroları |
| `LeaveRequest` | İzin talepleri |
| `OvertimeRequest` | Mesai talepleri |
| `OvertimeRate` | Mesai oranları |
| `EmployeeSkill` | Çalışan yetenekleri |
| `EmployeeDocument` | Çalışan belgeleri |
| `EmployeeEmergencyContact` | Acil durum kişileri |
| `EmployeeBenefit` | Yan haklar |
| `BenefitType` | Yan hak türleri |
| `PerformanceReview` | Performans değerlendirme |
| `TrainingRecord` | Eğitim kayıtları |
| `DisciplinaryAction` | Disiplin işlemleri |

#### 8. Laboratuvar
| Model | Açıklama |
|-------|----------|
| `LabResult` | Laboratuvar sonuçları |

#### 9. Döküman Yönetimi
| Model | Açıklama |
|-------|----------|
| `Document` | Dökümanlar |

#### 10. Görev Yönetimi
| Model | Açıklama |
|-------|----------|
| `Task` | Görevler |
| `TaskComment` | Görev yorumları |
| `ArgeProject` | AR-GE projeleri |

#### 11. Worksheet (Excel-benzeri Sistem)
| Model | Açıklama |
|-------|----------|
| `Worksheet` | Çalışma sayfaları |
| `WorksheetSheet` | Sayfa sekmeleri |
| `WorksheetCell` | Hücreler |
| `WorksheetCellFormat` | Hücre formatları |
| `WorksheetFormula` | Formüller |
| `WorksheetVersion` | Versiyon kontrolü |
| `WorksheetCollaborator` | İşbirliği |
| `WorksheetComment` | Yorumlar |
| `WorksheetExport` | Dışa aktarma |
| `WorksheetAudit` | Denetim |

#### 12. Sistem
| Model | Açıklama |
|-------|----------|
| `SystemSetting` | Sistem ayarları |
| `DosageSystemSettings` | Dozaj sistem ayarları |
| `DosageSystemIntegration` | Sistem entegrasyonları |
| `BunkerMaintenanceRecord` | Bakım kayıtları |

---

## 🔐 Kimlik Doğrulama Sistemi

### Dosyalar
- [`src/lib/auth.ts`](src/lib/auth.ts) - Kimlik doğrulama yardımcı fonksiyonları
- [`src/components/auth/auth-provider.tsx`](src/components/auth/auth-provider.tsx) - React Context Provider
- [`src/app/api/auth/login/route.ts`](src/app/api/auth/login/route.ts) - Giriş API
- [`src/app/api/auth/logout/route.ts`](src/app/api/auth/logout/route.ts) - Çıkış API
- [`src/app/api/auth/me/route.ts`](src/app/api/auth/me/route.ts) - Mevcut kullanıcı API
- [`src/app/auth/login/page.tsx`](src/app/auth/login/page.tsx) - Giriş sayfası

### Kullanıcı Rolleri
| Rol | Açıklama |
|-----|----------|
| `ADMIN` | Tam yetki |
| `MANAGER` | Yönetici yetkisi |
| `USER` | Standart kullanıcı |
| `VIEWER` | Salt okunur erişim |

### Demo Kullanıcıları
| Email | Şifre | Rol |
|-------|-------|-----|
| admin@pareto.com | 123456 | ADMIN |
| mudur@pareto.com | 123456 | MANAGER |
| kullanici@pareto.com | 123456 | USER |
| izleyici@pareto.com | 123456 | VIEWER |

---

## 📱 Dashboard Modülleri

### Ana Modüller

| Modül | Yol | Açıklama |
|-------|-----|----------|
| **Dashboard** | `/dashboard` | Ana kontrol paneli |
| **Üretim** | `/dashboard/production` | Üretim yönetimi |
| **Stok** | `/dashboard/inventory` | Stok ve depo yönetimi |
| **Sevkiyat** | `/dashboard/shipment` | Sevkiyat ve lojistik |
| **Cari Hesaplar** | `/dashboard/current-accounts` | Müşteri/Tedarikçi yönetimi |
| **Personel** | `/dashboard/personnel` | İK yönetimi |
| **Laboratuvar** | `/dashboard/laboratory` | Lab sonuçları |
| **Otomasyon** | `/dashboard/automation` | Üretim otomasyonu |
| **Dozajlama** | `/dashboard/dosage` | Dozaj sistemi |
| **Raporlar** | `/dashboard/reports` | Raporlama |
| **Dökümanlar** | `/dashboard/documents` | Döküman yönetimi |
| **Görevler** | `/dashboard/tasks` | Görev yönetimi |
| **Kullanıcılar** | `/dashboard/users` | Kullanıcı yönetimi |
| **Sistem** | `/dashboard/system` | Sistem ayarları |

### Alt Modüller

#### Üretim
- `/dashboard/production/new` - Yeni üretim
- `/dashboard/production/planning` - Üretim planlama
- `/dashboard/production/recipes` - Reçeteler
- `/dashboard/production/movements` - Üretim hareketleri
- `/dashboard/production/summary` - Üretim özeti

#### Stok
- `/dashboard/inventory/products` - Ürünler
- `/dashboard/inventory/warehouses` - Depolar
- `/dashboard/inventory/movements` - Stok hareketleri
- `/dashboard/inventory/counting` - Sayım
- `/dashboard/inventory/summary` - Stok özeti

#### Sevkiyat
- `/dashboard/shipment/new` - Yeni sevkiyat
- `/dashboard/shipment/tracking` - Sevkiyat takibi
- `/dashboard/shipment/logistics/companies` - Lojistik firmaları
- `/dashboard/shipment/logistics/drivers` - Şoförler
- `/dashboard/shipment/logistics/vehicles` - Araçlar

#### Personel
- `/dashboard/personnel/attendance` - Devam takibi
- `/dashboard/personnel/leave` - İzin yönetimi
- `/dashboard/personnel/salary` - Maaş bordrosu

#### Raporlar
- `/dashboard/reports/analytics` - Analitik
- `/dashboard/reports/financial` - Finansal raporlar
- `/dashboard/reports/operational` - Operasyonel raporlar
- `/dashboard/reports/hr` - İK raporları

---

## 🧩 Bileşen Kütüphanesi

### UI Bileşenleri (shadcn/ui)
Toplam 50+ UI bileşeni:
- Accordion, Alert, Avatar, Badge, Button
- Calendar, Card, Carousel, Chart, Checkbox
- Command, Dialog, Dropdown, Form, Input
- Label, Menu, Navigation, Pagination, Popover
- Progress, Radio, Select, Separator, Sheet
- Sidebar, Skeleton, Slider, Switch, Table
- Tabs, Textarea, Toast, Toggle, Tooltip

### Özel Bileşenler

#### Layout
- [`main-layout.tsx`](src/components/layout/main-layout.tsx) - Ana layout
- [`sidebar.tsx`](src/components/layout/sidebar.tsx) - Yan menü
- [`topbar.tsx`](src/components/layout/topbar.tsx) - Üst bar

#### Cari Hesaplar
- `accounts-overview.tsx` - Hesap özeti
- `current-accounts-table.tsx` - Hesap tablosu
- `new-movement-modal.tsx` - Yeni hareket modalı
- `documents-manager.tsx` - Döküman yöneticisi
- `contacts-manager.tsx` - Kişi yöneticisi
- `communication-log.tsx` - İletişim logu
- `relationship-graph.tsx` - İlişki grafiği

#### Otomasyon
- `BunkerGrid.tsx` - Bunker grid görünümü
- `BunkerInfoModal.tsx` - Bunker bilgi modalı
- `ExcelDataGrid.tsx` - Excel benzeri grid
- `ProductionInfoModal.tsx` - Üretim bilgi modalı

#### Analitik
- `analytics-header.tsx` - Analitik başlık
- `kpi-cards.tsx` - KPI kartları
- `financial-section.tsx` - Finansal bölüm
- `operational-section.tsx` - Operasyonel bölüm
- `hr-section.tsx` - İK bölümü
- `sales-section.tsx` - Satış bölümü

---

## 🔌 API Endpoints

### Kimlik Doğrulama
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/auth/login` | Kullanıcı girişi |
| POST | `/api/auth/logout` | Kullanıcı çıkışı |
| GET | `/api/auth/me` | Mevcut kullanıcı bilgisi |

### Cari Hesaplar
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/current-accounts` | Hesap listesi |
| POST | `/api/current-accounts` | Yeni hesap |
| GET | `/api/current-accounts/[id]` | Hesap detayı |
| PUT | `/api/current-accounts/[id]` | Hesap güncelleme |
| DELETE | `/api/current-accounts/[id]` | Hesap silme |
| GET | `/api/current-accounts/[id]/movements` | Hesap hareketleri |
| POST | `/api/current-accounts/[id]/movements` | Yeni hareket |

---

## 🛠️ Geliştirme Komutları

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusu
npm run dev

# Prisma client oluştur
npx prisma generate

# Veritabanı migrasyonu
npx prisma migrate dev

# Seed verisi oluştur
npx prisma db seed

# Prisma Studio (DB GUI)
npx prisma studio

# Production build
npm run build

# Production başlat
npm start
```

---

## 🔧 Ortam Değişkenleri

```env
# Veritabanı
DATABASE_URL="postgresql://..."

# JWT
JWT_SECRET="your-super-secret-jwt-key"

# Next.js
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
```

---

## 📊 Proje İstatistikleri

| Metrik | Değer |
|--------|-------|
| Toplam Dosya | 200+ |
| Prisma Modelleri | 60+ |
| Enum Tanımları | 100+ |
| UI Bileşenleri | 50+ |
| API Endpoints | 20+ |
| Dashboard Sayfaları | 40+ |
| Kod Satırı (Schema) | 3686 |

---

## 🚀 Deployment

Proje Vercel üzerinde deploy edilmektedir:
- **Production**: Vercel
- **Database**: Neon PostgreSQL (Serverless)
- **CI/CD**: Vercel Git Integration

---

## 📝 Önemli Notlar

1. **Veritabanı**: PostgreSQL (Neon) kullanılmaktadır. SQLite'dan migrasyon yapılmıştır.

2. **Kimlik Doğrulama**: JWT tabanlı kimlik doğrulama sistemi implementasyonu tamamlanmıştır.

3. **Demo Kullanıcıları**: Seed scripti ile demo kullanıcılar oluşturulabilir.

4. **Türkçe Arayüz**: Tüm arayüz Türkçe olarak tasarlanmıştır.

5. **Modüler Yapı**: Her modül bağımsız olarak geliştirilebilir ve test edilebilir.

---

## 📅 Son Güncelleme

**Tarih**: 2025-01-27
**Versiyon**: 1.0.0

---

*Bu dokümantasyon ParetoERP projesinin kapsamlı bir indeksini sunmaktadır. Detaylı bilgi için ilgili kaynak dosyalara başvurunuz.*
