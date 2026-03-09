# Vercel Blob Storage Kurulum Rehberi

## Çok Kolay! 4 Adımda Kurulum

### Adım 1: Vercel Dashboard'da Blob Oluştur

1. https://vercel.com/dashboard adresine git
2. Üst menüden **"Storage"** sekmesine tıkla
3. **"Create Database"** butonuna tıkla
4. **"Blob"** seç
5. Database adı: `paretoerp-files` (veya istediğin bir isim)
6. **"Create"** butonuna tıkla

### Adım 2: Store'u Public Yap

1. Oluşturduğun Blob storage'a tıkla
2. **"Settings"** sekmesine git
3. **"Access Control"** bölümünde **"Public Access"** seç
4. **"Save"** butonuna tıkla

NOT: Public access gerekli çünkü yüklenen dosyaların URL'lerini doğrudan kullanıyoruz.

### Adım 3: Environment Variable Otomatik Eklendi!

Vercel otomatik olarak `BLOB_READ_WRITE_TOKEN` environment variable'ını tüm projelerine ekledi. Hiçbir şey yapman gerekmiyor!

### Adım 4: Deploy Et

```bash
git add .
git commit -m "feat: Switch to Vercel Blob storage"
git push origin main
```

Vercel otomatik deploy edecek ve sistem hazır!

## Kullanım

Aynı API'ler çalışıyor:

```tsx
import { FileUpload } from '@/components/ui/file-upload';

function MyComponent() {
  const handleUpload = (url: string, pathname: string) => {
    console.log('Dosya yüklendi:', url);
    // URL'i database'e kaydet
  };

  return (
    <FileUpload
      onUpload={handleUpload}
      folder="shipments"
      accept="image/*,application/pdf"
      maxSize={10}
    />
  );
}
```

## Maliyet

- İlk 1 GB: **Ücretsiz**
- Sonrası: **$0.15/GB/ay**
- Bandwidth: İlk 100 GB ücretsiz, sonrası $0.15/GB

Örnek: 10 GB storage + 50 GB bandwidth = ~$1.35/ay

## Avantajlar

- ✅ Tek tıkla kurulum
- ✅ Otomatik environment variables
- ✅ Vercel ile mükemmel entegrasyon
- ✅ Cloudflare'den daha kolay
- ✅ Aynı özellikleri sunuyor

## Folder Yapısı

```
paretoerp-files/
├── shipments/          # Sevkiyat belgeleri
├── production/         # Üretim belgeleri
├── laboratory/         # Lab raporları
├── personnel/          # Personel belgeleri
├── current-accounts/   # Cari hesap belgeleri
└── avatars/           # Kullanıcı avatarları
```

## Troubleshooting

### "BLOB_READ_WRITE_TOKEN is not defined" hatası

1. Vercel Dashboard → Storage → Blob → Connect to Project
2. Projenizi seç
3. Environment variables otomatik eklenecek
4. Redeploy et

### Upload başarısız

- Token'ın doğru olduğundan emin ol
- Vercel Dashboard'da Blob storage'ın aktif olduğunu kontrol et
