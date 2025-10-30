/**
 * Excel-compatible Formula Calculation Engine
 * Supports basic mathematical operations and Excel functions
 */

export interface CellReference {
  row: number;
  column: number;
  address: string;
}

export interface CellValue {
  value: any;
  type: 'NUMBER' | 'TEXT' | 'BOOLEAN' | 'DATE' | 'ERROR' | 'EMPTY';
  formula?: string;
}

export interface FormulaContext {
  sheetId: string;
  getCellValue: (address: string) => Promise<CellValue>;
  setCellValue?: (address: string, value: CellValue) => Promise<void>;
}

export class FormulaEngine {
  private context: FormulaContext;
  private calculationStack: string[] = []; // Circular reference detection

  constructor(context: FormulaContext) {
    this.context = context;
  }

  /**
   * Calculate formula result
   */
  async calculate(formula: string, currentAddress?: string): Promise<CellValue> {
    try {
      // Remove leading = if present
      const expression = formula.startsWith('=') ? formula.slice(1) : formula;
      
      // Check for circular reference
      if (currentAddress && this.calculationStack.includes(currentAddress)) {
        return { value: '#REF!', type: 'ERROR' };
      }

      if (currentAddress) {
        this.calculationStack.push(currentAddress);
      }

      const result = await this.evaluateExpression(expression);

      // Clean up calculation stack
      if (currentAddress) {
        this.calculationStack.pop();
      }

      return result;

    } catch (error) {
      return { 
        value: '#ERROR!', 
        type: 'ERROR'
      };
    }
  }

  /**
   * Evaluate mathematical expression with Excel functions
   */
  private async evaluateExpression(expression: string): Promise<CellValue> {
    // Handle empty expression
    if (!expression.trim()) {
      return { value: '', type: 'EMPTY' };
    }

    // Handle direct values
    if (this.isNumber(expression)) {
      return { value: parseFloat(expression), type: 'NUMBER' };
    }

    if (this.isText(expression)) {
      const text = expression.slice(1, -1); // Remove quotes
      return { value: text, type: 'TEXT' };
    }

    if (this.isBoolean(expression)) {
      return { value: expression.toUpperCase() === 'TRUE', type: 'BOOLEAN' };
    }

    // Handle cell references (A1, B2, etc.)
    if (this.isCellReference(expression)) {
      return await this.resolveCellReference(expression);
    }

    // Handle range references (A1:B5)
    if (this.isRangeReference(expression)) {
      return await this.resolveRangeReference(expression);
    }

    // Handle Excel functions
    if (this.isFunction(expression)) {
      return await this.evaluateFunction(expression);
    }

    // Handle mathematical operations
    return await this.evaluateMathExpression(expression);
  }

  /**
   * Resolve single cell reference (A1, B2, etc.)
   */
  private async resolveCellReference(address: string): Promise<CellValue> {
    try {
      return await this.context.getCellValue(address.toUpperCase());
    } catch (error) {
      return { value: '#REF!', type: 'ERROR' };
    }
  }

  /**
   * Resolve range reference (A1:B5)
   */
  private async resolveRangeReference(range: string): Promise<CellValue> {
    try {
      const addresses = this.expandRange(range);
      const values: CellValue[] = [];
      
      for (const address of addresses) {
        const cellValue = await this.context.getCellValue(address);
        values.push(cellValue);
      }

      // Return array of values (will be used by functions like SUM)
      return { 
        value: values.map(v => v.value), 
        type: 'NUMBER' // Most range operations expect numbers
      };
    } catch (error) {
      return { value: '#REF!', type: 'ERROR' };
    }
  }

  /**
   * Evaluate Excel functions (SUM, AVERAGE, etc.)
   */
  private async evaluateFunction(expression: string): Promise<CellValue> {
    const functionMatch = expression.match(/^(\w+)\((.*)\)$/);
    if (!functionMatch) {
      return { value: '#NAME?', type: 'ERROR' };
    }

    const [, functionName, argsString] = functionMatch;
    const args = await this.parseArguments(argsString);

    switch (functionName.toUpperCase()) {
      case 'SUM':
        return this.functionSum(args);
      
      case 'AVERAGE':
        return this.functionAverage(args);
      
      case 'COUNT':
        return this.functionCount(args);
      
      case 'COUNTA':
        return this.functionCountA(args);
      
      case 'MIN':
        return this.functionMin(args);
      
      case 'MAX':
        return this.functionMax(args);
      
      case 'IF':
        return await this.functionIf(args);
      
      case 'VLOOKUP':
        return await this.functionVlookup(args);
      
      case 'CONCATENATE':
      case 'CONCAT':
        return this.functionConcatenate(args);
      
      case 'LEFT':
        return this.functionLeft(args);
      
      case 'RIGHT':
        return this.functionRight(args);
      
      case 'MID':
        return this.functionMid(args);
      
      case 'LEN':
        return this.functionLen(args);
      
      case 'UPPER':
        return this.functionUpper(args);
      
      case 'LOWER':
        return this.functionLower(args);
      
      case 'ROUND':
        return this.functionRound(args);
      
      case 'ABS':
        return this.functionAbs(args);
      
      case 'SQRT':
        return this.functionSqrt(args);
      
      case 'POWER':
        return this.functionPower(args);
      
      case 'TODAY':
        return this.functionToday();
      
      case 'NOW':
        return this.functionNow();

      default:
        return { value: '#NAME?', type: 'ERROR' };
    }
  }

  /**
   * Parse function arguments
   */
  private async parseArguments(argsString: string): Promise<CellValue[]> {
    if (!argsString.trim()) return [];
    
    const args: CellValue[] = [];
    const argStrings = this.splitArguments(argsString);
    
    for (const argString of argStrings) {
      const argValue = await this.evaluateExpression(argString.trim());
      args.push(argValue);
    }
    
    return args;
  }

  /**
   * Split function arguments considering nested functions and ranges
   */
  private splitArguments(argsString: string): string[] {
    const args: string[] = [];
    let current = '';
    let parenCount = 0;
    let inQuotes = false;

    for (const char of argsString) {
      if (char === '"' && (current === '' || current[current.length - 1] !== '\\')) {
        inQuotes = !inQuotes;
      }
      
      if (!inQuotes) {
        if (char === '(') parenCount++;
        if (char === ')') parenCount--;
        
        if (char === ',' && parenCount === 0) {
          args.push(current.trim());
          current = '';
          continue;
        }
      }
      
      current += char;
    }
    
    if (current.trim()) {
      args.push(current.trim());
    }
    
    return args;
  }

  // Excel Functions Implementation

  private functionSum(args: CellValue[]): CellValue {
    try {
      let total = 0;
      for (const arg of args) {
        if (Array.isArray(arg.value)) {
          // Handle range
          for (const val of arg.value) {
            if (typeof val === 'number') total += val;
          }
        } else if (typeof arg.value === 'number') {
          total += arg.value;
        }
      }
      return { value: total, type: 'NUMBER' };
    } catch (error) {
      return { value: '#VALUE!', type: 'ERROR' };
    }
  }

  private functionAverage(args: CellValue[]): CellValue {
    try {
      let total = 0;
      let count = 0;
      
      for (const arg of args) {
        if (Array.isArray(arg.value)) {
          for (const val of arg.value) {
            if (typeof val === 'number') {
              total += val;
              count++;
            }
          }
        } else if (typeof arg.value === 'number') {
          total += arg.value;
          count++;
        }
      }
      
      if (count === 0) {
        return { value: '#DIV/0!', type: 'ERROR' };
      }
      
      return { value: total / count, type: 'NUMBER' };
    } catch (error) {
      return { value: '#VALUE!', type: 'ERROR' };
    }
  }

  private functionCount(args: CellValue[]): CellValue {
    let count = 0;
    
    for (const arg of args) {
      if (Array.isArray(arg.value)) {
        for (const val of arg.value) {
          if (typeof val === 'number') count++;
        }
      } else if (typeof arg.value === 'number') {
        count++;
      }
    }
    
    return { value: count, type: 'NUMBER' };
  }

  private functionCountA(args: CellValue[]): CellValue {
    let count = 0;
    
    for (const arg of args) {
      if (Array.isArray(arg.value)) {
        for (const val of arg.value) {
          if (val !== null && val !== undefined && val !== '') count++;
        }
      } else if (arg.value !== null && arg.value !== undefined && arg.value !== '') {
        count++;
      }
    }
    
    return { value: count, type: 'NUMBER' };
  }

  private functionMin(args: CellValue[]): CellValue {
    const numbers: number[] = [];
    
    for (const arg of args) {
      if (Array.isArray(arg.value)) {
        for (const val of arg.value) {
          if (typeof val === 'number') numbers.push(val);
        }
      } else if (typeof arg.value === 'number') {
        numbers.push(arg.value);
      }
    }
    
    if (numbers.length === 0) {
      return { value: '#VALUE!', type: 'ERROR' };
    }
    
    return { value: Math.min(...numbers), type: 'NUMBER' };
  }

  private functionMax(args: CellValue[]): CellValue {
    const numbers: number[] = [];
    
    for (const arg of args) {
      if (Array.isArray(arg.value)) {
        for (const val of arg.value) {
          if (typeof val === 'number') numbers.push(val);
        }
      } else if (typeof arg.value === 'number') {
        numbers.push(arg.value);
      }
    }
    
    if (numbers.length === 0) {
      return { value: '#VALUE!', type: 'ERROR' };
    }
    
    return { value: Math.max(...numbers), type: 'NUMBER' };
  }

  private async functionIf(args: CellValue[]): Promise<CellValue> {
    if (args.length < 2 || args.length > 3) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const condition = args[0];
    const trueValue = args[1];
    const falseValue: CellValue = args.length > 2 ? args[2] : { value: false, type: 'BOOLEAN' };

    // Evaluate condition
    let conditionResult = false;
    if (typeof condition.value === 'boolean') {
      conditionResult = condition.value;
    } else if (typeof condition.value === 'number') {
      conditionResult = condition.value !== 0;
    } else if (typeof condition.value === 'string') {
      conditionResult = condition.value.length > 0;
    }

    return conditionResult ? trueValue : falseValue;
  }

  private async functionVlookup(args: CellValue[]): Promise<CellValue> {
    // Simplified VLOOKUP implementation
    if (args.length < 3) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    // For now, return a placeholder - full implementation would be complex
    return { value: '#N/A', type: 'ERROR' };
  }

  private functionConcatenate(args: CellValue[]): CellValue {
    const result = args.map(arg => String(arg.value)).join('');
    return { value: result, type: 'TEXT' };
  }

  private functionLeft(args: CellValue[]): CellValue {
    if (args.length < 1 || args.length > 2) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const text = String(args[0].value);
    const count = args.length > 1 ? Number(args[1].value) : 1;

    return { value: text.substring(0, count), type: 'TEXT' };
  }

  private functionRight(args: CellValue[]): CellValue {
    if (args.length < 1 || args.length > 2) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const text = String(args[0].value);
    const count = args.length > 1 ? Number(args[1].value) : 1;

    return { value: text.substring(text.length - count), type: 'TEXT' };
  }

  private functionMid(args: CellValue[]): CellValue {
    if (args.length !== 3) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const text = String(args[0].value);
    const start = Number(args[1].value) - 1; // Excel uses 1-based indexing
    const length = Number(args[2].value);

    return { value: text.substring(start, start + length), type: 'TEXT' };
  }

  private functionLen(args: CellValue[]): CellValue {
    if (args.length !== 1) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const text = String(args[0].value);
    return { value: text.length, type: 'NUMBER' };
  }

  private functionUpper(args: CellValue[]): CellValue {
    if (args.length !== 1) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const text = String(args[0].value);
    return { value: text.toUpperCase(), type: 'TEXT' };
  }

  private functionLower(args: CellValue[]): CellValue {
    if (args.length !== 1) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const text = String(args[0].value);
    return { value: text.toLowerCase(), type: 'TEXT' };
  }

  private functionRound(args: CellValue[]): CellValue {
    if (args.length < 1 || args.length > 2) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const number = Number(args[0].value);
    const digits = args.length > 1 ? Number(args[1].value) : 0;

    const multiplier = Math.pow(10, digits);
    return { value: Math.round(number * multiplier) / multiplier, type: 'NUMBER' };
  }

  private functionAbs(args: CellValue[]): CellValue {
    if (args.length !== 1) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const number = Number(args[0].value);
    return { value: Math.abs(number), type: 'NUMBER' };
  }

  private functionSqrt(args: CellValue[]): CellValue {
    if (args.length !== 1) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const number = Number(args[0].value);
    if (number < 0) {
      return { value: '#NUM!', type: 'ERROR' };
    }

    return { value: Math.sqrt(number), type: 'NUMBER' };
  }

  private functionPower(args: CellValue[]): CellValue {
    if (args.length !== 2) {
      return { value: '#VALUE!', type: 'ERROR' };
    }

    const base = Number(args[0].value);
    const exponent = Number(args[1].value);

    return { value: Math.pow(base, exponent), type: 'NUMBER' };
  }

  private functionToday(): CellValue {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return { value: today, type: 'DATE' };
  }

  private functionNow(): CellValue {
    return { value: new Date(), type: 'DATE' };
  }

  // Utility Methods

  private isNumber(value: string): boolean {
    return !isNaN(parseFloat(value)) && isFinite(parseFloat(value));
  }

  private isText(value: string): boolean {
    return value.startsWith('"') && value.endsWith('"');
  }

  private isBoolean(value: string): boolean {
    return ['TRUE', 'FALSE'].includes(value.toUpperCase());
  }

  private isCellReference(value: string): boolean {
    return /^[A-Z]+\d+$/.test(value.toUpperCase());
  }

  private isRangeReference(value: string): boolean {
    return /^[A-Z]+\d+:[A-Z]+\d+$/.test(value.toUpperCase());
  }

  private isFunction(value: string): boolean {
    return /^\w+\(.*\)$/.test(value);
  }

  private expandRange(range: string): string[] {
    const [start, end] = range.split(':');
    const startRef = this.parseAddress(start);
    const endRef = this.parseAddress(end);
    
    const addresses: string[] = [];
    
    for (let row = startRef.row; row <= endRef.row; row++) {
      for (let col = startRef.column; col <= endRef.column; col++) {
        addresses.push(this.numberToColumn(col) + row);
      }
    }
    
    return addresses;
  }

  private parseAddress(address: string): { row: number; column: number } {
    const match = address.match(/^([A-Z]+)(\d+)$/);
    if (!match) throw new Error('Invalid address');
    
    const [, col, rowStr] = match;
    return {
      row: parseInt(rowStr),
      column: this.columnToNumber(col)
    };
  }

  private columnToNumber(column: string): number {
    let result = 0;
    for (let i = 0; i < column.length; i++) {
      result = result * 26 + (column.charCodeAt(i) - 'A'.charCodeAt(0) + 1);
    }
    return result;
  }

  private numberToColumn(num: number): string {
    let result = '';
    while (num > 0) {
      num--;
      result = String.fromCharCode((num % 26) + 'A'.charCodeAt(0)) + result;
      num = Math.floor(num / 26);
    }
    return result;
  }

  private async evaluateMathExpression(expression: string): Promise<CellValue> {
    try {
      // Replace cell references with their values
      let processedExpression = expression;
      
      // Find all cell references in the expression
      const cellRefs = expression.match(/[A-Z]+\d+/g) || [];
      
      for (const ref of cellRefs) {
        const cellValue = await this.context.getCellValue(ref);
        let replacement = '0';
        
        if (cellValue.type === 'NUMBER') {
          replacement = String(cellValue.value);
        } else if (cellValue.type === 'ERROR') {
          return cellValue;
        }
        
        processedExpression = processedExpression.replace(new RegExp(ref, 'g'), replacement);
      }
      
      // Evaluate basic math expression
      // Note: In production, use a proper math expression parser
      const result = this.evaluateBasicMath(processedExpression);
      
      return { value: result, type: 'NUMBER' };
    } catch (error) {
      return { value: '#VALUE!', type: 'ERROR' };
    }
  }

  private evaluateBasicMath(expression: string): number {
    // Simple math evaluation - in production, use a proper parser
    try {
      // Remove spaces and validate expression contains only allowed characters
      const cleanExpression = expression.replace(/\s/g, '');
      if (!/^[\d+\-*/.()]+$/.test(cleanExpression)) {
        throw new Error('Invalid math expression');
      }
      
      return eval(cleanExpression);
    } catch (error) {
      throw new Error('Math evaluation failed');
    }
  }
}

/**
 * Create formula engine with database context
 */
export function createFormulaEngine(sheetId: string, prisma: any): FormulaEngine {
  const context: FormulaContext = {
    sheetId,
    getCellValue: async (address: string) => {
      const parsed = parseAddressHelper(address);
      
      const cell = await prisma.worksheetCell.findFirst({
        where: {
          sheetId,
          row: parsed.row,
          column: parsed.column
        }
      });

      if (!cell) {
        return { value: 0, type: 'EMPTY' };
      }

      // Return calculated value if it's a formula, otherwise raw value
      if (cell.hasFormula && cell.calculatedValue !== null) {
        return {
          value: parseValueByType(cell.calculatedValue, cell.dataType),
          type: cell.dataType || 'TEXT'
        };
      }

      return {
        value: parseValueByType(cell.rawValue, cell.dataType),
        type: cell.dataType || 'TEXT'
      };
    }
  };

  return new FormulaEngine(context);
}

function parseAddressHelper(address: string): { row: number; column: number } {
  const match = address.match(/^([A-Z]+)(\d+)$/);
  if (!match) throw new Error('Invalid address');
  
  const [, col, rowStr] = match;
  return {
    row: parseInt(rowStr),
    column: columnToNumberHelper(col)
  };
}

function columnToNumberHelper(column: string): number {
  let result = 0;
  for (let i = 0; i < column.length; i++) {
    result = result * 26 + (column.charCodeAt(i) - 'A'.charCodeAt(0) + 1);
  }
  return result;
}

function parseValueByType(value: any, type: string): any {
  if (value === null || value === undefined) return '';
  
  switch (type) {
    case 'NUMBER':
      return parseFloat(value) || 0;
    case 'BOOLEAN':
      return Boolean(value);
    case 'DATE':
      return new Date(value);
    default:
      return String(value);
  }
}

/**
 * Simple wrapper function for formula calculation
 */
export async function calculateFormula(
  formula: string,
  sheetId: string,
  prisma: any,
  currentAddress?: string
): Promise<CellValue> {
  const engine = createFormulaEngine(sheetId, prisma);
  return await engine.calculate(formula, currentAddress);
}