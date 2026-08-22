import { describe, it, expect } from 'vitest';
import { parseTableText, ParseError } from '../core/parser';
import { computeTableDiff, DiffError, getCommonKeyColumns } from '../core/diffEngine';

describe('Edge Cases and Strict Validation', () => {
  it('fails clearly when duplicate keys exist in Table A', () => {
    const csvA = `id,name,role
101,Alice,Engineer
102,Bob,Designer
101,Duplicate Alice,Tester`;
    const csvB = `id,name,role
101,Alice,Engineer
102,Bob,Designer`;

    const tableA = parseTableText(csvA, { name: 'fileA.csv' });
    const tableB = parseTableText(csvB, { name: 'fileB.csv' });

    expect(() => computeTableDiff(tableA, tableB, 'id')).toThrow(DiffError);
    try {
      computeTableDiff(tableA, tableB, 'id');
    } catch (err: any) {
      expect(err.code).toBe('DUPLICATE_KEY');
      expect(err.message).toContain('Duplicate keys detected in File A');
      expect(err.details[0]).toContain('Key "101" appears 2 times');
    }
  });

  it('fails clearly when duplicate keys exist in Table B', () => {
    const csvA = `id,name
1,Alpha
2,Beta`;
    const csvB = `id,name
1,Alpha
2,Beta
2,Duplicate Beta`;

    const tableA = parseTableText(csvA, { name: 'fileA.csv' });
    const tableB = parseTableText(csvB, { name: 'fileB.csv' });

    expect(() => computeTableDiff(tableA, tableB, 'id')).toThrow(DiffError);
    try {
      computeTableDiff(tableA, tableB, 'id');
    } catch (err: any) {
      expect(err.code).toBe('DUPLICATE_KEY');
      expect(err.message).toContain('Duplicate keys detected in File B');
    }
  });

  it('fails clearly when the selected key column is missing in Table A or B', () => {
    const csvA = `user_id,email\nu1,test@example.com`;
    const csvB = `id,email\nu1,test@example.com`;

    const tableA = parseTableText(csvA, { name: 'A' });
    const tableB = parseTableText(csvB, { name: 'B' });

    expect(() => computeTableDiff(tableA, tableB, 'user_id')).toThrow(DiffError);
    try {
      computeTableDiff(tableA, tableB, 'user_id');
    } catch (err: any) {
      expect(err.code).toBe('MISSING_KEY');
      expect(err.message).toContain('Key column "user_id" does not exist in File B');
    }
  });

  it('detects mismatched schemas with zero common columns', () => {
    const tableA = parseTableText(`col_a,col_b\n1,2`, { name: 'Table A' });
    const tableB = parseTableText(`col_x,col_y\n3,4`, { name: 'Table B' });

    const common = getCommonKeyColumns(tableA, tableB);
    expect(common).toEqual([]);
  });

  it('fails clearly when comparing empty or whitespace tables', () => {
    expect(() => parseTableText('')).toThrow(ParseError);
    expect(() => parseTableText('   \n  \t ')).toThrow(ParseError);
  });

  it('fails clearly when given completely invalid CSV data without headers', () => {
    expect(() => parseTableText('\n\n\n')).toThrow(ParseError);
  });
});
