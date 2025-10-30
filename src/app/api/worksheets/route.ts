import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/worksheets - Liste tüm worksheets
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || null;
    const visibility = searchParams.get('visibility') || null;
    const userId = searchParams.get('userId') || '';

    const skip = (page - 1) * limit;

    // Build where condition
    const where: any = {
      AND: [
        // Search condition
        search ? {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
            { tags: { contains: search } }
          ]
        } : {},
        // Status filter
        status ? { status } : {},
        // Visibility filter
        visibility ? { visibility } : {},
        // User access filter (own worksheets or shared worksheets)
        userId ? {
          OR: [
            { createdBy: userId },
            { 
              collaborators: {
                some: {
                  userId: userId,
                  status: 'ACTIVE'
                }
              }
            },
            { isPublic: true }
          ]
        } : {}
      ]
    };

    // Real database query
    const worksheets = await prisma.worksheet.findMany({
      where,
      include: {
        sheets: {
          orderBy: { index: 'asc' },
          take: 3 // Limit sheets for performance
        },
        collaborators: {
          take: 5,
          where: { status: 'ACTIVE' }
        },
        _count: {
          select: {
            sheets: true,
            collaborators: true,
            versions: true,
            auditLogs: true
          }
        }
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit
    });

    const total = await prisma.worksheet.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return NextResponse.json({
      success: true,
      data: worksheets,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev
      }
    });

  } catch (error) {
    console.error('GET /api/worksheets error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet\'ler alınırken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// POST /api/worksheets - Yeni worksheet oluştur
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name,
      description,
      status = 'DRAFT',
      visibility = 'PRIVATE',
      tags,
      category,
      createdBy = 'system',
      createdByName = 'System User',
      isPublic = false,
      allowComments = true,
      allowExport = true,
      isTemplate = false,
      templateCategory,
      sheets
    } = body;

    // Validate required fields
    if (!name?.trim()) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Worksheet adı gereklidir' 
        },
        { status: 400 }
      );
    }

    // Create worksheet with real database operation
    const worksheet = await prisma.worksheet.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        status,
        visibility,
        tags: tags ? JSON.stringify(tags) : null,
        category,
        createdBy,
        createdByName,
        isPublic,
        allowComments,
        allowExport,
        isTemplate,
        templateCategory,
        sheets: {
          create: (sheets || [
            { 
              name: 'Sheet1', 
              index: 0, 
              rowCount: 1000, 
              columnCount: 26 
            }
          ]).map((sheet: any, index: number) => ({
            name: sheet.name || `Sheet${index + 1}`,
            index: sheet.index ?? index,
            rowCount: sheet.rowCount || 1000,
            columnCount: sheet.columnCount || 26,
            isActive: sheet.isActive !== false
          }))
        }
      },
      include: {
        sheets: {
          orderBy: { index: 'asc' }
        },
        _count: {
          select: {
            sheets: true,
            collaborators: true,
            versions: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: worksheet,
      message: 'Worksheet başarıyla oluşturuldu'
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/worksheets error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet oluşturulurken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/worksheets - Worksheet silme (bulk delete)
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { ids } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Silinecek worksheet ID\'leri gereklidir' },
        { status: 400 }
      );
    }

    // Delete worksheets (cascade will handle related data)
    const deleteResult = await prisma.worksheet.deleteMany({
      where: {
        id: { in: ids }
      }
    });

    return NextResponse.json({
      success: true,
      data: { deletedCount: deleteResult.count },
      message: `${deleteResult.count} worksheet başarıyla silindi`
    });

  } catch (error) {
    console.error('DELETE /api/worksheets error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet\'ler silinirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}