import { describe, it, expect } from 'vitest';
import { parseTableText } from '../core/parser';
import { computeTableDiff } from '../core/diffEngine';

describe('Diff Engine Logic', () => {
  const fileA = `id,name,role,salary
1,Alice,Engineer,100
2,Bob,Designer,90
3,Charlie,QA,80
4,David,DevOps,110`;

  const fileB = `id,name,role,salary
1,Alice,Staff Engineer,120
2,Bob,Designer,90
4,David,DevOps Lead,110
5,Eve,Product Manager,130`;

  it('matches rows by key and correctly classifies added, removed, changed, and unchanged rows', () => {
    const tableA = parseTableText(fileA, { name: 'fileA.csv' });
    const tableB = parseTableText(fileB, { name: 'fileB.csv' });

    const diff = computeTableDiff(tableA, tableB, 'id');

    expect(diff.summary.totalA).toBe(4);
    expect(diff.summary.totalB).toBe(4);
    expect(diff.summary.added).toBe(1); // Eve (5)
    expect(diff.summary.removed).toBe(1); // Charlie (3)
    expect(diff.summary.changed).toBe(2); // Alice (1), David (4)
    expect(diff.summary.unchanged).toBe(1); // Bob (2)
  });

  it('correctly identifies an added row with null old values and concrete new values', () => {
    const tA = parseTableText(`id,item\n10,Widget`);
    const tB = parseTableText(`id,item\n10,Widget\n20,Gadget`);

    const diff = computeTableDiff(tA, tB, 'id');
    expect(diff.summary.added).toBe(1);
    const addedRow = diff.rows.find(r => r.key === '20');
    expect(addedRow?.changeType).toBe('added');
    expect(addedRow?.cells['item'].oldValue).toBeNull();
    expect(addedRow?.cells['item'].newValue).toBe('Gadget');
    expect(addedRow?.cells['item'].changed).toBe(true);
  });

  it('correctly identifies a removed row with concrete old values and null new values', () => {
    const tA = parseTableText(`id,item\n10,Widget\n20,Gadget`);
    const tB = parseTableText(`id,item\n10,Widget`);

    const diff = computeTableDiff(tA, tB, 'id');
    expect(diff.summary.removed).toBe(1);
    const removedRow = diff.rows.find(r => r.key === '20');
    expect(removedRow?.changeType).toBe('removed');
    expect(removedRow?.cells['item'].oldValue).toBe('Gadget');
    expect(removedRow?.cells['item'].newValue).toBeNull();
    expect(removedRow?.cells['item'].changed).toBe(true);
  });

  it('correctly identifies changed cells showing old value → new value', () => {
    const tA = parseTableText(`id,item,price\n10,Widget,100`);
    const tB = parseTableText(`id,item,price\n10,Widget,150`);

    const diff = computeTableDiff(tA, tB, 'id');
    expect(diff.summary.changed).toBe(1);
    const changedRow = diff.rows[0];
    expect(changedRow.changeType).toBe('changed');
    expect(changedRow.cells['item'].changed).toBe(false);
    expect(changedRow.cells['price'].changed).toBe(true);
    expect(changedRow.cells['price'].oldValue).toBe('100');
    expect(changedRow.cells['price'].newValue).toBe('150');
  });

  it('correctly identifies unchanged rows when all cell values match', () => {
    const tA = parseTableText(`id,item,price\n10,Widget,100`);
    const tB = parseTableText(`id,item,price\n10,Widget,100`);

    const diff = computeTableDiff(tA, tB, 'id');
    expect(diff.summary.unchanged).toBe(1);
    expect(diff.summary.changed).toBe(0);
    expect(diff.rows[0].changeType).toBe('unchanged');
  });

  it('produces deterministic output regardless of repeated runs', () => {
    const tableA = parseTableText(fileA, { name: 'A' });
    const tableB = parseTableText(fileB, { name: 'B' });

    const run1 = computeTableDiff(tableA, tableB, 'id');
    const run2 = computeTableDiff(tableA, tableB, 'id');

    expect(run1.rows.map(r => r.key)).toEqual(run2.rows.map(r => r.key));
    expect(run1.summary).toEqual(run2.summary);
    expect(run1.allColumns).toEqual(run2.allColumns);
  });

  it('handles schema additions (new columns in Table B)', () => {
    const tA = parseTableText(`id,name\n1,Alpha\n2,Beta`);
    const tB = parseTableText(`id,name,location\n1,Alpha,NYC\n2,Beta,London`);

    const diff = computeTableDiff(tA, tB, 'id');
    expect(diff.allColumns).toEqual(['id', 'name', 'location']);
    expect(diff.summary.changed).toBe(2);
    expect(diff.rows[0].cells['location'].oldValue).toBeNull();
    expect(diff.rows[0].cells['location'].newValue).toBe('NYC');
  });
});
