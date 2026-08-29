import { describe, it, expect } from 'vitest';
import { parseTableText } from '../core/parser';
import { computeTableDiff } from '../core/diffEngine';
import { exportToMarkdown, exportToCsv } from '../core/exporter';

describe('Diff Exporter', () => {
  const csvA = `id,name,role\n1,Alice,Dev\n2,Bob,Ops`;
  const csvB = `id,name,role\n1,Alice,Senior Dev\n3,Charlie,QA`;

  const tableA = parseTableText(csvA, { name: 'source.csv' });
  const tableB = parseTableText(csvB, { name: 'target.csv' });
  const diff = computeTableDiff(tableA, tableB, 'id');

  it('exports valid markdown diff with summary and row diffs', () => {
    const md = exportToMarkdown(diff, tableA, tableB);

    expect(md).toContain('# SheetCompare Diff Report');
    expect(md).toContain('🟢 Added');
    expect(md).toContain('🔴 Removed');
    expect(md).toContain('🟡 Changed');
    expect(md).toContain('`Dev` → `Senior Dev`');
    expect(md).toContain('source.csv');
    expect(md).toContain('target.csv');
  });

  it('exports valid CSV diff with status column', () => {
    const csv = exportToCsv(diff);

    expect(csv).toContain('"_diff_status"');
    expect(csv).toContain('"CHANGED"');
    expect(csv).toContain('"REMOVED"');
    expect(csv).toContain('"ADDED"');
    expect(csv).toContain('Dev → Senior Dev');
  });

  it('renders multiline changed values deterministically in Markdown', () => {
    const a = parseTableText('id,note\n1,"old\nline"');
    const b = parseTableText('id,note\n1,"new\nline"');
    const result = computeTableDiff(a, b, 'id');
    expect(exportToMarkdown(result, a, b)).toContain('`old line` → `new line`');
  });
});
