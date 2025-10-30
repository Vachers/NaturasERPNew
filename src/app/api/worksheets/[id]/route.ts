import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/worksheets/[id] - Tek worksheet getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gereklidir' },
        { status: 400 }
      );
    }

    const worksheet = await prisma.worksheet.findUnique({
      where: { id },
      include: {
        sheets: {
          orderBy: { index: 'asc' },
          include: {
            cells: {
              orderBy: [{ row: 'asc' }, { column: 'asc' }],
              include: {
                cellFormat: true,
                formulaRef: true
              }
            },
            comments: {
              orderBy: { createdAt: 'desc' },
              include: {
                replies: true
              }
            }
          }
        },
        collaborators: {
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'asc' }
        },
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 10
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

    return NextResponse.json({
      success: true,
      data: worksheet
    });

  } catch (error) {
    console.error('GET /api/worksheets/[id] error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Worksheet alınırken bir hata oluştu',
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
        { success: false, error: 'Worksheet ID gereklidir' },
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
      gridData
    } = body;

    // Check if worksheet exists
    const existingWorksheet = await prisma.worksheet.findUnique({
      where: { id },
      include: { sheets: true }
    });

    if (!existingWorksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Update worksheet data
    const updatedWorksheet = await prisma.worksheet.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(status && { status }),
        ...(visibility && { visibility }),
        ...(tags && { tags: JSON.stringify(tags) }),
        ...(category && { category }),
        ...(isPublic !== undefined && { isPublic }),
        ...(allowComments !== undefined && { allowComments }),
        ...(allowExport !== undefined && { allowExport }),
        lastSavedAt: new Date()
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

    // If gridData is provided, update cell data (simplified)
    if (gridData && Array.isArray(gridData)) {
      // This is a simplified implementation
      // In production, you'd want to batch update cells efficiently
      const firstSheet = existingWorksheet.sheets[0];
      if (firstSheet) {
        // Clear existing cells (simplified - in production use better strategy)
        await prisma.worksheetCell.deleteMany({
          where: { sheetId: firstSheet.id }
        });

        // Insert new cells with data
        const cellsToCreate: any[] = [];
        for (let row = 0; row < gridData.length; row++) {
          const rowData = gridData[row];
          if (Array.isArray(rowData)) {
            for (let col = 0; col < rowData.length; col++) {
              const cellData = rowData[col];
              if (cellData && (cellData.value || cellData.formula)) {
                const columnLabel = String.fromCharCode(65 + col); // A, B, C...
                cellsToCreate.push({
                  sheetId: firstSheet.id,
                  row: row,
                  column: col,
                  address: `${columnLabel}${row + 1}`,
                  rawValue: cellData.value || '',
                  displayValue: cellData.value || cellData.formula || '',
                  dataType: cellData.formula ? 'FORMULA' : 'TEXT',
                  hasFormula: !!cellData.formula,
                  formula: cellData.formula || null,
                  lastModifiedBy: 'system',
                  lastModifiedAt: new Date()
                });
              }
            }
          }
        }

        // Batch create cells
        if (cellsToCreate.length > 0) {
          await prisma.worksheetCell.createMany({
            data: cellsToCreate
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: updatedWorksheet,
      message: 'Worksheet başarıyla güncellendi'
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

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gereklidir' },
        { status: 400 }
      );
    }

    // Check if worksheet exists
    const worksheet = await prisma.worksheet.findUnique({
      where: { id }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Delete worksheet (cascade will handle related data)
    await prisma.worksheet.delete({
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