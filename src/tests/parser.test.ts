import { describe, it, expect } from 'vitest';
import { parseTableText, ParseError } from '../core/parser';

describe('CSV & TSV Parsing', () => {
  it('correctly parses standard comma-separated CSV with header', () => {
    const csv = `id,name,role\n1,Alice,Engineer\n2,Bob,Designer`;
    const parsed = parseTableText(csv, { name: 'test.csv' });

    expect(parsed.headers).toEqual(['id', 'name', 'role']);
    expect(parsed.rows.length).toBe(2);
    expect(parsed.rows[0]).toEqual({ id: '1', name: 'Alice', role: 'Engineer' });
    expect(parsed.rows[1]).toEqual({ id: '2', name: 'Bob', role: 'Designer' });
    expect(parsed.delimiter).toBe(',');
  });

  it('correctly parses tab-separated TSV with header', () => {
    const tsv = `sku\tproduct\tprice\nSKU-001\tWidget\t19.99\nSKU-002\tGadget\t29.99`;
    const parsed = parseTableText(tsv, { name: 'test.tsv' });

    expect(parsed.headers).toEqual(['sku', 'product', 'price']);
    expect(parsed.rows.length).toBe(2);
    expect(parsed.rows[0]).toEqual({ sku: 'SKU-001', product: 'Widget', price: '19.99' });
    expect(parsed.delimiter).toBe('\t');
  });

  it('handles quotes, commas within quotes and whitespace trimming', () => {
    const csv = `id,"full name",notes\n101,"Doe, Jane","Senior ""Lead"" Tech"`;
    const parsed = parseTableText(csv);

    expect(parsed.headers).toEqual(['id', 'full name', 'notes']);
    expect(parsed.rows.length).toBe(1);
    expect(parsed.rows[0]['id']).toBe('101');
    expect(parsed.rows[0]['full name']).toBe('Doe, Jane');
    expect(parsed.rows[0]['notes']).toBe('Senior "Lead" Tech');
  });

  it('handles quoted multiline and Unicode cells without delimiter loss', () => {
    const parsed = parseTableText('id,note\n1,"Hello\n🌍"');
    expect(parsed.rows[0]).toEqual({ id: '1', note: 'Hello\n🌍' });
  });

  it('documents intentional outer whitespace trimming and empty-row skipping', () => {
    const parsed = parseTableText('id,name\n 1 , Alice \n,\n2,Bob');
    expect(parsed.rows).toEqual([
      { id: '1', name: 'Alice' },
      { id: '2', name: 'Bob' },
    ]);
  });

  it('fails clearly on empty file', () => {
    expect(() => parseTableText('', { name: 'empty.csv' })).toThrow(ParseError);
    expect(() => parseTableText('   \n\n  \t  ')).toThrow(/empty/i);
  });

  it('fails clearly on file with headers but no data rows', () => {
    expect(() => parseTableText('id,name,role\n\n\n', { name: 'no-data.csv' })).toThrow(/no data rows/i);
  });
});
