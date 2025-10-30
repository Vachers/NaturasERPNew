import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ExcelProcessor, ExcelImportResult } from '@/lib/worksheet/excel-processor';

// POST /api/worksheets/import - Excel dosyası import et
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string || 'current-user';
    const userName = formData.get('userName') as string || 'Kullanıcı';

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'Dosya seçilmelidir' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = ExcelProcessor.validateExcelFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Dosya geçersiz', 
          details: validation.errors 
        },
        { status: 400 }
      );
    }

    // Import Excel file
    const importResult: ExcelImportResult = await ExcelProcessor.importExcelFile(file);

    if (importResult.errors.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Import sırasında hatalar oluştu', 
          details: importResult.errors,
          warnings: importResult.warnings 
        },
        { status: 400 }
      );
    }

    // Create worksheet in database
    const worksheet = await prisma.worksheet.create({
      data: {
        name: importResult.worksheetData.name,
        description: importResult.worksheetData.description,
        status: 'DRAFT',
        visibility: 'PRIVATE',
        createdBy: userId,
        createdByName: userName,
        isPublic: false,
        allowComments: true,
        allowExport: true,
        sheets: {
          create: importResult.worksheetData.sheets.map(sheet => ({
            name: sheet.name,
            index: sheet.index,
            rowCount: sheet.rowCount,
            columnCount: sheet.columnCount,
            isActive: sheet.isActive || false,
            cells: {
              create: sheet.cells.map(cell => ({
                row: cell.row,
                column: cell.column,
                address: cell.address,
                rawValue: String(cell.rawValue || ''),
                displayValue: cell.displayValue,
                dataType: cell.dataType,
                hasFormula: cell.hasFormula,
                formula: cell.formula,
                lastModifiedBy: userId,
                lastModifiedAt: new Date()
              }))
            }
          }))
        }
      },
      include: {
        sheets: {
          include: {
            _count: {
              select: { cells: true }
            }
          }
        },
        _count: {
          select: {
            sheets: true,
            collaborators: true
          }
        }
      }
    });

    // Create audit log
    await prisma.worksheetAudit.create({
      data: {
        worksheetId: worksheet.id,
        action: 'IMPORT_WORKSHEET',
        entity: 'WORKSHEET',
        entityId: worksheet.id,
        userId: userId,
        userName: userName,
        changeSet: JSON.stringify({
          originalFileName: file.name,
          fileSize: file.size,
          totalSheets: importResult.stats.totalSheets,
          totalCells: importResult.stats.totalCells,
          totalFormulas: importResult.stats.totalFormulas,
          warnings: importResult.warnings
        }),
        affectedCellCount: importResult.stats.totalCells
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        worksheet: {
          id: worksheet.id,
          name: worksheet.name,
          description: worksheet.description,
          status: worksheet.status,
          createdAt: worksheet.createdAt,
          sheetsCount: worksheet._count.sheets
        },
        importStats: importResult.stats,
        warnings: importResult.warnings
      },
      message: `Excel dosyası başarıyla import edildi. ${importResult.stats.totalSheets} sayfa, ${importResult.stats.totalCells} hücre işlendi.`
    }, { status: 201 });

  } catch (error) {
    console.error('Excel import error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Import işlemi sırasında hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// GET /api/worksheets/import/sample - Örnek Excel dosyası oluştur
export async function GET() {
  try {
    const sampleBlob = ExcelProcessor.createSampleExcel();
    const buffer = await sampleBlob.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="ornek-excel.xlsx"',
        'Content-Length': buffer.byteLength.toString()
      }
    });

  } catch (error) {
    console.error('Sample Excel creation error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Örnek dosya oluşturulamadı',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}