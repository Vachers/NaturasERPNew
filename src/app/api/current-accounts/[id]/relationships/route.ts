import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

// Relationship validation schema
const createRelationshipSchema = z.object({
  toAccountId: z.string().min(1, 'Hedef hesap ID zorunludur'),
  type: z.enum(['BUSINESS_PARTNER', 'SUPPLIER', 'CUSTOMER', 'COMPETITOR', 'SUBSIDIARY', 'PARENT_COMPANY', 'OTHER']).default('BUSINESS_PARTNER'),
  strength: z.enum(['WEAK', 'MEDIUM', 'STRONG', 'STRATEGIC']).default('MEDIUM'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'TERMINATED', 'PENDING']).default('ACTIVE'),
  description: z.string().optional(),
  establishedDate: z.string().optional(),
  lastInteractionDate: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  createdBy: z.string().default('current-user'),
  createdByName: z.string().default('Current User'),
});

const updateRelationshipSchema = createRelationshipSchema.partial();

// GET /api/current-accounts/[id]/relationships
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
    const whereClause: any = {
      OR: [
        { fromAccountId: accountId },
        { toAccountId: accountId }
      ]
    };
    
    if (type && type !== 'all') {
      whereClause.type = type;
    }

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    // Fetch relationships with related account data
    const relationships = await prisma.account_relationships.findMany({
      where: whereClause,
      include: {
        fromAccount: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            status: true,
          }
        },
        toAccount: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            status: true,
          }
        }
      },
      orderBy: [
        { createdAt: 'desc' }
      ]
    });

    // Transform data
    const transformedRelationships = relationships.map(rel => ({
      ...rel,
      tags: rel.tags ? JSON.parse(rel.tags) : [],
      // Determine if this account is the source or target
      isSource: rel.fromAccountId === accountId,
      relatedAccount: rel.fromAccountId === accountId ? rel.toAccount : rel.fromAccount,
    }));

    return NextResponse.json({
      success: true,
      data: transformedRelationships,
      count: relationships.length
    });
  } catch (error) {
    console.error('Error fetching relationships:', error);
    return NextResponse.json(
      { success: false, error: 'İlişkiler getirilirken hata oluştu' },
      { status: 500 }
    );
  }
}

// POST /api/current-accounts/[id]/relationships
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const body = await request.json();

    // Validate input
    const validatedData = createRelationshipSchema.parse(body);

    // Verify both accounts exist
    const [fromAccount, toAccount] = await Promise.all([
      prisma.cariler.findUnique({ where: { id: accountId } }),
      prisma.cariler.findUnique({ where: { id: validatedData.toAccountId } })
    ]);

    if (!fromAccount) {
      return NextResponse.json(
        { success: false, error: 'Kaynak hesap bulunamadı' },
        { status: 404 }
      );
    }

    if (!toAccount) {
      return NextResponse.json(
        { success: false, error: 'Hedef hesap bulunamadı' },
        { status: 404 }
      );
    }

    // Check if relationship already exists
    const existingRelationship = await prisma.account_relationships.findFirst({
      where: {
        OR: [
          { fromAccountId: accountId, toAccountId: validatedData.toAccountId },
          { fromAccountId: validatedData.toAccountId, toAccountId: accountId }
        ]
      }
    });

    if (existingRelationship) {
      return NextResponse.json(
        { success: false, error: 'Bu hesaplar arasında zaten bir ilişki mevcut' },
        { status: 400 }
      );
    }

    // Create relationship
    const relationship = await prisma.account_relationships.create({
      data: {
        fromAccountId: accountId,
        toAccountId: validatedData.toAccountId,
        type: validatedData.type,
        strength: validatedData.strength,
        status: validatedData.status,
        description: validatedData.description,
        establishedDate: validatedData.establishedDate ? new Date(validatedData.establishedDate) : undefined,
        lastInteractionDate: validatedData.lastInteractionDate ? new Date(validatedData.lastInteractionDate) : undefined,
        notes: validatedData.notes,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        createdBy: validatedData.createdBy,
        createdByName: validatedData.createdByName,
      },
      include: {
        toAccount: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            status: true,
          }
        }
      }
    });

    // Create activity log
    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'SISTEM_EYLEMI',
        category: 'SISTEM',
        title: 'Yeni İlişki Eklendi',
        description: `${toAccount.name} ile ${validatedData.type} türünde ilişki kuruldu`,
        referenceId: relationship.id,
        referenceType: 'RELATIONSHIP',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: validatedData.createdBy,
        userName: validatedData.createdByName,
        userRole: 'User',
        metadata: JSON.stringify({
          relatedAccountName: toAccount.name,
          relationshipType: validatedData.type,
          relationshipStrength: validatedData.strength,
        }),
        tags: JSON.stringify(['ilişki', 'ekleme']),
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...relationship,
        tags: relationship.tags ? JSON.parse(relationship.tags) : [],
        isSource: true,
        relatedAccount: relationship.toAccount,
      },
      message: 'İlişki başarıyla eklendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error creating relationship:', error);
    return NextResponse.json(
      { success: false, error: 'İlişki eklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// PUT /api/current-accounts/[id]/relationships/[relationshipId]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const relationshipId = url.pathname.split('/').pop();
    
    if (!relationshipId) {
      return NextResponse.json(
        { success: false, error: 'İlişki ID gerekli' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = updateRelationshipSchema.parse(body);

    // Verify relationship exists and involves this account
    const existingRelationship = await prisma.account_relationships.findFirst({
      where: { 
        id: relationshipId,
        OR: [
          { fromAccountId: accountId },
          { toAccountId: accountId }
        ]
      }
    });

    if (!existingRelationship) {
      return NextResponse.json(
        { success: false, error: 'İlişki bulunamadı' },
        { status: 404 }
      );
    }

    // Update relationship
    const relationship = await prisma.account_relationships.update({
      where: { id: relationshipId },
      data: {
        ...validatedData,
        tags: validatedData.tags ? JSON.stringify(validatedData.tags) : undefined,
        establishedDate: validatedData.establishedDate ? new Date(validatedData.establishedDate) : undefined,
        lastInteractionDate: validatedData.lastInteractionDate ? new Date(validatedData.lastInteractionDate) : undefined,
      },
      include: {
        fromAccount: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            status: true,
          }
        },
        toAccount: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            status: true,
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...relationship,
        tags: relationship.tags ? JSON.parse(relationship.tags) : [],
        isSource: relationship.fromAccountId === accountId,
        relatedAccount: relationship.fromAccountId === accountId ? relationship.toAccount : relationship.fromAccount,
      },
      message: 'İlişki başarıyla güncellendi'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz veri formatı', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating relationship:', error);
    return NextResponse.json(
      { success: false, error: 'İlişki güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}

// DELETE /api/current-accounts/[id]/relationships/[relationshipId]  
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const accountId = resolvedParams.id;
    const url = new URL(request.url);
    const relationshipId = url.pathname.split('/').pop();
    
    if (!relationshipId) {
      return NextResponse.json(
        { success: false, error: 'İlişki ID gerekli' },
        { status: 400 }
      );
    }

    // Verify relationship exists and involves this account
    const existingRelationship = await prisma.account_relationships.findFirst({
      where: { 
        id: relationshipId,
        OR: [
          { fromAccountId: accountId },
          { toAccountId: accountId }
        ]
      },
      include: {
        fromAccount: { select: { name: true } },
        toAccount: { select: { name: true } }
      }
    });

    if (!existingRelationship) {
      return NextResponse.json(
        { success: false, error: 'İlişki bulunamadı' },
        { status: 404 }
      );
    }

    // Delete relationship
    await prisma.account_relationships.delete({
      where: { id: relationshipId }
    });

    // Create activity log
    const relatedAccountName = existingRelationship.fromAccountId === accountId ? 
      existingRelationship.toAccount.name : existingRelationship.fromAccount.name;

    await prisma.account_activities.create({
      data: {
        accountId,
        type: 'SISTEM_EYLEMI',
        category: 'SISTEM',
        title: 'İlişki Silindi',
        description: `${relatedAccountName} ile olan ilişki silindi`,
        referenceId: relationshipId,
        referenceType: 'RELATIONSHIP',
        status: 'BASARILI',
        priority: 'DUSUK',
        userId: 'current-user',
        userName: 'Current User',
        userRole: 'User',
        metadata: JSON.stringify({
          relatedAccountName,
          relationshipType: existingRelationship.type,
        }),
        tags: JSON.stringify(['ilişki', 'silme']),
      }
    });

    return NextResponse.json({
      success: true,
      message: 'İlişki başarıyla silindi'
    });
  } catch (error) {
    console.error('Error deleting relationship:', error);
    return NextResponse.json(
      { success: false, error: 'İlişki silinirken hata oluştu' },
      { status: 500 }
    );
  }
}