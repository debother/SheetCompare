import type { EncodingSource, TextEncodingLabel } from '../core/decode';

export type ChangeType = 'added' | 'removed' | 'changed' | 'unchanged';

export type RowRecord = Record<string, string>;

export interface ParsedTable {
  name: string;
  headers: string[];
  rows: RowRecord[];
  rawRowCount: number;
  delimiter: string;
  sizeBytes: number;
}

export interface LoadedFile {
  name: string;
  content: string;
  sizeBytes: number;
  /** Set for files read from disk. Absent for the built-in sample. */
  encoding?: TextEncodingLabel;
  encodingSource?: EncodingSource;
}

export interface CellDiff {
  column: string;
  oldValue: string | null;
  newValue: string | null;
  changed: boolean;
}

export interface RowDiff {
  key: string;
  changeType: ChangeType;
  cells: Record<string, CellDiff>;
  oldRow?: RowRecord;
  newRow?: RowRecord;
}

export interface DiffSummary {
  totalA: number;
  totalB: number;
  added: number;
  removed: number;
  changed: number;
  unchanged: number;
}

export interface DiffResult {
  keyColumn: string;
  allColumns: string[];
  rows: RowDiff[];
  summary: DiffSummary;
}

export interface WorkerInputMessage {
  type: 'COMPARE';
  requestId?: number;
  fileA: { content: string; name: string; sizeBytes?: number };
  fileB: { content: string; name: string; sizeBytes?: number };
  keyColumn?: string;
}

export interface WorkerSuccessMessage {
  type: 'SUCCESS';
  requestId?: number;
  tableA: ParsedTable;
  tableB: ParsedTable;
  availableKeys: string[];
  result: DiffResult;
}

export interface WorkerErrorMessage {
  type: 'ERROR';
  requestId?: number;
  error: string;
  code?: 'EMPTY_FILE' | 'INVALID_CSV' | 'MISSING_KEY' | 'DUPLICATE_KEY' | 'SCHEMA_MISMATCH' | 'NO_HEADERS' | 'EMPTY_TABLE' | 'GENERAL';
  details?: string[];
  /** Present when both files parsed, so another key column can still be chosen. */
  recovery?: { tableA: ParsedTable; tableB: ParsedTable; availableKeys: string[]; keyColumn: string };
}

export type WorkerOutputMessage = WorkerSuccessMessage | WorkerErrorMessage;
