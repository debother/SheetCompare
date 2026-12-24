export const SELECTABLE_ENCODINGS = [
  'windows-1252',
  'windows-1250',
  'windows-1251',
  'macintosh',
  'utf-8',
  'utf-16le',
  'utf-16be',
] as const;

export type TextEncodingLabel = (typeof SELECTABLE_ENCODINGS)[number];

/** How sure the encoding is: proven by the bytes, assumed, or picked by the user. */
export type EncodingSource = 'detected' | 'assumed' | 'chosen';

export interface DecodedText {
  text: string;
  encoding: TextEncodingLabel;
  source: EncodingSource;
}

export class DecodeError extends Error {
  constructor(public readonly encoding: TextEncodingLabel) {
    super(`The bytes are not valid ${encoding}.`);
    this.name = 'DecodeError';
  }
}

const hasUtf8Bom = (bytes: Uint8Array) => bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;

/** Decodes strictly: invalid bytes throw instead of turning into U+FFFD. */
function decodeStrict(bytes: Uint8Array, encoding: TextEncodingLabel): string {
  try {
    return new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch {
    throw new DecodeError(encoding);
  }
}

/**
 * Decodes file bytes without ever inserting replacement characters.
 *
 * Replacement characters make different bytes look equal: read as UTF-8, "Müller"
 * and "Möller" from a Windows-1252 file (the default "CSV" export of Excel in
 * Germany) become the same text.
 *
 * A byte order mark states the encoding, so a file that contradicts its own mark is
 * damaged and throws. Without a mark, text that is not valid UTF-8 is read as
 * Windows-1252. That is a guess, because other single-byte encodings look the same,
 * so it is reported as "assumed" and can be overridden with `chosen`.
 */
export function decodeTableBytes(buffer: ArrayBuffer, chosen?: TextEncodingLabel): DecodedText {
  const bytes = new Uint8Array(buffer);

  if (chosen) {
    const content = hasUtf8Bom(bytes) ? bytes.subarray(3) : bytes;
    return { text: decodeStrict(content, chosen), encoding: chosen, source: 'chosen' };
  }

  const marked: TextEncodingLabel | null =
    bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le'
    : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be'
    : hasUtf8Bom(bytes) ? 'utf-8'
    : null;
  if (marked) {
    return { text: decodeStrict(bytes, marked), encoding: marked, source: 'detected' };
  }

  try {
    return { text: decodeStrict(bytes, 'utf-8'), encoding: 'utf-8', source: 'detected' };
  } catch {
    return { text: decodeStrict(bytes, 'windows-1252'), encoding: 'windows-1252', source: 'assumed' };
  }
}
