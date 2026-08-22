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

/**
 * Parses raw CSV or TSV text deterministically into a ParsedTable.
 */
export function parseTableText(rawContent: string, options: ParseOptions = {}): ParsedTable {
  const trimmed = rawContent.trim();
  if (!trimmed) {
    throw new ParseError(`File "${options.name || 'uploaded file'}" is empty. Please provide a file with data.`, 'EMPTY_FILE');
  }

  const cleanHeader = (h: string) => {
    let clean = h.trim();
    if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
      clean = clean.slice(1, -1).trim();
    }
    return clean;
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

  const rawHeaders = (result.meta.fields || []).map(cleanHeader).filter(Boolean);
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
