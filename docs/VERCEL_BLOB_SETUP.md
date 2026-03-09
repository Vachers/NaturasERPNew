# Vercel Blob Storage Kurulum Rehberi

## ÖNEMLİ: Private Store Sorunu

Eğer private store oluşturduysan, onu silip yeni bir public store oluşturman gerekiyor.

## Adım Adım Kurulum

### 1. Eski Store'u Sil (Eğer Private İse)

1. https://vercel.com/dashboard → Storage
2. `paretoerp-files` store'una tıkla
3. Settings → Delete Store

### 2. Yeni Public Store Oluştur

1. Storage → Create Database → Blob
2. İsim: `paretoerp-files-public`
3. **ÖNEMLİ**: "Access Control" kısmında **"Public"** seç
4. Create butonuna tıkla

### 3. Environment Variable Kontrol

Vercel otomatik olarak `BLOB_READ_WRITE_TOKEN` ekleyecek. Kontrol et:
- Project Settings → Environment Variables
- `BLOB_READ_WRITE_TOKEN` var mı?

### 4. Deploy Bekle

Vercel otomatik deploy edecek. Tamamlandıktan sonra test et:
- https://[your-domain]/dashboard/test-upload

## Neden Public Store?

- Private store: Her dosya için token gerekli, URL'ler karmaşık
- Public store: Dosyalar herkese açık, basit URL'ler
- Bizim kullanım: Faturalar, belgeler → Public olabilir

## Alternatif: Private Store ile Devam

Eğer private store ile devam etmek istersen, dosyaları görüntülemek için özel endpoint gerekir. Daha karmaşık ama daha güvenli.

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
