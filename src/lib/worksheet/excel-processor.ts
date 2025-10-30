// Excel file import/export functionality
import * as XLSX from 'xlsx';

export interface ExcelImportResult {
  worksheetData: {
    name: string;
    description?: string;
    sheets: ExcelSheetData[];
  };
  stats: {
    totalSheets: number;
    totalCells: number;
    totalFormulas: number;
    fileSize: number;
  };
  warnings: string[];
  errors: string[];
}

export interface ExcelSheetData {
  name: string;
  index: number;
  rowCount: number;
  columnCount: number;
  cells: ExcelCellData[];
  isActive?: boolean;
}

export interface ExcelCellData {
  address: string;
  row: number;
  column: number;
  rawValue: any;
  displayValue: string;
  dataType: 'TEXT' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'FORMULA' | 'ERROR';
  hasFormula: boolean;
  formula?: string;
  format?: {
    numberFormat?: string;
    fontFamily?: string;
    fontSize?: number;
    fontBold?: boolean;
    fontItalic?: boolean;
    fontColor?: string;
    backgroundColor?: string;
    textAlign?: 'left' | 'center' | 'right';
    verticalAlign?: 'top' | 'middle' | 'bottom';
    border?: {
      top?: boolean;
      right?: boolean;
      bottom?: boolean;
      left?: boolean;
    };
  };
}

export interface ExcelExportOptions {
  format: 'xlsx' | 'csv' | 'json';
  includeFormulas: boolean;
  includeFormats: boolean;
  sheetNames?: string[];
  dateFormat?: string;
  compression?: boolean;
}

export class ExcelProcessor {
  
  // Import Excel file
  static async importExcelFile(file: File): Promise<ExcelImportResult> {
    const warnings: string[] = [];
    const errors: string[] = [];
    
    try {
      // Read file as array buffer
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { 
        type: 'array',
        cellFormula: true,
        cellStyles: true,
        cellNF: true,
        cellDates: true,
        dateNF: 'yyyy-mm-dd'
      });

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('Excel dosyası boş veya geçersiz');
      }

      const sheets: ExcelSheetData[] = [];
      let totalCells = 0;
      let totalFormulas = 0;

      // Process each sheet
      workbook.SheetNames.forEach((sheetName, index) => {
        try {
          const worksheet = workbook.Sheets[sheetName];
          
          if (!worksheet) {
            warnings.push(`Sheet "${sheetName}" boş, atlanıyor`);
            return;
          }

          // Get sheet range
          const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
          const rowCount = range.e.r + 1;
          const columnCount = range.e.c + 1;

          // Limit sheet size for performance
          if (rowCount > 10000 || columnCount > 100) {
            warnings.push(`Sheet "${sheetName}" çok büyük (${rowCount}x${columnCount}), ilk 10000x100 alan işlenecek`);
          }

          const cells: ExcelCellData[] = [];

          // Process each cell
          for (let R = range.s.r; R <= Math.min(range.e.r, 9999); ++R) {
            for (let C = range.s.c; C <= Math.min(range.e.c, 99); ++C) {
              const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
              const cell = worksheet[cellAddress];

              if (!cell) continue;

              const cellData: ExcelCellData = {
                address: cellAddress,
                row: R,
                column: C,
                rawValue: cell.v,
                displayValue: cell.w || String(cell.v || ''),
                dataType: this.getCellDataType(cell),
                hasFormula: !!cell.f,
                formula: cell.f,
                format: this.extractCellFormat(cell)
              };

              cells.push(cellData);
              totalCells++;

              if (cell.f) {
                totalFormulas++;
              }
            }
          }

          sheets.push({
            name: sheetName,
            index,
            rowCount: Math.min(rowCount, 10000),
            columnCount: Math.min(columnCount, 100),
            cells,
            isActive: index === 0
          });

        } catch (sheetError) {
          errors.push(`Sheet "${sheetName}" işlenirken hata: ${sheetError instanceof Error ? sheetError.message : 'Bilinmeyen hata'}`);
        }
      });

      if (sheets.length === 0) {
        throw new Error('Hiçbir sheet işlenemedi');
      }

      return {
        worksheetData: {
          name: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
          description: `Excel dosyasından import edildi: ${file.name}`,
          sheets
        },
        stats: {
          totalSheets: sheets.length,
          totalCells,
          totalFormulas,
          fileSize: file.size
        },
        warnings,
        errors
      };

    } catch (error) {
      throw new Error(`Excel dosyası okunurken hata oluştu: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  }

  // Export worksheet to Excel
  static async exportToExcel(worksheetData: any, options: ExcelExportOptions = {
    format: 'xlsx',
    includeFormulas: true,
    includeFormats: true,
    compression: true
  }): Promise<Blob> {
    
    try {
      // Create new workbook
      const workbook = XLSX.utils.book_new();

      // Process each sheet
      for (const sheet of worksheetData.sheets) {
        if (options.sheetNames && !options.sheetNames.includes(sheet.name)) {
          continue; // Skip if not in selected sheets
        }

        // Create worksheet data
        const wsData: any[][] = [];
        
        // Initialize empty grid
        for (let row = 0; row < sheet.rowCount; row++) {
          wsData[row] = new Array(sheet.columnCount).fill('');
        }

        // Fill cells
        sheet.cells.forEach((cell: ExcelCellData) => {
          if (cell.row < sheet.rowCount && cell.column < sheet.columnCount) {
            let cellValue = cell.rawValue;

            // Handle formulas
            if (options.includeFormulas && cell.hasFormula && cell.formula) {
              cellValue = { f: cell.formula, v: cell.rawValue };
            }

            wsData[cell.row][cell.column] = cellValue;
          }
        });

        // Create worksheet
        const ws = XLSX.utils.aoa_to_sheet(wsData);

        // Set column widths
        const colWidths: { wpx: number }[] = [];
        for (let c = 0; c < sheet.columnCount; c++) {
          colWidths.push({ wpx: 100 }); // Default width
        }
        ws['!cols'] = colWidths;

        // Add formats if requested
        if (options.includeFormats) {
          sheet.cells.forEach((cell: ExcelCellData) => {
            if (cell.format && cell.row < sheet.rowCount && cell.column < sheet.columnCount) {
              const cellRef = XLSX.utils.encode_cell({ r: cell.row, c: cell.column });
              
              if (ws[cellRef]) {
                // Apply basic formatting
                if (cell.format.numberFormat) {
                  ws[cellRef].z = cell.format.numberFormat;
                }
              }
            }
          });
        }

        // Add sheet to workbook
        XLSX.utils.book_append_sheet(workbook, ws, sheet.name);
      }

      // Generate file based on format
      let outputBuffer: ArrayBuffer;
      let mimeType: string;

      switch (options.format) {
        case 'csv':
          // Export only first sheet as CSV
          const csvOutput = XLSX.write(workbook, { 
            type: 'array', 
            bookType: 'csv' 
          });
          outputBuffer = csvOutput.buffer;
          mimeType = 'text/csv';
          break;

        case 'json':
          // Export as JSON
          const jsonData = worksheetData.sheets.map((sheet: any) => ({
            sheetName: sheet.name,
            data: sheet.cells.map((cell: ExcelCellData) => ({
              address: cell.address,
              value: cell.rawValue,
              formula: cell.formula,
              dataType: cell.dataType
            }))
          }));
          
          const jsonString = JSON.stringify(jsonData, null, 2);
          outputBuffer = new TextEncoder().encode(jsonString).buffer;
          mimeType = 'application/json';
          break;

        case 'xlsx':
        default:
          outputBuffer = XLSX.write(workbook, { 
            type: 'array', 
            bookType: 'xlsx',
            compression: options.compression
          }).buffer;
          mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          break;
      }

      return new Blob([outputBuffer], { type: mimeType });

    } catch (error) {
      throw new Error(`Excel export hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  }

  // Get cell data type from Excel cell
  private static getCellDataType(cell: any): 'TEXT' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'FORMULA' | 'ERROR' {
    if (cell.f) return 'FORMULA';
    if (cell.t === 'e') return 'ERROR';
    if (cell.t === 'b') return 'BOOLEAN';
    if (cell.t === 'd') return 'DATE';
    if (cell.t === 'n') return 'NUMBER';
    return 'TEXT';
  }

  // Extract basic cell formatting
  private static extractCellFormat(cell: any): ExcelCellData['format'] {
    const format: ExcelCellData['format'] = {};

    // Number format
    if (cell.z) {
      format.numberFormat = cell.z;
    }

    // Basic styling (limited support without full xlsx parsing)
    if (cell.s) {
      const style = cell.s;
      
      if (style.font) {
        format.fontFamily = style.font.name;
        format.fontSize = style.font.sz;
        format.fontBold = style.font.bold;
        format.fontItalic = style.font.italic;
        format.fontColor = style.font.color?.rgb;
      }

      if (style.fill && style.fill.bgColor) {
        format.backgroundColor = style.fill.bgColor.rgb;
      }

      if (style.alignment) {
        format.textAlign = style.alignment.horizontal as any;
        format.verticalAlign = style.alignment.vertical as any;
      }

      if (style.border) {
        format.border = {
          top: !!style.border.top,
          right: !!style.border.right,
          bottom: !!style.border.bottom,
          left: !!style.border.left
        };
      }
    }

    return Object.keys(format).length > 0 ? format : undefined;
  }

  // Validate Excel file
  static validateExcelFile(file: File): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv' // .csv
    ];

    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx?|csv)$/i)) {
      errors.push('Desteklenmeyen dosya formatı. Excel (.xlsx, .xls) veya CSV (.csv) dosyası seçin.');
    }

    // Check file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      errors.push('Dosya boyutu çok büyük. Maksimum 50MB desteklenir.');
    }

    // Check if file is empty
    if (file.size === 0) {
      errors.push('Dosya boş.');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Create sample Excel file for testing
  static createSampleExcel(): Blob {
    const workbook = XLSX.utils.book_new();
    
    // Sample data
    const data = [
      ['Ürün Adı', 'Miktar', 'Fiyat', 'Toplam'],
      ['Kalem', 10, 2.5, '=B2*C2'],
      ['Defter', 5, 15.0, '=B3*C3'],
      ['Silgi', 20, 1.0, '=B4*C4'],
      ['', '', 'TOPLAM:', '=SUM(D2:D4)']
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    
    // Set column widths
    ws['!cols'] = [
      { wpx: 120 },
      { wpx: 80 },
      { wpx: 80 },
      { wpx: 100 }
    ];

    XLSX.utils.book_append_sheet(workbook, ws, 'Örnek Sayfa');
    
    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    
    return new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
  }
}

// Utility functions
export const formatFileSize = (bytes: number): string => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};