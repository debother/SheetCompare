import Papa from 'papaparse';
import { ParsedTable, RowRecord } from '../types/diff';

export interface ParseOptions {
  name?: string;
  sizeBytes?: number;
  delimiter?: string;
}

export class ParseError extends Error {
  code: 'EMPTY_FILE' | 'INVALID_CSV' | 'NO_HEADERS' | 'GENERAL';
  constructor(message: string, code: 'EMPTY_FILE' | 'INVALID_CSV' | 'NO_HEADERS' | 'GENERAL' = 'GENERAL') {
    super(message);
    this.name = 'ParseError';
    this.code = code;
  }
}

/** Label for a column that has data but no header, so its cells stay in the diff. */
const unnamedColumn = (index: number) => `(unnamed column ${index + 1})`;

/**
 * Parses raw CSV or TSV text deterministically into a ParsedTable.
 */
export function parseTableText(rawContent: string, options: ParseOptions = {}): ParsedTable {
  const trimmed = rawContent.trim();
  if (!trimmed) {
    throw new ParseError(`File "${options.name || 'uploaded file'}" is empty. Please provide a file with data.`, 'EMPTY_FILE');
  }

  const cleanHeader = (h: string, index: number) => {
    let clean = h.trim();
    if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
      clean = clean.slice(1, -1).trim();
    }
    return clean || unnamedColumn(index);
  };

  const result = Papa.parse<Record<string, unknown>>(rawContent, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
    delimiter: options.delimiter, // if undefined, auto-detects delimiter (comma, tab, semicolon, pipe)
    transformHeader: cleanHeader,
  });

  if (result.errors && result.errors.length > 0) {
    // If fatal parsing error occurs or no rows were produced
    const fatal = result.errors.find(e => e.type === 'Quotes' || e.code === 'UndetectableDelimiter');
    if (fatal) {
      throw new ParseError(`Failed to parse "${options.name || 'file'}": ${fatal.message} (row ${fatal.row ?? 'unknown'})`, 'INVALID_CSV');
    }
  }

  // Cells beyond the last header would be dropped. Trailing empty cells carry nothing.
  const overlongRows = result.data.flatMap((row, i) => {
    const extra = row.__parsed_extra;
    return Array.isArray(extra) && extra.some(cell => String(cell).trim() !== '') ? [i + 1] : [];
  });
  if (overlongRows.length > 0) {
    const shown = overlongRows.slice(0, 5).join(', ') + (overlongRows.length > 5 ? '...' : '');
    throw new ParseError(
      `File "${options.name || 'file'}" has more cells than headers in ${overlongRows.length} data row(s): ${shown}. Check for an unquoted delimiter.`,
      'INVALID_CSV'
    );
  }

  const isBlankColumn = (h: string) =>
    result.data.every(row => String(row[h] ?? '').trim() === '');
  const rawHeaders = (result.meta.fields || []).filter(
    (h, i) => h !== unnamedColumn(i) || !isBlankColumn(h)
  );
  if (rawHeaders.length === 0) {
    throw new ParseError(`File "${options.name || 'file'}" contains no valid header columns.`, 'NO_HEADERS');
  }

  // Deduplicate or normalize headers if duplicate column names exist in same file
  const seenHeaders = new Set<string>();
  const headers: string[] = [];
  for (const h of rawHeaders) {
    let name = h;
    let count = 1;
    while (seenHeaders.has(name)) {
      name = `${h}_${count++}`;
    }
    seenHeaders.add(name);
    headers.push(name);
  }

  const rows: RowRecord[] = [];
  for (let i = 0; i < result.data.length; i++) {
    const rawRow = result.data[i];
    if (!rawRow || typeof rawRow !== 'object') continue;

    const rowRecord: RowRecord = {};
    let hasAnyValue = false;

    for (const h of headers) {
      const val = (rawRow as Record<string, unknown>)[h];
      const stringVal = val === undefined || val === null ? '' : String(val).trim();
      rowRecord[h] = stringVal;
      if (stringVal !== '') {
        hasAnyValue = true;
      }
    }

    if (hasAnyValue) {
      rows.push(rowRecord);
    }
  }

  if (rows.length === 0) {
    throw new ParseError(`File "${options.name || 'file'}" has headers [${headers.join(', ')}] but contains no data rows.`, 'EMPTY_FILE');
  }

  return {
    name: options.name || 'Table',
    headers,
    rows,
    rawRowCount: rows.length,
    delimiter: result.meta.delimiter || ',',
    sizeBytes: options.sizeBytes || new Blob([rawContent]).size,
  };
}
