import { parseTableText, ParseError } from './parser';
import { computeTableDiff, DiffError, getCommonKeyColumns } from './diffEngine';
import type { DiffResult, ParsedTable, WorkerErrorMessage, WorkerInputMessage, WorkerOutputMessage } from '../types/diff';

/** Parses and compares two files. Used by the worker and by the fallback without one. */
export function compareFiles({ fileA, fileB, keyColumn }: WorkerInputMessage): WorkerOutputMessage {
  let recovery: WorkerErrorMessage['recovery'];

  try {
    const tableA = parseTableText(fileA.content, { name: fileA.name, sizeBytes: fileA.sizeBytes });
    const tableB = parseTableText(fileB.content, { name: fileB.name, sizeBytes: fileB.sizeBytes });

    const availableKeys = getCommonKeyColumns(tableA, tableB);

    if (availableKeys.length === 0) {
      return {
        type: 'ERROR',
        error: `No common columns found between "${fileA.name}" and "${fileB.name}". Table A columns: [${tableA.headers.join(', ')}], Table B columns: [${tableB.headers.join(', ')}]`,
        code: 'SCHEMA_MISMATCH',
      };
    }

    const selectedKey = keyColumn || availableKeys[0];
    recovery = { tableA, tableB, availableKeys, keyColumn: selectedKey };
    const result = computeTableDiff(tableA, tableB, selectedKey);

    return { type: 'SUCCESS', tableA, tableB, availableKeys, result };
  } catch (err: unknown) {
    if (err instanceof ParseError) {
      return { type: 'ERROR', error: err.message, code: err.code };
    }
    if (err instanceof DiffError) {
      return { type: 'ERROR', error: err.message, code: err.code, details: err.details, recovery };
    }
    return {
      type: 'ERROR',
      error: err instanceof Error ? err.message : 'An unexpected error occurred during diff calculation.',
      code: 'GENERAL',
    };
  }
}

export interface ComparisonState {
  tableA: ParsedTable | null;
  tableB: ParsedTable | null;
  availableKeys: string[];
  selectedKey: string;
  diffResult: DiffResult | null;
  error: string | null;
  errorDetails?: string[];
}

export const EMPTY_COMPARISON: ComparisonState = {
  tableA: null,
  tableB: null,
  availableKeys: [],
  selectedKey: '',
  diffResult: null,
  error: null,
};

/**
 * The complete state after a comparison. It never takes anything over from the
 * previous one, so no table, key or result of an earlier file can survive.
 */
export function comparisonStateFrom(message: WorkerOutputMessage): ComparisonState {
  if (message.type === 'SUCCESS') {
    const { tableA, tableB, availableKeys, result } = message;
    return { ...EMPTY_COMPARISON, tableA, tableB, availableKeys, selectedKey: result.keyColumn, diffResult: result };
  }
  const { recovery } = message;
  return {
    ...EMPTY_COMPARISON,
    ...(recovery && {
      tableA: recovery.tableA,
      tableB: recovery.tableB,
      availableKeys: recovery.availableKeys,
      selectedKey: recovery.keyColumn,
    }),
    error: message.error,
    errorDetails: message.details,
  };
}
