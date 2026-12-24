import { CellDiff, DiffResult, DiffSummary, ParsedTable, RowDiff, RowRecord } from '../types/diff';

export class DiffError extends Error {
  code: 'MISSING_KEY' | 'DUPLICATE_KEY' | 'EMPTY_TABLE' | 'SCHEMA_MISMATCH' | 'GENERAL';
  details?: string[];

  constructor(message: string, code: 'MISSING_KEY' | 'DUPLICATE_KEY' | 'EMPTY_TABLE' | 'SCHEMA_MISMATCH' | 'GENERAL' = 'GENERAL', details?: string[]) {
    super(message);
    this.name = 'DiffError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Returns list of candidate key columns present in both tables.
 */
export function getCommonKeyColumns(tableA: ParsedTable, tableB: ParsedTable): string[] {
  const bHeaders = new Set(tableB.headers);
  return tableA.headers.filter(h => bHeaders.has(h));
}

/**
 * Validates key uniqueness and returns a Map of key -> { row, index }.
 * Throws DiffError if duplicate keys are detected or key column is missing.
 */
function buildKeyIndex(table: ParsedTable, keyColumn: string, tableName: string): Map<string, { row: RowRecord; index: number }> {
  if (!table.headers.includes(keyColumn)) {
    throw new DiffError(
      `Key column "${keyColumn}" does not exist in ${tableName}. Available columns: [${table.headers.join(', ')}]`,
      'MISSING_KEY'
    );
  }

  const map = new Map<string, { row: RowRecord; index: number }>();
  const duplicates: { key: string; rows: number[] }[] = [];
  const seenIndexes = new Map<string, number[]>();
  const rowsWithoutKey: number[] = [];

  for (let i = 0; i < table.rows.length; i++) {
    const row = table.rows[i];
    const rawVal = row[keyColumn];
    const key = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : '';

    if (!key) {
      rowsWithoutKey.push(i + 1);
      continue;
    }

    const existing = seenIndexes.get(key) || [];
    existing.push(i + 1);
    seenIndexes.set(key, existing);

    if (existing.length === 1) {
      map.set(key, { row, index: i });
    }
  }

  if (rowsWithoutKey.length > 0) {
    throw new DiffError(
      `${rowsWithoutKey.length} row(s) in ${tableName} have no value in key column "${keyColumn}" and cannot be matched. Choose another key column or fill the gaps.`,
      'MISSING_KEY',
      [`Rows without a key: ${rowsWithoutKey.slice(0, 5).join(', ')}${rowsWithoutKey.length > 5 ? '...' : ''}`]
    );
  }

  for (const [k, rowList] of seenIndexes.entries()) {
    if (rowList.length > 1) {
      duplicates.push({ key: k, rows: rowList });
    }
  }

  if (duplicates.length > 0) {
    const detailList = duplicates.map(
      d => `Key "${d.key}" appears ${d.rows.length} times (rows: ${d.rows.slice(0, 5).join(', ')}${d.rows.length > 5 ? '...' : ''})`
    );
    throw new DiffError(
      `Duplicate keys detected in ${tableName} for key column "${keyColumn}". Keys must be unique for deterministic comparison.`,
      'DUPLICATE_KEY',
      detailList
    );
  }

  return map;
}

/**
 * Computes deterministic row-level and cell-level diff between two ParsedTables.
 */
export function computeTableDiff(tableA: ParsedTable, tableB: ParsedTable, keyColumn: string): DiffResult {
  if (!tableA || tableA.rows.length === 0) {
    throw new DiffError(`File A (${tableA?.name || 'File A'}) contains no data to compare.`, 'EMPTY_TABLE');
  }
  if (!tableB || tableB.rows.length === 0) {
    throw new DiffError(`File B (${tableB?.name || 'File B'}) contains no data to compare.`, 'EMPTY_TABLE');
  }

  if (!keyColumn) {
    throw new DiffError('Please select a key column to match rows between the two files.', 'MISSING_KEY');
  }

  // 1. Build and validate uniqueness of keys in both files
  const indexA = buildKeyIndex(tableA, keyColumn, `File A (${tableA.name})`);
  const indexB = buildKeyIndex(tableB, keyColumn, `File B (${tableB.name})`);

  // 2. Compute union of all columns: keyColumn first, then remaining cols from A, then new cols in B
  const allColumnsSet = new Set<string>();
  allColumnsSet.add(keyColumn);
  for (const col of tableA.headers) {
    allColumnsSet.add(col);
  }
  for (const col of tableB.headers) {
    allColumnsSet.add(col);
  }
  const allColumns = Array.from(allColumnsSet);

  const rows: RowDiff[] = [];
  const visitedKeysInB = new Set<string>();

  let addedCount = 0;
  let removedCount = 0;
  let changedCount = 0;
  let unchangedCount = 0;

  // 3. Process all rows in File A (detect removed, changed, unchanged)
  for (const [key, itemA] of indexA.entries()) {
    const itemB = indexB.get(key);

    if (!itemB) {
      // Row removed in File B
      const cells: Record<string, CellDiff> = {};
      for (const col of allColumns) {
        cells[col] = {
          column: col,
          oldValue: itemA.row[col] ?? null,
          newValue: null,
          changed: true,
        };
      }
      rows.push({
        key,
        changeType: 'removed',
        cells,
        oldRow: itemA.row,
      });
      removedCount++;
    } else {
      // Row exists in both A and B -> Compare cell by cell
      visitedKeysInB.add(key);
      const cells: Record<string, CellDiff> = {};
      let isRowChanged = false;

      for (const col of allColumns) {
        const valA = itemA.row[col] !== undefined ? itemA.row[col] : null;
        const valB = itemB.row[col] !== undefined ? itemB.row[col] : null;
        const isCellChanged = valA !== valB;

        if (isCellChanged) {
          isRowChanged = true;
        }

        cells[col] = {
          column: col,
          oldValue: valA,
          newValue: valB,
          changed: isCellChanged,
        };
      }

      if (isRowChanged) {
        rows.push({
          key,
          changeType: 'changed',
          cells,
          oldRow: itemA.row,
          newRow: itemB.row,
        });
        changedCount++;
      } else {
        rows.push({
          key,
          changeType: 'unchanged',
          cells,
          oldRow: itemA.row,
          newRow: itemB.row,
        });
        unchangedCount++;
      }
    }
  }

  // 4. Process rows in File B that did not exist in File A (added rows)
  for (const [key, itemB] of indexB.entries()) {
    if (!visitedKeysInB.has(key)) {
      const cells: Record<string, CellDiff> = {};
      for (const col of allColumns) {
        cells[col] = {
          column: col,
          oldValue: null,
          newValue: itemB.row[col] ?? null,
          changed: true,
        };
      }
      rows.push({
        key,
        changeType: 'added',
        cells,
        newRow: itemB.row,
      });
      addedCount++;
    }
  }

  const summary: DiffSummary = {
    totalA: tableA.rows.length,
    totalB: tableB.rows.length,
    added: addedCount,
    removed: removedCount,
    changed: changedCount,
    unchanged: unchangedCount,
  };

  return {
    keyColumn,
    allColumns,
    rows,
    summary,
  };
}
