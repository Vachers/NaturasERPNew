import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

// Activity validation schema
const createActivitySchema = z.object({
  type: z.enum([
    'HAREKET_OLUSTURULDU', 'HAREKET_GUNCELLENDI', 'HAREKET_SILINDI', 'ODEME_ALINDI', 
    'ODEME_YAPILDI', 'BELGE_YUKLENDI', 'BELGE_INDIRILDI', 'BELGE_SILINDI', 
    'ILETISIM_GONDERILDI', 'ILETISIM_ALINDI', 'KISI_EKLENDI', 'KISI_GUNCELLENDI', 
    'KISI_SILINDI', 'HESAP_OLUSTURULDU', 'HESAP_GUNCELLENDI', 'HESAP_PASIF_EDILDI', 
    'HESAP_AKTIF_EDILDI', 'KREDI_LIMITI_DEGISTI', 'UYARI_TETIKLENDI', 'NOT_EKLENDI', 
    'SISTEM_EYLEMI'
  ]).default('SISTEM_EYLEMI'),
  category: z.enum(['MALI', 'BELGE', 'ILETISIM', 'SISTEM', 'KULLANICI_EYLEMI', 'GUVENLIK']).default('KULLANICI_EYLEMI'),
  title: z.string().min(1, 'Başlık zorunludur'),
  description: z.string().optional(),
  amount: z.number().optional(),
  currency: z.string().default('TRY'),
  referenceId: z.string().optional(),
  referenceType: z.string().optional(),
  documentNumber: z.string().optional(),
  status: z.enum(['BASARILI', 'BEKLEMEDE', 'BASARISIZ', 'IPTAL_EDILDI']).default('BASARILI'),
  priority: z.enum(['DUSUK', 'ORTA', 'YUKSEK', 'KRITIK']).default('ORTA'),
  userId: z.string().default('current-user'),
  userName: z.string().default('Current User'),
  userRole: z.string().default('User'),
  completedAt: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
  tags: z.array(z.string()).optional(),
  relatedActivities: z.array(z.string()).optional(),
  parentActivityId: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  deviceInfo: z.string().optional(),
});

// GET /api/current-accounts/[id]/activities
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;

    // Parse query parameters
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const category = url.searchParams.get('category');
    const status = url.searchParams.get('status');
    const dateRange = url.searchParams.get('dateRange');
    const search = url.searchParams.get('search');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '50');

    // Verify account exists
    const account = await prisma.cariler.findUnique({
      where: { id: accountId }
    });

    if (!account) {
      return NextResponse.json(
        { success: false, error: 'Cari hesap bulunamadı' },
        { status: 404 }
      );
    }

    // Build filter conditions
    const whereClause: any = { accountId };
    
    if (type && type !== 'ALL') {
      whereClause.type = type;
    }

    if (category && category !== 'ALL') {
      whereClause.category = category;
    }

    if (status && status !== 'ALL') {
      whereClause.status = status;
    }

    // Date range filter
    if (dateRange) {
      const now = new Date();
      let startDate: Date;
      
      switch (dateRange) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(0);
      }
      
      if (dateRange !== 'all') {
        whereClause.createdAt = { gte: startDate };
      }
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { userName: { contains: search, mode: 'insensitive' } },
        { documentNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch activities with pagination
    const [activities, totalCount] = await Promise.all([
      prisma.account_activities.findMany({
        where: whereClause,
        orderBy: [
          { createdAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      prisma.account_activities.count({
        where: whereClause,
      })
    ]);

    // Transform data
    const transformedActivities = activities.map(activity => ({
      ...activity,
      metadata: activity.metadata ? JSON.parse(activity.metadata) : null,
      tags: activity.tags ? JSON.parse(activity.tags) : [],
      relatedActivities: activity.relatedActivities ? JSON.parse(activity.relatedActivities) : [],
    }));

    return NextResponse.json({
      success: true,
      data: transformedActivities,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page * limit < totalCount,
        hasPrev: page > 1,
      },
      count: activities.length
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json(
      { success: false, error: 'Aktiviteler getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/current-accounts/[id]/activities
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const body = await request.json();

    // Validate input
    const validatedData = createActivitySchema.parse(body);

    // Verify account exists
    const account = await prisma.cariler.findUnique({
      where: { id: accountId }
    });

    if (!account) {
      return NextResponse.json(
        { success: false, error: 'Cari hesap bulunamadı' },
        { status: 404 }
      );
    }

    // Create activity
    const activity = await prisma.account_activities.create({
      data: {
        accountId,
        type: validatedData.type,
        category: validatedData.category,
        title: validatedData.title,
        description: validatedData.description,
        amount: validatedData.amount,
        currency: validatedData.currency,
        referenceId: validatedData.referenceId,
        referenceType: validatedData.referenceType,
        documentNumber: validatedData.documentNumber,
        status: validatedData.status,
        priority: validatedData.priority,
        userId: validatedData.userId,
        userName: validatedData.userName,
        userRole: validatedData.userRole,
        completedAt: validatedData.completedAt ? new Date(validatedData.completedAt) : undefined,
        metadata: validatedData.metadata ? JSON.stringify(validatedData.metadata) : undefined,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        relatedActivities: validatedData.relatedActivities ? JSON.stringify(validatedData.relatedActivities) : undefined,
        parentActivityId: validatedData.parentActivityId,
        ipAddress: validatedData.ipAddress,
        userAgent: validatedData.userAgent,
        deviceInfo: validatedData.deviceInfo,
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...activity,
        metadata: activity.metadata ? JSON.parse(activity.metadata) : null,
        tags: activity.tags ? JSON.parse(activity.tags) : [],
        relatedActivities: activity.relatedActivities ? JSON.parse(activity.relatedActivities) : [],
      },
      message: 'Aktivite kaydı başarıyla eklendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error creating activity:', error);
    return NextResponse.json(
      { success: false, error: 'Aktivite kaydı eklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/current-accounts/[id]/activities/[activityId]  
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const activityId = url.pathname.split('/').pop();
    
    if (!activityId) {
      return NextResponse.json(
        { success: false, error: 'Aktivite ID gerekli' },
        { status: 400 }
      );
    }

    // Verify activity exists and belongs to account
    const existingActivity = await prisma.account_activities.findFirst({
      where: { 
        id: activityId,
        accountId 
      }
    });

    if (!existingActivity) {
      return NextResponse.json(
        { success: false, error: 'Aktivite kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // Delete activity
    await prisma.account_activities.delete({
      where: { id: activityId }
    });

    return NextResponse.json({
      success: true,
      message: 'Aktivite kaydı başarıyla silindi'
    });
  } catch (error) {
    console.error('Error deleting activity:', error);
    return NextResponse.json(
      { success: false, error: 'Aktivite kaydı silinirken hata oluştu' },
      { status: 500 }
    );
  }
}

// GET /api/current-accounts/[id]/activities/stats - Activity statistics
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    
    if (!url.pathname.endsWith('/stats')) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz istek' },
        { status: 400 }
      );
    }

    // Verify account exists
    const account = await prisma.cariler.findUnique({
      where: { id: accountId }
    });

    if (!account) {
      return NextResponse.json(
        { success: false, error: 'Cari hesap bulunamadı' },
        { status: 404 }
      );
    }

    // Get activity statistics
    const [
      totalCount,
      successCount,
      pendingCount,
      failedCount,
      financialCount,
      thisWeekCount
    ] = await Promise.all([
      prisma.account_activities.count({
        where: { accountId }
      }),
      prisma.account_activities.count({
        where: { accountId, status: 'BASARILI' }
      }),
      prisma.account_activities.count({
        where: { accountId, status: 'BEKLEMEDE' }
      }),
      prisma.account_activities.count({
        where: { accountId, status: 'BASARISIZ' }
      }),
      prisma.account_activities.count({
        where: { accountId, category: 'MALI' }
      }),
      prisma.account_activities.count({
        where: {
          accountId,
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        total: totalCount,
        success: successCount,
        pending: pendingCount,
        failed: failedCount,
        financial: financialCount,
        thisWeek: thisWeekCount,
      }
    });
  } catch (error) {
    console.error('Error fetching activity stats:', error);
    return NextResponse.json(
      { success: false, error: 'Aktivite istatistikleri getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}