import { put, del } from '@vercel/blob';

export interface UploadResult {
  url: string;
  pathname: string;
  size: number;
  contentType: string;
  downloadUrl: string;
}

export async function uploadToBlob(
  file: File,
  folder?: string
): Promise<UploadResult> {
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const extension = file.name.split('.').pop();
  const fileName = `${timestamp}-${randomStr}.${extension}`;
  const pathname = folder ? `${folder}/${fileName}` : fileName;

  // Upload to Vercel Blob - SDK will use BLOB_READ_WRITE_TOKEN from env automatically
  const blob = await put(pathname, file, {
    access: 'public',
  });

  return {
    url: blob.url,
    pathname: blob.pathname,
    size: file.size,
    contentType: file.type,
    downloadUrl: blob.downloadUrl,
  };
}

export async function deleteFromBlob(url: string): Promise<void> {
  await del(url);
}
