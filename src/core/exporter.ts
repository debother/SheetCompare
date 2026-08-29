import Papa from 'papaparse';
import { DiffResult, ParsedTable } from '../types/diff';

/**
 * Generates a clean Markdown representation of the diff.
 */
export function exportToMarkdown(result: DiffResult, tableA?: ParsedTable, tableB?: ParsedTable): string {
  const lines: string[] = [];

  lines.push('# SheetCompare Diff Report');
  lines.push('');
  lines.push(`**Generated:** ${new Date().toISOString()}`);
  if (tableA && tableB) {
    lines.push(`**File A:** \`${tableA.name}\` (${result.summary.totalA} rows)`);
    lines.push(`**File B:** \`${tableB.name}\` (${result.summary.totalB} rows)`);
  }
  lines.push(`**Key Column:** \`${result.keyColumn}\``);
  lines.push('');

  // Summary section
  lines.push('## Summary');
  lines.push('');
  lines.push('| Status | Count |');
  lines.push('| :--- | :--- |');
  lines.push(`| 🟢 Added | ${result.summary.added} |`);
  lines.push(`| 🔴 Removed | ${result.summary.removed} |`);
  lines.push(`| 🟡 Changed | ${result.summary.changed} |`);
  lines.push(`| ⚪ Unchanged | ${result.summary.unchanged} |`);
  lines.push('');

  // Detailed Table
  lines.push('## Row Diffs');
  lines.push('');

  // Table header
  const headers = ['Status', ...result.allColumns];
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);

  for (const row of result.rows) {
    const statusBadge =
      row.changeType === 'added' ? '🟢 Added' :
      row.changeType === 'removed' ? '🔴 Removed' :
      row.changeType === 'changed' ? '🟡 Changed' : '⚪ Unchanged';

    const cellStrings = result.allColumns.map(col => {
      const cell = row.cells[col];
      if (!cell) return '-';

      if (row.changeType === 'changed' && cell.changed) {
        const oldV = cell.oldValue ?? '(null)';
        const newV = cell.newValue ?? '(null)';
        return `\`${escapeMarkdownCell(oldV)}\` → \`${escapeMarkdownCell(newV)}\``;
      }

      const val = cell.newValue ?? cell.oldValue ?? '';
      return escapeMarkdownCell(val);
    });

    lines.push(`| ${statusBadge} | ${cellStrings.join(' | ')} |`);
  }

  lines.push('');
  lines.push('---');
  lines.push('*Generated locally with SheetCompare. File contents are processed locally and are not uploaded by SheetCompare.*');

  return lines.join('\n');
}

/**
 * Escapes pipe and newline characters in markdown table cells.
 */
function escapeMarkdownCell(val: string): string {
  if (!val) return '';
  return val.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

/**
 * Generates an annotated CSV export of the diff.
 */
export function exportToCsv(result: DiffResult): string {
  const exportRows = result.rows.map(row => {
    const rowObj: Record<string, string> = {
      _diff_status: row.changeType.toUpperCase(),
    };

    for (const col of result.allColumns) {
      const cell = row.cells[col];
      if (!cell) {
        rowObj[col] = '';
        continue;
      }

      if (row.changeType === 'changed' && cell.changed) {
        const oldV = cell.oldValue ?? '';
        const newV = cell.newValue ?? '';
        rowObj[col] = `${oldV} → ${newV}`;
      } else {
        rowObj[col] = cell.newValue ?? cell.oldValue ?? '';
      }
    }

    return rowObj;
  });

  return Papa.unparse(exportRows, {
    quotes: true,
    header: true,
  });
}
