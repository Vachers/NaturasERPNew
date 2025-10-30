import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/worksheets/[id]/sheets/[sheetId]/cells - Belirtilen aralıktaki hücreleri getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sheetId: string }> }
) {
  try {
    const { id, sheetId } = await params;
    const searchParams = request.nextUrl.searchParams;
    
    // Query parameters
    const range = searchParams.get('range'); // A1:Z100
    const startRow = parseInt(searchParams.get('startRow') || '1');
    const endRow = parseInt(searchParams.get('endRow') || '100');
    const startColumn = parseInt(searchParams.get('startColumn') || '1');
    const endColumn = parseInt(searchParams.get('endColumn') || '26');
    const includeEmpty = searchParams.get('includeEmpty') === 'true';
    
    if (!id || !sheetId) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID ve Sheet ID gerekli' },
        { status: 400 }
      );
    }

    // Verify worksheet and sheet exist
    const sheet = await (prisma as any).worksheetSheet.findFirst({
      where: {
        id: sheetId,
        worksheetId: id
      }
    });

    if (!sheet) {
      return NextResponse.json(
        { success: false, error: 'Sheet bulunamadı' },
        { status: 404 }
      );
    }

    // Build where condition based on range or coordinates
    let where: any = { sheetId };
    
    if (range) {
      // Parse Excel range (A1:Z100)
      const rangeMatch = range.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);
      if (rangeMatch) {
        const [, startCol, startRowStr, endCol, endRowStr] = rangeMatch;
        const startColumnIndex = columnToNumber(startCol);
        const endColumnIndex = columnToNumber(endCol);
        
        where.AND = [
          { row: { gte: parseInt(startRowStr), lte: parseInt(endRowStr) } },
          { column: { gte: startColumnIndex, lte: endColumnIndex } }
        ];
      }
    } else {
      // Use coordinate ranges
      where.AND = [
        { row: { gte: startRow, lte: endRow } },
        { column: { gte: startColumn, lte: endColumn } }
      ];
    }

    // Add condition to exclude empty cells if requested
    if (!includeEmpty) {
      where.AND.push({
        OR: [
          { rawValue: { not: null } },
          { formula: { not: null } },
          { formatId: { not: null } }
        ]
      });
    }

    const cells = await (prisma as any).worksheetCell.findMany({
      where,
      include: {
        cellFormat: true,
        formulaRef: true,
        comments: {
          where: { isResolved: false },
          take: 5
        }
      },
      orderBy: [
        { row: 'asc' },
        { column: 'asc' }
      ]
    });

    // Convert to grid format for easier frontend consumption
    const cellGrid: any = {};
    cells.forEach((cell: any) => {
      const address = cell.address || numberToColumn(cell.column) + cell.row;
      cellGrid[address] = {
        ...cell,
        position: { row: cell.row, column: cell.column }
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        cells: cellGrid,
        meta: {
          sheetId,
          range: range || `${numberToColumn(startColumn)}${startRow}:${numberToColumn(endColumn)}${endRow}`,
          count: cells.length,
          hasFormulas: cells.some((c: any) => c.hasFormula),
          hasFormatting: cells.some((c: any) => c.formatId)
        }
      }
    });

  } catch (error) {
    console.error('GET cells error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Hücreler getirilirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// POST /api/worksheets/[id]/sheets/[sheetId]/cells - Batch hücre güncellemesi
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sheetId: string }> }
) {
  try {
    const { id, sheetId } = await params;
    const body = await request.json();
    
    const { 
      operations, // Array of cell operations
      userId,
      userName,
      autoSave = true,
      calculateFormulas = true
    } = body;

    if (!id || !sheetId) {
      return NextResponse.json(
        { success: false, error: 'Worksheet ID ve Sheet ID gerekli' },
        { status: 400 }
      );
    }

    if (!operations || !Array.isArray(operations)) {
      return NextResponse.json(
        { success: false, error: 'Operations array gerekli' },
        { status: 400 }
      );
    }

    // Verify sheet exists
    const sheet = await (prisma as any).worksheetSheet.findFirst({
      where: {
        id: sheetId,
        worksheetId: id
      }
    });

    if (!sheet) {
      return NextResponse.json(
        { success: false, error: 'Sheet bulunamadı' },
        { status: 404 }
      );
    }

    const results: any[] = [];
    const affectedCells: string[] = [];

    // Process each operation
    for (const operation of operations) {
      try {
        const result = await processCellOperation(sheetId, operation, userId);
        results.push(result);
        if (result.success && result.address) {
          affectedCells.push(result.address);
        }
      } catch (error) {
        results.push({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          operation
        });
      }
    }

    // Calculate formulas if requested
    let calculationResults: any = null;
    if (calculateFormulas && affectedCells.length > 0) {
      try {
        calculationResults = await calculateDependentFormulas(sheetId, affectedCells);
      } catch (error) {
        console.warn('Formula calculation failed:', error);
        calculationResults = { calculated: [], errors: [] };
      }
    }

    // Update worksheet last saved time if auto-save enabled
    if (autoSave) {
      await (prisma as any).worksheet.update({
        where: { id },
        data: { lastSavedAt: new Date() }
      });
    }

    // Create audit log for batch operation
    if (userId && userName && results.some(r => r.success)) {
      await (prisma as any).worksheetAudit.create({
        data: {
          worksheetId: id,
          action: 'UPDATE_CELL',
          entity: 'CELL_RANGE',
          userId,
          userName,
          sheetName: sheet.name,
          affectedCellCount: affectedCells.length,
          newValues: JSON.stringify({
            operations: operations.length,
            affectedCells,
            hasFormulas: operations.some((op: any) => op.formula)
          })
        }
      });
    }

    const successCount = results.filter(r => r.success).length;
    const errorCount = results.length - successCount;

    return NextResponse.json({
      success: errorCount === 0,
      message: `${successCount} hücre başarıyla güncellendi${errorCount > 0 ? `, ${errorCount} hata` : ''}`,
      data: {
        results,
        affected: affectedCells,
        calculations: calculationResults,
        stats: {
          total: operations.length,
          success: successCount,
          errors: errorCount
        }
      }
    });

  } catch (error) {
    console.error('POST cells batch error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Hücreler güncellenirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Bilinmeyen hata'
      },
      { status: 500 }
    );
  }
}

// Helper function to process individual cell operation
async function processCellOperation(sheetId: string, operation: any, userId?: string) {
  const { type, address, row, column, value, formula, formatId, dataType } = operation;

  // Determine cell position
  let cellRow = row;
  let cellColumn = column;
  let cellAddress = address;

  if (address && !cellRow && !cellColumn) {
    const parsed = parseAddress(address);
    cellRow = parsed.row;
    cellColumn = parsed.column;
  } else if (cellRow && cellColumn && !cellAddress) {
    cellAddress = numberToColumn(cellColumn) + cellRow;
  }

  if (!cellRow || !cellColumn || !cellAddress) {
    throw new Error('Invalid cell position');
  }

  const cellData: any = {
    sheetId,
    row: cellRow,
    column: cellColumn,
    address: cellAddress
  };

  if (type === 'DELETE') {
    // Delete cell
    await (prisma as any).worksheetCell.deleteMany({
      where: { sheetId, row: cellRow, column: cellColumn }
    });
    return { success: true, action: 'deleted', address: cellAddress };
  }

  // Prepare cell data for create/update
  if (value !== undefined) {
    cellData.rawValue = value;
    cellData.displayValue = value; // Will be formatted later
  }
  
  if (formula) {
    cellData.formula = formula;
    cellData.hasFormula = true;
    // Calculate formula result here (simplified)
    cellData.calculatedValue = await calculateFormula(formula);
  }

  if (formatId) {
    cellData.formatId = formatId;
  }

  if (dataType) {
    cellData.dataType = dataType;
  }

  if (userId) {
    cellData.lastModifiedBy = userId;
    cellData.lastModifiedAt = new Date();
  }

  // Upsert cell
  const cell = await (prisma as any).worksheetCell.upsert({
    where: {
      sheetId_row_column: {
        sheetId,
        row: cellRow,
        column: cellColumn
      }
    },
    create: cellData,
    update: cellData
  });

  return { 
    success: true, 
    action: 'updated', 
    address: cellAddress, 
    cellId: cell.id 
  };
}

// Helper functions
function columnToNumber(column: string): number {
  let result = 0;
  for (let i = 0; i < column.length; i++) {
    result = result * 26 + (column.charCodeAt(i) - 'A'.charCodeAt(0) + 1);
  }
  return result;
}

function numberToColumn(num: number): string {
  let result = '';
  while (num > 0) {
    num--;
    result = String.fromCharCode((num % 26) + 'A'.charCodeAt(0)) + result;
    num = Math.floor(num / 26);
  }
  return result;
}

function parseAddress(address: string): { row: number; column: number } {
  const match = address.match(/^([A-Z]+)(\d+)$/);
  if (!match) throw new Error('Invalid address format');
  
  const [, col, rowStr] = match;
  return {
    row: parseInt(rowStr),
    column: columnToNumber(col)
  };
}

// Simplified formula calculation (will be enhanced)
async function calculateFormula(formula: string): Promise<string> {
  try {
    // Basic formula evaluation - will be replaced with proper engine
    if (formula.startsWith('=')) {
      const expression = formula.slice(1);
      
      // Handle basic math operations
      if (/^[\d+\-*/().]+$/.test(expression)) {
        const result = eval(expression);
        return result.toString();
      }
      
      // Handle SUM function
      if (expression.startsWith('SUM(')) {
        // Simplified SUM implementation
        return '0';
      }
    }
    
    return formula;
  } catch (error) {
    return '#ERROR!';
  }
}

// Calculate dependent formulas (placeholder)
async function calculateDependentFormulas(sheetId: string, affectedCells: string[]) {
  // This will find cells that reference the affected cells and recalculate them
  // For now, return empty result
  return {
    calculated: [],
    errors: []
  };
}