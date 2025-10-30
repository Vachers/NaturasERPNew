import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/worksheets/[id] - Tek worksheet detayını getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gerekli' },
        { status: 400 }
      );
    }

    const worksheet = await (prisma as any).worksheet.findUnique({
      where: { id },
      include: {
        sheets: {
          include: {
            cells: {
              where: {
                OR: [
                  { rawValue: { not: null } },
                  { formula: { not: null } },
                  { formatId: { not: null } }
                ]
              },
              include: {
                cellFormat: true,
                formulaRef: true
              }
            },
            _count: {
              select: { cells: true, comments: true }
            }
          },
          orderBy: { index: 'asc' }
        },
        collaborators: {
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'desc' }
        },
        versions: {
          take: 10,
          orderBy: { createdAt: 'desc' }
        },
        exports: {
          where: { status: { in: ['PROCESSING', 'COMPLETED'] } },
          take: 5,
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: {
            sheets: true,
            collaborators: true,
            versions: true,
            auditLogs: true
          }
        }
      }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Update last accessed time
    await (prisma as any).worksheet.update({
      where: { id },
      data: { lastAccessedAt: new Date() }
    });

    return NextResponse.json({
      success: true,
      data: worksheet
    });

  } catch (error) {
    console.error('GET /api/worksheets/[id] error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet getirilirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// PUT /api/worksheets/[id] - Worksheet güncelle
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gerekli' },
        { status: 400 }
      );
    }

    const {
      name,
      description,
      status,
      visibility,
      tags,
      category,
      isPublic,
      allowComments,
      allowExport,
      isTemplate,
      templateCategory,
      updatedBy,
      updatedByName
    } = body;

    // Check if worksheet exists
    const existingWorksheet = await (prisma as any).worksheet.findUnique({
      where: { id }
    });

    if (!existingWorksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Prepare update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (visibility !== undefined) updateData.visibility = visibility;
    if (tags !== undefined) updateData.tags = tags ? JSON.stringify(tags) : null;
    if (category !== undefined) updateData.category = category;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (allowComments !== undefined) updateData.allowComments = allowComments;
    if (allowExport !== undefined) updateData.allowExport = allowExport;
    if (isTemplate !== undefined) updateData.isTemplate = isTemplate;
    if (templateCategory !== undefined) updateData.templateCategory = templateCategory;

    const worksheet = await (prisma as any).worksheet.update({
      where: { id },
      data: updateData,
      include: {
        sheets: {
          select: {
            id: true,
            name: true,
            index: true
          }
        },
        collaborators: {
          select: {
            id: true,
            userId: true,
            userName: true,
            role: true,
            status: true
          }
        }
      }
    });

    // Create audit log
    if (updatedBy && updatedByName) {
      await (prisma as any).worksheetAudit.create({
        data: {
          worksheetId: id,
          action: 'UPDATE_WORKSHEET',
          entity: 'WORKSHEET',
          entityId: id,
          userId: updatedBy,
          userName: updatedByName,
          oldValues: JSON.stringify(existingWorksheet),
          newValues: JSON.stringify(updateData)
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Worksheet başarıyla güncellendi',
      data: worksheet
    });

  } catch (error) {
    console.error('PUT /api/worksheets/[id] error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet güncellenirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/worksheets/[id] - Worksheet sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const userName = searchParams.get('userName');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gerekli' },
        { status: 400 }
      );
    }

    // Check if worksheet exists
    const existingWorksheet = await (prisma as any).worksheet.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            sheets: true,
            collaborators: true,
            versions: true
          }
        }
      }
    });

    if (!existingWorksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Create final audit log before deletion
    if (userId && userName) {
      await (prisma as any).worksheetAudit.create({
        data: {
          worksheetId: id,
          action: 'DELETE_WORKSHEET',
          entity: 'WORKSHEET',
          entityId: id,
          userId,
          userName,
          oldValues: JSON.stringify({
            name: existingWorksheet.name,
            status: existingWorksheet.status,
            sheetsCount: existingWorksheet._count.sheets,
            collaboratorsCount: existingWorksheet._count.collaborators
          })
        }
      });
    }

    // Delete worksheet (cascade will handle related records)
    await (prisma as any).worksheet.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Worksheet başarıyla silindi'
    });

  } catch (error) {
    console.error('DELETE /api/worksheets/[id] error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet silinirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}