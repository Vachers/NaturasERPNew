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

    // Get worksheets with pagination
    const [worksheets, total] = await Promise.all([
      (prisma as any).worksheet.findMany({
        where,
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
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' }
      }),
      (prisma as any).worksheet.count({ where })
    ]);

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
      createdBy,
      createdByName,
      isPublic = false,
      allowComments = true,
      allowExport = true,
      isTemplate = false,
      templateCategory
    } = body;

    // Validate required fields
    if (!name || !createdBy || !createdByName) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Gerekli alanlar eksik: name, createdBy, createdByName' 
        },
        { status: 400 }
      );
    }

    // Create worksheet with default sheet
    const worksheet = await (prisma as any).worksheet.create({
      data: {
        name,
        description,
        status: status as any,
        visibility: visibility as any,
        tags: tags ? JSON.stringify(tags) : null,
        category,
        createdBy,
        createdByName,
        isPublic,
        allowComments,
        allowExport,
        isTemplate,
        templateCategory,
        lastAccessedAt: new Date(),
        lastSavedAt: new Date(),
        sheets: {
          create: {
            name: 'Sheet1',
            index: 0,
            rowCount: 100,
            columnCount: 26,
            isActive: true
          }
        }
      },
      include: {
        sheets: true,
        collaborators: true,
        _count: {
          select: {
            sheets: true,
            collaborators: true
          }
        }
      }
    });

    // Create initial version
    await (prisma as any).worksheetVersion.create({
      data: {
        worksheetId: worksheet.id,
        versionNumber: 1,
        versionName: 'Initial Version',
        versionType: 'MANUAL_SAVE',
        changeDescription: 'Worksheet oluşturuldu',
        changedBy: createdBy,
        changedByName: createdByName,
        changeCount: 1,
        isActive: true,
        sheetData: JSON.stringify({
          sheets: worksheet.sheets.map(sheet => ({
            id: sheet.id,
            name: sheet.name,
            index: sheet.index,
            rowCount: sheet.rowCount,
            columnCount: sheet.columnCount
          }))
        }),
        formulaData: JSON.stringify([]),
        formatData: JSON.stringify([])
      }
    });

    // Create audit log
    await (prisma as any).worksheetAudit.create({
      data: {
        worksheetId: worksheet.id,
        action: 'CREATE_WORKSHEET',
        entity: 'WORKSHEET',
        entityId: worksheet.id,
        userId: createdBy,
        userName: createdByName,
        newValues: JSON.stringify({
          name: worksheet.name,
          status: worksheet.status,
          visibility: worksheet.visibility
        })
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Worksheet başarıyla oluşturuldu',
      data: worksheet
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