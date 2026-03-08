# Cloudflare R2 Otomatik Kurulum Adımları

## ✅ Tamamlanan İşlemler (Otomatik)

1. ✅ AWS SDK paketleri yüklendi (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
2. ✅ R2 client kütüphanesi oluşturuldu (`src/lib/cloudflare-r2.ts`)
3. ✅ Upload API endpoint'i oluşturuldu (`/api/upload`)
4. ✅ Delete API endpoint'i oluşturuldu (`/api/upload/delete`)
5. ✅ FileUpload component'i oluşturuldu (`src/components/ui/file-upload.tsx`)
6. ✅ Environment variables şablonu güncellendi (`.env.example`)

## 🔧 Manuel Adımlar (Senin Yapman Gerekenler)

### 1. Cloudflare Hesabı ve R2 Bucket Oluştur

**a) Cloudflare'e kaydol:**
- https://dash.cloudflare.com/sign-up
- Email doğrulamasını tamamla

**b) R2 Bucket oluştur:**
- Dashboard → R2 → Create bucket
- Bucket adı: `paretoerp-files`
- Location: Automatic
- Create bucket

**c) Public Access aç:**
- Bucket'a tıkla → Settings → Public Access → Allow Access
- Public URL'i kopyala (örnek: `https://pub-xxxxx.r2.dev`)

**d) API Token oluştur:**
- R2 → Manage R2 API Tokens → Create API Token
- Token name: `paretoerp-upload`
- Permissions: Object Read & Write
- Bucket: `paretoerp-files` seç
- Create API Token
- **ÖNEMLİ**: Açılan ekranda şunları kopyala:
  - Access Key ID
  - Secret Access Key
  - Account ID (üstte görünür)

### 2. Vercel Environment Variables Ekle

**Vercel Dashboard:**
- https://vercel.com/dashboard
- Projenizi seç → Settings → Environment Variables
- Şu 5 değişkeni ekle (her biri için Production, Preview, Development seç):

```
CLOUDFLARE_R2_ACCOUNT_ID=<Account ID'nizi buraya>
CLOUDFLARE_R2_ACCESS_KEY_ID=<Access Key ID'nizi buraya>
CLOUDFLARE_R2_SECRET_ACCESS_KEY=<Secret Access Key'inizi buraya>
CLOUDFLARE_R2_BUCKET_NAME=paretoerp-files
CLOUDFLARE_R2_PUBLIC_URL=<Public URL'inizi buraya (https://pub-xxxxx.r2.dev)>
```

### 3. Local Development için .env.local Güncelle

`.env.local` dosyanıza aynı değişkenleri ekleyin:

```bash
CLOUDFLARE_R2_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
CLOUDFLARE_R2_BUCKET_NAME=paretoerp-files
CLOUDFLARE_R2_PUBLIC_URL=https://pub-xxxxx.r2.dev
```

### 4. GitHub'a Push ve Deploy

```bash
git add .
git commit -m "feat: Add Cloudflare R2 CDN integration"
git push origin main
```

Vercel otomatik deploy edecek.

## 📝 Kullanım Örnekleri

### Sevkiyat Belgesi Yükleme

```tsx
import { FileUpload } from '@/components/ui/file-upload';

function ShipmentDocuments() {
  const [documentUrl, setDocumentUrl] = useState('');

  return (
    <FileUpload
      onUpload={(url, key) => {
        setDocumentUrl(url);
        // Database'e kaydet
      }}
      folder="shipments"
      accept="application/pdf"
      maxSize={10}
    />
  );
}
```

### Üretim Fotoğrafı Yükleme

```tsx
<FileUpload
  onUpload={(url, key) => {
    // Production record'a ekle
  }}
  folder="production"
  accept="image/*"
  maxSize={5}
/>
```

## 💰 Maliyet

- İlk 10 GB: **Ücretsiz**
- Sonrası: **$0.015/GB/ay**
- Bandwidth: **Tamamen ücretsiz** (sınırsız)

Örnek: 50 GB storage = ~$0.60/ay

## 🎯 Sonraki Adımlar

Manuel adımları tamamladıktan sonra:
1. Sevkiyat modülüne dosya upload ekle
2. Üretim modülüne fotoğraf upload ekle
3. Cari hesaplara belge upload ekle
4. Personel modülüne belge upload ekle

Hangi modülden başlamak istersin?
