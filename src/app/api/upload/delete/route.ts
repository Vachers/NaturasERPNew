import { NextRequest, NextResponse } from 'next/server';
import { deleteFromBlob } from '@/lib/vercel-blob';

export async function DELETE(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL bulunamadı' }, { status: 400 });
    }

    await deleteFromBlob(url);

    return NextResponse.json({
      success: true,
      message: 'Dosya silindi',
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Dosya silinirken hata oluştu' }, 
      { status: 500 }
    );
  }
}
