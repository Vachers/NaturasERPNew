import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)

    if (!user) {
      return NextResponse.json({ success: false, error: 'Kimlik doğrulama gerekli' }, { status: 401 })
    }

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error('Get current user error:', error)
    return NextResponse.json({ success: false, error: 'Kullanıcı bilgileri alınırken hata oluştu' }, { status: 500 })
  }
}
