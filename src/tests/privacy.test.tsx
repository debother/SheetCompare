import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { I18nProvider, useI18n } from '../i18n';
import { removeLegacyPreferences } from '../legacyStorage';

const root = join(__dirname, '..', '..');
const srcDir = join(root, 'src');

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'tests' ? [] : sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });

const forbidden: Array<[string, RegExp]> = [
  ['localStorage', /\blocalStorage\b/],
  ['sessionStorage', /\bsessionStorage\b/],
  ['indexedDB', /\bindexedDB\b/],
  ['document.cookie', /document\.cookie/],
  ['fetch', /\bfetch\s*\(/],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/],
  ['sendBeacon', /\bsendBeacon\b/],
  ['WebSocket', /\bWebSocket\b/],
];

describe('privacy: no storage and no network in application code', () => {
  it.each(forbidden)('no source file uses %s', (name, pattern) => {
    const hits = sourceFiles(srcDir)
      .filter((file) => !(name === 'localStorage' && file === join(srcDir, 'legacyStorage.ts')))
      .filter((file) => pattern.test(readFileSync(file, 'utf8')));
    expect(hits).toEqual([]);
  });
});

describe('privacy: entries left by older versions', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('only ever calls localStorage.removeItem', () => {
    const code = readFileSync(join(srcDir, 'legacyStorage.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
    expect(code.match(/\blocalStorage\b[.\w]*/g)).toEqual(['localStorage.removeItem']);
  });

  it('removes the two old keys and leaves everything else alone', () => {
    const store = new Map([['sheetcompare-language', 'de'], ['sheetcompare-theme', 'dark'], ['something-else', 'keep']]);
    vi.stubGlobal('window', { localStorage: { removeItem: (key: string) => store.delete(key) } });
    removeLegacyPreferences();
    expect([...store.keys()]).toEqual(['something-else']);
  });

  it('does not break the app when storage is blocked', () => {
    vi.stubGlobal('window', { get localStorage() { throw new Error('SecurityError'); } });
    expect(() => removeLegacyPreferences()).not.toThrow();
  });
});

describe('privacy: I18nProvider touches no browser storage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renders without reading or writing localStorage or sessionStorage', () => {
    const touched: string[] = [];
    const trap = (label: string) =>
      new Proxy({}, { get: (_target, prop) => { touched.push(`${label}.${String(prop)}`); throw new Error(`${label} accessed`); } });
    vi.stubGlobal('localStorage', trap('localStorage'));
    vi.stubGlobal('sessionStorage', trap('sessionStorage'));
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });

    const Probe = () => {
      const { lang, theme } = useI18n();
      return <span>{`${lang}/${theme}`}</span>;
    };

    expect(renderToString(<I18nProvider><Probe /></I18nProvider>)).toContain('en/dark');
    expect(touched).toEqual([]);
  });
});

describe('privacy: index.html loads nothing the production CSP blocks', () => {
  const csp = readFileSync(join(root, 'Caddyfile'), 'utf8').match(/Content-Security-Policy "([^"]+)"/)?.[1] ?? '';
  const html = readFileSync(join(root, 'index.html'), 'utf8');

  it('has no data: URLs in href or src while img-src does not allow data:', () => {
    expect(csp).toMatch(/img-src 'self'/);
    expect(csp).not.toMatch(/img-src[^;]*data:/);
    expect(html).not.toMatch(/(?:href|src)="data:/);
  });

  it('keeps every network connection blocked', () => {
    expect(csp).toMatch(/connect-src 'none'/);
  });
});
