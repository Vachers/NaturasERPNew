# Gereksinim Dokümanı — Sevkiyat Modülü Geliştirme

## Giriş

ParetoERP sistemindeki mevcut sevkiyat modülünün, profesyonel düzeyde bir merkezi veri dağıtım hub'ına dönüştürülmesi. Mevcut modül temel CRUD işlemleri, basit stok/cari entegrasyonu ve GPS takip sayfası içermektedir. Bu geliştirme ile sevkiyat modülü; üretim, laboratuvar, depo, muhasebe, personel, araç/sürücü yönetimi ve raporlama modülleriyle derin entegrasyon sağlayacak, çok aşamalı onay süreçleri, otomatik belge üretimi, maliyet analizi ve gerçek zamanlı bildirim altyapısı sunacaktır.

## Sözlük

- **Sevkiyat_Sistemi**: ParetoERP içindeki sevkiyat yönetim modülünün tamamı
- **Sevkiyat_Formu**: Yeni sevkiyat oluşturma ve düzenleme arayüzü
- **Sevkiyat_Motoru**: Sevkiyat oluşturulduğunda veya durum değiştiğinde tetiklenen arka plan iş mantığı
- **Onay_Modülü**: Sevkiyat işlemlerinin belirlenen kurallara göre onay sürecinden geçmesini sağlayan alt sistem
- **Entegrasyon_Servisi**: Sevkiyat verilerini diğer modüllere (stok, cari, üretim, laboratuvar, personel) ileten servis katmanı
- **Belge_Üretici**: İrsaliye, sevk notu, teslimat makbuzu gibi belgeleri otomatik oluşturan alt sistem
- **Maliyet_Hesaplayıcı**: Sevkiyat maliyetlerini (nakliye, yakıt, personel, sigorta) hesaplayan alt sistem
- **Bildirim_Servisi**: Sevkiyat durum değişikliklerinde ilgili kullanıcılara bildirim gönderen alt sistem
- **Sevkiyat_Planı**: Birden fazla sevkiyatın tarih, araç ve rota bazında planlandığı takvim yapısı
- **Kalite_Kontrol**: Sevkiyat öncesi veya sonrası ürünlerin laboratuvar testlerinden geçirilmesi süreci
- **Cari_Hesap**: Müşteri veya tedarikçi mali hesap kaydı (cariler tablosu)
- **Stok_Hareketi**: Ürün giriş/çıkış kaydı (stock_movements tablosu)
- **İrsaliye**: Sevkiyata bağlı resmi taşıma belgesi (waybills tablosu)
- **Üretim_Emri**: Üretim modülündeki üretim kaydı (productions tablosu)

## Gereksinimler

### Gereksinim 1: Çok Aşamalı Sevkiyat Oluşturma

**Kullanıcı Hikayesi:** Bir depo sorumlusu olarak, sevkiyat oluşturma sürecini adım adım tamamlamak istiyorum, böylece eksik veya hatalı veri girişi önlenmiş olur.

#### Kabul Kriterleri

1. WHEN kullanıcı yeni sevkiyat oluşturma sayfasını açtığında, THE Sevkiyat_Formu SHALL sıralı adımlardan oluşan bir wizard arayüzü sunacaktır (Adım 1: Tür ve Cari Seçimi, Adım 2: Ürün Ekleme, Adım 3: Lojistik Bilgileri, Adım 4: Belge ve Maliyet, Adım 5: Özet ve Onay)
2. WHILE kullanıcı Adım 2'de ürün eklerken, THE Sevkiyat_Formu SHALL her ürün için güncel stok miktarını, depo konumunu ve birim fiyatını gerçek zamanlı olarak gösterecektir
3. WHEN kullanıcı giden mal türünde sevkiyat oluştururken bir ürün için mevcut stoktan fazla miktar girdiğinde, THE Sevkiyat_Formu SHALL "Yetersiz stok" uyarısı gösterecek ve ilgili ürün satırını kırmızı ile işaretleyecektir
4. WHEN kullanıcı Adım 3'te lojistik bilgilerini doldururken, THE Sevkiyat_Formu SHALL mevcut araçlar, sürücüler ve lojistik şirketler listesini veritabanından çekerek seçim yapılmasını sağlayacaktır
5. WHEN kullanıcı tüm adımları tamamlayıp "Kaydet" butonuna bastığında, THE Sevkiyat_Formu SHALL tüm zorunlu alanların dolu olduğunu doğrulayacak ve eksik alan varsa ilgili adıma yönlendirecektir
6. THE Sevkiyat_Formu SHALL her sevkiyat için benzersiz bir sevkiyat kodu üretecektir (format: SEV-YYYYMMDD-XXXX)

### Gereksinim 2: Otomatik Çapraz Modül Entegrasyonu

**Kullanıcı Hikayesi:** Bir işletme yöneticisi olarak, sevkiyat kaydedildiğinde ilgili tüm departmanlara otomatik veri gönderilmesini istiyorum, böylece manuel veri girişi ortadan kalkar.

#### Kabul Kriterleri

1. WHEN bir sevkiyat "Teslim Edildi" durumuna geçtiğinde, THE Entegrasyon_Servisi SHALL stok modülüne otomatik stok hareketi (gelen mal için giriş, giden mal için çıkış) oluşturacaktır
2. WHEN bir sevkiyat "Teslim Edildi" durumuna geçtiğinde, THE Entegrasyon_Servisi SHALL cari hesaplar modülüne otomatik borç/alacak hareketi oluşturacaktır (gelen mal için tedarikçiye borç, giden mal için müşteriye alacak)
3. WHEN bir sevkiyat oluşturulduğunda ve ürünler bir üretim emrine bağlı olduğunda, THE Entegrasyon_Servisi SHALL üretim modülündeki ilgili üretim emrinin sevkiyat durumunu güncelleyecektir
4. WHEN bir gelen mal sevkiyatı teslim edildiğinde ve ürünler kalite kontrol gerektirdiğinde, THE Entegrasyon_Servisi SHALL laboratuvar modülünde otomatik test talebi oluşturacaktır
5. WHEN bir sevkiyata araç ve sürücü atandığında, THE Entegrasyon_Servisi SHALL araç modülünde ilgili aracın durumunu "Görevde" olarak güncelleyecektir
6. WHEN bir sevkiyat tamamlandığında, THE Entegrasyon_Servisi SHALL personel modülünde ilgili sürücünün görev geçmişine kayıt ekleyecektir
7. THE Entegrasyon_Servisi SHALL her entegrasyon işleminin başarı/hata durumunu bir entegrasyon log tablosuna kaydedecektir

### Gereksinim 3: Onay Akışı Yönetimi

**Kullanıcı Hikayesi:** Bir operasyon müdürü olarak, belirli koşullarda sevkiyatların onay sürecinden geçmesini istiyorum, böylece yetkisiz veya hatalı sevkiyatlar engellenmiş olur.

#### Kabul Kriterleri

1. WHEN bir sevkiyatın toplam tutarı tanımlanan eşik değerini aştığında, THE Onay_Modülü SHALL sevkiyatı "Onay Bekliyor" durumuna alacak ve yetkili kullanıcıya bildirim gönderecektir
2. WHEN bir sevkiyat "Acil" veya "Kritik" öncelik seviyesinde oluşturulduğunda, THE Onay_Modülü SHALL sevkiyatı otomatik olarak onay sürecine dahil edecektir
3. WHEN yetkili kullanıcı bir sevkiyatı onayladığında, THE Onay_Modülü SHALL sevkiyat durumunu "Onaylandı" olarak güncelleyecek ve onay tarihini, onaylayan kullanıcı bilgisini kaydedecektir
4. WHEN yetkili kullanıcı bir sevkiyatı reddettiğinde, THE Onay_Modülü SHALL sevkiyat durumunu "Reddedildi" olarak güncelleyecek, red nedenini kaydedecek ve oluşturan kullanıcıya bildirim gönderecektir
5. IF bir sevkiyat 24 saat içinde onaylanmazsa, THEN THE Onay_Modülü SHALL bir üst yetkili kullanıcıya eskalasyon bildirimi gönderecektir

### Gereksinim 4: Otomatik Belge Üretimi

**Kullanıcı Hikayesi:** Bir muhasebe sorumlusu olarak, sevkiyat işlemlerinde gerekli tüm belgelerin otomatik oluşturulmasını istiyorum, böylece belge eksikliği ve tutarsızlık önlenmiş olur.

#### Kabul Kriterleri

1. WHEN bir sevkiyat "Onaylandı" veya "Teslim Edildi" durumuna geçtiğinde, THE Belge_Üretici SHALL otomatik olarak irsaliye belgesi oluşturacaktır (gelen mal için giriş irsaliyesi, giden mal için çıkış irsaliyesi)
2. WHEN bir sevkiyat teslim edildiğinde, THE Belge_Üretici SHALL teslimat makbuzu oluşturacak ve sevkiyat kaydına bağlayacaktır
3. THE Belge_Üretici SHALL oluşturulan her belgeye benzersiz bir belge numarası atayacaktır
4. WHEN kullanıcı bir sevkiyatın detay sayfasını görüntülediğinde, THE Sevkiyat_Sistemi SHALL o sevkiyata ait tüm belgeleri (irsaliye, teslimat makbuzu, sevk notu) listeleyecek ve PDF olarak indirme seçeneği sunacaktır
5. THE Belge_Üretici SHALL oluşturulan irsaliye belgelerini waybills tablosuna ve ilgili kalem bilgilerini waybill_items tablosuna kaydedecektir

### Gereksinim 5: Sevkiyat Detay Sayfası ve Zaman Çizelgesi

**Kullanıcı Hikayesi:** Bir lojistik sorumlusu olarak, her sevkiyatın tüm geçmişini ve ilişkili verilerini tek bir sayfada görmek istiyorum, böylece sevkiyat durumunu hızlıca analiz edebilirim.

#### Kabul Kriterleri

1. WHEN kullanıcı sevkiyat listesinden bir sevkiyata tıkladığında, THE Sevkiyat_Sistemi SHALL sevkiyat detay sayfasını açacaktır
2. THE Sevkiyat_Sistemi SHALL detay sayfasında şu sekmeleri gösterecektir: Genel Bilgiler, Ürünler, Lojistik, Belgeler, Maliyet, Zaman Çizelgesi, Entegrasyon Logları
3. THE Sevkiyat_Sistemi SHALL "Zaman Çizelgesi" sekmesinde sevkiyatın oluşturulmasından teslimata kadar tüm durum değişikliklerini kronolojik sırada gösterecektir
4. WHEN sevkiyat durumu değiştiğinde, THE Sevkiyat_Sistemi SHALL zaman çizelgesine otomatik olarak yeni bir kayıt ekleyecektir (tarih, saat, işlemi yapan kullanıcı, eski durum, yeni durum)
5. THE Sevkiyat_Sistemi SHALL "Entegrasyon Logları" sekmesinde diğer modüllere gönderilen verilerin durumunu (başarılı/hatalı) gösterecektir

### Gereksinim 6: Maliyet Yönetimi ve Analizi

**Kullanıcı Hikayesi:** Bir finans sorumlusu olarak, her sevkiyatın detaylı maliyet dökümünü görmek ve maliyet analizleri yapabilmek istiyorum, böylece lojistik giderleri optimize edebilirim.

#### Kabul Kriterleri

1. THE Sevkiyat_Formu SHALL her sevkiyat için maliyet kalemlerini ayrı ayrı girilmesine olanak sağlayacaktır (nakliye ücreti, yakıt maliyeti, sigorta, yükleme/boşaltma, diğer)
2. WHEN kullanıcı maliyet kalemlerini girdiğinde, THE Maliyet_Hesaplayıcı SHALL toplam sevkiyat maliyetini, birim başına maliyeti ve kg başına maliyeti otomatik hesaplayacaktır
3. WHEN bir sevkiyat tamamlandığında, THE Maliyet_Hesaplayıcı SHALL tahmini maliyet ile gerçekleşen maliyet arasındaki farkı hesaplayacak ve yüzdesel sapma oranını gösterecektir
4. THE Sevkiyat_Sistemi SHALL sevkiyat listesinde toplam maliyet sütununu gösterecek ve maliyet bazlı sıralama yapılmasına olanak sağlayacaktır

### Gereksinim 7: Sevkiyat Planlama Takvimi

**Kullanıcı Hikayesi:** Bir planlama sorumlusu olarak, sevkiyatları takvim görünümünde planlamak ve araç/sürücü müsaitliğini görmek istiyorum, böylece kaynakları verimli kullanabilirim.

#### Kabul Kriterleri

1. THE Sevkiyat_Sistemi SHALL sevkiyatları günlük, haftalık ve aylık takvim görünümünde gösterecektir
2. WHEN kullanıcı takvimde bir güne tıkladığında, THE Sevkiyat_Sistemi SHALL o güne ait tüm sevkiyatları listeleyecektir
3. THE Sevkiyat_Sistemi SHALL takvim görünümünde her sevkiyatı durum rengine göre (planlandı: mavi, yolda: sarı, teslim: yeşil, iptal: kırmızı) gösterecektir
4. WHEN kullanıcı takvimde bir sevkiyatı sürükleyip başka bir güne bıraktığında, THE Sevkiyat_Sistemi SHALL sevkiyat tarihini güncelleyecektir
5. THE Sevkiyat_Sistemi SHALL takvim görünümünde araçların ve sürücülerin müsaitlik durumunu gösterecektir

### Gereksinim 8: Gelişmiş Filtreleme ve Raporlama

**Kullanıcı Hikayesi:** Bir yönetici olarak, sevkiyat verilerini çeşitli kriterlere göre filtreleyip raporlamak istiyorum, böylece operasyonel kararlar alabilirim.

#### Kabul Kriterleri

1. THE Sevkiyat_Sistemi SHALL sevkiyat listesinde şu filtreleri sunacaktır: tarih aralığı, durum, tür (gelen/giden), cari hesap, araç, sürücü, öncelik, maliyet aralığı, depo
2. WHEN kullanıcı filtreleri uyguladığında, THE Sevkiyat_Sistemi SHALL filtrelenmiş sonuçlara ait özet istatistikleri (toplam sevkiyat, toplam ağırlık, toplam maliyet, ortalama teslimat süresi) gösterecektir
3. THE Sevkiyat_Sistemi SHALL filtrelenmiş sevkiyat verilerini Excel ve PDF formatında dışa aktarma seçeneği sunacaktır
4. THE Sevkiyat_Sistemi SHALL cari hesap bazlı sevkiyat özet raporu üretecektir (toplam sevkiyat sayısı, toplam tutar, ortalama teslimat süresi)
5. THE Sevkiyat_Sistemi SHALL aylık sevkiyat performans raporu üretecektir (zamanında teslimat oranı, ortalama maliyet, en çok sevkiyat yapılan cariler)

### Gereksinim 9: Sevkiyat Dashboard'u

**Kullanıcı Hikayesi:** Bir operasyon yöneticisi olarak, sevkiyat operasyonlarının anlık durumunu tek bir ekranda görmek istiyorum, böylece hızlı aksiyon alabilirim.

#### Kabul Kriterleri

1. THE Sevkiyat_Sistemi SHALL sevkiyat ana sayfasında özet kartları gösterecektir: bugünkü sevkiyatlar, yoldaki sevkiyatlar, geciken sevkiyatlar, bu haftanın toplam maliyeti, bu ayın teslimat oranı
2. THE Sevkiyat_Sistemi SHALL son 7 günün sevkiyat trendini grafik olarak gösterecektir (gelen vs giden, günlük sevkiyat sayısı)
3. WHEN bir sevkiyat beklenen teslimat tarihini geçtiğinde, THE Sevkiyat_Sistemi SHALL dashboard'da "Geciken Sevkiyatlar" bölümünde kırmızı uyarı ile gösterecektir
4. THE Sevkiyat_Sistemi SHALL dashboard'da en son 10 sevkiyat hareketini (oluşturma, durum değişikliği, teslimat) zaman çizelgesi olarak gösterecektir

### Gereksinim 10: Toplu Sevkiyat İşlemleri

**Kullanıcı Hikayesi:** Bir depo sorumlusu olarak, birden fazla sevkiyatı aynı anda işlemek istiyorum, böylece yoğun dönemlerde zaman kazanırım.

#### Kabul Kriterleri

1. THE Sevkiyat_Sistemi SHALL sevkiyat listesinde çoklu seçim yapılmasına olanak sağlayacaktır (checkbox ile)
2. WHEN kullanıcı birden fazla sevkiyat seçtiğinde, THE Sevkiyat_Sistemi SHALL toplu durum güncelleme seçeneği sunacaktır (örn: seçili sevkiyatları "Yolda" olarak işaretle)
3. WHEN kullanıcı toplu durum güncelleme işlemi başlattığında, THE Sevkiyat_Motoru SHALL her sevkiyat için entegrasyon işlemlerini sırayla çalıştıracak ve sonuç özetini gösterecektir
4. IF toplu işlem sırasında bir sevkiyat için hata oluşursa, THEN THE Sevkiyat_Motoru SHALL hatalı sevkiyatı atlayacak, diğer sevkiyatları işlemeye devam edecek ve işlem sonunda hata raporunu gösterecektir

### Gereksinim 11: Sevkiyat Şablonları

**Kullanıcı Hikayesi:** Bir depo sorumlusu olarak, sık tekrarlanan sevkiyatlar için şablon oluşturmak istiyorum, böylece aynı bilgileri tekrar tekrar girmek zorunda kalmam.

#### Kabul Kriterleri

1. WHEN kullanıcı bir sevkiyatı şablon olarak kaydetmek istediğinde, THE Sevkiyat_Sistemi SHALL sevkiyat bilgilerini (cari, ürünler, çıkış/varış, lojistik bilgileri) şablon olarak kaydedecektir
2. WHEN kullanıcı şablondan yeni sevkiyat oluşturmak istediğinde, THE Sevkiyat_Formu SHALL şablon verilerini forma otomatik dolduracak ve kullanıcının düzenleme yapmasına olanak sağlayacaktır
3. THE Sevkiyat_Sistemi SHALL şablon listesini gösterecek ve şablonları düzenleme, silme işlemlerine olanak sağlayacaktır

### Gereksinim 12: Bildirim ve Uyarı Sistemi

**Kullanıcı Hikayesi:** Bir lojistik sorumlusu olarak, sevkiyat durumu değiştiğinde veya gecikme olduğunda otomatik bildirim almak istiyorum, böylece sorunlara hızlı müdahale edebilirim.

#### Kabul Kriterleri

1. WHEN bir sevkiyatın durumu değiştiğinde, THE Bildirim_Servisi SHALL sevkiyatı oluşturan kullanıcıya ve atanmış sorumluya uygulama içi bildirim gönderecektir
2. WHEN bir sevkiyat beklenen teslimat tarihini geçtiğinde, THE Bildirim_Servisi SHALL ilgili kullanıcılara gecikme uyarısı gönderecektir
3. WHEN bir sevkiyat onay beklerken, THE Bildirim_Servisi SHALL onay yetkisi olan kullanıcılara bildirim gönderecektir
4. THE Bildirim_Servisi SHALL gönderilen tüm bildirimleri bir bildirim log tablosuna kaydedecektir

### Gereksinim 13: Sevkiyat-Üretim Bağlantısı

**Kullanıcı Hikayesi:** Bir üretim planlama sorumlusu olarak, üretim emirlerini doğrudan sevkiyata bağlamak istiyorum, böylece üretimden sevkiyata kadar olan süreci takip edebilirim.

#### Kabul Kriterleri

1. WHEN kullanıcı giden mal sevkiyatı oluştururken, THE Sevkiyat_Formu SHALL mevcut üretim emirlerini listeleyecek ve sevkiyata bağlanmasına olanak sağlayacaktır
2. WHEN bir sevkiyat bir üretim emrine bağlandığında, THE Sevkiyat_Sistemi SHALL üretim emri detay sayfasında ilgili sevkiyat bilgisini gösterecektir
3. WHEN bağlı üretim emri henüz tamamlanmamışsa, THE Sevkiyat_Formu SHALL kullanıcıya "Üretim henüz tamamlanmadı" uyarısı gösterecektir
4. THE Sevkiyat_Sistemi SHALL üretim emri bazlı sevkiyat takip raporu üretecektir

### Gereksinim 14: Stok Rezervasyonu

**Kullanıcı Hikayesi:** Bir depo sorumlusu olarak, planlanan sevkiyatlar için stok rezervasyonu yapılmasını istiyorum, böylece aynı stok birden fazla sevkiyata tahsis edilmez.

#### Kabul Kriterleri

1. WHEN bir giden mal sevkiyatı "Planlandı" durumunda oluşturulduğunda, THE Sevkiyat_Motoru SHALL sevkiyattaki ürünler için stok rezervasyonu oluşturacaktır
2. WHEN bir sevkiyat iptal edildiğinde, THE Sevkiyat_Motoru SHALL ilgili stok rezervasyonlarını serbest bırakacaktır
3. WHEN bir sevkiyat "Teslim Edildi" durumuna geçtiğinde, THE Sevkiyat_Motoru SHALL rezervasyonu kaldıracak ve gerçek stok çıkışını oluşturacaktır
4. THE Sevkiyat_Sistemi SHALL ürün detayında mevcut stok, rezerve stok ve kullanılabilir stok bilgilerini ayrı ayrı gösterecektir

### Gereksinim 15: Hata Yönetimi ve Veri Tutarlılığı

**Kullanıcı Hikayesi:** Bir sistem yöneticisi olarak, sevkiyat işlemleri sırasında oluşan hataların veri tutarlılığını bozmamasını istiyorum, böylece sistem güvenilir kalır.

#### Kabul Kriterleri

1. IF sevkiyat oluşturma sırasında veritabanı hatası oluşursa, THEN THE Sevkiyat_Motoru SHALL tüm işlemi geri alacak (rollback) ve kullanıcıya anlamlı bir hata mesajı gösterecektir
2. IF entegrasyon işlemi sırasında bir modüle veri gönderilemezse, THEN THE Entegrasyon_Servisi SHALL hatayı loglayacak, sevkiyat kaydını "Entegrasyon Hatası" olarak işaretleyecek ve yeniden deneme mekanizması sunacaktır
3. THE Sevkiyat_Sistemi SHALL tüm sevkiyat işlemlerini (oluşturma, güncelleme, silme, durum değişikliği) denetim log tablosuna kaydedecektir
4. IF kullanıcı teslim edilmiş veya yoldaki bir sevkiyatı silmeye çalışırsa, THEN THE Sevkiyat_Sistemi SHALL silme işlemini engelleyecek ve "Bu durumdaki sevkiyat silinemez" mesajı gösterecektir
5. THE Sevkiyat_Motoru SHALL her entegrasyon işlemini veritabanı transaction'ı içinde çalıştıracak ve atomik tutarlılık sağlayacaktır
