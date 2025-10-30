import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/worksheets - Liste tüm worksheets
export async function GET(request: NextRequest) {
  try {
    console.log('GET /api/worksheets started');
    
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || null;
    const visibility = searchParams.get('visibility') || null;
    const userId = searchParams.get('userId') || '';

    const skip = (page - 1) * limit;

    console.log('Query parameters:', { page, limit, search, status, visibility, userId });

    // Test database connection first
    try {
      await prisma.$connect();
      console.log('Database connection successful');
    } catch (dbError) {
      console.error('Database connection failed:', dbError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database bağlantı hatası',
          details: dbError instanceof Error ? dbError.message : 'Bilinmeyen database hatası'
        },
        { status: 500 }
      );
    }

    // Check if worksheet table exists
    try {
      const tableCheck = await prisma.$queryRaw`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'worksheets';
      `;
      console.log('Worksheet table check result:', tableCheck);
    } catch (tableError) {
      console.error('Table check failed:', tableError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Worksheet tablosu bulunamadı',
          details: tableError instanceof Error ? tableError.message : 'Tablo kontrol hatası'
        },
        { status: 500 }
      );
    }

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

    console.log('Where condition:', JSON.stringify(where, null, 2));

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

    console.log('Found worksheets:', worksheets.length);

    const total = await prisma.worksheet.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    console.log('GET /api/worksheets completed successfully');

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
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet\'ler alınırken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata',
        stack: error instanceof Error ? error.stack : null
      },
      { status: 500 }
    );
  }
}

// POST /api/worksheets - Yeni worksheet oluştur
export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/worksheets started');
    
    const body = await request.json();
    console.log('Request body:', body);
    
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
      console.log('Validation failed: name is required');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Worksheet adı gereklidir' 
        },
        { status: 400 }
      );
    }

    // Test database connection first
    try {
      await prisma.$connect();
      console.log('Database connection successful for POST');
    } catch (dbError) {
      console.error('Database connection failed for POST:', dbError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database bağlantı hatası',
          details: dbError instanceof Error ? dbError.message : 'Bilinmeyen database hatası'
        },
        { status: 500 }
      );
    }

    // Check if worksheet table exists
    try {
      const tableCheck = await prisma.$queryRaw`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'worksheets';
      `;
      console.log('Worksheet table check result for POST:', tableCheck);
    } catch (tableError) {
      console.error('Table check failed for POST:', tableError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Worksheet tablosu bulunamadı - migration gerekiyor',
          details: tableError instanceof Error ? tableError.message : 'Tablo kontrol hatası'
        },
        { status: 500 }
      );
    }

    console.log('Creating worksheet with data:', {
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
      templateCategory
    });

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

    console.log('Worksheet created successfully:', worksheet.id);

    return NextResponse.json({
      success: true,
      data: worksheet,
      message: 'Worksheet başarıyla oluşturuldu'
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/worksheets error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet oluşturulurken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata',
        stack: error instanceof Error ? error.stack : null
      },
      { status: 500 }
    );
  }
}

// DELETE /api/worksheets - Worksheet silme (bulk delete)
export async function DELETE(request: NextRequest) {
  try {
    console.log('DELETE /api/worksheets started');
    
    const body = await request.json();
    const { ids } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Silinecek worksheet ID\'leri gereklidir' },
        { status: 400 }
      );
    }

    // Test database connection first
    try {
      await prisma.$connect();
      console.log('Database connection successful for DELETE');
    } catch (dbError) {
      console.error('Database connection failed for DELETE:', dbError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database bağlantı hatası',
          details: dbError instanceof Error ? dbError.message : 'Bilinmeyen database hatası'
        },
        { status: 500 }
      );
    }

    console.log('Deleting worksheets with IDs:', ids);

    // Delete worksheets (cascade will handle related data)
    const deleteResult = await prisma.worksheet.deleteMany({
      where: {
        id: { in: ids }
      }
    });

    console.log('Delete result:', deleteResult);

    return NextResponse.json({
      success: true,
      data: { deletedCount: deleteResult.count },
      message: `${deleteResult.count} worksheet başarıyla silindi`
    });

  } catch (error) {
    console.error('DELETE /api/worksheets error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet\'ler silinirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata',
        stack: error instanceof Error ? error.stack : null
      },
      { status: 500 }
    );
  }
}