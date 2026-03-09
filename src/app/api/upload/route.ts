import { NextRequest, NextResponse } from 'next/server';
import { uploadToBlob } from '@/lib/vercel-blob';

export async function POST(request: NextRequest) {
  try {
    // Check if BLOB_READ_WRITE_TOKEN exists
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error('BLOB_READ_WRITE_TOKEN is not defined');
      return NextResponse.json({ 
        error: 'Vercel Blob yapılandırması eksik. Lütfen Vercel Dashboard\'da Blob storage oluşturun.' 
      }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'Dosya bulunamadı' }, { status: 400 });
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'Dosya boyutu 10MB\'dan büyük olamaz' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Desteklenmeyen dosya tipi' }, { status: 400 });
    }

    // Upload to Vercel Blob
    const result = await uploadToBlob(file, folder || undefined);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Upload error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
    return NextResponse.json(
      { error: `Dosya yüklenirken hata oluştu: ${errorMessage}` },
      { status: 500 }
    );
  }
}
