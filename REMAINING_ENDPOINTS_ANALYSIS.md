# Kalan Endpoint'ler - Detaylı Analiz

## 📊 Özet
- **Toplam Kalan**: 50+ endpoint
- **Kategoriler**: 7 ana kategori
- **Öncelik Seviyeleri**: Yüksek, Orta, Düşük

---

## 🔴 YÜKSEK ÖNCELİK (Sık Kullanılan - 5 endpoint)

### 1. Shipment Tracking (2 endpoint)
**Kullanım**: Sevkiyat takibi için kritik
- `src/app/api/shipments/tracking/route.ts` - Tüm sevkiyat takipleri
- `src/app/api/shipments/[id]/tracking/route.ts` - Tek sevkiyat takibi

**Karmaşıklık**: Orta
**Tahmini Süre**: 30 dakika

### 2. Laboratory Detail (1 endpoint)
**Kullanım**: Lab sonucu detayları
- `src/app/api/laboratory/[id]/route.ts` - Tek lab sonucu

**Karmaşıklık**: Düşük
**Tahmini Süre**: 15 dakika

### 3. Drivers (1 endpoint)
**Kullanım**: Sürücü yönetimi
- `src/app/api/drivers/route.ts` - Sürücü CRUD

**Karmaşıklık**: Orta
**Tahmini Süre**: 20 dakika

### 4. Documents (1 endpoint)
**Kullanım**: Doküman yönetimi
- `src/app/api/documents/route.ts` - Doküman CRUD

**Karmaşıklık**: Orta
**Tahmini Süre**: 20 dakika

---

## 🟡 ORTA ÖNCELİK (İhtiyaç Olabilir - 15 endpoint)

### 1. Logistics (3 endpoint)
**Kullanım**: Lojistik firma yönetimi
- `src/app/api/logistics/companies/route.ts` - Lojistik firmalar
- `src/app/api/logistics/drivers/route.ts` - Lojistik sürücüler
- `src/app/api/logistics/vehicles/route.ts` - Lojistik araçlar

**Karmaşıklık**: Orta-Yüksek
**Tahmini Süre**: 1.5 saat

### 2. Dosage/Reçete (12 endpoint)
**Kullanım**: Dozajlama ve reçete yönetimi
- `src/app/api/dosage/recipes/route.ts` - Reçeteler
- `src/app/api/dosage/recipes/[id]/route.ts` - Reçete detay
- `src/app/api/dosage/saved-recipes/route.ts` - Kaydedilmiş reçeteler
- `src/app/api/dosage/saved-recipes/[id]/route.ts` - Kaydedilmiş reçete detay
- `src/app/api/dosage/calculate/route.ts` - Dozaj hesaplama
- `src/app/api/dosage/bunkers/route.ts` - Bunker yönetimi
- `src/app/api/dosage/bunkers/[id]/route.ts` - Bunker detay
- `src/app/api/dosage/executions/[id]/details/route.ts` - Execution detayları
- `src/app/api/dosage/quality-checks/route.ts` - Kalite kontrolleri
- `src/app/api/dosage/quality-checks/[id]/route.ts` - Kalite kontrol detay

**Karmaşıklık**: Yüksek (Kompleks hesaplamalar)
**Tahmini Süre**: 3 saat

---

## 🟢 DÜŞÜK ÖNCELİK (Opsiyonel - 30+ endpoint)

### 1. Personnel/HR (18 endpoint)
**Kullanım**: İnsan kaynakları yönetimi
- `src/app/api/personnel/route.ts` - Personel listesi
- `src/app/api/personnel/[id]/route.ts` - Personel detay
- `src/app/api/personnel/departments/route.ts` - Departmanlar
- `src/app/api/personnel/departments/[id]/route.ts` - Departman detay
- `src/app/api/personnel/positions/route.ts` - Pozisyonlar
- `src/app/api/personnel/positions/[id]/route.ts` - Pozisyon detay
- `src/app/api/personnel/employees/route.ts` - Çalışanlar
- `src/app/api/personnel/employees/[id]/route.ts` - Çalışan detay
- `src/app/api/personnel/employees/[id]/leaves/route.ts` - İzinler
- `src/app/api/personnel/employees/[id]/overtime/route.ts` - Mesailer
- `src/app/api/personnel/employees/[id]/payroll/route.ts` - Maaş bordroları
- `src/app/api/personnel/employees/[id]/benefits/route.ts` - Yan haklar
- `src/app/api/personnel/employees/[id]/activity/route.ts` - Aktiviteler
- `src/app/api/personnel/employees/[id]/skills/route.ts` - Yetenekler
- `src/app/api/personnel/employees/[id]/emergency-contacts/route.ts` - Acil durumlar
- `src/app/api/personnel/leaves/route.ts` - İzin yönetimi
- `src/app/api/personnel/leaves/[id]/route.ts` - İzin detay
- `src/app/api/personnel/overtime/requests/route.ts` - Mesai talepleri
- `src/app/api/personnel/overtime/approvals/route.ts` - Mesai onayları
- `src/app/api/personnel/payroll/route.ts` - Bordro yönetimi
- `src/app/api/personnel/salary/route.ts` - Maaş yönetimi
- `src/app/api/personnel/attendance/route.ts` - Devam kayıtları
- `src/app/api/personnel/analytics/route.ts` - HR analitiği
- `src/app/api/personnel/benefit-types/route.ts` - Yan hak tipleri

**Karmaşıklık**: Yüksek (Çok fazla relation)
**Tahmini Süre**: 5-6 saat

### 2. Worksheets (8 endpoint)
**Kullanım**: Excel benzeri worksheet yönetimi
- `src/app/api/worksheets/route.ts` - Worksheet listesi
- `src/app/api/worksheets/[id]/route.ts` - Worksheet detay
- `src/app/api/worksheets/[id]/export/route.ts` - Export
- `src/app/api/worksheets/[id]/versions/route.ts` - Versiyonlar
- `src/app/api/worksheets/[id]/versions/[versionId]/restore/route.ts` - Version restore
- `src/app/api/worksheets/[id]/sheets/[sheetId]/cells/route.ts` - Hücre yönetimi
- `src/app/api/worksheets/import/route.ts` - Import
- `src/app/api/worksheets/auto-save/route.ts` - Auto-save

**Karmaşıklık**: Çok Yüksek (Kompleks veri yapısı)
**Tahmini Süre**: 4 saat

---

## 📈 Migration Stratejisi

### Faz 1: Yüksek Öncelik (1.5 saat)
1. ✅ Shipment Tracking (2)
2. ✅ Laboratory Detail (1)
3. ✅ Drivers (1)
4. ✅ Documents (1)

### Faz 2: Orta Öncelik (4.5 saat)
1. ⏳ Logistics (3) - 1.5 saat
2. ⏳ Dosage (12) - 3 saat

### Faz 3: Düşük Öncelik (9-10 saat)
1. ⏳ Personnel (18) - 5-6 saat
2. ⏳ Worksheets (8) - 4 saat

---

## 🎯 Önerilen Yaklaşım

### Seçenek 1: Hızlı Deploy (ÖNERİLEN)
- ✅ Sadece Faz 1'i tamamla (1.5 saat)
- ✅ Deploy et ve test et
- ⏳ Faz 2 ve 3'ü ihtiyaç oldukça yap

### Seçenek 2: Tam Migration
- ⏳ Tüm fazları tamamla (15+ saat)
- ⏳ Sonra deploy et
- ❌ Uzun sürer, riskli

### Seçenek 3: Kademeli Migration
- ✅ Her fazdan sonra deploy et
- ✅ Test et ve devam et
- ✅ En güvenli yaklaşım

---

## 💡 Öneriler

### 1. Şimdi Yap (Kritik)
- Shipment Tracking - Müşteriler kullanıyor
- Laboratory Detail - Kalite kontrol için gerekli
- Drivers - Lojistik için önemli
- Documents - Doküman yönetimi

### 2. Sonra Yap (Önemli)
- Logistics - Lojistik firma entegrasyonu
- Dosage - Dozajlama sistemi (kompleks)

### 3. İhtiyaç Olunca (Opsiyonel)
- Personnel - HR modülü (çok fazla endpoint)
- Worksheets - Excel benzeri özellik (kompleks)

---

## 🚀 Hızlı Migration Planı

### Adım 1: Basit Endpoint'ler (30 dk)
```bash
# Laboratory Detail
# Drivers
# Documents
```

### Adım 2: Tracking Endpoint'leri (1 saat)
```bash
# Shipment Tracking (2 endpoint)
```

### Adım 3: Test ve Deploy (30 dk)
```bash
# Test all endpoints
# Deploy to Vercel
# Verify production
```

**Toplam Süre**: 2 saat
**Sonuç**: Production'da çalışan sistem

---

## 📊 Karmaşıklık Analizi

### Basit (15-20 dk/endpoint)
- Laboratory Detail ✅
- Drivers ✅
- Documents ✅

### Orta (30-45 dk/endpoint)
- Shipment Tracking
- Logistics endpoints

### Karmaşık (1-2 saat/endpoint)
- Dosage endpoints (hesaplamalar)
- Personnel endpoints (çok relation)

### Çok Karmaşık (2-3 saat/endpoint)
- Worksheets (kompleks veri yapısı)

---

## 🎯 Sonuç ve Öneri

### Önerilen Aksiyon:
1. **ŞİMDİ**: Faz 1'i tamamla (1.5 saat)
2. **DEPLOY**: Test et ve production'a al
3. **SONRA**: Faz 2 ve 3'ü ihtiyaç oldukça yap

### Neden Bu Yaklaşım?
- ✅ Hızlı production'a geçiş
- ✅ Risk minimizasyonu
- ✅ Kademeli test imkanı
- ✅ İhtiyaç odaklı geliştirme

### Alternatif:
Eğer tüm özelliklere ihtiyaç varsa, tüm endpoint'leri migrate et (15+ saat)

---

**Karar**: Hangi yaklaşımı tercih ediyorsun?
1. Hızlı Deploy (Faz 1 - 1.5 saat) ⚡
2. Orta Yol (Faz 1+2 - 6 saat) 🎯
3. Tam Migration (Tüm Fazlar - 15+ saat) 🏆
