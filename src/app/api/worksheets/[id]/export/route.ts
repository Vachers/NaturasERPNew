import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ExcelProcessor, ExcelExportOptions } from '@/lib/worksheet/excel-processor';

// GET /api/worksheets/[id]/export - Worksheet export et
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    
    const format = (searchParams.get('format') || 'xlsx') as 'xlsx' | 'csv' | 'json';
    const includeFormulas = searchParams.get('includeFormulas') !== 'false';
    const includeFormats = searchParams.get('includeFormats') !== 'false';
    const sheetNames = searchParams.get('sheetNames')?.split(',');
    const compression = searchParams.get('compression') !== 'false';

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gereklidir' },
        { status: 400 }
      );
    }

    // Get worksheet data
    const worksheet = await prisma.worksheet.findUnique({
      where: { id },
      include: {
        sheets: {
          include: {
            cells: {
              orderBy: [{ row: 'asc' }, { column: 'asc' }]
            }
          },
          orderBy: { index: 'asc' }
        }
      }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    // Transform to export format
    const exportData = {
      name: worksheet.name,
      description: worksheet.description,
      sheets: worksheet.sheets.map(sheet => ({
        name: sheet.name,
        index: sheet.index,
        rowCount: sheet.rowCount,
        columnCount: sheet.columnCount,
        isActive: sheet.isActive,
        cells: sheet.cells.map(cell => ({
          address: cell.address,
          row: cell.row,
          column: cell.column,
          rawValue: cell.rawValue,
          displayValue: cell.displayValue,
          dataType: cell.dataType,
          hasFormula: cell.hasFormula,
          formula: cell.formula
        }))
      }))
    };

    const exportOptions: ExcelExportOptions = {
      format,
      includeFormulas,
      includeFormats,
      sheetNames,
      compression
    };

    // Export to requested format
    const blob = await ExcelProcessor.exportToExcel(exportData, exportOptions);
    const buffer = await blob.arrayBuffer();

    // Create audit log
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: id,
        action: 'EXPORT_WORKSHEET',
        entity: 'WORKSHEET',
        entityId: id,
        userId: 'current-user',
        userName: 'Current User',
        changeSet: JSON.stringify({
          exportFormat: format,
          fileSize: buffer.byteLength,
          sheetsExported: sheetNames ? sheetNames.length : worksheet.sheets.length,
          exportOptions: exportOptions
        })
      }
    });

    // Set appropriate headers
    let contentType: string;
    let fileExtension: string;
    
    switch (format) {
      case 'csv':
        contentType = 'text/csv';
        fileExtension = 'csv';
        break;
      case 'json':
        contentType = 'application/json';
        fileExtension = 'json';
        break;
      case 'xlsx':
      default:
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        fileExtension = 'xlsx';
        break;
    }

    const fileName = `${worksheet.name}.${fileExtension}`;

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': buffer.byteLength.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });

  } catch (error) {
    console.error('Worksheet export error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Export işlemi sırasında hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// POST /api/worksheets/[id]/export - Advanced export with options
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const {
      format = 'xlsx',
      includeFormulas = true,
      includeFormats = true,
      sheetNames,
      dateFormat,
      compression = true,
      userId = 'current-user'
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID gereklidir' },
        { status: 400 }
      );
    }

    // Get worksheet with selected sheets only
    const whereClause: any = { worksheetId: id };
    if (sheetNames && Array.isArray(sheetNames) && sheetNames.length > 0) {
      whereClause.name = { in: sheetNames };
    }

    const worksheet = await prisma.worksheet.findUnique({
      where: { id },
      include: {
        sheets: {
          where: whereClause,
          include: {
            cells: {
              orderBy: [{ row: 'asc' }, { column: 'asc' }]
            }
          },
          orderBy: { index: 'asc' }
        }
      }
    });

    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: 'Worksheet bulunamadı' },
        { status: 404 }
      );
    }

    if (worksheet.sheets.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Export için geçerli sheet bulunamadı' },
        { status: 400 }
      );
    }

    // Transform data
    const exportData = {
      name: worksheet.name,
      description: worksheet.description,
      sheets: worksheet.sheets.map(sheet => ({
        name: sheet.name,
        index: sheet.index,
        rowCount: sheet.rowCount,
        columnCount: sheet.columnCount,
        isActive: sheet.isActive,
        cells: sheet.cells.map(cell => ({
          address: cell.address,
          row: cell.row,
          column: cell.column,
          rawValue: cell.rawValue,
          displayValue: cell.displayValue,
          dataType: cell.dataType,
          hasFormula: cell.hasFormula,
          formula: cell.formula
        }))
      }))
    };

    const exportOptions: ExcelExportOptions = {
      format,
      includeFormulas,
      includeFormats,
      sheetNames,
      dateFormat,
      compression
    };

    // Export file
    const blob = await ExcelProcessor.exportToExcel(exportData, exportOptions);
    const buffer = await blob.arrayBuffer();

    // Create audit log
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: id,
        action: 'EXPORT_WORKSHEET',
        entity: 'WORKSHEET',
        entityId: id,
        userId: userId,
        userName: 'Current User',
        changeSet: JSON.stringify({
          exportType: 'advanced',
          exportFormat: format,
          fileSize: buffer.byteLength,
          sheetsExported: worksheet.sheets.length,
          cellsExported: worksheet.sheets.reduce((total, sheet) => total + sheet.cells.length, 0),
          exportOptions: exportOptions
        }),
        affectedCellCount: worksheet.sheets.reduce((total, sheet) => total + sheet.cells.length, 0)
      }
    });

    // Return as base64 for API response
    const base64Data = Buffer.from(buffer).toString('base64');

    return NextResponse.json({
      success: true,
      data: {
        fileName: `${worksheet.name}.${format}`,
        fileSize: buffer.byteLength,
        format: format,
        base64Data: base64Data,
        exportStats: {
          sheetsExported: worksheet.sheets.length,
          cellsExported: worksheet.sheets.reduce((total, sheet) => total + sheet.cells.length, 0),
          fileSize: buffer.byteLength
        }
      },
      message: `Worksheet başarıyla ${format.toUpperCase()} formatında export edildi`
    });

  } catch (error) {
    console.error('Advanced worksheet export error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Advanced export işlemi sırasında hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}