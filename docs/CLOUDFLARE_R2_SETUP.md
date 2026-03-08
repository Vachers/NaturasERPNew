# Cloudflare R2 CDN Kurulum Rehberi

## 1. Cloudflare Hesabı ve R2 Kurulumu

### Adım 1: Cloudflare Hesabı Oluştur
1. https://dash.cloudflare.com/sign-up adresine git
2. Email ve şifre ile hesap oluştur
3. Email doğrulamasını tamamla

### Adım 2: R2 Bucket Oluştur
1. Cloudflare Dashboard'a giriş yap
2. Sol menüden **R2** sekmesine tıkla
3. **Create bucket** butonuna tıkla
4. Bucket adı: `paretoerp-files` (veya istediğin bir isim)
5. Location: **Automatic** (en yakın bölgeyi otomatik seçer)
6. **Create bucket** butonuna tıkla

### Adım 3: Bucket Hazır (Public Access Gerekmez)
Bucket'ın oluşturuldu ve kullanıma hazır! Public access açmana gerek yok çünkü sistem **Signed URLs** kullanacak. Bu daha güvenli bir yöntem ve Cloudflare'in önerdiği yaklaşım.

**Signed URLs nedir?**
- Her dosya için geçici, güvenli bir URL oluşturulur
- URL'ler 7 gün geçerlidir
- Bucket private kalır, sadece yetkili kişiler erişebilir

### Adım 4: API Token Oluştur
1. Cloudflare Dashboard'da **R2** sekmesine git
2. Sağ üstten **Manage R2 API Tokens** butonuna tıkla
3. **Create API Token** butonuna tıkla
4. Token ayarları:
   - **Token name**: `paretoerp-upload`
   - **Permissions**: 
     - Object Read & Write
   - **TTL**: Start now, No expiry
   - **Bucket**: Oluşturduğun bucket'ı seç
5. **Create API Token** butonuna tıkla
6. Açılan ekranda şu bilgileri kopyala ve güvenli bir yere kaydet:
   - **Access Key ID**
   - **Secret Access Key**
   - **Account ID** (üstte görünür)

## 2. Environment Variables Ayarla

Vercel'de environment variables ekle:

1. Vercel Dashboard'a git: https://vercel.com/dashboard
2. Projenizi seç
3. **Settings** → **Environment Variables** sekmesine git
4. Şu 4 değişkeni ekle:

```
CLOUDFLARE_R2_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
CLOUDFLARE_R2_BUCKET_NAME=paretoerp-files
```

5. Her değişken için **Production**, **Preview**, ve **Development** ortamlarını seç
6. **Save** butonuna tıkla

## 3. Local Development için .env.local Güncelle

`.env.local` dosyana şu satırları ekle:

```
CLOUDFLARE_R2_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
CLOUDFLARE_R2_BUCKET_NAME=paretoerp-files
```

## 4. NPM Paketlerini Yükle

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

## 5. Kullanım Örnekleri

### Basit Dosya Upload

```tsx
import { FileUpload } from '@/components/ui/file-upload';

function MyComponent() {
  const handleUpload = (url: string, key: string) => {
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

### API Kullanımı

```typescript
// Upload
const formData = new FormData();
formData.append('file', file);
formData.append('folder', 'shipments');

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
// result.data.url → Dosyanın signed URL'i (7 gün geçerli)
// result.data.key → Dosyanın R2'deki key'i (silmek için gerekli)

// Delete
await fetch('/api/upload/delete', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ key: 'shipments/1234567890-abc123.pdf' }),
});
```

## 6. Folder Yapısı Önerisi

```
paretoerp-files/
├── shipments/          # Sevkiyat belgeleri
├── production/         # Üretim belgeleri
├── laboratory/         # Lab raporları
├── personnel/          # Personel belgeleri
├── current-accounts/   # Cari hesap belgeleri
└── avatars/           # Kullanıcı avatarları
```

## 7. Signed URLs Hakkında

- Dosyalar yüklendiğinde otomatik olarak 7 günlük signed URL oluşturulur
- URL'ler database'e kaydedilir
- 7 gün sonra URL expire olur, yeni URL almak için API'yi tekrar çağırabilirsin
- Bucket private kalır, sadece signed URL ile erişim mümkün

## Maliyet Tahmini

- **Storage**: İlk 10 GB ücretsiz, sonrası $0.015/GB/ay
- **Egress**: Tamamen ücretsiz (sınırsız)
- **Operations**: 
  - Class A (write): $4.50 per million requests
  - Class B (read): $0.36 per million requests

Örnek: 50 GB storage + 1M read/ay = ~$0.60 + $0.36 = **~$1/ay**

## Troubleshooting

### CORS Hatası
Eğer browser'da CORS hatası alırsan:
1. R2 bucket settings'e git
2. **CORS Policy** ekle:

```json
[
  {
    "AllowedOrigins": ["https://yourdomain.com"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3000
  }
]
```

### Upload Başarısız
- API token'ların doğru olduğundan emin ol
- Bucket name'in doğru olduğundan emin ol
- Account ID'nin doğru olduğundan emin ol
