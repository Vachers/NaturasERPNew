import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

// Document validation schema
const createDocumentSchema = z.object({
  fileName: z.string().min(1, 'Dosya adı zorunludur'),
  originalFileName: z.string().min(1, 'Orijinal dosya adı zorunludur'),
  fileSize: z.number().min(1, 'Dosya boyutu geçersiz'),
  fileType: z.string().min(1, 'Dosya türü zorunludur'),
  filePath: z.string().min(1, 'Dosya yolu zorunludur'),
  category: z.enum(['SOZLESME', 'FATURA', 'MAKBUZ', 'KIMLIK', 'VERGI_BELGESI', 'YAZISMA', 'RAPOR', 'SUNUM', 'GORSEL', 'OTHER']).default('OTHER'),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPublic: z.boolean().default(false),
  uploadedBy: z.string().default('current-user'),
  uploadedByName: z.string().default('Current User'),
  version: z.number().default(1),
  checksum: z.string().optional(),
});

const updateDocumentSchema = createDocumentSchema.partial();

// GET /api/current-accounts/[id]/documents
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;

    // Parse query parameters
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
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
    
    if (category && category !== 'ALL') {
      whereClause.category = category;
    }

    if (search) {
      whereClause.OR = [
        { originalFileName: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch documents
    const documents = await prisma.account_documents.findMany({
      where: whereClause,
      orderBy: [
        { uploadedAt: 'desc' }
      ]
    });

    // Transform data
    const transformedDocuments = documents.map(doc => ({
      ...doc,
      tags: doc.tags ? JSON.parse(doc.tags) : [],
    }));

    return NextResponse.json({
      success: true,
      data: transformedDocuments,
      count: documents.length
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      { success: false, error: 'Belgeler getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/current-accounts/[id]/documents
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const body = await request.json();

    // Validate input
    const validatedData = createDocumentSchema.parse(body);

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

    // Create document
    const document = await prisma.account_documents.create({
      data: {
        accountId,
        fileName: validatedData.fileName,
        originalFileName: validatedData.originalFileName,
        fileSize: validatedData.fileSize,
        fileType: validatedData.fileType,
        filePath: validatedData.filePath,
        category: validatedData.category,
        description: validatedData.description,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        isPublic: validatedData.isPublic,
        uploadedBy: validatedData.uploadedBy,
        uploadedByName: validatedData.uploadedByName,
        downloadCount: 0,
        version: validatedData.version,
        checksum: validatedData.checksum,
      }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'BELGE_YUKLENDI',
        category: 'BELGE',
        title: 'Belge Yüklendi',
        description: `${validatedData.originalFileName} belgesi yüklendi`,
        referenceId: document.id,
        referenceType: 'DOCUMENT',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: validatedData.uploadedBy,
        userName: validatedData.uploadedByName,
        userRole: 'User',
        metadata: JSON.stringify({
          fileName: validatedData.originalFileName,
          fileSize: validatedData.fileSize,
          documentType: validatedData.category,
        }),
        tags: JSON.stringify(['belge', 'yükleme']),
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...document,
        tags: document.tags ? JSON.parse(document.tags) : [],
      },
      message: 'Belge başarıyla yüklendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error creating document:', error);
    return NextResponse.json(
      { success: false, error: 'Belge yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/current-accounts/[id]/documents/[documentId]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const documentId = url.pathname.split('/').pop();
    
    if (!documentId) {
      return NextResponse.json(
        { success: false, error: 'Belge ID gerekli' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = updateDocumentSchema.parse(body);

    // Verify document exists and belongs to account
    const existingDocument = await prisma.account_documents.findFirst({
      where: { 
        id: documentId,
        accountId 
      }
    });

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, error: 'Belge bulunamadı' },
        { status: 404 }
      );
    }

    // Update document
    const document = await prisma.account_documents.update({
      where: { id: documentId },
      data: {
        ...validatedData,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...document,
        tags: document.tags ? JSON.parse(document.tags) : [],
      },
      message: 'Belge başarıyla güncellendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating document:', error);
    return NextResponse.json(
      { success: false, error: 'Belge güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/current-accounts/[id]/documents/[documentId]  
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const documentId = url.pathname.split('/').pop();
    
    if (!documentId) {
      return NextResponse.json(
        { success: false, error: 'Belge ID gerekli' },
        { status: 400 }
      );
    }

    // Verify document exists and belongs to account
    const existingDocument = await prisma.account_documents.findFirst({
      where: { 
        id: documentId,
        accountId 
      }
    });

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, error: 'Belge bulunamadı' },
        { status: 404 }
      );
    }

    // Delete document
    await prisma.account_documents.delete({
      where: { id: documentId }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'BELGE_SILINDI',
        category: 'BELGE',
        title: 'Belge Silindi',
        description: `${existingDocument.originalFileName} belgesi silindi`,
        referenceId: documentId,
        referenceType: 'DOCUMENT',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: 'current-user',
        userName: 'Current User',
        userRole: 'User',
        metadata: JSON.stringify({
          fileName: existingDocument.originalFileName,
          fileSize: existingDocument.fileSize,
          documentType: existingDocument.category,
        }),
        tags: JSON.stringify(['belge', 'silme']),
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Belge başarıyla silindi'
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    return NextResponse.json(
      { success: false, error: 'Belge silinirken hata oluştu' },
      { status: 500 }
    );
  }
}

// PATCH /api/current-accounts/[id]/documents/[documentId]/download
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const path = url.pathname;
    const documentId = path.split('/')[5]; // Extract documentId from path
    
    if (!documentId || !path.endsWith('/download')) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz istek' },
        { status: 400 }
      );
    }

    // Verify document exists and belongs to account
    const existingDocument = await prisma.account_documents.findFirst({
      where: { 
        id: documentId,
        accountId 
      }
    });

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, error: 'Belge bulunamadı' },
        { status: 404 }
      );
    }

    // Increment download count
    await prisma.account_documents.update({
      where: { id: documentId },
      data: {
        downloadCount: { increment: 1 }
      }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'BELGE_INDIRILDI',
        category: 'BELGE',
        title: 'Belge İndirildi',
        description: `${existingDocument.originalFileName} belgesi indirildi`,
        referenceId: documentId,
        referenceType: 'DOCUMENT',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: 'current-user',
        userName: 'Current User',
        userRole: 'User',
        metadata: JSON.stringify({
          fileName: existingDocument.originalFileName,
          downloadCount: existingDocument.downloadCount + 1,
        }),
        tags: JSON.stringify(['belge', 'indirme']),
      }
    });

    return NextResponse.json({
      success: true,
      message: 'İndirme sayısı güncellendi'
    });
  } catch (error) {
    console.error('Error updating download count:', error);
    return NextResponse.json(
      { success: false, error: 'İndirme sayısı güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}