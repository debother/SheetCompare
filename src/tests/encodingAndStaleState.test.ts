import { describe, it, expect } from 'vitest';
import { canOverrideEncoding, decodeTableBytes, DecodeError } from '../core/decode';
import { compareFiles, comparisonStateFrom } from '../core/compare';
import type { WorkerInputMessage } from '../types/diff';

const buffer = (...bytes: number[]) => new Uint8Array(bytes).buffer as ArrayBuffer;

describe('Strict decoding', () => {
  it('rejects damaged UTF-16 instead of reading different bytes as the same text', () => {
    expect(() => decodeTableBytes(buffer(0xff, 0xfe, 0x41, 0x00, 0x00))).toThrow(DecodeError);
    expect(() => decodeTableBytes(buffer(0xff, 0xfe, 0x41, 0x00, 0xff))).toThrow(DecodeError);
    expect(() => decodeTableBytes(buffer(0xfe, 0xff, 0x00, 0x41, 0x00))).toThrow(DecodeError);
  });

  it('rejects an unpaired UTF-16 surrogate', () => {
    expect(() => decodeTableBytes(buffer(0xff, 0xfe, 0x00, 0xd8, 0x41, 0x00))).toThrow(DecodeError);
  });

  it('does not fall back to Windows-1252 when a UTF-8 byte order mark is present', () => {
    expect(() => decodeTableBytes(buffer(0xef, 0xbb, 0xbf, 0x4d, 0xfc, 0x6c))).toThrow(DecodeError);
  });

  it('tells a stated encoding from a likely and an assumed one', () => {
    expect(decodeTableBytes(buffer(0x4d, 0xfc)).source).toBe('assumed');
    expect(decodeTableBytes(buffer(0xc3, 0xbc)).source).toBe('likely');
    expect(decodeTableBytes(buffer(0xef, 0xbb, 0xbf, 0x41))).toEqual({ text: 'A', encoding: 'utf-8', source: 'marked' });
    expect(decodeTableBytes(buffer(0xff, 0xfe, 0x41, 0x00)).source).toBe('marked');
  });

  it('decodes with the encoding the user picked', () => {
    // 0xB3 is "³" in Windows-1252 and "ł" in Windows-1250
    expect(decodeTableBytes(buffer(0xb3)).text).toBe('³');
    expect(decodeTableBytes(buffer(0xb3), 'windows-1250')).toEqual({ text: 'ł', encoding: 'windows-1250', source: 'chosen' });
  });

  it('lets the user override valid UTF-8 without a byte order mark', () => {
    // The same two bytes are "ü" in UTF-8 and "Ã¼" in Windows-1252
    const bytes = buffer(0xc3, 0xbc);
    expect(decodeTableBytes(bytes)).toEqual({ text: 'ü', encoding: 'utf-8', source: 'likely' });
    expect(decodeTableBytes(bytes, 'windows-1252')).toEqual({ text: 'Ã¼', encoding: 'windows-1252', source: 'chosen' });
    expect(canOverrideEncoding('likely')).toBe(true);
    expect(canOverrideEncoding('assumed')).toBe(true);
    expect(canOverrideEncoding('chosen')).toBe(true);
    expect(canOverrideEncoding('marked')).toBe(false);
  });

  it('stays strict for a picked encoding and keeps the byte order mark out of the header', () => {
    expect(() => decodeTableBytes(buffer(0x4d, 0xfc), 'utf-8')).toThrow(DecodeError);
    expect(decodeTableBytes(buffer(0xef, 0xbb, 0xbf, 0x4d, 0xfc), 'windows-1252').text).toBe('Mü');
  });
});

describe('No stale tables', () => {
  const compare = (a: string, b: string, keyColumn?: string) => {
    const input: WorkerInputMessage = {
      type: 'COMPARE',
      fileA: { name: 'a.csv', content: a },
      fileB: { name: 'b.csv', content: b },
      keyColumn,
    };
    return comparisonStateFrom(compareFiles(input));
  };

  it('holds no table, key or result after a file that cannot be parsed', () => {
    const state = compare('id,name\n1,Alice', 'id,name\n1,Bob, extra');
    expect(state.error).toMatch(/more cells than headers/);
    expect(state).toMatchObject({ tableA: null, tableB: null, availableKeys: [], selectedKey: '', diffResult: null });
  });

  it('holds no table after files without a common column', () => {
    const state = compare('id,a\n1,x', 'sku,b\n1,x');
    expect(state.error).toMatch(/No common columns/);
    expect(state).toMatchObject({ tableA: null, tableB: null, availableKeys: [], diffResult: null });
  });

  it('keeps the new tables after a key error, so another key can be picked', () => {
    const state = compare('team,id\nx,1\nx,2', 'team,id\nx,1\nx,3');
    expect(state.diffResult).toBeNull();
    expect(state.availableKeys).toEqual(['team', 'id']);
    expect(state.tableB?.rows[1].id).toBe('3');
  });

  it('clears the error after a successful comparison', () => {
    const state = compare('id,name\n1,Alice', 'id,name\n1,Bob');
    expect(state.error).toBeNull();
    expect(state.diffResult?.summary.changed).toBe(1);
  });
});
