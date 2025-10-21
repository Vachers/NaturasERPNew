import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

// Communication validation schema
const createCommunicationSchema = z.object({
  type: z.enum(['TELEFON_GORUSMESI', 'EMAIL', 'TOPLANTI', 'VIDEO_GORUSME', 'SMS', 'WHATSAPP', 'MEKTUP', 'FAKS', 'ZIYARET', 'OTHER']).default('TELEFON_GORUSMESI'),
  direction: z.enum(['GELEN', 'GIDEN', 'IKI_YONLU']).default('GIDEN'),
  subject: z.string().optional(),
  content: z.string().min(1, 'İçerik zorunludur'),
  participantName: z.string().optional(),
  participantEmail: z.string().email('Geçerli e-posta adresi giriniz').optional().or(z.literal('')),
  participantPhone: z.string().optional(),
  duration: z.number().optional(),
  scheduledAt: z.string().optional(),
  completedAt: z.string().optional(),
  status: z.enum(['PLANLANDI', 'TAMAMLANDI', 'IPTAL_EDILDI', 'KACIRILDI', 'ERTELENDI']).default('TAMAMLANDI'),
  priority: z.enum(['DUSUK', 'NORMAL', 'YUKSEK', 'ACIL']).default('NORMAL'),
  tags: z.array(z.string()).optional(),
  followUpRequired: z.boolean().default(false),
  followUpDate: z.string().optional(),
  followUpCompleted: z.boolean().default(false),
  reminderSet: z.boolean().default(false),
  reminderDate: z.string().optional(),
  location: z.string().optional(),
  meetingLink: z.string().optional(),
  outcome: z.string().optional(),
  nextAction: z.string().optional(),
  createdBy: z.string().default('current-user'),
  createdByName: z.string().default('Current User'),
});

const updateCommunicationSchema = createCommunicationSchema.partial();

// GET /api/current-accounts/[id]/communications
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
    const status = url.searchParams.get('status');
    const search = url.searchParams.get('search');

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
    
    if (type && type !== 'all') {
      whereClause.type = type;
    }

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { subject: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { participantName: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch communications
    const communications = await prisma.account_communications.findMany({
      where: whereClause,
      orderBy: [
        { createdAt: 'desc' }
      ]
    });

    // Transform data
    const transformedCommunications = communications.map(comm => ({
      ...comm,
      tags: comm.tags ? JSON.parse(comm.tags) : [],
    }));

    return NextResponse.json({
      success: true,
      data: transformedCommunications,
      count: communications.length
    });
  } catch (error) {
    console.error('Error fetching communications:', error);
    return NextResponse.json(
      { success: false, error: 'İletişim kayıtları getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/current-accounts/[id]/communications
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const body = await request.json();

    // Validate input
    const validatedData = createCommunicationSchema.parse(body);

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

    // Create communication
    const communication = await prisma.account_communications.create({
      data: {
        accountId,
        type: validatedData.type,
        direction: validatedData.direction,
        subject: validatedData.subject,
        content: validatedData.content,
        participantName: validatedData.participantName,
        participantEmail: validatedData.participantEmail || undefined,
        participantPhone: validatedData.participantPhone,
        duration: validatedData.duration,
        scheduledAt: validatedData.scheduledAt ? new Date(validatedData.scheduledAt) : undefined,
        completedAt: validatedData.completedAt ? new Date(validatedData.completedAt) : 
          (validatedData.status === 'TAMAMLANDI' ? new Date() : undefined),
        status: validatedData.status,
        priority: validatedData.priority,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        followUpRequired: validatedData.followUpRequired,
        followUpDate: validatedData.followUpDate ? new Date(validatedData.followUpDate) : undefined,
        followUpCompleted: validatedData.followUpCompleted,
        reminderSet: validatedData.reminderSet,
        reminderDate: validatedData.reminderDate ? new Date(validatedData.reminderDate) : undefined,
        location: validatedData.location,
        meetingLink: validatedData.meetingLink,
        outcome: validatedData.outcome,
        nextAction: validatedData.nextAction,
        createdBy: validatedData.createdBy,
        createdByName: validatedData.createdByName,
      }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: validatedData.direction === 'GELEN' ? 'ILETISIM_ALINDI' : 'ILETISIM_GONDERILDI',
        category: 'ILETISIM',
        title: `İletişim ${validatedData.direction === 'GELEN' ? 'Alındı' : 'Gönderildi'}`,
        description: validatedData.subject || `${validatedData.type} türünde iletişim`,
        referenceId: communication.id,
        referenceType: 'COMMUNICATION',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: validatedData.createdBy,
        userName: validatedData.createdByName,
        userRole: 'User',
        metadata: JSON.stringify({
          type: validatedData.type,
          direction: validatedData.direction,
          participantName: validatedData.participantName,
        }),
        tags: JSON.stringify(['iletişim', validatedData.type.toLowerCase()]),
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...communication,
        tags: communication.tags ? JSON.parse(communication.tags) : [],
      },
      message: 'İletişim kaydı başarıyla eklendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error creating communication:', error);
    return NextResponse.json(
      { success: false, error: 'İletişim kaydı eklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/current-accounts/[id]/communications/[communicationId]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const communicationId = url.pathname.split('/').pop();
    
    if (!communicationId) {
      return NextResponse.json(
        { success: false, error: 'İletişim kaydı ID gerekli' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = updateCommunicationSchema.parse(body);

    // Verify communication exists and belongs to account
    const existingCommunication = await prisma.account_communications.findFirst({
      where: { 
        id: communicationId,
        accountId 
      }
    });

    if (!existingCommunication) {
      return NextResponse.json(
        { success: false, error: 'İletişim kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // Update communication
    const communication = await prisma.account_communications.update({
      where: { id: communicationId },
      data: {
        ...validatedData,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        scheduledAt: validatedData.scheduledAt ? new Date(validatedData.scheduledAt) : undefined,
        completedAt: validatedData.completedAt ? new Date(validatedData.completedAt) : undefined,
        followUpDate: validatedData.followUpDate ? new Date(validatedData.followUpDate) : undefined,
        reminderDate: validatedData.reminderDate ? new Date(validatedData.reminderDate) : undefined,
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...communication,
        tags: communication.tags ? JSON.parse(communication.tags) : [],
      },
      message: 'İletişim kaydı başarıyla güncellendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating communication:', error);
    return NextResponse.json(
      { success: false, error: 'İletişim kaydı güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/current-accounts/[id]/communications/[communicationId]  
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const communicationId = url.pathname.split('/').pop();
    
    if (!communicationId) {
      return NextResponse.json(
        { success: false, error: 'İletişim kaydı ID gerekli' },
        { status: 400 }
      );
    }

    // Verify communication exists and belongs to account
    const existingCommunication = await prisma.account_communications.findFirst({
      where: { 
        id: communicationId,
        accountId 
      }
    });

    if (!existingCommunication) {
      return NextResponse.json(
        { success: false, error: 'İletişim kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // Delete communication
    await prisma.account_communications.delete({
      where: { id: communicationId }
    });

    return NextResponse.json({
      success: true,
      message: 'İletişim kaydı başarıyla silindi'
    });
  } catch (error) {
    console.error('Error deleting communication:', error);
    return NextResponse.json(
      { success: false, error: 'İletişim kaydı silinirken hata oluştu' },
      { status: 500 }
    );
  }
}