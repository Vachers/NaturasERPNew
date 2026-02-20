# 🏢 Natura Feed ERP - Yem Üretim ve Yönetim Sistemi

> **V.1.2.2** | Son Güncelleme: 20 Şubat 2026

Natura Feed için geliştirilen kapsamlı ERP sistemi. Tüm ana modüller gerçek PostgreSQL veritabanı ile çalışmaktadır.

---

## 📊 Proje Durumu

| Durum | Detay |
|-------|-------|
| Versiyon | **V.1.2.2** |
| Veritabanı | PostgreSQL (Neon) - Gerçek veri |
| Ana Modüller | 15+ modül aktif |
| API Endpoint | 40+ RESTful endpoint |
| Sayfa Sayısı | 90+ dashboard sayfası |
| Mock Data | Ana modüllerde tamamen temizlendi |

---

## 🚀 Teknoloji

- **Framework:** Next.js 15 + React 19 + TypeScript 5
- **UI:** shadcn/ui + Tailwind CSS 4 + Radix UI
- **Veritabanı:** PostgreSQL (Neon Cloud) - `pg` client ile doğrudan bağlantı
- **State:** Zustand + TanStack Query + React Hook Form + Zod
- **Realtime:** Socket.IO
- **Deploy:** Vercel

---

## 📦 Modüller ve Durumları

### ✅ Gerçek Verilerle Çalışan Ana Modüller

| Modül | Sayfa | API | Durum |
|-------|-------|-----|-------|
| Dashboard | `/dashboard` | `/api/reports/dashboard` | ✅ 8 KPI, grafikler, tablolar |
| Analitik | `/dashboard/analytics` | `/api/reports/dashboard` + `/api/reports/detailed` | ✅ 6 KPI, 6 grafik, 4 tablo |
| Genel Raporlar | `/dashboard/reports` | `/api/reports/detailed` | ✅ 4 sekme (Cari/Stok/Sevkiyat/Üretim) |
| Cari Kartlar | `/dashboard/current-accounts/cards` | `/api/current-accounts` | ✅ CRUD, detay, 8 sekme |
| Cari Hareketler | `/dashboard/current-accounts/movements` | `/api/current-accounts/movements` | ✅ |
| Cari Raporlar | `/dashboard/current-accounts/reports` | `/api/reports/detailed` | ✅ KPI, grafik, tablolar |
| Stok Yönetimi | `/dashboard/inventory` | `/api/inventory` + `/movements` + `/reservations` | ✅ 3 sekme, filtreler |
| Sevkiyat | `/dashboard/shipment` | `/api/shipments` | ✅ CRUD, takip |
| Üretim | `/dashboard/production` | `/api/production` | ✅ Özet kartlar, filtreler |
| Laboratuvar | `/dashboard/laboratory` | `/api/laboratory` | ✅ Analiz sonuçları |
| Personel | `/dashboard/personnel` | `/api/personnel` + `/departments` | ✅ Çalışan listesi, departmanlar |
| Otomasyon | `/dashboard/automation` | `/api/automation/production` | ✅ Batch üretim kayıtları |
| Dozajlama | `/dashboard/dosage` | `/api/dosage/*` | ✅ 4 bunker simülasyon |
| Kullanıcılar | `/dashboard/users/list` | `/api/users` | ✅ Kullanıcı listesi |
| Roller | `/dashboard/users/roles` | `/api/users` | ✅ Rol dağılımı |
| Aktivite Logları | `/dashboard/users/logs` | `/api/users/logs` | ✅ Oturumlar, aktiviteler |
| Belgeler | `/dashboard/documents` | `/api/documents` | ✅ Belge yönetimi |
| Ar-Ge | `/dashboard/arge` | `/api/arge` | ✅ Proje takibi |
| Görevler | `/dashboard/tasks/projects` | `/api/tasks` | ✅ Görev yönetimi |
| Görev Atamaları | `/dashboard/tasks/assignments` | `/api/tasks` | ✅ İş yükü analizi |

### 🔧 Tanım Modülleri (Gerçek Veri)

| Modül | Sayfa | API |
|-------|-------|-----|
| Ürün Kategorileri | `/dashboard/definitions/categories` | `/api/definitions/categories` |
| Ürün Tipleri | `/dashboard/definitions/product-types` | `/api/definitions/product-types` |
| Depolar | `/dashboard/definitions/warehouses` | `/api/definitions/warehouses` |
| Depo Bölümleri | `/dashboard/definitions/warehouse-sections` | `/api/definitions/warehouse-sections` |
| Ürünler | `/dashboard/definitions/products` | `/api/inventory/products` |

### ⚠️ Alt Sayfalar (Mock Data - Dönüşüm Bekliyor)

Aşağıdaki alt sayfalar henüz mock data kullanmaktadır:

- Laboratuvar alt sayfaları: `samples`, `analyses`, `results`, `new` formları
- Personel alt sayfaları: `salary`, `leave`, `attendance`
- Belge alt sayfaları: `management`, `templates`, `workflow`
- Ar-Ge alt sayfaları: `projeler`, `arastirmalar`, `inovasyon`
- Sistem: `settings`, `backup`
- Raporlar alt sayfaları: `financial`, `operational`, `hr`, `analytics`
- Worksheet modülü (kendi API'si var, çalışıyor)

---

## 🗄️ Veritabanı

PostgreSQL (Neon Cloud) üzerinde çalışmaktadır. Bağlantı `src/lib/db-direct.ts` üzerinden `pg` client ile yapılır.

### Tablolar (60+)

```
account_activities, account_communications, account_contacts,
account_documents, account_relationships, accounts,
advanced_bunker_configs, arge_projects, attendances,
automation_batches, automation_productions, automations,
benefit_types, bunker_analysis_data, bunker_maintenance_records,
cari_movements, cariler, departments, disciplinary_actions,
documents, dosage_* (çoklu), employee_* (çoklu), employees,
lab_results, leave_requests, logistic_companies, logistic_drivers,
logistic_vehicles, overtime_rates, overtime_requests,
performance_reviews, positions, product_categories, product_types,
production_materials, productions, products,
quality_control_checks, salaries, sessions, shipment_approvals,
shipment_costs, shipment_items, shipment_trackings, shipments,
stock_movements, stock_reservations, stocks, system_settings,
task_comments, tasks, training_records, users, vehicles,
warehouse_sections, warehouses, waybill_items, waybills,
worksheet_* (çoklu)
```

### Kurallar

- Tablo isimleri: snake_case (`stock_movements`, `cari_movements`)
- Kolon isimleri: camelCase, tırnak içinde (`"firstName"`, `"warehouseId"`)
- ID kolonları: `gen_random_uuid()::text` default
- Enum'lar: `CariType`, `StockMovementType`, `ProductionStatus`, `ShipmentStatus`, `LabStatus`

---

## 🚀 Kurulum

```bash
# Clone
git clone https://github.com/Vachers/ParetoERP.git
cd ParetoERP

# Bağımlılıklar
npm install

# Geliştirme sunucusu
npm run dev
# http://localhost:3000
```

### Ortam Değişkenleri

`.env` dosyasında PostgreSQL bağlantı bilgileri tanımlıdır. Veritabanı Neon Cloud üzerinde barındırılmaktadır.

---

## 📁 Proje Yapısı

```
ParetoERP/
├── src/
│   ├── app/
│   │   ├── api/              # 40+ API endpoint
│   │   ├── auth/             # Login sayfası
│   │   └── dashboard/        # 90+ sayfa
│   ├── components/
│   │   ├── ui/               # shadcn/ui bileşenleri
│   │   ├── layout/           # Sidebar, header
│   │   └── current-accounts/ # Cari hesap bileşenleri
│   ├── lib/
│   │   ├── db-direct.ts      # PostgreSQL bağlantısı
│   │   └── dosage/           # Dozajlama hesaplama motoru
│   ├── hooks/                # Custom React hooks
│   └── types/                # TypeScript tipleri
├── prisma/                   # Schema ve migration'lar
├── docs/                     # Proje dokümantasyonu
└── public/                   # Statik dosyalar
```

---

## 📋 Versiyon Geçmişi

### V.1.2.2 (20 Şubat 2026)
- Kullanıcı listesi sayfası tamamen yeniden yazıldı:
  - Yeni Kullanıcı ekleme butonu ve modal formu (ad, email, şifre, rol, departman, telefon)
  - Düzenleme (kalem icon), Şifre Sıfırlama (anahtar icon), Aktif/Pasif toggle (kilit icon), Silme (çöp icon)
  - Dropdown menü yerine satır içi tooltip'li icon butonları
  - DB yapısına uygun rol filtreleri (ADMIN, MANAGER, USER, VIEWER)
  - Arama: ad, email, departman üzerinden

### V.1.2.1 (20 Şubat 2026)
- Topbar: Logout artık `useAuth()` ile çalışıyor (cookie + localStorage temizleniyor)
- Topbar: Kullanıcı adı, email, rol ve departman DB'den dinamik gösteriliyor
- Topbar: Yükseklik h-20'den h-14'e düşürüldü, kompakt tasarım
- Sidebar: Tüm gereksiz badge'ler kaldırıldı (Yeni, Excel, 3, 5, İşbirliği vb.)
- Sidebar: Collapse/expand yapısı düzenlendi, daha temiz ve kompakt
- Sidebar: Arama, section separator'lar, versiyon göstergesi eklendi
- Sidebar: Genişlik 280px'den 260px'e, collapsed 70px'den 60px'e düşürüldü
- Main layout: Sayfa padding'i kaldırıldı (her sayfa kendi padding'ini yönetiyor)

### V.1.2.0 (20 Şubat 2026)
- Auth sistemi baştan yazıldı: JWT tabanlı güvenli kimlik doğrulama
- Rate limiting (IP bazlı, 15dk pencere, max 10 deneme)
- Hesap kilitleme (5 başarısız deneme sonrası 15dk kilit)
- Başarısız giriş logları DB'ye kaydediliyor
- `src/lib/auth.ts` merkezi auth utility oluşturuldu
- Login sayfası profesyonel split-screen tasarımla yeniden yazıldı
- Login API güvenlik katmanları eklendi (rate limit, account lock, failed attempt tracking)
- Kullanıcı yönetim modülü tamamen yenilendi:
  - Kullanıcı listesi: CRUD, şifre sıfırlama, aktif/pasif toggle, dropdown menü
  - Roller sayfası: Yetki kartları, dağılım tablosu, DB'den gerçek istatistikler
  - Aktivite logları: Başarılı/başarısız giriş ayrımı, IP takibi, güvenlik istatistikleri
- `/api/users/[id]` endpoint oluşturuldu (GET, PUT, DELETE)
- DB'ye güvenlik kolonları eklendi: `failedLoginAttempts`, `lockedUntil`, `lastPasswordChange`
- `admin@naturafeed.com` kullanıcısı DB'ye eklendi (önceden sadece `admin@pareto.com` vardı)
- Tüm kullanıcı şifreleri bcrypt cost=12 ile yeniden hash'lendi

### V.1.1.0 (20 Şubat 2026)
- Tüm ana modül sayfaları mock datadan arındırıldı
- Users, Documents, Ar-Ge, Tasks sayfaları gerçek DB verilerine geçti
- `/api/users`, `/api/users/logs`, `/api/arge` API'leri oluşturuldu
- Personnel ve Departments API parametre hataları düzeltildi
- Tasks/Assignments sayfası gerçek verilerle yeniden yazıldı

### V.1.0.0 (Önceki sürümler)
- Dashboard, Analytics, Genel Raporlar gerçek verilerle yeniden kuruldu
- `/api/reports/dashboard` ve `/api/reports/detailed` API'leri oluşturuldu
- Stok modülü profesyonel şekilde yeniden kurgulandı
- Cari hesaplar modülü tamamlandı (CRUD, detay, 8 sekme, düzenleme)
- Sevkiyat, Üretim, Laboratuvar, Personel sayfaları gerçek verilerle yazıldı
- Otomasyon ve Dozajlama modülleri aktif
- Tüm 67+ tabloya `gen_random_uuid()::text` default eklendi
- Sidebar menü yapısı düzenlendi

---

## 📜 Lisans

Bu proje Natura Feed için özel olarak geliştirilmiştir.

---

Built with Next.js 15, React 19, TypeScript 5, PostgreSQL (Neon)
