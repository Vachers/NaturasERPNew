# 🏢 Naturas Feed ERP - Yem Üretim ve Yönetim Sistemi

> **V.1.2.5** | Son Güncelleme: 22 Şubat 2026

Naturas Feed için geliştirilen kapsamlı ERP sistemi. Tüm ana modüller gerçek PostgreSQL veritabanı ile çalışmaktadır.

---

## 📊 Proje Durumu

| Durum | Detay |
|-------|-------|
| Versiyon | **V.1.2.5** |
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

### V.1.2.5 (22 Şubat 2026)
- Vercel build UTF-8 encoding hatası düzeltildi (users/list/page.tsx Node.js ile temiz UTF-8 olarak yeniden yazıldı)
- Cari kart detay sayfası "Genel" sekmesi profesyonel metro tasarımla yeniden yazıldı:
  - Card bileşenleri yerine temiz `bg-white rounded-xl border` paneller
  - Kompakt InfoRow yapısı ile düzenli bilgi gösterimi
  - SectionHeader ile temiz bölüm başlıkları
  - Finansal özet kartları daha kompakt ve renkli
  - Risk kartı arka plan rengi ile görsel vurgu
  - Kredi limiti progress bar renk kodlaması

### V.1.2.4 (21 Şubat 2026)
- Tüm popup/modal pencereleri profesyonel olarak yeniden tasarlandı:
  - Base `dialog.tsx`: Daha geniş default (`sm:max-w-xl`), `max-h-[calc(100vh-2rem)]`, `backdrop-blur-sm`, `rounded-xl`
  - Base `alert-dialog.tsx`: Aynı profesyonel tasarım uygulandı
  - Mobilde neredeyse tam ekran, güvenli kenar boşlukları ile
  - Tüm modal formlar `grid-cols-1 sm:grid-cols-2` ile mobil responsive
- Kullanıcı listesi sayfası mobil responsive güncellendi:
  - Departman kolonu `hidden sm:table-cell`, Son Giriş kolonu `hidden md:table-cell`
- 15+ modal bileşeninde gereksiz `max-h-[90vh] overflow-y-auto` kaldırıldı
- Dar modal genişlikleri (`sm:max-w-sm`) düzeltildi

### V.1.2.3 (21 Şubat 2026)
- Sistem adı "Natura Feed" → "Naturas Feed" olarak tüm dosyalarda güncellendi
- Login sayfası profesyonel olarak yeniden tasarlandı, demo hesap bilgileri kaldırıldı
- Tam mobil responsive tasarım eklendi:
  - Sidebar: Mobilde overlay menü + hamburger butonu
  - Topbar: Mobil hamburger menü butonu eklendi
  - Main layout: `min-w-0` ve `overflow-x-hidden` ile mobil taşma önlendi
  - Login: Mobil ve tablet için optimize edildi
- Root layout metadata "Pareto" → "Naturas Feed" olarak güncellendi
- Sidebar hook'una `isMobileOpen`, `openMobile`, `closeMobile` eklendi

### V.1.2.2 (20 Şubat 2026)
- Kullanıcı listesi sayfası tamamen yeniden yazıldı:
  - Yeni Kullanıcı ekleme butonu ve modal formu (ad, email, şifre, rol, departman, telefon)
  - Düzenleme (kalem icon), Şifre Sıfırlama (anahtar icon), Aktif/Pasif toggle (kilit icon), Silme (çöp icon)
  - Dropdown menü yerine satır içi tooltip'li icon butonları
  - DB yapısına uygun rol filtreleri (ADMIN, MANAGER, USER, VIEWER)

### V.1.2.1 (20 Şubat 2026)
- Topbar: Logout artık `useAuth()` ile çalışıyor (cookie + localStorage temizleniyor)
- Topbar: Kullanıcı adı, email, rol ve departman DB'den dinamik gösteriliyor
- Sidebar: Tüm gereksiz badge'ler kaldırıldı, collapse/expand düzenlendi
- Sidebar: Arama, section separator'lar, versiyon göstergesi eklendi

### V.1.2.0 (20 Şubat 2026)
- Auth sistemi baştan yazıldı: JWT tabanlı güvenli kimlik doğrulama
- Rate limiting, hesap kilitleme, başarısız giriş logları
- Login sayfası profesyonel split-screen tasarımla yeniden yazıldı
- Kullanıcı yönetim modülü tamamen yenilendi (CRUD, roller, loglar)
- `admin@naturafeed.com` kullanıcısı DB'ye eklendi

### V.1.1.0 (20 Şubat 2026)
- Tüm ana modül sayfaları mock datadan arındırıldı
- Users, Documents, Ar-Ge, Tasks sayfaları gerçek DB verilerine geçti

### V.1.0.0 (Önceki sürümler)
- Dashboard, Analytics, Genel Raporlar gerçek verilerle kuruldu
- Stok, Cari, Sevkiyat, Üretim, Laboratuvar, Personel modülleri tamamlandı
- Otomasyon ve Dozajlama modülleri aktif
- Tüm 67+ tabloya `gen_random_uuid()::text` default eklendi

---

## 📜 Lisans

Bu proje Naturas Feed için özel olarak geliştirilmiştir.

---

Built with Next.js 15, React 19, TypeScript 5, PostgreSQL (Neon)
