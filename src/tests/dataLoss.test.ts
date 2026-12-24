import { describe, it, expect } from 'vitest';
import { decodeTableBytes } from '../core/decode';
import { parseTableText } from '../core/parser';
import { computeTableDiff } from '../core/diffEngine';

const latin1 = (text: string) => Uint8Array.from(text, c => c.charCodeAt(0)).buffer as ArrayBuffer;

describe('No silent data loss', () => {
  it('sees Müller and Möller as different in Windows-1252 files', () => {
    const a = decodeTableBytes(latin1('id;name\n1;Müller'));
    const b = decodeTableBytes(latin1('id;name\n1;Möller'));

    expect(a.encoding).toBe('windows-1252');
    expect(a.text).toContain('Müller');

    const diff = computeTableDiff(parseTableText(a.text), parseTableText(b.text), 'id');
    expect(diff.summary.changed).toBe(1);
  });

  it('matches the same content across Windows-1252 and UTF-8', () => {
    const ansi = decodeTableBytes(latin1('id;name\n1;Müller'));
    const utf8 = decodeTableBytes(new TextEncoder().encode('\uFEFFid;name\n1;Müller').buffer as ArrayBuffer);

    expect(utf8.encoding).toBe('utf-8');
    const diff = computeTableDiff(parseTableText(ansi.text), parseTableText(utf8.text), 'id');
    expect(diff.summary.unchanged).toBe(1);
  });

  it('decodes UTF-16 with a byte order mark', () => {
    const bytes = new Uint8Array([0xff, 0xfe, 0x69, 0x00, 0xfc, 0x00]);
    expect(decodeTableBytes(bytes.buffer)).toEqual({ text: 'iü', encoding: 'utf-16le', source: 'detected' });
  });

  it('reports a single row without a key instead of dropping it', () => {
    const a = parseTableText('id,name\n1,Alice\n,Bob');
    const b = parseTableText('id,name\n1,Alice');
    expect(() => computeTableDiff(a, b, 'id')).toThrow(/1 row\(s\) in File A .* have no value in key column "id"/);
  });

  it('reports cells beyond the last header instead of dropping them', () => {
    expect(() => parseTableText('id,city\n1,Darmstadt, Germany\n2,Mainz')).toThrow(/more cells than headers.*: 1\./);
  });

  it('accepts trailing empty cells', () => {
    const parsed = parseTableText('id;name\n1;Alice;;\n2;Bob');
    expect(parsed.rows).toEqual([{ id: '1', name: 'Alice' }, { id: '2', name: 'Bob' }]);
  });

  it('keeps a column without a header when it has data', () => {
    const a = parseTableText('id,,name\n1,old,Alice');
    const b = parseTableText('id,,name\n1,new,Alice');
    expect(a.headers).toEqual(['id', '(unnamed column 2)', 'name']);
    expect(computeTableDiff(a, b, 'id').summary.changed).toBe(1);
  });

  it('ignores a column that has neither a header nor data', () => {
    expect(parseTableText('id,name,\n1,Alice,').headers).toEqual(['id', 'name']);
  });
});
