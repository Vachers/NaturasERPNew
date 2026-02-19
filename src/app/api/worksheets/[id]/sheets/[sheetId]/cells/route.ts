import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '@/lib/db-direct';

// GET /api/worksheets/[id]/sheets/[sheetId]/cells - Belirtilen aralıktaki hücreleri getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sheetId: string }> }
) {
  const client = await getDbClient();
  try {
    const { id, sheetId } = await params;
    const searchParams = request.nextUrl.searchParams;

    const range = searchParams.get('range');
    const startRow = parseInt(searchParams.get('startRow') || '1');
    const endRow = parseInt(searchParams.get('endRow') || '100');
    const startColumn = parseInt(searchParams.get('startColumn') || '1');
    const endColumn = parseInt(searchParams.get('endColumn') || '26');
    const includeEmpty = searchParams.get('includeEmpty') === 'true';

    if (!id || !sheetId) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Worksheet ID ve Sheet ID gerekli' }, { status: 400 });
    }

    // Verify sheet exists
    const sheetRes = await client.query(
      'SELECT * FROM "WorksheetSheet" WHERE id = $1 AND "worksheetId" = $2 LIMIT 1',
      [sheetId, id]
    );
    if (sheetRes.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Sheet bulunamadı' }, { status: 404 });
    }

    let sRow = startRow, eRow = endRow, sCol = startColumn, eCol = endColumn;
    if (range) {
      const rangeMatch = range.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);
      if (rangeMatch) {
        sCol = columnToNumber(rangeMatch[1]);
        sRow = parseInt(rangeMatch[2]);
        eCol = columnToNumber(rangeMatch[3]);
        eRow = parseInt(rangeMatch[4]);
      }
    }

    let query = `SELECT * FROM "WorksheetCell" WHERE "sheetId" = $1 AND row >= $2 AND row <= $3 AND "column" >= $4 AND "column" <= $5`;
    const queryParams: any[] = [sheetId, sRow, eRow, sCol, eCol];

    if (!includeEmpty) {
      query += ` AND ("rawValue" IS NOT NULL OR formula IS NOT NULL OR "formatId" IS NOT NULL)`;
    }
    query += ` ORDER BY row ASC, "column" ASC`;

    const cellsRes = await client.query(query, queryParams);
    const cells = cellsRes.rows;

    const cellGrid: any = {};
    cells.forEach((cell: any) => {
      const address = cell.address || numberToColumn(cell.column) + cell.row;
      cellGrid[address] = { ...cell, position: { row: cell.row, column: cell.column } };
    });

    await client.end();
    return NextResponse.json({
      success: true,
      data: {
        cells: cellGrid,
        meta: {
          sheetId,
          range: range || `${numberToColumn(sCol)}${sRow}:${numberToColumn(eCol)}${eRow}`,
          count: cells.length,
          hasFormulas: cells.some((c: any) => c.hasFormula),
          hasFormatting: cells.some((c: any) => c.formatId)
        }
      }
    });
  } catch (error) {
    await client.end();
    console.error('GET cells error:', error);
    return NextResponse.json(
      { success: false, error: 'Hücreler getirilirken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' },
      { status: 500 }
    );
  }
}

// POST /api/worksheets/[id]/sheets/[sheetId]/cells - Batch hücre güncellemesi
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sheetId: string }> }
) {
  const client = await getDbClient();
  try {
    const { id, sheetId } = await params;
    const body = await request.json();
    const { operations, userId, userName, autoSave = true, calculateFormulas = true } = body;

    if (!id || !sheetId) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Worksheet ID ve Sheet ID gerekli' }, { status: 400 });
    }
    if (!operations || !Array.isArray(operations)) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Operations array gerekli' }, { status: 400 });
    }

    // Verify sheet exists
    const sheetRes = await client.query(
      'SELECT * FROM "WorksheetSheet" WHERE id = $1 AND "worksheetId" = $2 LIMIT 1',
      [sheetId, id]
    );
    if (sheetRes.rows.length === 0) {
      await client.end();
      return NextResponse.json({ success: false, error: 'Sheet bulunamadı' }, { status: 404 });
    }
    const sheet = sheetRes.rows[0];

    const results: any[] = [];
    const affectedCells: string[] = [];

    for (const operation of operations) {
      try {
        const result = await processCellOperation(client, sheetId, operation, userId);
        results.push(result);
        if (result.success && result.address) {
          affectedCells.push(result.address);
        }
      } catch (error) {
        results.push({ success: false, error: error instanceof Error ? error.message : 'Unknown error', operation });
      }
    }

    // Update worksheet last saved time if auto-save enabled
    if (autoSave) {
      await client.query('UPDATE "Worksheet" SET "lastSavedAt" = NOW() WHERE id = $1', [id]);
    }

    // Create audit log
    if (userId && userName && results.some(r => r.success)) {
      await client.query(
        `INSERT INTO "WorksheetAudit" (id, "worksheetId", action, entity, "userId", "userName", "sheetName", "affectedCellCount", "newValues", "createdAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
        [id, 'UPDATE_CELL', 'CELL_RANGE', userId, userName, sheet.name, affectedCells.length,
         JSON.stringify({ operations: operations.length, affectedCells, hasFormulas: operations.some((op: any) => op.formula) })]
      );
    }

    const successCount = results.filter(r => r.success).length;
    const errorCount = results.length - successCount;

    await client.end();
    return NextResponse.json({
      success: errorCount === 0,
      message: `${successCount} hücre başarıyla güncellendi${errorCount > 0 ? `, ${errorCount} hata` : ''}`,
      data: {
        results,
        affected: affectedCells,
        calculations: { calculated: [], errors: [] },
        stats: { total: operations.length, success: successCount, errors: errorCount }
      }
    });
  } catch (error) {
    await client.end();
    console.error('POST cells batch error:', error);
    return NextResponse.json(
      { success: false, error: 'Hücreler güncellenirken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' },
      { status: 500 }
    );
  }
}

// Helper: process individual cell operation
async function processCellOperation(client: any, sheetId: string, operation: any, userId?: string) {
  const { type, address, row, column, value, formula, formatId, dataType } = operation;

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

  if (type === 'DELETE') {
    await client.query('DELETE FROM "WorksheetCell" WHERE "sheetId" = $1 AND row = $2 AND "column" = $3', [sheetId, cellRow, cellColumn]);
    return { success: true, action: 'deleted', address: cellAddress };
  }

  // Check if cell exists
  const existingRes = await client.query(
    'SELECT id FROM "WorksheetCell" WHERE "sheetId" = $1 AND row = $2 AND "column" = $3 LIMIT 1',
    [sheetId, cellRow, cellColumn]
  );

  const hasFormula = !!formula;
  const calculatedValue = formula ? await calculateFormula(formula) : null;

  if (existingRes.rows.length > 0) {
    // Update
    const sets: string[] = [];
    const vals: any[] = [];
    let idx = 1;

    if (value !== undefined) { sets.push(`"rawValue" = $${idx}`, `"displayValue" = $${idx}`); vals.push(value); idx++; }
    if (formula) { sets.push(`formula = $${idx}`); vals.push(formula); idx++; sets.push(`"hasFormula" = true`); sets.push(`"calculatedValue" = $${idx}`); vals.push(calculatedValue); idx++; }
    if (formatId) { sets.push(`"formatId" = $${idx}`); vals.push(formatId); idx++; }
    if (dataType) { sets.push(`"dataType" = $${idx}`); vals.push(dataType); idx++; }
    if (userId) { sets.push(`"lastModifiedBy" = $${idx}`); vals.push(userId); idx++; }
    sets.push(`"lastModifiedAt" = NOW()`);

    if (sets.length > 0) {
      vals.push(existingRes.rows[0].id);
      await client.query(`UPDATE "WorksheetCell" SET ${sets.join(', ')} WHERE id = $${idx}`, vals);
    }
    return { success: true, action: 'updated', address: cellAddress, cellId: existingRes.rows[0].id };
  } else {
    // Insert
    const res = await client.query(
      `INSERT INTO "WorksheetCell" (id, "sheetId", row, "column", address, "rawValue", "displayValue", "dataType", "hasFormula", formula, "calculatedValue", "formatId", "lastModifiedBy", "lastModifiedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10, $11, NOW()) RETURNING id`,
      [sheetId, cellRow, cellColumn, cellAddress, value || null, dataType || 'TEXT', hasFormula, formula || null, calculatedValue, formatId || null, userId || null]
    );
    return { success: true, action: 'created', address: cellAddress, cellId: res.rows[0].id };
  }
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
  return { row: parseInt(match[2]), column: columnToNumber(match[1]) };
}

async function calculateFormula(formula: string): Promise<string> {
  try {
    if (formula.startsWith('=')) {
      const expression = formula.slice(1);
      if (/^[\d+\-*/().]+$/.test(expression)) {
        const result = eval(expression);
        return result.toString();
      }
      if (expression.startsWith('SUM(')) return '0';
    }
    return formula;
  } catch { return '#ERROR!'; }
}
